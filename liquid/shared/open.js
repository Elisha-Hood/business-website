/* The opening clock, shared by the three concepts. Loaded in <head> without defer, so its classes exist
   before the first paint and the light and the CSS choreography read one clock (window.OPEN_T0).

   - Opening or reloading the page, or ?replay: the full opening (html.op-full).
   - Coming back from another page of the site: a short arrival of the light only (html.op-short).
   - Paused or reduced motion: nothing moves (html.still is set by the inline script before this one).
   - Any scroll, key, tap or click during the opening speeds everything still running to its end within
     about 240 ms (html.op-done), from wherever it is. Content is in the DOM from the first render. */
(function () {
  const root = document.documentElement;
  const q = new URLSearchParams(location.search);
  window.OPEN_T0 = performance.now();
  if (q.has('clean')) root.classList.add('clean');
  if (root.classList.contains('still')) { window.OPEN = { mode: 'still', t: () => 1e9 }; return; }
  // the full opening whenever the site is opened or reloaded; coming back from another of its pages
  // (a link or the back button) gets the short arrival
  let back = false;
  try {
    const nav = performance.getEntriesByType('navigation')[0], type = nav ? nav.type : 'navigate';
    back = type === 'back_forward' || (type === 'navigate' && !!document.referrer && new URL(document.referrer).origin === location.origin);
  } catch (e) { /* no timing: play it */ }
  const full = q.has('replay') || !back;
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
