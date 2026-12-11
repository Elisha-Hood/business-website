/* Shared by the three concepts: motion setting, the WebGL runner, the before/after control, project data,
   scroll scenes and small interaction helpers. Each concept brings its own shader, layout and hero. */
(function () {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const still = () => root.classList.contains('still');
  const wait = (ms) => new Promise((r) => setTimeout(r, still() ? 0 : ms));
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  // where the project images live; a page served from another depth can say so on this script's tag
  const W = (document.currentScript && document.currentScript.dataset.work) || '../assets/work/';

  /* ---------- motion: one setting shared with the rest of the site ---------- */
  function setMotion(stop, save) {
    root.classList.toggle('still', stop);
    $$('[data-motion]').forEach((b) => {
      b.setAttribute('aria-pressed', String(stop));
      const l = $('[data-motion-label]', b) || b;
      l.textContent = stop ? 'Play motion' : 'Pause motion';
    });
    if (save) { try { localStorage.setItem('motion', stop ? 'paused' : 'on'); } catch (e) { /* storage off */ } }
    document.dispatchEvent(new CustomEvent('motionchange'));
  }
  // a page whose own script already runs the motion button says so on this script's tag (data-motion="page")
  if (!(document.currentScript && document.currentScript.dataset.motion === 'page')) {
    $$('[data-motion]').forEach((b) => b.addEventListener('click', () => setMotion(!still(), true)));
    setMotion(still());
  }

  /* ---------- the WebGL runner ----------
     Draws one full-screen fragment shader into a fixed canvas.
     - Resolution: a fraction of the screen (opts.scale), lowered on small screens and on machines with
       few cores, and stepped down further if frames run long. opts.dpr (default 1) lets a page use the
       screen's device pixels, up to that ratio.
     - Pacing: full rate while something is happening (the opening, a project switch, scrolling, the
       pointer), about 30 fps while it only drifts, nothing at all when paused, hidden or (opts.awake
       returns false) when nothing lit is on screen.
     - Context loss: html.no-gl, the CSS fallback; restored when the context comes back. */
  // a steady viewport height: the largest seen at this width. A phone's toolbar sliding away changes innerHeight on
  // every frame of a scroll; a drawing sized to that would be reallocated and rescaled the whole time
  // Starts from the large viewport (100lvh: toolbars hidden), so the first scroll does not resize it either.
  const lvh = () => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;top:0;height:100lvh;width:0;visibility:hidden'; document.documentElement.appendChild(d); const h = d.offsetHeight; d.remove(); return Math.max(innerHeight, h || 0); };
  let VW = innerWidth, VH = lvh();
  const vh = () => { if (innerWidth !== VW) { VW = innerWidth; VH = lvh(); } else if (innerHeight > VH) VH = innerHeight; return VH; };
  let scrolled = 0;
  addEventListener('scroll', () => { scrolled = performance.now(); }, { passive: true });
  function gl(canvas, frag, opts = {}) {
    let g, prog, U = {}, raf = 0, last = 0, drawn = 0, slow = 0, frames = 0, lost = false, busyUntil = 0;
    const names = opts.uniforms || [];
    const small = Math.min(screen.width, screen.height) < 700;
    let scale = (small ? opts.small || .5 : opts.scale || .55) * ((navigator.hardwareConcurrency || 8) <= 4 ? .85 : 1);
    // opts.dpr: let the canvas use up to this many device pixels per CSS pixel (default 1, as before)
    scale *= Math.min(window.devicePixelRatio || 1, opts.dpr || 1);
    const minScale = opts.min || .3;
    // opts.fluid: draw every frame (up to about 60 fps) even at rest, so the motion keeps one even rhythm instead
    // of switching between 30 and 60 as the page is touched; a device that cannot hold it settles on a steady 30
    let gap = opts.fluid ? 15 : 32;
    const init = () => {
      g = canvas.getContext('webgl', { antialias: false, alpha: !!opts.alpha, premultipliedAlpha: true, depth: false, stencil: false, powerPreference: opts.power || 'default', preserveDrawingBuffer: false });
      if (!g) return false;
      g.getExtension('OES_standard_derivatives');
      const sh = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s)); return s; };
      prog = g.createProgram();
      g.attachShader(prog, sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
      g.attachShader(prog, sh(g.FRAGMENT_SHADER, frag));
      g.linkProgram(prog);
      if (!g.getProgramParameter(prog, g.LINK_STATUS)) throw new Error('link');
      g.useProgram(prog);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      U = { uRes: g.getUniformLocation(prog, 'uRes'), uOff: g.getUniformLocation(prog, 'uOff') };
      names.forEach((n) => (U[n] = g.getUniformLocation(prog, n)));
      return true;
    };
    try { if (!init()) return null; } catch (e) { console.warn(e); return null; }
    const set = (n, v) => {
      const u = U[n]; if (!u) return;
      if (typeof v === 'number') g.uniform1f(u, v);
      else if (v.f1) g.uniform1fv(u, v);
      else if (v.length === 2) g.uniform2fv(u, v);
      else if (v.length === 3) g.uniform3fv(u, v);
      else if (v.length === 4 && !v.many) g.uniform4fv(u, v);
      else g.uniform4fv(u, v);
    };
    // opts.ride: the canvas scrolls with the page instead of staying fixed, so between two drawings the browser
    // moves the art and the content together (on phones scrolling happens off the main thread, and a fixed
    // canvas whose art follows the page lags a frame behind it, which reads as the art being dragged). It is
    // drawn a little taller than the window and re-placed at each drawing; the shader still sees the window
    // (uRes is the window's size in buffer pixels, uOff where the window starts above the canvas' bottom)
    const ride = !!opts.ride, RIDE = .15;
    if (ride) Object.assign(canvas.style, { position: 'absolute', top: '0', bottom: 'auto', width: '100%', willChange: 'transform' });
    let rideOff = 0, rideRes = [1, 1];
    const place = () => {
      const H = vh(), O = Math.round(H * RIDE), Hc = H + 2 * O, sy = scrollY;
      const docH = document.body.offsetHeight, T = Math.max(0, Math.min(sy - O, docH - Hc));  // never past the page's end
      canvas.style.transform = `translate3d(0,${T}px,0)`;
      const k = canvas.height / Hc;
      rideOff = (T + Hc - sy - H) * k;
      rideRes = [canvas.width * innerWidth / (document.documentElement.clientWidth || innerWidth), H * k];
    };
    const size = () => {
      if (ride) {
        const H = vh(), Hc = H + 2 * Math.round(H * RIDE), cw = document.documentElement.clientWidth || innerWidth;
        const w = Math.max(2, Math.round(cw * scale)), h = Math.max(2, Math.round(Hc * scale));
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; canvas.style.height = Hc + 'px'; g.viewport(0, 0, w, h); }
        return;
      }
      const H = opts.vh ? vh() : innerHeight, w = Math.max(2, Math.round(innerWidth * scale)), h = Math.max(2, Math.round(H * scale));
      // the drawing is made for the window's inner size, so show it at exactly that size: a CSS height of 100lvh
      // stretched it vertically on phones while the address bar was showing
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; canvas.style.height = H + 'px'; g.viewport(0, 0, w, h); }
    };
    const api = {
      get scale() { return scale; },
      draw(dt = 0, now = performance.now()) {
        if (lost) return;
        size();
        if (ride) { place(); g.uniform2f(U.uRes, rideRes[0], rideRes[1]); if (U.uOff) g.uniform1f(U.uOff, rideOff); }
        else g.uniform2f(U.uRes, canvas.width, canvas.height);
        const vals = opts.update(dt, now) || {};
        for (const n in vals) set(n, vals[n]);
        g.drawArrays(g.TRIANGLES, 0, 3);
      },
      busy(ms = 300) { busyUntil = Math.max(busyUntil, performance.now() + ms); api.kick(); },
      kick() { if (!raf && !lost) raf = requestAnimationFrame(frame); },
      monitorDt: 0,
    };
    function frame(now) {
      raf = 0;
      if (lost || document.hidden) return;
      const awake = opts.awake ? opts.awake() : true;
      const busy = now < busyUntil || (opts.busy && opts.busy(now));
      if (still()) { api.draw(0, now); last = 0; return; }
      if (!awake && !busy) { last = 0; return; }
      // opts.lite: while it holds (and nothing is scrolling), a busy field still paints at about 30 fps
      const lite = busy && opts.lite && opts.lite() && now - scrolled > 300;
      // with opts.fluid, scrolling keeps the same pace as rest (a 120 Hz screen still gets an even 60)
      if ((lite || !busy || opts.fluid) && now - drawn < (lite ? 32 : gap)) { raf = requestAnimationFrame(frame); return; }
      const dt = Math.min(.05, (now - (last || now)) / 1000);
      if ((busy || gap < 32) && last) {
        if (dt > (gap < 32 ? 1 / 45 : 1 / 30 + .004)) slow++; else slow = Math.max(0, slow - .5);
        if (++frames > 40 && slow > 16 && now - scrolled > 600) {
          frames = 0; slow = 0;
          if (gap < 32) gap = 32;  // first an even 30 fps, then (only if still slow) a lower resolution
          else if (scale > minScale) scale = Math.max(minScale, scale * .82);
        }
      }
      last = now; drawn = now;
      api.draw(dt, now);
      raf = requestAnimationFrame(frame);
    }
    addEventListener('scroll', () => api.busy(250), { passive: true });
    addEventListener('resize', () => api.busy(250));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) api.kick(); });
    document.addEventListener('motionchange', () => api.kick());
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; cancelAnimationFrame(raf); raf = 0; root.classList.add('no-gl'); });
    canvas.addEventListener('webglcontextrestored', () => { try { lost = !init(); } catch (e) { lost = true; } if (!lost) { root.classList.remove('no-gl'); api.busy(300); } });
    return api;
  }

  /* ---------- before / after ----------
     One value, 0–100, shared by the laptop and the phone. A real range input carries it for keyboards and
     screen readers; pointer and touch map onto it through opts.pick (default: horizontal position).
     Touch: a sideways drag compares, a vertical one scrolls (touch-action: pan-y on the surfaces). */
  function compare(el, { onChange = () => {}, onTouch = () => {}, linked = [], pick, label } = {}) {
    const range = $('input[type=range]', el);
    let v = parseFloat(range ? range.value : 50), anim = 0;
    const set = (n, fromRange) => {
      v = clamp(n, 0, 100);
      [el, ...linked].forEach((x) => x.style.setProperty('--p', v.toFixed(2)));
      if (range && !fromRange) range.value = Math.round(v);
      if (range) range.setAttribute('aria-valuetext', label ? label(v) : `${Math.round(100 - v)}% showing the new site`);
      onChange(v);
    };
    const stop = () => { cancelAnimationFrame(anim); anim = 0; };
    const to = (n, ms = 700, ease = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2)) => new Promise((done) => {
      stop();
      if (still() || ms <= 0) { set(n); return done(); }
      const a = v, t0 = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - t0) / ms);
        set(a + (n - a) * ease(k));
        if (k < 1) anim = requestAnimationFrame(step); else { anim = 0; done(); }
      };
      anim = requestAnimationFrame(step);
    });
    if (range) range.addEventListener('input', () => { stop(); onTouch(); set(+range.value, true); });
    const at = pick || ((e, r) => ((e.clientX - r.left) / r.width) * 100);
    [el, ...linked].forEach((surface) => {
      let id = null, sx = 0, sy = 0, drag = false;
      const begin = () => { drag = true; stop(); onTouch(); surface.setPointerCapture(id); el.classList.add('dragging'); };
      surface.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        id = e.pointerId; sx = e.clientX; sy = e.clientY; drag = false;
        if (e.pointerType === 'mouse') { begin(); set(at(e, surface.getBoundingClientRect(), surface)); e.preventDefault(); }
      });
      surface.addEventListener('pointermove', (e) => {
        if (e.pointerId !== id) return;
        if (!drag && e.pointerType !== 'mouse') {
          if (Math.abs(e.clientX - sx) > 8 && Math.abs(e.clientX - sx) > Math.abs(e.clientY - sy)) begin(); else return;
        }
        if (drag) set(at(e, surface.getBoundingClientRect(), surface));
      });
      const end = (e) => {
        if (e.pointerId !== id) return;
        if (!drag && e.type === 'pointerup' && Math.hypot(e.clientX - sx, e.clientY - sy) < 8) { stop(); onTouch(); to(at(e, surface.getBoundingClientRect(), surface), 380); }
        drag = false; id = null; el.classList.remove('dragging');
      };
      surface.addEventListener('pointerup', end);
      surface.addEventListener('pointercancel', end);
    });
    set(v);
    return { set, to, stop, get value() { return v; } };
  }

  /* ---------- the two projects (facts confirmed in docs/CONFIRM-BEFORE-LAUNCH.md) ---------- */
  const PROJECTS = {
    if: {
      name: 'Impressive Finishes', kind: 'Redesign', href: '../impressive-finishes.html', place: 'A family-owned painting company in North Metro Atlanta',
      after: [W + 'if-live-home-desktop-1600.webp', `${W}if-live-home-desktop-960.webp 960w, ${W}if-live-home-desktop-1600.webp 1600w`],
      before: [W + 'if-before-desktop-1440x900.webp', `${W}if-before-desktop-720x450.webp 720w, ${W}if-before-desktop-1440x900.webp 1440w`],
      afterM: W + 'if-live-home-mobile-360w.webp', beforeM: W + 'if-before-mobile-360w.webp',
      alt: ['The new Impressive Finishes homepage: phone number and “Get a Free Estimate” in the header, the headline “Make your home Impressive.”, a photo of a house and a strip of credentials.',
        'Their old homepage: a pale green header, a see-through panel reading “Proudly Serving Metro Atlanta For Over 30 Years” over a photo of a brick house, and one “Contact Us Today” button.'],
      labels: ['Old site', 'New site'], was: 'Before',
      range: 'Compare the old and new Impressive Finishes homepage. Left arrow shows more of the old site, right arrow more of the new one.',
      pins: [
        { x: 73, y: 15, b: 'No phone number on the first screen', a: 'Phone number and “Free Estimate” in the header' },
        { x: 7, y: 36, b: 'Headline in a see-through panel over a photo', a: 'Says what they do, where, and since when' },
        { x: 46, y: 93, b: '“Fully Liscensed & Insured,” misspelled, mid-paragraph', a: 'Credentials in a strip you can scan' },
      ],
    },
    pg: {
      name: 'ProGlide Academy', kind: 'New build', href: '../proglide-academy.html', place: 'A drone-pilot training course and its paid-course platform',
      after: [W + 'pg-desktop-1440x900.webp', `${W}pg-desktop-720x450.webp 720w, ${W}pg-desktop-1440x900.webp 1440w`],
      before: [W + 'pg-plan-desktop.svg', ''],
      afterM: W + 'pg-mobile-360w.webp', beforeM: W + 'pg-plan-mobile.svg',
      alt: ['ProGlide Academy’s homepage as built: drone footage behind a camera-viewfinder overlay and the headline “Earn your wings. Fly for a living.”',
        'An illustrated layout sketch of the ProGlide homepage, drawn for this site rather than a screenshot.'],
      labels: ['Sketch (illustration)', 'As built'], was: 'The plan',
      range: 'Compare a layout sketch with the finished ProGlide Academy homepage. Left arrow shows more of the sketch, right arrow more of the finished site.',
      pins: [
        { x: 66, y: 46, b: 'Open on the instructor’s own footage', a: 'His showreel plays behind a viewfinder overlay' },
        { x: 22, y: 34, b: 'One line a student will remember', a: '“Earn your wings. Fly for a living.”' },
        { x: 11, y: 95, b: 'Details that fit the subject', a: 'Flight readouts and a scroll altimeter to 400 ft' },
      ],
    },
  };
  const shot = (base, alt) => ({ img: `${W}${base}-1600.webp`, srcset: `${W}${base}-960.webp 960w, ${W}${base}-1600.webp 1600w`, alt });
  const CHAPTERS = {
    if: [
      { t: 'The first impression', d: 'The opening screen says what the company does and where, with the phone number and a “Get a Free Estimate” button in the header.', ...shot('if-live-home-desktop', 'The new Impressive Finishes homepage') },
      { t: 'One page for each service', d: 'Interior painting, exterior painting, drywall and carpentry repair, and deck and fence staining each have their own page with photos, process and FAQs.', ...shot('if-live-services-desktop', 'The services section, with a card for each service') },
      { t: 'Their own work, front and center', d: 'A gallery of the company’s own project photos, filtered by exteriors, interiors, and decks and porches, with a larger view of each photo.', ...shot('if-live-gallery-desktop', 'The project gallery with filter buttons') },
      { t: 'An estimate request that’s easy to finish', d: 'Five required fields, a “What happens next” list beside the form, and a confirmation only once the request has actually been delivered.', ...shot('if-live-estimate-desktop', 'The estimate request form beside a “What happens next” list') },
      { t: 'Call, text or ask from any page', d: 'On a phone, Call, Text and Free Estimate stay at the bottom of the screen on every page.', phone: `${W}if-live-services-mobile-390x844@2x.webp`, alt: 'The new site on a phone, with Call, Text and Free Estimate buttons at the bottom of the screen' },
    ],
    pg: [
      { t: 'The view from the drone, first', d: 'The opening screen plays a clip from the instructor’s showreel behind a camera-viewfinder overlay, so visitors see the view before they read a word.', img: `${W}pg-desktop-1440x900.webp`, srcset: `${W}pg-desktop-720x450.webp 720w, ${W}pg-desktop-1440x900.webp 1440w`, alt: 'The ProGlide Academy homepage, with drone footage behind a viewfinder overlay' },
      { t: 'Proof from real jobs', d: 'A “From the field” section with the full showreel, a site-visit time-lapse and a gallery of aerial photos: night concrete pours, resorts, waterfront homes and construction from above.', img: `${W}pg-gallery-1440x900.webp`, srcset: `${W}pg-gallery-720x450.webp 720w, ${W}pg-gallery-1440x900.webp 1440w`, alt: 'The From the field gallery of aerial photos' },
      { t: 'A course you can scan', d: 'All 20 course modules sit in five sections that open and close, with counters for the modules, practice exams and flashcard sets, and a “boarding pass” showing what’s included.', sys: { h: 'The course, at a glance', items: [['20 modules', 'in five sections that open and close'], ['Practice exams', 'counted alongside the modules'], ['Flashcard sets', 'counted the same way'], ['A boarding pass', 'showing what’s included']] } },
      { t: 'The same view, in your pocket', d: 'On phones, the headline and full-width buttons stack over the drone footage, and the site is built to load fast.', phone: `${W}pg-mobile-390x844@2x.webp`, alt: 'ProGlide Academy on a phone: the headline and full-width buttons over drone footage' },
      { t: 'And behind it, a paid course', d: 'This was more than pages. Samuel built the paid-course experience that students use after they enroll.', sys: { h: 'After a student enrolls', items: [['The public site', 'showreel, field work and the course outline'], ['The paid course', 'the experience students use after they enroll, built by Samuel']] } },
    ],
  };
  // what one chapter shows: a screenshot, a phone screenshot, or a labelled diagram
  const chapterBody = (c, sizes = '(max-width: 899px) 92vw, 60vw') => {
    if (c.sys) return `<div class="ch-sys"><p class="ch-sys-h">${c.sys.h}</p><ol>${c.sys.items.map(([b, s]) => `<li><b>${b}</b> ${s}</li>`).join('')}</ol><p class="ch-note">Diagram, not a screenshot</p></div>`;
    if (c.phone) return `<div class="ch-phone"><img src="${c.phone}" width="780" height="1688" alt="${c.alt}" loading="lazy" decoding="async"></div>`;
    return `<div class="ch-shot"><img src="${c.img}" srcset="${c.srcset}" sizes="${sizes}" width="1600" height="1000" alt="${c.alt}" loading="lazy" decoding="async"></div>`;
  };

  /* ---------- the hero: projects on the devices, pins, the readout, the opening sweep and the switch ----------
     opts: isAfter(pin, v) decides which pins show the new site (default: the seam has passed them);
     pick / label go to compare(); leave(k, btn) and enter(k, btn) are the concept's own transition;
     sweep: { at, from, path: [[to, ms, pauseAfter]], switchFrom, switchPath, rest }. */
  function hero(opts = {}) {
    const stage = $('[data-stage]');
    if (!stage) return null;
    const cd = $('[data-cmp=d]', stage), cm = $('[data-cmp=m]', stage);
    const readout = $('[data-readout]'), caseLink = $('[data-case]'), hint = $('.hint');
    const takes = $$(opts.buttons || '[data-project]');
    const S = Object.assign({ at: 0, path: [], rest: 24, switchFrom: 100, switchPath: [[24, 900]] }, opts.sweep);
    const isAfter = opts.isAfter || ((p, v) => p.x > v);
    let key = 'if', touched = false;
    const sync = (v) => {
      const ps = PROJECTS[key].pins;
      $$('[data-pins] li', stage).forEach((li, i) => li.classList.toggle('is-after', isAfter(ps[i], v)));
      $$('li', readout).forEach((li, i) => li.classList.toggle('is-after', isAfter(ps[i], v)));
      if (opts.onSeam) opts.onSeam(v);
    };
    const touch = () => { if (!touched) { touched = true; if (hint) hint.classList.remove('show'); } };
    const seam = compare(cd, { onChange: sync, onTouch: touch, linked: [cm], pick: opts.pick, label: opts.label });
    const render = (k) => {
      const p = PROJECTS[k];
      const img = (sel, src, srcset, alt) => { const i = $(`[data-img=${sel}]`, stage); if (srcset) i.srcset = srcset; else i.removeAttribute('srcset'); i.src = src; if (alt !== undefined) i.alt = alt; return i; };
      const imgs = [img('after-d', ...p.after, p.alt[0]), img('before-d', ...p.before, p.alt[1]), img('after-m', p.afterM, ''), img('before-m', p.beforeM, '')];
      $$('[data-label=before]', stage).forEach((e) => (e.textContent = p.labels[0]));
      $$('[data-label=after]', stage).forEach((e) => (e.textContent = p.labels[1]));
      $('[data-range-label]', stage).textContent = p.range;
      $('[data-pins]', stage).innerHTML = p.pins.map((x, i) => `<li style="--x:${x.x};--y:${x.y}">${i + 1}</li>`).join('');
      if (readout) readout.innerHTML = p.pins.map((x, i) => `<li data-n="${i + 1}"><span class="ro-a">${x.a}</span><span class="ro-b">${p.was}: ${x.b}</span></li>`).join('');
      if (caseLink) { caseLink.href = p.href; caseLink.textContent = `The ${p.name} story`; }
      takes.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.project === k)));
      sync(seam.value);
      return Promise.all(imgs.map((i) => (i.decode ? i.decode().catch(() => {}) : 0)));
    };
    const sweep = async (path = S.path) => {
      touched = false;
      if (still()) { seam.set(S.rest); return; }
      for (const [v, ms, pause, ease] of path) {
        await seam.to(v, ms, ease);
        if (touched) return;
        if (pause) { await wait(pause); if (touched) return; }
      }
      if (hint) hint.classList.add('show');
    };
    // a project's pictures, fetched and decoded once; a switch starts only when they are ready (capped, so a
    // slow network never leaves the button dead), or its cells would open onto screens still loading
    const pre = {};
    const preload = (k) => pre[k] || (pre[k] = Promise.race([new Promise((r) => setTimeout(r, 2500)), Promise.all(
      [['after-d', ...PROJECTS[k].after], ['before-d', ...PROJECTS[k].before], ['after-m', PROJECTS[k].afterM], ['before-m', PROJECTS[k].beforeM]].map(([sel, src, set]) => {
        const el = $(`[data-img=${sel}]`, stage);
        if (!el || !src) return 0;
        const im = new Image(); if (el.sizes) im.sizes = el.sizes; if (set) im.srcset = set; im.src = src;
        return im.decode ? im.decode().catch(() => {}) : 0;
      }))]));
    takes.forEach((t) => ['pointerenter', 'pointerdown', 'focus'].forEach((ev) => t.addEventListener(ev, () => preload(t.dataset.project), { passive: true })));
    takes.forEach((t) => t.addEventListener('click', async () => {
      const k = t.dataset.project;
      if (k === key) return;
      key = k;
      seam.stop();
      takes.forEach((x) => x.setAttribute('aria-pressed', String(x === t)));
      await preload(k);
      if (key !== k) return; // another project was chosen meanwhile
      if (opts.leave && !still()) await opts.leave(k, t);
      await render(k);
      seam.set(still() ? S.rest : S.switchFrom);
      // a concept's enter may return a promise: the slider then glides only once its transition is over
      if (opts.enter && !still()) await opts.enter(k, t);
      if (key !== k) return;
      sweep(S.switchPath);
    }));
    render('if');
    const O = window.OPEN || { mode: 'still' };
    if (O.mode === 'full' && S.from != null) seam.set(S.from); else seam.set(S.rest);
    if (O.mode === 'full') setTimeout(() => sweep(), S.at); else setTimeout(() => { if (hint) hint.classList.add('show'); }, 600);
    // the opening was interrupted: land the comparison where it rests
    if (O.listeners) O.listeners.push(() => { seam.stop(); seam.set(S.rest); touched = true; if (hint) hint.classList.add('show'); });
    document.addEventListener('motionchange', () => { if (still()) { seam.stop(); seam.set(S.rest); } });
    return { seam, render, sweep, stage, get key() { return key; } };
  }

  /* ---------- chapters: a project's story, one screen at a time ----------
     opts: root element with [data-ch-project] buttons, [data-ch-list], [data-ch-screen], [data-ch-cap],
     [data-ch-case]; swap(el, html, dir) is the concept's own transition (default: replace). */
  function chapters(rootEl, opts = {}) {
    if (!rootEl) return null;
    const list = $('[data-ch-list]', rootEl), screenEl = $('[data-ch-screen]', rootEl), cap = $('[data-ch-cap]', rootEl), caseA = $('[data-ch-case]', rootEl);
    const projBtns = $$('[data-ch-project]', rootEl);
    let proj = 'if', idx = -1;
    const show = async (p, i, fromUser) => {
      const chs = CHAPTERS[p];
      i = (i + chs.length) % chs.length;
      const dir = p !== proj ? 1 : Math.sign(i - idx) || 1;
      const changedProj = p !== proj || !list.children.length;
      proj = p; idx = i;
      if (changedProj) {
        list.innerHTML = chs.map((c, j) => `<li><button type="button" data-ch="${j}"><span class="ch-n">${j + 1}</span><span class="ch-t">${c.t}</span></button></li>`).join('');
        $$('button', list).forEach((b) => b.addEventListener('click', () => show(proj, +b.dataset.ch, true)));
        projBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.chProject === p)));
        if (caseA) { caseA.href = PROJECTS[p].href; caseA.textContent = `The full ${PROJECTS[p].name} story`; }
      }
      $$('button', list).forEach((b, j) => { b.setAttribute('aria-current', j === i ? 'step' : 'false'); });
      const html = chapterBody(chs[i], opts.sizes);
      if (opts.swap && fromUser && !still()) await opts.swap(screenEl, html, dir, p, i); else screenEl.innerHTML = html;
      cap.innerHTML = `<b>${chs[i].t}</b> ${chs[i].d}`;
      if (opts.onShow) opts.onShow(p, i, fromUser);
    };
    projBtns.forEach((b) => b.addEventListener('click', () => { if (b.dataset.chProject !== proj) show(b.dataset.chProject, 0, true); }));
    rootEl.addEventListener('keydown', (e) => {
      if (!e.target.closest('[data-ch-list]')) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); show(proj, idx + 1, true).then(() => $$('button', list)[idx].focus()); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); show(proj, idx - 1, true).then(() => $$('button', list)[idx].focus()); }
    });
    // swipe sideways on the screen to step (vertical stays with the page)
    let sx = null, sy = 0;
    screenEl.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { sx = e.clientX; sy = e.clientY; } });
    screenEl.addEventListener('pointerup', (e) => {
      if (sx == null) return;
      const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) show(proj, idx + (dx < 0 ? 1 : -1), true);
    });
    show(opts.start || 'if', 0, false);
    return { show, get proj() { return proj; }, get idx() { return idx; } };
  }

  /* ---------- scroll scenes ----------
     Sections marked data-scene="0..n" give the light a continuous position: 2.4 means the middle of the
     page is 40% of the way from scene 2 to scene 3. The light reads it to change as you read. */
  function scenes() {
    const els = $$('[data-scene]');
    let tops = [];
    const measure = () => { tops = els.map((el) => el.getBoundingClientRect().top + scrollY); };
    measure();
    addEventListener('resize', measure);
    new ResizeObserver(measure).observe(document.body);
    return () => {
      // the reading line sits 55% down the screen, but starts at the top so the first scene begins at 0
      const y = scrollY + innerHeight * .55 * clamp(scrollY / (innerHeight * .5), 0, 1);
      for (let i = tops.length - 1; i >= 0; i--) {
        if (y >= tops[i]) {
          const next = i + 1 < tops.length ? tops[i + 1] : tops[i] + innerHeight;
          return i + clamp((y - tops[i]) / Math.max(1, next - tops[i]), 0, 1);
        }
      }
      return 0;
    };
  }

  /* ---------- small helpers ---------- */
  function magnetic(sel) {
    if (!fine.matches) return;
    $$(sel).forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        if (still()) return;
        const r = b.getBoundingClientRect();
        b.style.translate = `${((e.clientX - r.left) / r.width - .5) * 10}px ${((e.clientY - r.top) / r.height - .5) * 8}px`;
      });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });
  }
  // Sections arrive once: an element gets .in when it first comes on screen (CSS decides what that means).
  function arrive(sel = '[data-in]') {
    const els = $$(sel);
    if (still() || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    els.forEach((e) => io.observe(e));
    document.addEventListener('motionchange', () => { if (still()) els.forEach((e) => e.classList.add('in')); });
  }
  // The phone menu: one button, the list below the header.
  function menu() {
    const b = $('[data-menu]'), list = b && document.getElementById(b.getAttribute('aria-controls'));
    if (!b || !list) return;
    const set = (open) => { b.setAttribute('aria-expanded', String(open)); list.classList.toggle('open', open); };
    b.addEventListener('click', () => set(b.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && b.getAttribute('aria-expanded') === 'true') { set(false); b.focus(); } });
    $$('a', list).forEach((a) => a.addEventListener('click', () => set(false)));
  }
  /* Text asks the light for room: elements marked data-keep="0..1" (how much light may stay) are passed
     to the shader as up to n rectangles, nearest the screen first. Elements still fading in ask in
     proportion to their opacity, so no empty patch shows before the text arrives. */
  function keeps(n = 8, height = () => innerHeight) {
    const els = $$('[data-keep]');
    const R = new Float32Array(n * 4), S = new Float32Array(n); S.f1 = true;
    return () => {
      R.fill(0); S.fill(1);
      let k = 0;
      const vw = innerWidth, vh = height();
      for (const el of els) {
        if (k >= n) break;
        const r = el.getBoundingClientRect();
        if (r.bottom < -80 || r.top > vh + 80 || !r.width) continue;
        let op = 1; if (!el._shown) { for (let e = el; e && e !== document.body; e = e.parentElement) op *= +getComputedStyle(e).opacity; if (op > .999) el._shown = true; }
        if (op < .05) continue;
        R.set([r.left / vw, 1 - r.bottom / vh, r.right / vw, 1 - r.top / vh], k * 4);
        S[k] = 1 - (1 - (+el.dataset.keep || 0)) * Math.min(1, op);
        k++;
      }
      return [R, S];
    };
  }
  // The centre of an element, in shader coordinates (0–1, y up).
  const centre = (el, fx = .5, fy = .5) => { const r = el.getBoundingClientRect(); return [(r.left + r.width * fx) / innerWidth, 1 - (r.top + r.height * fy) / innerHeight]; };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // Approach a target smoothly, independent of frame rate.
  const follow = (cur, target, dt, rate = 6) => cur + (target - cur) * (1 - Math.exp(-rate * dt));

  window.L = { vh, $, $$, clamp, still, wait, fine, gl, compare, hero, chapters, PROJECTS, CHAPTERS, chapterBody, scenes, keeps, centre, magnetic, arrive, menu, hex, mix, sm, follow, setMotion };
})();
