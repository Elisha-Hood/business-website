/* The homepage below the hero. The living geometry is drawn by the field itself (hero.js, data-bloom);
   here only the process thread: it is drawn as the section scrolls through the view, and each step lights
   as the thread reaches it. Still: drawn in full. */
(function () {
  const root = document.documentElement, still = () => root.classList.contains('still');
  const proc = document.querySelector('.process'); if (!proc) return;
  const path = proc.querySelector('.thread path'), steps = [...proc.querySelectorAll('.steps > li')];
  let raf = 0;
  function tick() {
    raf = 0;
    const r = proc.getBoundingClientRect();
    const p = still() ? 1 : Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height * .9)));
    if (path) path.style.strokeDasharray = `${p.toFixed(4)} 1`;
    steps.forEach((li, i) => li.classList.toggle('lit', p >= (i + .3) / steps.length));
  }
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  addEventListener('resize', tick);
  new MutationObserver(tick).observe(root, { attributes: true, attributeFilter: ['class'] });
  tick();
})();
// the header turns to glass once the page moves under it
(function () {
  const top = document.querySelector('.top'); if (!top) return;
  const set = () => top.classList.toggle('scrolled', scrollY > 24);
  addEventListener('scroll', set, { passive: true }); set();
})();
