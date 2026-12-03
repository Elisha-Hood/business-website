(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const fine = matchMedia('(pointer: fine)');
  Kit.menu();
  Kit.reveal();

  // ---- the set: two linked before/after screens
  const set = $('.set'), cam = $('[data-cam]');
  const cd = Kit.compare($('[data-cmp="d"]')), cm = Kit.compare($('[data-cmp="m"]'));
  cd.link(cm); cm.link(cd);
  ['pointerdown', 'keydown'].forEach((ev) => $$('.set .cmp').forEach((c) => c.addEventListener(ev, () => set.classList.add('touched'))));

  // Camera: the rig turns a few degrees toward the pointer, on a spring, and the glass catches the light.
  const rest = () => (innerWidth < 700 ? [-16, 6] : [-13, 5]);
  let cur = rest(), tgt = rest(), raf = 0, live = false;
  function tick() {
    raf = 0;
    cur = cur.map((v, i) => v + (tgt[i] - v) * 0.08);
    cam.style.setProperty('--ry', cur[0].toFixed(2) + 'deg');
    cam.style.setProperty('--rx', cur[1].toFixed(2) + 'deg');
    cam.style.setProperty('--gx', (50 + (cur[0] - rest()[0]) * 6).toFixed(1));
    if (Math.abs(cur[0] - tgt[0]) > 0.01 || Math.abs(cur[1] - tgt[1]) > 0.01) raf = requestAnimationFrame(tick);
  }
  const aim = (t) => { tgt = t; if (!raf) raf = requestAnimationFrame(tick); };
  set.addEventListener('pointermove', (e) => {
    if (!live || Kit.still || !fine.matches) return;
    const r = set.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width * 2 - 1, ny = (e.clientY - r.top) / r.height * 2 - 1;
    const [ry, rx] = rest();
    aim([ry + nx * 7, rx - ny * 4]);
  });
  set.addEventListener('pointerleave', () => live && aim(rest()));

  // Switching project is a camera cut: the rig slides out, the light changes, the new screens slide in.
  let project = 'if', busy = false;
  const notes = {
    if: 'A family painting company. Their old site on the left, the one we built on the right.',
    pg: 'A drone pilot course with no website at all. An illustrated sketch of the layout on the left, the site as built on the right.',
  };
  async function setProject(key) {
    if (key === project || busy) return;
    busy = true; project = key;
    const P = PROJECTS[key];
    $$('[data-project]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.project === key)));
    const imgs = { 'after-d': P.after.d, 'before-d': P.before.d, 'after-m': P.after.m, 'before-m': P.before.m };
    const loads = Object.values(imgs).map((src) => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); });
    const still = Kit.still;
    if (!still) await cam.animate([{ opacity: 1, translate: '0 0', filter: 'blur(0)' }, { opacity: 0, translate: '-6% 0', filter: 'blur(8px)' }], { duration: 280, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }).finished;
    await Promise.all(loads);
    Object.entries(imgs).forEach(([k, src]) => { $(`[data-img="${k}"]`).src = src; });
    set.dataset.scene = key;
    $('[data-label="before"]').textContent = P.beforeLabel;
    $('[data-label="after"]').textContent = P.afterLabel;
    $('[data-note]').textContent = notes[key];
    $('[data-range-label]').textContent = key === 'if'
      ? 'Compare the old and new Impressive Finishes site. Left arrow shows more of the old site, right arrow more of the new one.'
      : 'Compare an illustrated sketch of the ProGlide Academy layout with the site as built. Left arrow shows more of the sketch, right arrow more of the built site.';
    cd.set(100);
    if (!still) await cam.animate([{ opacity: 0, translate: '6% 0', filter: 'blur(8px)' }, { opacity: 1, translate: '0 0', filter: 'blur(0)' }], { duration: 650, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }).finished;
    cd.sweep(50, 1100);
    busy = false;
  }
  $$('[data-project]').forEach((b) => b.addEventListener('click', () => setProject(b.dataset.project)));
  setTimeout(() => [PROJECTS.pg.after.d, PROJECTS.pg.before.d, PROJECTS.pg.after.m, PROJECTS.pg.before.m].forEach((s) => { new Image().src = s; }), 3000);

  // ---- the reel: frames scroll past a sticky stage; the stage cuts to each frame's screens
  $$('[data-story]').forEach((story) => {
    const d = $('[data-s="d"]', story), m = $('[data-s="m"]', story);
    const frames = $$('.frame', story);
    const show = (f) => {
      frames.forEach((x) => x.classList.toggle('on', x === f));
      [[d, f.dataset.d], [m, f.dataset.m]].forEach(([img, src]) => {
        if (img.getAttribute('src') === src) return;
        img.src = src;
        img.classList.remove('s-flash'); void img.offsetWidth; img.classList.add('s-flash');
      });
    };
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && show(e.target)), { rootMargin: '-45% 0px -45% 0px' });
    frames.forEach((f) => io.observe(f));
    // Load this story's screens a screen before it arrives.
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { frames.forEach((f) => { new Image().src = f.dataset.d; new Image().src = f.dataset.m; }); o.disconnect(); } }, { rootMargin: '100% 0px' }).observe(story);
    show(frames[0]);
  });

  // ---- look closer: a loupe follows the mouse; on touch, tap to place it
  const lw = $('[data-loupe]');
  if (lw) {
    const img = $('img', lw), lens = $('.loupe', lw), Z = 2.4;
    const place = (x, y) => {
      const r = lw.getBoundingClientRect(), s = lens.offsetWidth / 2;
      lens.style.left = x + 'px'; lens.style.top = y + 'px';
      lens.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
      lens.style.backgroundSize = `${r.width * Z}px ${r.height * Z}px`;
      lens.style.backgroundPosition = `${-(x * Z - s)}px ${-(y * Z - s)}px`;
      lens.classList.add('on');
    };
    lw.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = lw.getBoundingClientRect(); place(e.clientX - r.left, e.clientY - r.top); });
    lw.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') lens.classList.remove('on'); });
    lw.addEventListener('click', (e) => {
      if (fine.matches) return;
      const r = lw.getBoundingClientRect();
      if (lens.classList.contains('on')) lens.classList.remove('on'); else place(e.clientX - r.left, e.clientY - r.top);
    });
  }

  // ---- entrance
  let started = false;
  Kit.motionToggle((still) => {
    if (started) return;
    started = true;
    if (still) { root.classList.add('go'); live = true; cd.set(50); return; }
    cd.set(100);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('go')));
    setTimeout(() => cd.sweep(50, 1500), 1900);
    setTimeout(() => { live = true; cam.classList.add('live'); }, 2500);
  });
})();
