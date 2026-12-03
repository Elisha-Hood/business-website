(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const PAL = {
    if: ['#aab4ff', '#3d4dff', '#272c8f', '#ffae80'],
    pg: ['#b4e2ff', '#2f6bff', '#1d2a7a', '#ffc36b'],
    night: ['#3d4dff', '#1d2160', '#272c8f', '#ffae80'],
  };
  let project = 'if', inReview = false;

  Kit.menu();
  Kit.reveal();

  // ---- the light field
  const canvas = $('.silk');
  let silk = null;
  try { silk = window.Silk && Silk(canvas); } catch (e) { silk = null; }
  if (!silk) root.classList.add('no-silk');

  const heroZone = () => innerWidth < 1000 ? [[0, -1], innerWidth < 700 ? .22 : .32] : [[1, .12], .34];
  function applyZone() {
    if (!silk) return;
    if (inReview) silk.zone([0, 1], -1.2, '#15163a', 1);
    else { const [d, o] = heroZone(); silk.zone(d, o, '#f4f5fb', 0); }
  }
  if (silk) {
    silk.scale = innerWidth < 700 ? .34 : .5;
    silk.palette(PAL[project]);
    applyZone();
    addEventListener('resize', applyZone);
    addEventListener('pointermove', (e) => silk.pointer(e.clientX / innerWidth, 1 - e.clientY / innerHeight), { passive: true });
    // Only draw while a window onto the light (the hero or the closing invitation) is on screen.
    const shown = new Map();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => shown.set(e.target, e.intersectionRatio));
      const hero = shown.get($('.hero')) || 0, rev = shown.get($('.review')) || 0;
      silk.visible = hero > 0 || rev > 0;
      const next = rev > hero;
      if (next !== inReview) { inReview = next; silk.palette(inReview ? PAL.night : PAL[project]); applyZone(); }
    }, { threshold: [0, .01, .2, .4, .6, .8, 1] });
    io.observe($('.hero')); io.observe($('.review'));
  }

  // ---- before / after, desktop and phone moving together
  const list = $('[data-changes]');
  const cd = Kit.compare($('[data-cmp="desktop"]'), { onChange: paintChanges });
  const cm = Kit.compare($('[data-cmp="mobile"]'));
  cd.link(cm); cm.link(cd);
  const hint = $('.hint');
  let hinted = false;
  const quiet = () => { hint.classList.remove('show'); hinted = true; };
  ['pointerdown', 'keydown'].forEach((ev) => $$('.cmp').forEach((c) => c.addEventListener(ev, quiet)));

  function renderChanges() {
    list.innerHTML = PROJECTS[project].changes.map((c) => `<li data-x="${c.x}"><span class="b">${c.before}</span><span class="a" hidden>${c.after}</span></li>`).join('');
    paintChanges(cd.get());
  }
  function paintChanges(p) {
    $$('li', list).forEach((li) => {
      const isNew = p < +li.dataset.x; // right of the seam is the new site
      li.classList.toggle('is-new', isNew);
      li.querySelector('.a').hidden = !isNew; li.querySelector('.b').hidden = isNew;
    });
  }
  renderChanges();

  function setProject(key, from) {
    if (key === project) return;
    project = key;
    const P = PROJECTS[key];
    $$('[data-project]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.project === key)));
    const imgs = { 'after-d': P.after.d, 'before-d': P.before.d, 'after-m': P.after.m, 'before-m': P.before.m };
    const devices = $('.devices');
    devices.classList.add('swap');
    Promise.all(Object.entries(imgs).map(([k, src]) => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); })).then(() => {
      Object.entries(imgs).forEach(([k, src]) => { $(`[data-img="${k}"]`).src = src; });
      $('[data-url]').textContent = P.url;
      $('[data-label="before"]').textContent = P.beforeLabel; $('[data-label="after"]').textContent = P.afterLabel;
      $('[data-caption]').textContent = key === 'if' ? 'Impressive Finishes: their old website and the one we built, side by side.' : 'ProGlide Academy: an illustrated sketch of the layout beside the site as built.';
      renderChanges();
      devices.classList.remove('swap');
      cd.set(100); cd.sweep(50, 1300);
    });
    if (silk && !inReview) {
      const r = from.getBoundingClientRect();
      silk.palette(PAL[key], [(r.left + r.width / 2) / innerWidth, 1 - (r.top + r.height / 2) / innerHeight]);
    }
  }
  $$('[data-project]').forEach((b) => b.addEventListener('click', () => setProject(b.dataset.project, b)));
  // Warm the other project's images once the page is idle.
  setTimeout(() => Object.values(PROJECTS.pg.after).concat(Object.values(PROJECTS.pg.before)).forEach((s) => { new Image().src = s; }), 2500);

  // ---- entrance
  let started = false;
  Kit.motionToggle((still) => {
    if (silk) silk.still = still;
    if (!started) {
      started = true;
      if (still) { root.classList.add('go'); cd.set(50); return; }
      cd.set(100);
      requestAnimationFrame(() => root.classList.add('go'));
      if (silk) { silk.start(); Kit.tween(2000, (k) => { silk.intro = k; }, (t) => 1 - Math.pow(1 - t, 3)); }
      setTimeout(() => { cd.sweep(50, 1500); }, 1700);
      setTimeout(() => { if (!hinted) { hint.classList.add('show'); setTimeout(() => hint.classList.remove('show'), 3200); } }, 3300);
    }
  });
})();
