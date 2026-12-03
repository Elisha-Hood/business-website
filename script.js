(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  window.siteReady = true;

  /* ---------- year ---------- */
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ---------- header: solid once the page moves ---------- */
  const header = $('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 12);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- services menu: native popover, placed under its button on wide screens ---------- */
  $$('[popovertarget]').forEach((btn) => {
    const pop = document.getElementById(btn.getAttribute('popovertarget'));
    if (!pop) return;
    pop.addEventListener('beforetoggle', (e) => {
      if (e.newState === 'open' && btn.closest('.nav')) {
        const r = btn.getBoundingClientRect();
        pop.style.left = `${Math.max(12, Math.min(r.left - 10, innerWidth - pop.offsetWidth - 12))}px`;
      } else if (e.newState === 'open') pop.style.left = '';
      $$(`[popovertarget="${pop.id}"]`).forEach((b) => b.setAttribute('aria-expanded', String(e.newState === 'open')));
    });
  });

  /* ---------- tween helper (cancellable) ---------- */
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function tween(from, to, ms, onStep) {
    let raf, start, stopped = false;
    const p = new Promise((resolve) => {
      if (reduce.matches || ms <= 0) { onStep(to); resolve(); return; }
      const step = (now) => {
        if (stopped) return resolve();
        start ??= now;
        const t = Math.min(1, (now - start) / ms);
        onStep(from + (to - from) * easeInOut(t));
        if (t < 1) raf = requestAnimationFrame(step); else resolve();
      };
      raf = requestAnimationFrame(step);
    });
    p.stop = () => { stopped = true; cancelAnimationFrame(raf); };
    return p;
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce.matches ? 0 : ms));

  /* =======================================================================
     Seam: the shared before/after divider.
     Mouse drags anywhere on a screen; touch only moves it on a mostly-horizontal drag
     (screens use touch-action: pan-y, so vertical swipes still scroll the page);
     a tap jumps it; the hidden range input gives keyboard and screen-reader control.
     ======================================================================= */
  function makeSeam(root, { onChange = () => {}, onInteract = () => {} } = {}) {
    const range = $('input[type="range"]', root);
    let value = 50;
    let anim = null;
    const set = (v, fromRange) => {
      value = clamp(v, 0, 100);
      root.style.setProperty('--seam', `${value}%`);
      // a label only shows while its side is actually on screen
      root.classList.toggle('no-after', value < 10);
      root.classList.toggle('no-before', value > 90);
      if (range && !fromRange) range.value = String(Math.round(value));
      if (range) range.setAttribute('aria-valuetext', `${Math.round(value)}% showing the new site`);
      onChange(value);
    };
    const stopAnim = () => { if (anim) { anim.stop(); anim = null; } };
    const animateTo = (v, ms = 700) => { stopAnim(); anim = tween(value, v, ms, set); return anim; };
    const fromEvent = (e, el) => {
      const r = el.getBoundingClientRect();
      return ((e.clientX - r.left) / r.width) * 100;
    };

    if (range) range.addEventListener('input', () => { stopAnim(); onInteract(); set(Number(range.value), true); });

    $$('.screen', root).forEach((screen) => {
      let id = null, sx = 0, sy = 0, dragging = false;
      screen.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        id = e.pointerId; sx = e.clientX; sy = e.clientY;
        dragging = e.pointerType === 'mouse';
        if (dragging) { stopAnim(); onInteract(); screen.setPointerCapture(id); root.classList.add('is-dragging'); set(fromEvent(e, screen)); e.preventDefault(); }
      });
      screen.addEventListener('pointermove', (e) => {
        if (e.pointerId !== id) return;
        if (!dragging) {
          const dx = Math.abs(e.clientX - sx), dy = Math.abs(e.clientY - sy);
          if (dy > 10 && dy > dx) { id = null; return; }       // a scroll, let it go
          if (dx > 6 && dx > dy) { dragging = true; stopAnim(); onInteract(); screen.setPointerCapture(id); root.classList.add('is-dragging'); }
        }
        if (dragging) set(fromEvent(e, screen));
      });
      const end = (e) => {
        if (e.pointerId !== id) return;
        if (!dragging && e.type === 'pointerup') { onInteract(); animateTo(fromEvent(e, screen), 450); }
        id = null; dragging = false; root.classList.remove('is-dragging');
      };
      screen.addEventListener('pointerup', end);
      screen.addEventListener('pointercancel', end);
    });

    set(value);
    return { set, animateTo, stopAnim, get value() { return value; } };
  }

  /* =======================================================================
     HERO — two real projects, transformed in front of you
     ======================================================================= */
  const W = 'assets/work/';
  const PROJECTS = {
    if: {
      url: 'impressivefinishes.com',
      before: { src: W + 'if-before-desktop-1440x900.webp', srcset: `${W}if-before-desktop-720x450.webp 720w, ${W}if-before-desktop-1440x900.webp 1440w` },
      after: { src: W + 'if-live-home-desktop-1600.webp', srcset: `${W}if-live-home-desktop-960.webp 960w, ${W}if-live-home-desktop-1600.webp 1600w, ${W}if-live-home-desktop-2400.webp 2400w` },
      phoneBefore: W + 'if-before-mobile-390x844@2x.webp',
      phoneAfter: W + 'if-live-home-mobile-390x844@2x.webp',
      tags: ['After · live site', 'Before · old site'],
      alt: ['Impressive Finishes’ redesigned homepage', 'Impressive Finishes’ previous WordPress homepage'],
      pins: [
        { x: 73, y: 15, align: 'left', b: 'No phone number on the first screen', a: 'Phone number and “Free Estimate” in the header' },
        { x: 7, y: 36, b: 'Headline in a see-through panel over a photo', a: 'Says what they do, where, and since when' },
        { x: 46, y: 93, b: '“Fully Liscensed & Insured,” misspelled, mid-paragraph', a: 'Credentials in a strip you can scan' },
      ],
      phonePins: [
        { x: 64, y: 12, b: 'No phone number on the first screen', a: 'Tap-to-call button in the header' },
        { x: 50, y: 37, b: 'Headline in a see-through panel over a photo', a: 'Real house photo, then a clear headline' },
        { x: 62, y: 86, b: 'One generic “Contact Us Today” button', a: 'Call, Text and Free Estimate stay in reach on every page' },
      ],
      href: 'impressive-finishes.html',
      cta: 'Read the Impressive Finishes story',
    },
    pg: {
      url: 'ProGlide Academy · new build',
      before: { src: W + 'pg-plan-desktop.svg', srcset: '' },
      after: { src: W + 'pg-desktop-1440x900.webp', srcset: `${W}pg-desktop-720x450.webp 720w, ${W}pg-desktop-1440x900.webp 1440w` },
      phoneBefore: W + 'pg-plan-mobile.svg',
      phoneAfter: W + 'pg-mobile-390x844@2x.webp',
      tags: ['Built · new site', 'Sketch · illustration'],
      alt: ['ProGlide Academy’s homepage as built', 'An illustrated layout sketch of the ProGlide homepage'],
      pins: [
        { x: 66, y: 46, align: 'left', b: 'Open on the instructor’s own footage', a: 'His showreel plays behind a viewfinder overlay' },
        { x: 22, y: 34, b: 'One line a student will remember', a: '“Earn your wings. Fly for a living.”' },
        { x: 11, y: 95, b: 'Details that fit the subject', a: 'Flight readouts and a scroll altimeter to 400 ft' },
      ],
      phonePins: [
        { x: 50, y: 13, b: 'Keep the viewfinder on a small screen', a: 'REC and battery readouts frame the footage' },
        { x: 40, y: 45, b: 'One line a student will remember', a: '“Earn your wings. Fly for a living.”' },
        { x: 50, y: 76, b: 'Buttons sized for thumbs', a: 'Full-width buttons stacked over the footage' },
      ],
      href: 'proglide-academy.html',
      cta: 'Read the ProGlide Academy story',
    },
  };

  const stage = $('.stage');
  if (stage) {
    const hero = stage.closest('.hero');
    const rig = $('.rig', stage);
    const notes = $('.stage-notes');
    const caseLink = $('.stage-case');
    const tabs = $$('.stage-tabs button');
    let current = 'if';
    let interacted = false;
    let follow = null;

    const pinHTML = (p, i) => `<div class="pin" style="--x:${p.x}%;--y:${p.y}%" data-x="${p.x}" data-i="${i}"><span class="pin-dot">${i + 1}</span></div>`;
    // One live caption under the browser explains the pin nearest the seam, so nothing sits on top of the work.
    const readout = $('.stage-readout');
    let readKey = '';

    const render = (key) => {
      const p = PROJECTS[key];
      const b = $('.browser', stage), ph = $('.phone', stage);
      const setImg = (img, src, srcset, alt) => { if (srcset) img.srcset = srcset; else img.removeAttribute('srcset'); img.src = src; img.alt = alt; };
      setImg($('.before', b), p.before.src, p.before.srcset, p.alt[1]);
      setImg($('.after', b), p.after.src, p.after.srcset, p.alt[0]);
      setImg($('.before', ph), p.phoneBefore, '', '');
      setImg($('.after', ph), p.phoneAfter, '', '');
      $('.url', b).textContent = p.url;
      $$('.tag-after', stage).forEach((t) => { t.textContent = p.tags[0]; });
      $$('.tag-before', stage).forEach((t) => { t.textContent = p.tags[1]; });
      $('.pins', b).innerHTML = p.pins.map(pinHTML).join('');
      $('.pins', ph).innerHTML = p.phonePins.map(pinHTML).join('');
      readKey = '';
      if (notes) {
        notes.innerHTML = p.phonePins.map((x, i) => `
          <li data-x="${x.x}"><span class="n" aria-hidden="true">${i + 1}</span>
            <span><span class="b" aria-hidden="true"><small>Before</small>${x.b}</span><span class="a" aria-hidden="true"><small>After</small>${x.a}</span>
            <span class="sr-only">Before: ${x.b}. After: ${x.a}.</span></span></li>`).join('');
      }
      if (caseLink) { caseLink.href = p.href; caseLink.firstChild.textContent = p.cta; }
      tabs.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.project === key)));
      return Promise.all($$('img', rig).map((img) => (img.decode ? img.decode().catch(() => {}) : null)));
    };

    const updatePins = (v) => {
      $$('.pin, .stage-notes li', stage.parentElement).forEach((el) => el.classList.toggle('is-after', v > Number(el.dataset.x)));
      if (!readout || !interacted) return;
      const pins = PROJECTS[current].pins;
      let i = 0;
      pins.forEach((p, j) => { if (Math.abs(p.x - v) < Math.abs(pins[i].x - v)) i = j; });
      const after = v > pins[i].x;
      const key = `${current}${i}${after}`;
      if (key === readKey) return;
      readKey = key;
      $$('.browser .pin', stage).forEach((el) => el.classList.toggle('is-active', Number(el.dataset.i) === i));
      readout.innerHTML = `<span class="n">${i + 1}</span><small>${after ? 'After' : 'Before'}</small><span class="t">${after ? pins[i].a : pins[i].b}</span>`;
      readout.classList.toggle('is-after', after);
      readout.classList.add('is-live');
      if (!reduce.matches) readout.lastChild.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.23, 1, .32, 1)' });
    };

    const seam = makeSeam(stage, {
      onChange: updatePins,
      onInteract: () => { interacted = true; stage.classList.remove('hint'); if (follow) follow.cancel(); },
    });

    const intro = async () => {
      stage.classList.remove('hint');
      if (reduce.matches) { seam.set(58); return; }
      seam.set(2);
      await wait(500);
      if (interacted) return;
      await seam.animateTo(100, 1500);
      if (interacted) return;
      await wait(260);
      if (interacted) return;
      await seam.animateTo(56, 950);
      if (!interacted) stage.classList.add('hint');
    };

    tabs.forEach((t) => t.addEventListener('click', async () => {
      const key = t.dataset.project;
      if (key === current) return;
      current = key;
      interacted = false;
      seam.stopAnim();
      rig.classList.add('is-swapping');
      if (readout) readout.classList.remove('is-live', 'is-after');
      await wait(280);
      await render(key);
      seam.set(2);
      rig.classList.remove('is-swapping');
      await wait(300);
      intro();
    }));

    // Desktop: the seam follows the pointer with a little lag, and the rig tilts toward it.
    if (finePointer.matches) {
      let tx = null, raf = 0, tilt = 0;
      follow = { cancel() {} };
      const loop = () => {
        raf = 0;
        if (tx == null || stage.classList.contains('is-dragging')) return;
        const next = seam.value + (tx - seam.value) * 0.16;
        seam.set(Math.abs(tx - next) < 0.05 ? tx : next);
        if (Math.abs(tx - seam.value) > 0.05) raf = requestAnimationFrame(loop);
      };
      $$('.screen', stage).forEach((screen) => screen.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse' || e.buttons) return;
        const r = screen.getBoundingClientRect();
        tx = clamp(((e.clientX - r.left) / r.width) * 100, 0, 100);
        if (!interacted) { interacted = true; seam.stopAnim(); stage.classList.remove('hint'); }
        if (!raf) raf = requestAnimationFrame(loop);
      }));
      stage.addEventListener('pointerleave', () => { tx = null; });

      if (!reduce.matches && hero) {
        // the rig flattens while the pointer is on a screen, so the work is legible while you compare
        $$('.screen', stage).forEach((s) => {
          s.addEventListener('pointerenter', () => stage.classList.add('is-engaged'));
          s.addEventListener('pointerleave', () => stage.classList.remove('is-engaged'));
        });
        const glow = $('.hero-glow', hero);
        hero.addEventListener('pointermove', (e) => {
          if (tilt) return;
          tilt = requestAnimationFrame(() => {
            tilt = 0;
            const r = hero.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
            rig.style.setProperty('--ry', `${(-6 + (px - 0.5) * 5).toFixed(2)}deg`);
            rig.style.setProperty('--rx', `${(3 - (py - 0.5) * 4).toFixed(2)}deg`);
            // moved with a transform on its own layer: no full-hero gradient repaint per frame
            if (glow) glow.style.transform = `translate(${Math.round(e.clientX - r.left)}px, ${Math.round(e.clientY - r.top)}px)`;
          });
        });
        hero.addEventListener('pointerleave', () => { rig.style.removeProperty('--ry'); rig.style.removeProperty('--rx'); });
      }
    }

    render('if').then(() => {
      if (!reduce.matches) seam.set(2);   // open on the old site, so the first thing that moves is the change
      requestAnimationFrame(() => {
        hero.classList.add('is-ready');
        setTimeout(intro, reduce.matches ? 0 : 700);
      });
    });
  } else {
    const hero = $('.hero');
    if (hero) hero.classList.add('is-ready');
  }

  /* ---------- case study comparisons: a short nudge the first time they're seen ---------- */
  $$('.compare').forEach((root) => {
    let touched = false;
    const seam = makeSeam(root, { onInteract: () => { touched = true; } });
    if (reduce.matches || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(async ([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      await wait(300);
      if (!touched) await seam.animateTo(78, 900);
      if (!touched) await seam.animateTo(50, 900);
    }, { threshold: 0.6 });
    io.observe(root);
  });

  /* ---------- scrollytelling: the sticky screen follows the chapter in view ---------- */
  $$('.story').forEach((story) => {
    const figs = $$('.story-screen figure', story);
    const steps = $$('.story-step', story);
    const count = $('.story-count', story);
    if (!figs.length || !('IntersectionObserver' in window)) return;
    const show = (step) => {
      const i = Number(step.dataset.fig ?? steps.indexOf(step));
      figs.forEach((f, j) => f.classList.toggle('is-active', j === i));
      steps.forEach((s) => s.classList.toggle('is-active', s === step));
      if (count) {
        const n = steps.indexOf(step) + 1;
        $('b', count).textContent = String(n).padStart(2, '0');
        $('.lbl', count).textContent = (figs[i] && $('figcaption', figs[i]) || {}).textContent || '';
        count.style.setProperty('--p', (n / steps.length).toFixed(3));
      }
    };
    show(steps[0]);
    // the sticky screens sit stacked behind the visible one, so lazy loading would leave a chapter blank when it arrives:
    // fetch them all as the story approaches
    const near = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      near.disconnect();
      $$('.story-screen img', story).forEach((img) => { img.loading = 'eager'; });
    }, { rootMargin: '100% 0px' });
    near.observe(story);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) show(en.target); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach((s) => io.observe(s));
  });

  /* ---------- illustrations that play once, when they come into view ---------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: 0.35 });
    $$('[data-inview]').forEach((el) => io.observe(el));

    // text and blocks: played once as they enter (a little before the fold, so nothing is caught mid-fade)
    const reveal = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); reveal.unobserve(en.target); }
    }), { rootMargin: '0px 0px -6% 0px' });
    $$('[data-reveal]').forEach((el) => reveal.observe(el));

    // ambient motion (the hero's sun and floating devices, the closing sun) rests while offscreen
    const rest = new IntersectionObserver((entries) => entries.forEach((en) => en.target.classList.toggle('is-paused', !en.isIntersecting)));
    $$('.hero, .cta').forEach((el) => rest.observe(el));
  } else {
    $$('[data-inview], [data-reveal]').forEach((el) => el.classList.add('in'));
  }

  /* ---------- buttons lean toward the pointer, a little ---------- */
  if (finePointer.matches && !reduce.matches) {
    const cap = (v, m) => Math.max(-m, Math.min(m, v));
    $$('.btn:not([type="submit"])').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        if (e.buttons) return;
        const r = btn.getBoundingClientRect();
        btn.style.translate = `${cap((e.clientX - r.left - r.width / 2) * 0.12, 6)}px ${cap((e.clientY - r.top - r.height / 2) * 0.22, 4)}px`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.translate = ''; });
    });
  }

  /* ---------- annotated screenshots: hovering a note lights its pin ---------- */
  $$('[data-annotated]').forEach((wrap) => {
    const pins = $$('.pin', wrap);
    $$('.annotated-list li', wrap).forEach((li, i) => {
      const on = () => pins.forEach((p, j) => p.classList.toggle('is-active', i === j));
      const off = () => pins.forEach((p) => p.classList.remove('is-active'));
      li.addEventListener('pointerenter', on);
      li.addEventListener('pointerleave', off);
      li.addEventListener('focusin', on);
      li.addEventListener('focusout', off);
    });
  });

  /* ---------- contact form ---------- */
  // Delivery is only attempted when the build sets data-endpoint (see site.config.json).
  // Without it the form runs in a clearly labelled preview mode and never claims anything was sent.
  const form = $('#contact-form');
  if (form) {
    const label = () => {
      const intent = ($('input[name="intent"]:checked', form) || {}).value || 'review';
      const l = $('.btn-label', form);
      return (l && l.dataset[intent === 'project' ? 'labelProject' : 'labelReview']) || 'Send my request';
    };
    const applyIntent = () => {
      const intent = ($('input[name="intent"]:checked', form) || {}).value || 'review';
      document.documentElement.dataset.intent = intent;
      if (!form.classList.contains('is-loading')) $('.btn-label', form).textContent = label();
    };
    const wanted = new URLSearchParams(location.search).get('intent');
    const pre = wanted && $(`input[name="intent"][value="${wanted === 'project' ? 'project' : 'review'}"]`, form);
    if (pre) pre.checked = true;
    // A site address handed over from a "review my site" field elsewhere fills the website box.
    const site = new URLSearchParams(location.search).get('website');
    if (site && form.website && !form.website.value) form.website.value = site.slice(0, 200);
    form.addEventListener('change', (e) => { if (e.target.name === 'intent') applyIntent(); });
    applyIntent();
    const status = $('.form-status', form);
    const submit = $('button[type="submit"]', form);
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const URL_RE = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i;

    const rules = {
      name: (v) => (!v ? 'Please enter your name.' : v.length > 100 ? 'Please keep your name under 100 characters.' : ''),
      email: (v) => (!v ? 'Please enter your email address so we can reply.' : !EMAIL_RE.test(v) ? 'That email address doesn’t look complete. Please check it.' : ''),
      business: (v) => (v.length > 120 ? 'Please keep this under 120 characters.' : ''),
      website: (v) => (v && !URL_RE.test(v) ? 'Please enter a web address like yourbusiness.com, or leave it blank.' : ''),
      message: (v) => (v.length > 2000 ? `Please shorten this to 2,000 characters (currently ${v.length}).` : ''),
    };

    const showError = (field, msg) => {
      const err = $(`#${field.id}-error`);
      field.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) err.textContent = msg;
    };
    const validateField = (field) => {
      const rule = rules[field.name];
      if (!rule) return '';
      const msg = rule(field.value.trim());
      showError(field, msg);
      return msg;
    };
    const setStatus = (msg, kind) => {
      status.textContent = msg;
      status.className = `form-status full${kind ? ' is-' + kind : ''}`;
    };
    const setLoading = (on) => {
      submit.disabled = on;
      form.classList.toggle('is-loading', on);
      form.setAttribute('aria-busy', String(on));
      $('.btn-label', submit).textContent = on ? 'Sending…' : label();
    };

    // re-check a field as soon as the visitor fixes it
    form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') validateField(e.target); });
    // (No validation on blur: an error appearing as you tap "Send" would shift the button and swallow the tap.)

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (form.classList.contains('is-loading')) return;
      const fields = $$('input, textarea', form).filter((f) => rules[f.name]);
      const invalid = fields.filter((f) => validateField(f));
      if (invalid.length) {
        setStatus(invalid.length === 1 ? 'Please fix the highlighted field.' : `Please fix the ${invalid.length} highlighted fields.`, 'error');
        invalid[0].focus();
        return;
      }

      // spam trap: real visitors never see or fill this field
      if ($('.hp input', form).value) { setStatus('', ''); return; }

      const endpoint = (form.dataset.endpoint || '').trim();
      if (!endpoint) {
        setStatus('Your entries look good, but this form isn’t connected to an inbox yet, so nothing was sent.', 'info');
        return;
      }

      setLoading(true);
      setStatus('Sending your request…', '');
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: new FormData(form),
          signal: controller.signal,
        });
        let data = null;
        try { data = await res.json(); } catch { /* non-JSON reply counts as failure */ }
        // Only report success when the service explicitly accepted the request.
        if (res.ok && data && data.ok === true) {
          const done = document.createElement('div');
          done.className = 'form-success full';
          done.setAttribute('tabindex', '-1');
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
