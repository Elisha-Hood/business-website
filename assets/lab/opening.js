/* Hero lab: the opening. Loaded in <head> without defer, so the classes are set before the first paint.

   One clock (window.OPEN_T0) drives the light (lumen.js) and the CSS choreography (lab.css):
     0–300     porcelain; colour starts to arrive
     300–1250  the light unfolds, then slows into its ambient drift
     800–1400  headline lines rise through their masks; the carved words take their light 900–1450
     1050–1500 intro and buttons
     1300–2100 the devices assemble; the laptop screen wakes, the phone follows
     2000–3300 the new site wipes across the old one and settles

   Full opening: the first visit in a session, or ?replay. Otherwise a short arrival of the light only.
   Paused or reduced motion: the composed final frame, no movement. Any scroll, key, tap or click during
   the opening brings everything to rest within ~260 ms. */
(function () {
  const root = document.documentElement;
  const q = new URLSearchParams(location.search);
  window.OPEN_T0 = performance.now();
  const v = /^[abc]$/.test(q.get('light') || '') ? q.get('light') : 'a';
  if (q.has('clean')) root.classList.add('lab-clean'); // for recordings: no lab bar
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-labbar] [data-v]').forEach((a) => { if (a.dataset.v === v) a.setAttribute('aria-current', 'page'); });
    const r = document.querySelector('[data-replay]');
    if (r) r.href = `hero-lab.html?light=${v}&replay=1`;
  });
  if (root.classList.contains('still')) { window.heroSweep = { rest: 22, path: [] }; return; }
  let seen = false;
  try { seen = sessionStorage.getItem('opened') === '1'; sessionStorage.setItem('opened', '1'); } catch (e) { /* storage off: always full */ }
  const full = q.has('replay') || !seen;
  root.classList.add(full ? 'op-full' : 'op-short');
  window.LUMEN_SHORT = !full;
  window.heroSweep = full
    ? { at: 2000, from: 100, rest: 22, path: [[22, 1300]], switch: [[22, 650]] }
    : { at: 0, rest: 22, path: [] };
  if (!full) return;

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    root.classList.add('op-done');
    // speed every remaining part of the opening up so it lands within ~260 ms, from wherever it is
    document.getAnimations().forEach((a) => {
      const t = a.effect && a.effect.getComputedTiming && a.effect.getComputedTiming();
      if (!t || !/^op-/.test(a.animationName || '')) return;
      const left = t.endTime - (a.currentTime || 0);
      if (left > 260) a.updatePlaybackRate(left / 260);
    });
    if (window.lumen) window.lumen.finish();
    off();
  };
  const evs = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  const off = () => evs.forEach((e) => removeEventListener(e, finish, true));
  evs.forEach((e) => addEventListener(e, finish, { capture: true, passive: true }));
  setTimeout(() => { done = true; off(); }, 3400);
})();
