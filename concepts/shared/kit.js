/* Shared behaviour for the three concepts. Classic script (works from file:// too), exposes window.Kit. */
(function () {
  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const KEY = 'concept-motion';
  const Kit = {
    clamp: (v, a, b) => Math.min(b, Math.max(a, v)),
    // Motion is off when the OS asks for it, or when the visitor paused it here.
    get still() { return reduceMQ.matches || localStorage.getItem(KEY) === 'paused'; },
    get reduce() { return reduceMQ.matches; },
    ease: { out: (t) => 1 - Math.pow(1 - t, 4), inOut: (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2) },

    tween(ms, fn, ease = Kit.ease.out) {
      let raf, start;
      const step = (now) => {
        start ??= now;
        const t = Math.min(1, (now - start) / ms);
        fn(ease(t), t);
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
      return () => cancelAnimationFrame(raf);
    },

    // Elements with data-in get .in when they enter the viewport (CSS decides what that means).
    reveal(root = document) {
      const els = root.querySelectorAll('[data-in]');
      if (!('IntersectionObserver' in window)) return els.forEach((e) => e.classList.add('in'));
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      }), { rootMargin: '0px 0px -8% 0px' });
      els.forEach((e) => io.observe(e));
    },

    // Header menu on small screens: a plain disclosure button.
    menu() {
      document.querySelectorAll('[data-menu]').forEach((btn) => {
        const list = document.getElementById(btn.getAttribute('aria-controls'));
        const set = (open) => { btn.setAttribute('aria-expanded', open); list.classList.toggle('open', open); };
        btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
        list.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); } });
      });
    },

    // "Pause motion" control in the preview flag. Fires onChange(still) now and on every change.
    motionToggle(onChange) {
      const btn = document.querySelector('[data-motion]');
      const sync = () => {
        const still = Kit.still;
        document.documentElement.classList.toggle('still', still);
        if (btn) { btn.setAttribute('aria-pressed', String(localStorage.getItem(KEY) === 'paused')); btn.hidden = reduceMQ.matches; }
        onChange && onChange(still);
      };
      btn && btn.addEventListener('click', () => {
        localStorage.setItem(KEY, localStorage.getItem(KEY) === 'paused' ? 'on' : 'paused');
        sync();
      });
      reduceMQ.addEventListener('change', sync);
      sync();
      // The preview controls step aside while you scroll down, and come back when you scroll up or stop near the end.
      const flag = document.querySelector('.concept-flag');
      let lastY = scrollY;
      flag && addEventListener('scroll', () => {
        const y = scrollY, end = y + innerHeight > document.documentElement.scrollHeight - 80;
        if (!flag.contains(document.activeElement)) flag.classList.toggle('away', y > lastY + 4 && y > 200 && !end);
        if (Math.abs(y - lastY) > 4) lastY = y;
      }, { passive: true });
    },

    // Before/after: drag anywhere on the picture, or use the (visually hidden) range with arrow keys.
    compare(el, { onChange } = {}) {
      const range = el.querySelector('.cmp-range');
      let value = +getComputedStyle(el).getPropertyValue('--p') || 50, stop, linked = [];
      const api = {
        get: () => value,
        set(v, from) {
          value = Kit.clamp(v, 0, 100);
          el.style.setProperty('--p', value.toFixed(2));
          if (range && from !== 'range') range.value = Math.round(value);
          if (range) range.setAttribute('aria-valuetext', `${Math.round(value)}% old site, ${100 - Math.round(value)}% new site`);
          onChange && onChange(value);
          if (from !== 'link') linked.forEach((o) => o.set(value, 'link'));
        },
        sweep(to, ms = 1200, ease = Kit.ease.inOut) {
          stop && stop();
          const from = value;
          if (Kit.still) return api.set(to);
          stop = Kit.tween(ms, (k) => api.set(from + (to - from) * k), ease);
        },
        cancel() { stop && stop(); },
        link(other) { linked.push(other); },
        el,
      };
      let drag = null;
      el.addEventListener('pointerdown', (e) => {
        if (e.button > 0) return;
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, on: e.pointerType === 'mouse' };
        if (drag.on) { el.setPointerCapture(e.pointerId); move(e); }
      });
      const move = (e) => {
        const r = el.getBoundingClientRect();
        stop && stop();
        api.set(((e.clientX - r.left) / r.width) * 100);
      };
      el.addEventListener('pointermove', (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        // Touch: only take over once the finger is clearly moving sideways, so vertical scrolling still works.
        if (!drag.on) {
          const dx = Math.abs(e.clientX - drag.x), dy = Math.abs(e.clientY - drag.y);
          if (dy > 10 && dy > dx) { drag = null; return; }
          if (dx < 8) return;
          drag.on = true; el.setPointerCapture(e.pointerId); el.classList.add('dragging');
        }
        move(e);
      });
      const end = (e) => {
        if (drag && !drag.on && e.type === 'pointerup' && e.pointerType !== 'mouse') {
          // A tap jumps the seam to the tapped spot.
          const r = el.getBoundingClientRect();
          api.sweep(((e.clientX - r.left) / r.width) * 100, 500, Kit.ease.out);
        }
        drag = null; el.classList.remove('dragging');
      };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
      range && range.addEventListener('input', () => { stop && stop(); api.set(+range.value, 'range'); });
      api.set(value);
      return api;
    },
  };
  window.Kit = Kit;
})();
