/* The homepage below the hero: the same curved lattice, quietly. Each [data-accent="x,y"] section gets a
   few lines of the hero's log-spiral lattice, centred at (x, y) in section fractions (often just outside
   it), drawn in once as it scrolls into view and turning a few degrees with the scroll. Still: drawn,
   not turning. Decorative only (aria-hidden). */
(function () {
  const root = document.documentElement, still = () => root.classList.contains('still');
  const NS = 'http://www.w3.org/2000/svg', K = 1.1;
  const el = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const items = [];
  let gid = 0;
  function build(sec) {
    const old = sec.querySelector(':scope > .accent'); if (old) old.remove();
    const [fx, fy] = sec.dataset.accent.split(',').map(Number);
    const w = sec.offsetWidth, h = sec.offsetHeight, c = [w * fx, h * fy];
    const rMax = Math.max(...[[0, 0], [w, 0], [0, h], [w, h]].map(([x, y]) => Math.hypot(x - c[0], y - c[1])));
    const svg = el('svg', { class: 'accent', width: w, height: h, viewBox: `0 0 ${w} ${h}`, 'aria-hidden': 'true', focusable: 'false' });
    const id = 'acc-g' + gid++;
    const defs = el('defs', {}), g = el('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: 0, y1: h, x2: w, y2: 0 });
    [['0', '#4fe6ff'], ['.35', '#3f6bff'], ['.6', '#8a5cff'], ['.85', '#e04cff'], ['1', '#ff5fbf']].forEach(([o, s]) => g.appendChild(el('stop', { offset: o, 'stop-color': s })));
    defs.appendChild(g); svg.appendChild(defs);
    const grp = el('g', { stroke: `url(#${id})` });
    const H = innerHeight * 1.4;
    for (const s of [1, -1]) for (let j = 0; j < 12; j++) {
      const th0 = (j / 12) * Math.PI * 2; let d = '';
      for (let i = 0; i <= 120; i++) {
        const rr = 40 * Math.pow(rMax / 40, i / 120), th = th0 - s * K * Math.log(rr / H);
        d += `${i ? 'L' : 'M'}${(c[0] + Math.cos(th) * rr).toFixed(1)} ${(c[1] - Math.sin(th) * rr).toFixed(1)}`;
      }
      grp.appendChild(el('path', { d, pathLength: 1 }));
    }
    for (let rr = 40 * 1.618; rr < rMax; rr *= 1.618) grp.appendChild(el('circle', { cx: c[0].toFixed(1), cy: c[1].toFixed(1), r: rr.toFixed(1), pathLength: 1, 'stroke-opacity': .5 }));
    svg.appendChild(grp);
    sec.prepend(svg);
    return { sec, svg, grp, c };
  }
  function setup() {
    items.length = 0;
    document.querySelectorAll('[data-accent]').forEach((sec) => items.push(build(sec)));
    items.forEach((it) => io.observe(it.sec));
    document.querySelectorAll('.process').forEach((e) => io.observe(e));
    tick();
  }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.classList.add('drawn'); }), { rootMargin: '0px 0px -15% 0px' });
  let raf = 0;
  function tick() {
    raf = 0;
    for (const it of items) {
      const r = it.sec.getBoundingClientRect();
      const p = (innerHeight - r.top) / (innerHeight + r.height); // 0 entering, 1 leaving
      if (p < -.1 || p > 1.1) continue;
      const a = still() ? 0 : (p - .5) * 10;
      it.grp.setAttribute('transform', `rotate(${a.toFixed(2)} ${it.c[0].toFixed(1)} ${it.c[1].toFixed(1)})`);
    }
  }
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  let rz = 0;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(setup, 200); });
  setup();
})();
