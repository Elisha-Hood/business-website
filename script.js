(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const isStill = () => root.classList.contains('still');
  const wait = (ms) => new Promise((r) => setTimeout(r, isStill() ? 0 : ms));
  window.siteReady = true;

  /* =======================================================================
     The light
     ======================================================================= */
  const PAL = {
    home: ['#aab4ff', '#3d4dff', '#272c8f', '#ffae80'],
    if: ['#aab4ff', '#3d4dff', '#272c8f', '#ffae80'],
    pg: ['#b4e2ff', '#2f6bff', '#1d2a7a', '#ffc36b'],
    calm: ['#c9c6ff', '#6f78ff', '#2b2f8f', '#ffc2a0'],
  };
  const pagePal = document.body.dataset.palette || 'home';
  let silk = null;
  const canvas = $('canvas.silk');
  // The light starts after the first paint, so compiling the shader never holds up the content.
  const bootLight = () => {
    try { if (canvas && window.Silk) silk = window.Silk(canvas, { bg: '#f5f6fb', onLost: () => root.classList.add('no-silk'), onRestored: () => root.classList.remove('no-silk') }); } catch (e) { silk = null; }
    if (!silk) { root.classList.add('no-silk'); return; }
    silk.palette(PAL[pagePal] || PAL.home);
    $$('[data-light]').forEach((el) => silk.track(el));
    silk.still = isStill();
    // The light arrives from where you clicked on the previous page, or from behind the hero's work.
    let from = [0.78, 0.55];
    try { const o = JSON.parse(sessionStorage.getItem('from') || 'null'); if (o) from = o; sessionStorage.removeItem('from'); } catch (e) { /* storage off */ }
    silk.enter(from[0], from[1], 1700);
    silk.start();
    if (fine.matches) addEventListener('pointermove', (e) => { if (!isStill()) silk.pointer(e.clientX / innerWidth, e.clientY / innerHeight); }, { passive: true });
  };
  requestAnimationFrame(() => setTimeout(bootLight, 0));
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || a.target || a.origin !== location.origin || a.pathname === location.pathname) return;
    try { sessionStorage.setItem('from', JSON.stringify([e.clientX / innerWidth || 0.5, e.clientY / innerHeight || 0.5])); } catch (err) { /* storage off */ }
  });

  /* ---------- pause / play motion ---------- */
  const motionBtns = $$('[data-motion], [data-motion-text]');
  const setMotion = (still, save) => {
    root.classList.toggle('still', still);
    if (silk) silk.still = still;
    motionBtns.forEach((b) => {
      if (b.hasAttribute('data-motion')) { b.setAttribute('aria-pressed', String(still)); const l = $('.motion-label', b); if (l) l.textContent = still ? 'Play motion' : 'Pause motion'; }
      else b.textContent = still ? 'Play motion' : 'Pause motion';
    });
    if (save) try { localStorage.setItem('motion', still ? 'paused' : 'on'); } catch (e) { /* storage off */ }
    document.dispatchEvent(new CustomEvent('motionchange'));
  };
  motionBtns.forEach((b) => b.addEventListener('click', () => setMotion(!isStill(), true)));
  // A saved choice wins over the system setting either way; with no choice, follow the system.
  try { const m = localStorage.getItem('motion'); if (m === 'on') setMotion(false); else setMotion(isStill()); } catch (e) { setMotion(isStill()); }

  /* ---------- header: frosted once the page moves, with a silk hairline for progress ---------- */
  const top = $('.top');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    top.classList.toggle('scrolled', scrollY > 8);
    const max = document.documentElement.scrollHeight - innerHeight;
    top.style.setProperty('--prog', max > 0 ? (scrollY / max).toFixed(4) : 0);
    thread();
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* ---------- services menu: a native popover under its button ---------- */
  const svcBtn = $('.navlink'), svc = $('#svc-menu');
  if (svcBtn && svc && svc.showPopover) {
    svc.addEventListener('toggle', (e) => svcBtn.setAttribute('aria-expanded', String(e.newState === 'open')));
    svc.addEventListener('beforetoggle', (e) => {
      if (e.newState !== 'open') return;
      const r = svcBtn.getBoundingClientRect();
      svc.style.top = `${r.bottom + 8}px`;
      svc.style.left = `${clamp(r.left - 12, 12, innerWidth - 332)}px`;
    });
  }

  /* ---------- small screens: the menu ---------- */
  const nav = $('.nav'), menuBtn = $('.menu-btn');
  if (nav && menuBtn) {
    const close = (focus) => { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); if (focus) menuBtn.focus(); };
    menuBtn.addEventListener('click', () => {
      const open = !nav.classList.contains('open');
      nav.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) close(true); });
    document.addEventListener('click', (e) => { if (nav.classList.contains('open') && !nav.contains(e.target)) close(false); });
    addEventListener('resize', () => { if (innerWidth > 899) close(false); });
  }

  /* ---------- headings rise once, as they arrive ---------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('[data-rise], [data-grow]').forEach((el) => io.observe(el));
  } else $$('[data-rise], [data-grow]').forEach((el) => el.classList.add('in'));

  /* ---------- buttons lean toward the pointer ---------- */
  if (fine.matches) $$('.magnetic').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      if (isStill() || e.buttons) return;
      const r = b.getBoundingClientRect();
      b.style.translate = `${clamp((e.clientX - r.left - r.width / 2) * .18, -9, 9)}px ${clamp((e.clientY - r.top - r.height / 2) * .3, -6, 6)}px`;
    });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; });
  });

  /* ---------- the process thread draws itself as you read ---------- */
  const threadEl = $('[data-thread]');
  function thread() {
    if (!threadEl) return;
    const r = threadEl.getBoundingClientRect();
    threadEl.style.setProperty('--draw', isStill() ? 1 : clamp((innerHeight * .9 - r.top) / (innerHeight * .6), 0, 1).toFixed(3));
  }
  onScroll();

  /* =======================================================================
     Before / after. Mouse drags anywhere on the screen; touch moves it only on a mostly
     sideways drag (pan-y keeps vertical swipes scrolling); a tap jumps; the range input
     underneath gives keyboard and screen-reader control.
     ======================================================================= */
  function compare(el, { onChange = () => {}, onTouch = () => {}, linked = [] } = {}) {
    const range = $('.cmp-range', el);
    let v = parseFloat(getComputedStyle(el).getPropertyValue('--p')) || 50, anim = 0;
    const set = (n, fromRange) => {
      v = clamp(n, 0, 100);
      [el, ...linked].forEach((x) => x.style.setProperty('--p', v.toFixed(2)));
      if (range && !fromRange) range.value = Math.round(v);
      if (range) range.setAttribute('aria-valuetext', `${Math.round(100 - v)}% showing the new site`);
      onChange(v);
    };
    const stop = () => { cancelAnimationFrame(anim); anim = 0; };
    const to = (n, ms = 700) => new Promise((done) => {
      stop();
      if (isStill() || ms <= 0) { set(n); return done(); }
      const a = v, t0 = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - t0) / ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        set(a + (n - a) * e);
        if (k < 1) anim = requestAnimationFrame(step); else { anim = 0; done(); }
      };
      anim = requestAnimationFrame(step);
    });
    if (range) range.addEventListener('input', () => { stop(); onTouch(); set(+range.value, true); });
    [el, ...linked].forEach((surface) => {
      let id = null, sx = 0, sy = 0, drag = false;
      const at = (e) => { const r = surface.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * 100; };
      const begin = () => { drag = true; stop(); onTouch(); surface.setPointerCapture(id); el.classList.add('dragging'); };
      surface.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        id = e.pointerId; sx = e.clientX; sy = e.clientY; drag = false;
        if (e.pointerType === 'mouse') { begin(); set(at(e)); e.preventDefault(); }
      });
      surface.addEventListener('pointermove', (e) => {
        if (e.pointerId !== id) return;
        if (!drag) {
          const dx = Math.abs(e.clientX - sx), dy = Math.abs(e.clientY - sy);
          if (dy > 10 && dy > dx) { id = null; return; }
          if (dx > 6 && dx > dy) begin(); else return;
        }
        set(at(e));
      });
      const end = (e) => {
        if (e.pointerId !== id) return;
        if (!drag && e.type === 'pointerup') { onTouch(); to(at(e), 420); }
        id = null; drag = false; el.classList.remove('dragging');
      };
      surface.addEventListener('pointerup', end);
      surface.addEventListener('pointercancel', end);
    });
    set(v);
    return { set, to, stop, get value() { return v; } };
  }

  /* =======================================================================
     Hero: two real projects on a laptop and a phone
     ======================================================================= */
  const W = 'assets/work/';
  const PROJECTS = {
    if: {
      name: 'Impressive Finishes', href: 'impressive-finishes.html',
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
      name: 'ProGlide Academy', href: 'proglide-academy.html',
      after: [W + 'pg-desktop-1440x900.webp', `${W}pg-desktop-720x450.webp 720w, ${W}pg-desktop-1440x900.webp 1440w`],
      before: [W + 'pg-plan-desktop.svg', ''],
      afterM: W + 'pg-mobile-360w.webp', beforeM: W + 'pg-plan-mobile.svg',
      alt: ['ProGlide Academy’s homepage as built: drone footage behind a camera-viewfinder overlay and the headline “Earn your wings. Fly for a living.”',
        'An illustrated layout sketch of the ProGlide homepage, drawn for this site rather than a screenshot.'],
      labels: ['Sketch · illustration', 'As built'], was: 'The plan',
      range: 'Compare a layout sketch with the finished ProGlide Academy homepage. Left arrow shows more of the sketch, right arrow more of the finished site.',
      pins: [
        { x: 66, y: 46, b: 'Open on the instructor’s own footage', a: 'His showreel plays behind a viewfinder overlay' },
        { x: 22, y: 34, b: 'One line a student will remember', a: '“Earn your wings. Fly for a living.”' },
        { x: 11, y: 95, b: 'Details that fit the subject', a: 'Flight readouts and a scroll altimeter to 400 ft' },
      ],
    },
  };

  const stage = $('[data-stage]');
  if (stage) {
    const cam = $('[data-cam]', stage);
    const cd = $('[data-cmp=d]', stage), cm = $('[data-cmp=m]', stage);
    const readout = $('[data-readout]'), caseLink = $('[data-case]'), hint = $('.stage-hint', stage);
    const takes = $$('.takes button');
    let key = 'if', touched = false;
    const pinEls = () => $$('[data-pins] li', stage);
    const sync = (v) => {
      // a pin shows the new site once the seam has passed it
      const ps = PROJECTS[key].pins;
      pinEls().forEach((li, i) => li.classList.toggle('is-after', ps[i].x > v));
      $$('li', readout).forEach((li, i) => {
        li.classList.toggle('is-after', ps[i].x > v);
        li.classList.toggle('is-near', Math.abs(ps[i].x - v) < 9);
      });
      pinEls().forEach((li, i) => li.classList.toggle('is-near', Math.abs(ps[i].x - v) < 9));
    };
    const touch = () => { if (!touched) { touched = true; hint.classList.remove('show'); } };
    const seam = compare(cd, { onChange: sync, onTouch: touch, linked: [cm] });
    const render = (k) => {
      const p = PROJECTS[k];
      const img = (sel, src, srcset, alt) => { const i = $(`[data-img=${sel}]`, stage); if (srcset) i.srcset = srcset; else i.removeAttribute('srcset'); i.src = src; if (alt !== undefined) i.alt = alt; return i; };
      const imgs = [img('after-d', ...p.after, p.alt[0]), img('before-d', ...p.before, p.alt[1]), img('after-m', p.afterM, ''), img('before-m', p.beforeM, '')];
      $('[data-label=before]', stage).textContent = p.labels[0];
      $('[data-label=after]', stage).textContent = p.labels[1];
      $('[data-range-label]', stage).textContent = p.range;
      $('[data-pins]', stage).innerHTML = p.pins.map((x, i) => `<li style="--x:${x.x};--y:${x.y}">${i + 1}</li>`).join('');
      readout.innerHTML = p.pins.map((x, i) => `<li data-n="${i + 1}">${x.a}<span class="was">${p.was}: ${x.b}</span></li>`).join('');
      caseLink.href = p.href;
      caseLink.textContent = `The ${p.name} story`;
      takes.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.project === k)));
      sync(seam.value);
      return Promise.all(imgs.map((i) => (i.decode ? i.decode().catch(() => {}) : 0)));
    };
    // The opening sweep: the old site slides across, then the new one takes the screen.
    // A page can choreograph its own opening (the hero lab does): window.heroSweep = { at, from, rest, path: [[to, ms, pauseAfter]] }.
    const SW = Object.assign({ at: 900, rest: 58, path: [[96, 900, 180], [30, 1100], [52, 700]] }, window.heroSweep);
    const sweep = async (path = SW.path) => {
      touched = false;
      if (isStill()) { seam.set(SW.rest); return; }
      for (const [v, ms, pause] of path) {
        await seam.to(v, ms);
        if (touched) return;
        if (pause) { await wait(pause); if (touched) return; }
      }
      hint.classList.add('show');
    };
    takes.forEach((t) => t.addEventListener('click', async () => {
      const k = t.dataset.project;
      if (k === key) return;
      key = k;
      seam.stop();
      const r = t.getBoundingClientRect();
      if (silk) silk.palette(PAL[k], [(r.left + r.width / 2) / innerWidth, (r.top + r.height / 2) / innerHeight]);
      takes.forEach((x) => x.setAttribute('aria-pressed', String(x === t)));
      if (!isStill()) { cam.classList.remove('cut-in'); cam.classList.add('cut-out'); await wait(300); }
      await render(k);
      seam.set(isStill() ? SW.rest : 96);
      cam.classList.remove('cut-out');
      if (!isStill()) { void cam.offsetWidth; cam.classList.add('cut-in'); }
      if (reel && !reelEl.dataset.reelOnly) reel.show(k, 0);
      sweep(SW.switch);
    }));

    // The set turns toward the pointer, and the glass catches the light.
    if (fine.matches) {
      const hero = stage.closest('.hero');
      let raf = 0;
      hero.addEventListener('pointermove', (e) => {
        if (raf || isStill()) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const r = hero.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
          cam.style.setProperty('--ry', `${(-14 + px * 9).toFixed(2)}deg`);
          cam.style.setProperty('--rx', `${(5 - py * 6).toFixed(2)}deg`);
          stage.style.setProperty('--gx', (30 + px * 80).toFixed(1));
        });
      });
      hero.addEventListener('pointerleave', () => { cam.style.removeProperty('--ry'); cam.style.removeProperty('--rx'); });
    }

    if (SW.from != null && !isStill()) seam.set(SW.from);
    render('if');
    // Everything is visible from the first frame; the motion only adds to it.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.body.classList.add('go');
      setTimeout(sweep, isStill() ? 0 : SW.at);
    }));
    document.addEventListener('motionchange', () => { if (isStill()) { seam.stop(); seam.set(SW.rest); } });
  } else document.body.classList.add('go');

  /* =======================================================================
     The work, in chapters: one plate that changes as you step through
     ======================================================================= */
  const shot = (name, alt) => ({ img: `${W}${name}-1600.webp`, srcset: `${W}${name}-960.webp 960w, ${W}${name}-1600.webp 1600w`, alt });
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
  const reelEl = $('[data-reel]');
  let reel = null;
  if (reelEl) {
    const plate = $('[data-plate]', reelEl), cap = $('[data-plate-cap]', reelEl), count = $('[data-count]', reelEl);
    const list = $('[data-chapters]', reelEl), caseA = $('[data-reel-case]', reelEl);
    let proj = 'if', idx = -1;
    const body = (c) => {
      if (c.sys) return `<div class="p-sys"><h4>${c.sys.h}</h4><ol>${c.sys.items.map(([b, s]) => `<li><b>${b}</b>${s}</li>`).join('')}</ol><span class="p-note">Diagram, not a screenshot</span></div>`;
      if (c.phone) return `<div class="p-phone"><img src="${c.phone}" width="780" height="1688" alt="${c.alt}" loading="lazy" decoding="async"></div>`;
      return `<div><img src="${c.img}" srcset="${c.srcset}" sizes="(max-width: 899px) 92vw, 60vw" width="1600" height="1000" alt="${c.alt}" loading="lazy" decoding="async"></div>`;
    };
    const show = async (p, i, fromUser, origin) => {
      const chs = CHAPTERS[p];
      i = (i + chs.length) % chs.length;
      if (p === proj && i === idx) return;
      const switched = p !== proj;
      proj = p; idx = i;
      $$('[data-reel-project]', reelEl).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.reelProject === p)));
      if (switched || !list.children.length) {
        list.innerHTML = chs.map((c, j) => `<li><button type="button" data-ch="${j}" aria-pressed="false">${c.t}</button></li>`).join('');
        if (caseA) { caseA.href = PROJECTS[p].href; caseA.textContent = `The full ${PROJECTS[p].name} story`; }
        if (fromUser && silk) { const r = reelEl.getBoundingClientRect(); silk.palette(PAL[p], [(r.left + r.width * .65) / innerWidth, (r.top + r.height * .4) / innerHeight]); }
      }
      $$('[data-ch]', list).forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      // phones show the chapters as a sideways strip: keep the current one in view without moving the page
      const on = list.children[i]; if (fromUser && on && list.scrollWidth > list.clientWidth) list.scrollTo({ left: list.scrollLeft + on.getBoundingClientRect().left - list.getBoundingClientRect().left - 16, behavior: isStill() ? 'auto' : 'smooth' });
      const c = chs[i];
      const next = document.createElement('div');
      next.innerHTML = body(c);
      const el = next.firstElementChild;
      const im = $('img', el);
      // the first plate loads lazily; once someone steps through, the next image loads now and swaps in when ready
      if (im && fromUser) { im.loading = 'eager'; if (im.decode) await im.decode().catch(() => {}); }
      const old = [...plate.children];
      if (!isStill() && old.length) {
        if (origin) { el.style.setProperty('--ox', origin[0]); el.style.setProperty('--oy', origin[1]); }
        el.classList.add('enter');
        old.forEach((o) => o.classList.add('leave'));
        setTimeout(() => old.forEach((o) => o.remove()), 900);
      } else old.forEach((o) => o.remove());
      plate.append(el);
      cap.innerHTML = `<b>${c.t}</b><span>${c.d}</span>`;
      count.textContent = `${i + 1} of ${chs.length}`;
    };
    reelEl.addEventListener('click', (e) => {
      const pb = e.target.closest('[data-reel-project]'), cb = e.target.closest('[data-ch]'), sb = e.target.closest('[data-step]');
      if (pb) show(pb.dataset.reelProject, 0, true);
      else if (cb) show(proj, +cb.dataset.ch, true, ['20%', '50%']);
      else if (sb) show(proj, idx + +sb.dataset.step, true, [+sb.dataset.step > 0 ? '100%' : '0%', '50%']);
    });
    // swipe the plate on touch screens
    let sx = null;
    plate.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    plate.addEventListener('touchend', (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) show(proj, idx + (dx < 0 ? 1 : -1), true, [dx < 0 ? '100%' : '0%', '50%']); }, { passive: true });
    show(reelEl.dataset.reelOnly || 'if', 0, false);
    reel = { show: (p, i) => show(p, i, false) };
  }

  /* ---------- case-study comparisons: one gentle sweep the first time they're seen ---------- */
  $$('.cmp[data-sweep]').forEach((el) => {
    let t = false;
    const c = compare(el, { onTouch: () => { t = true; } });
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(async ([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      if (isStill()) return;
      await wait(250);
      if (!t) await c.to(82, 900);
      if (!t) await c.to(40, 1000);
      if (!t) await c.to(50, 500);
    }, { threshold: .55 });
    io.observe(el);
  });

  /* ---------- review field anywhere: hand the address to the contact page ---------- */
  $$('form.ask').forEach((f) => f.addEventListener('submit', () => { const i = $('input[name=website]', f); if (i) i.value = i.value.trim(); }));

  /* =======================================================================
     Contact form. Delivery is only attempted when the build sets data-endpoint
     (see site.config.json). Without it the form says plainly that nothing was sent.
     ======================================================================= */
  const form = $('#contact-form');
  if (form) {
    const intentOf = () => ($('input[name="intent"]:checked', form) || {}).value || 'review';
    const label = () => { const l = $('.btn-label', form); return (l && l.dataset[intentOf() === 'project' ? 'labelProject' : 'labelReview']) || 'Send my request'; };
    const applyIntent = () => { root.dataset.intent = intentOf(); if (!form.classList.contains('is-loading')) $('.btn-label', form).textContent = label(); };
    const q = new URLSearchParams(location.search);
    const pre = q.get('intent') && $(`input[name="intent"][value="${q.get('intent') === 'project' ? 'project' : 'review'}"]`, form);
    if (pre) pre.checked = true;
    const site = q.get('website');
    if (site && form.website && !form.website.value) form.website.value = site.slice(0, 200);
    form.addEventListener('change', (e) => { if (e.target.name === 'intent') applyIntent(); });
    applyIntent();
    const status = $('.form-status', form), submit = $('button[type="submit"]', form);
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const URL_RE = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i;
    const rules = {
      name: (v) => (!v ? 'Please enter your name.' : v.length > 100 ? 'Please keep your name under 100 characters.' : ''),
      email: (v) => (!v ? 'Please enter your email address so we can reply.' : !EMAIL_RE.test(v) ? 'That email address doesn’t look complete. Please check it.' : ''),
      business: (v) => (v.length > 120 ? 'Please keep this under 120 characters.' : ''),
      website: (v) => (v && !URL_RE.test(v) ? 'Please enter a web address like yourbusiness.com, or leave it blank.' : ''),
      message: (v) => (v.length > 2000 ? `Please shorten this to 2,000 characters (currently ${v.length}).` : ''),
    };
    const check = (f) => {
      const rule = rules[f.name];
      if (!rule) return '';
      const msg = rule(f.value.trim());
      f.setAttribute('aria-invalid', msg ? 'true' : 'false');
      const err = $(`#${f.id}-error`);
      if (err) err.textContent = msg;
      return msg;
    };
    const setStatus = (msg, kind) => { status.textContent = msg; status.className = `form-status${kind ? ' is-' + kind : ''}`; };
    const setLoading = (on) => {
      submit.disabled = on;
      form.classList.toggle('is-loading', on);
      form.setAttribute('aria-busy', String(on));
      $('.btn-label', submit).textContent = on ? 'Sending…' : label();
    };
    form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') check(e.target); });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (form.classList.contains('is-loading')) return;
      const bad = $$('input, textarea', form).filter((f) => rules[f.name] && check(f));
      if (bad.length) {
        setStatus(bad.length === 1 ? 'Please fix the highlighted field.' : `Please fix the ${bad.length} highlighted fields.`, 'error');
        bad[0].focus();
        return;
      }
      if ($('.hp input', form).value) { setStatus('', ''); return; } // spam trap
      const endpoint = (form.dataset.endpoint || '').trim();
      if (!endpoint) { setStatus('Your entries look good, but this form isn’t connected to an inbox yet, so nothing was sent.', 'info'); return; }
      setLoading(true);
      setStatus('Sending your request…', '');
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 15000);
      try {
        const res = await fetch(endpoint, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form), signal: ctl.signal });
        let data = null;
        try { data = await res.json(); } catch (err) { /* a non-JSON reply counts as failure */ }
        if (res.ok && data && data.ok === true) {
          const done = document.createElement('div');
          done.className = 'form-success';
          done.tabIndex = -1;
          done.innerHTML = '<h2>Thanks, your request was received.</h2><p>We’ll reply to the email address you gave us. If you don’t see a reply, please check your spam folder.</p>';
          form.replaceChildren(done);
          done.focus();
          return;
        }
        const detail = data && Array.isArray(data.errors) && data.errors[0] && data.errors[0].message;
        setStatus(`Sorry, your request wasn’t accepted${detail ? ` (${detail})` : ''}. Your details are still here, so you can try again.`, 'error');
      } catch (err) {
        setStatus(err.name === 'AbortError'
          ? 'This is taking too long and we couldn’t confirm your request was received. Please try again in a moment.'
          : 'We couldn’t reach the form service, so your request was not sent. Please check your connection and try again.', 'error');
      } finally {
        clearTimeout(timer);
        if (form.isConnected && $('button', form)) setLoading(false);
      }
    });
  }
})();
