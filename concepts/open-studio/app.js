(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  Kit.menu();
  Kit.reveal();

  const top = $('.top');
  addEventListener('scroll', () => top.classList.toggle('scrolled', scrollY > 8), { passive: true });

  // ---- the fix-it homepage
  const mock = $('[data-mock]'), score = $('[data-score]');
  const ORDER = ['say', 'call', 'act', 'proof'];
  const on = new Set();
  let timers = [];
  function apply(key, value, quiet) {
    if (value) on.add(key); else on.delete(key);
    mock.classList.toggle('f-' + key, value);
    $(`[data-fix="${key}"]`).setAttribute('aria-pressed', String(value));
    $$('.note').forEach((n) => n.classList.remove('latest'));
    const latest = value ? key : ORDER.filter((k) => on.has(k)).pop();
    if (latest) $(`[data-note="${latest}"]`).classList.add('latest');
    if (!quiet) score.textContent = `${on.size} of 4 fixes applied.`;
  }
  const stopAuto = () => { timers.forEach(clearTimeout); timers = []; };
  $$('[data-fix]').forEach((b) => b.addEventListener('click', () => { stopAuto(); apply(b.dataset.fix, !on.has(b.dataset.fix)); }));
  $('[data-fix-reset]').addEventListener('click', () => {
    stopAuto();
    ORDER.forEach((k) => apply(k, false, true));
    score.textContent = '0 of 4 fixes applied.';
  });

  // ---- before / after: shows itself once when it scrolls into view
  const cmpEl = $('[data-cmp]');
  const cmp = Kit.compare(cmpEl);
  let shown = false;
  new IntersectionObserver((es, io) => {
    if (!es[0].isIntersecting || shown) return;
    shown = true; io.disconnect();
    if (Kit.still) return;
    cmp.set(100);
    setTimeout(() => { cmp.sweep(25, 1400); setTimeout(() => cmp.sweep(50, 700), 1500); }, 300);
  }, { threshold: .5 }).observe(cmpEl);

  // ---- ProGlide: look behind the button
  const flip = $('[data-flip]'), fb = $('[data-flip-btn]');
  fb.addEventListener('click', () => {
    const open = !flip.classList.contains('open');
    flip.classList.toggle('open', open);
    fb.setAttribute('aria-expanded', String(open));
    fb.textContent = open ? 'Back to the homepage' : 'Look under the hood';
  });

  // ---- entrance: the words arrive, then the homepage gets fixed in front of you
  let started = false;
  Kit.motionToggle((still) => {
    if (started) return;
    started = true;
    root.classList.add('go');
    if (still) { ORDER.forEach((k) => apply(k, true, true)); score.textContent = '4 of 4 fixes applied.'; return; }
    ORDER.forEach((k, i) => timers.push(setTimeout(() => apply(k, true), 1700 + i * 1300)));
  });
})();
