/* The opening clock, shared by the three concepts. Loaded in <head> without defer, so its classes exist
   before the first paint and the light and the CSS choreography read one clock (window.OPEN_T0).

   - First visit to a concept in this session, or ?replay: the full opening (html.op-full).
   - Later visits: a short arrival of the light only (html.op-short); the page is already in place.
   - Paused or reduced motion: nothing moves (html.still is set by the inline script before this one).
   - Any scroll, key, tap or click during the opening speeds everything still running to its end within
     about 240 ms (html.op-done), from wherever it is. Content is in the DOM from the first render. */
(function () {
  const root = document.documentElement;
  const key = (document.currentScript && document.currentScript.dataset.key) || 'x';
  const q = new URLSearchParams(location.search);
  window.OPEN_T0 = performance.now();
  if (q.has('clean')) root.classList.add('clean');
  if (root.classList.contains('still')) { window.OPEN = { mode: 'still', t: () => 1e9 }; return; }
  let seen = false;
  try { seen = sessionStorage.getItem('open-' + key) === '1'; sessionStorage.setItem('open-' + key, '1'); } catch (e) { /* storage off */ }
  const full = q.has('replay') || !seen;
  root.classList.add(full ? 'op-full' : 'op-short');
  const O = window.OPEN = { mode: full ? 'full' : 'short', done: !full, t: () => performance.now() - window.OPEN_T0, listeners: [] };
  if (!full) return;
  const finish = () => {
    if (O.done) return;
    O.done = true;
    root.classList.add('op-done');
    document.getAnimations().forEach((a) => {
      if (!/^op-/.test(a.animationName || '')) return;
      const t = a.effect && a.effect.getComputedTiming();
      if (!t) return;
      const left = t.endTime - (a.currentTime || 0);
      if (left > 240) a.updatePlaybackRate(left / 240);
    });
    O.listeners.forEach((f) => f());
    off();
  };
  O.finish = finish;
  const evs = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  const off = () => evs.forEach((e) => removeEventListener(e, finish, true));
  evs.forEach((e) => addEventListener(e, finish, { capture: true, passive: true }));
  setTimeout(() => { O.done = true; off(); }, 4200);
})();
