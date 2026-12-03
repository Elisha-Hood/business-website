/* Concept B, Meridian.
   The light: five glass forms (a circle, a lens, a rounded square, a soft triangle and a capsule) that can
   melt into liquid and set again. Melted, they flow into each other; set, they separate with clean rims.
   Each one refracts a slow liquid light inside it, with a little colour dispersion at the edges, and casts
   a tinted shadow on the porcelain behind.

   The forms belong to the content. In the hero they turn slowly on a golden-angle spiral around the screen;
   further down they gather around the portfolio, become James and Samuel's portraits, sit on the four
   process steps and frame the review form. Positions are kept in page coordinates, so they scroll with the
   page exactly and only ease when they change places.

   The opening: one drop of liquid colour, which spreads and divides into five, then each sets into its shape
   in turn. A project switch melts them for a moment and they set again in the new colours. */
(function () {
  const { $, $$, still, gl, hero, chapters, scenes, keeps, hex, sm, follow, fine } = window.L;

  const FRAG = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 uRes, uPtr;
uniform float uTime, uOpen;
uniform vec4 uF[5];
uniform vec4 uCol[5];
uniform float uM[5];
uniform vec4 uK[8];
uniform float uKs[8];
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float sdVesica(vec2 p, float r, float d){ p = abs(p); float b = sqrt(r * r - d * d);
  return ((p.y - b) * d > p.x * b) ? length(p - vec2(0., b)) : length(p - vec2(-d, 0.)) - r; }
float sdBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float sdTri(vec2 p, float r){ const float k = 1.7320508; p.x = abs(p.x) - r; p.y = p.y + r / k;
  if (p.x + k * p.y > 0.) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.; p.x -= clamp(p.x, -2. * r, 0.); return -length(p) * sign(p.y); }
float sdCap(vec2 p, float r, float h){ p.x = abs(p.x); p.x -= clamp(p.x, 0., h); return length(p) - r; }
float shape(int i, vec2 q, float s){
  if (i == 0) return length(q) - s;
  if (i == 1) return sdVesica(q, s * 1.18, s * .62);
  if (i == 2) return sdBox(q, vec2(s * .86), s * .3);
  if (i == 3) return sdTri(q, s * .92) - s * .16;
  return sdCap(q, s * .5, s * .62);
}
// the whole field: distance to the nearest form and which colour is there (blended where they flow together)
float field(vec2 p, out vec3 col, out float melt){
  float d = 1e3; col = vec3(0.); melt = 0.;
  for (int i = 0; i < 5; i++) {
    vec4 f = uF[i];
    if (f.z <= .001) continue;
    float m = uM[i];
    vec2 q = rot(f.w) * (p - f.xy);
    float g = shape(i, q, f.z);
    if (m > .002) {
      float w = noise(q / f.z * 1.6 + vec2(uTime * .22, float(i) * 7.1)) - .5;
      float liq = length(q) - f.z * (1.02 + .34 * w);
      g = mix(g, liq, m) + .03 * f.z * m * sin(atan(q.y, q.x) * 3. + uTime * .8 + float(i));
    }
    float k = .006 + .16 * max(m, melt) * f.z * 3.;
    float h = clamp(.5 + .5 * (d - g) / k, 0., 1.);
    float nd = mix(d, g, h) - k * h * (1. - h);
    col = mix(col, uCol[i].rgb, h);
    melt = mix(melt, m, h);
    d = nd;
  }
  return d;
}
vec3 porcelain(vec2 p){
  float w = sin(p.x * 1.3 + 1.7 * sin(p.y * 1.1 + uTime * .05) + uTime * .03);
  vec3 c = vec3(.933, .929, .969);
  c = mix(c, vec3(.95, .925, .965), .5 + .5 * w);
  return c;
}
// the liquid light inside the glass: slow bands of colour, folded by noise
float inner(vec2 p, float ph){ return .5 + .5 * sin(p.x * 9. + p.y * 5. + 3. * noise(p * 2.2 + uTime * .12) + ph); }
void main(){
  vec2 p = gl_FragCoord.xy / uRes.y;
  vec2 uv = gl_FragCoord.xy / uRes;
  float px = 1.5 / uRes.y;
  vec3 bgc = porcelain(p);
  vec3 col; float melt;
  float d = field(p, col, melt);
  // a tinted shadow, offset down and away from the light
  vec3 sc; float sm2;
  float ds = field(p + vec2(-.014, .028), sc, sm2);
  float sh = (1. - smoothstep(-.01, .07, ds)) * step(0., d);
  vec3 bg = bgc * mix(vec3(1.), mix(vec3(.82, .8, .9), sc * .7 + .3, .5), sh * .55);
  vec3 outc = bg;
  if (d < .02) {
    vec3 c1; float m1;
    float dx = field(p + vec2(px, 0.), c1, m1) - d;
    float dy = field(p + vec2(0., px), c1, m1) - d;
    vec2 g2 = vec2(dx, dy) / px;
    float h = clamp(-d / .045, 0., 1.);
    vec3 N = normalize(vec3(-g2 * (1. - h) * 1.5, 1.));
    vec2 off = N.xy * (.05 + .05 * (1. - h));
    float r = inner(p + off * 1.00, 0.), gg = inner(p + off * 1.06, .35), b = inner(p + off * 1.12, .7);
    vec3 lit = vec3(r, gg, b);
    // light passes through: brighter on the far side from the light, banded by the liquid inside
    float through = .5 + .5 * dot(N, normalize(vec3(.45, -.55, .7)));
    vec3 glass = col * (.42 + .75 * lit) * (.7 + .55 * through);
    glass += pow(lit, vec3(6.)) * .35;                               // caustics: the brightest folds of the liquid
    glass += (lit.r - lit.b) * .08;                                  // dispersion: a warm and a cool fringe
    float F = pow(1. - N.z, 2.2);
    glass = mix(glass, vec3(1.), F * .65);
    glass += smoothstep(px * 2.5, 0., abs(d + .014)) * .28 * (1. - melt); // an inner edge: the far wall of the glass
    vec3 L = normalize(vec3(-.5, .65, .7));
    float spec = pow(max(dot(reflect(-L, N), vec3(0., 0., 1.)), 0.), 60.);
    glass += spec * .7;
    // a liquid form is softer and lighter; a set one carries a crisp contour
    glass = mix(glass, mix(col, vec3(1.), .25), melt * .35);
    float inside = smoothstep(px, -px, d);
    float contour = smoothstep(px * 1.6, 0., abs(d)) * (1. - melt);
    outc = mix(bg, glass, inside * .9);
    outc = mix(outc, col * .45, contour * .55);
  }
  // text keeps its room: forms behind it fade to a trace of themselves
  float allow = 1.;
  for (int i = 0; i < 8; i++) {
    vec4 rr = uK[i];
    if (rr.z <= rr.x) continue;
    vec2 c = (rr.xy + rr.zw) * .5, hh = abs(rr.zw - rr.xy) * .5;
    vec2 q = abs(uv - c) - hh; q.x *= uRes.x / uRes.y;
    float sd = length(max(q, 0.)) + min(max(q.x, q.y), 0.);
    allow = min(allow, mix(1., uKs[i], smoothstep(.05, -.005, sd)));
  }
  outc = mix(bgc, outc, allow);
  outc += (hash(gl_FragCoord.xy + fract(uTime)) - .5) / 200.;
  gl_FragColor = vec4(outc, 1.);
}`;

  // Palettes: Impressive Finishes leans ultramarine and orchid; ProGlide, sky and apricot.
  const PAL = {
    if: ['#3b47ff', '#c86bff', '#ff9e6b', '#8fd0ff', '#6a5cff'].map(hex),
    pg: ['#2f8cff', '#8fd0ff', '#ffb36b', '#7b6bff', '#38c3d6'].map(hex),
  };
  const N = 5, ROT0 = [0, .4, .2, 0, -.5];
  const vh = () => innerHeight;
  // a target for each form, in page pixels: [x, y, size, rotation]
  const rectOf = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height }; };
  const spiral = (cx, cy, R, base, t) => Array.from({ length: N }, (_, i) => {
    const a = i * 2.39996 + t * .035 + .6, rr = R * (.42 + .58 * Math.sqrt((i + .5) / N));
    return [cx + Math.cos(a) * rr * 1.15, cy + Math.sin(a) * rr * .82, base * (1.12 - i * .1), ROT0[i] + t * .02 * (i % 2 ? -1 : 1)];
  });
  const mobile = () => innerWidth < 900;
  const pool = (r, t, fy = .42) => {
    const m = mobile(), big = m ? Math.min(r.w * .16, 70) : Math.min(r.w * .1, 150);
    const cx = r.x + r.w * (m ? .86 : .85), cy = r.y + r.h * (m ? .9 : fy);
    return [0, 1, 2, 3, 4].map((i) => {
      if (i === 0) return [cx, cy - big * .45, big, 0];
      if (i === 2) return [cx + big * .4, cy + big * .75, big * .7, .3 + t * .02];
      const a = t * .22 + i * 2.1;
      return [cx + Math.cos(a) * big * 1.2, cy + Math.sin(a) * big * 1.05, big * .34, ROT0[i] + t * .05];
    });
  };
  const SCENE_MELT = [0, 0, .5, 0, .45, 0, 0]; // the calm sections are liquid; the rest are set
  const SCENES = [
    // hero: a constellation framing the screen; it sways on a slow orbit and each form turns on its own axis
    (t) => {
      const r = rectOf($('.stage')), m = mobile();
      const cx = r.x + r.w * .5, cy = r.y + r.h * .5, th = .1 * Math.sin(t * .045), c = Math.cos(th), sn = Math.sin(th);
      const P = m
        ? [[.86, -.34, .15], [-.02, .12, .07], [.98, .9, .1], [.06, -.2, .05], [.5, 1.12, .06]]
        : [[.86, -.3, .2], [.6, -.12, .075], [.97, .9, .1], [1.05, .36, .055], [-.06, .3, .05]];
      return P.map(([fx, fy, fs], i) => {
        const dx = (fx - .5) * r.w, dy = (fy - .5) * r.h;
        return [cx + dx * c - dy * sn, cy + dx * sn * .6 + dy * c, r.w * fs, ROT0[i] + t * .03 * (i % 2 ? -1 : 1)];
      });
    },
    // work: gathered at the corners of the chapter screen
    (t) => { const r = rectOf($('.folio-view')); const b = Math.min(r.w, 900) * .09; return [[r.x + r.w * .02, r.y + r.h * .1, b * 1.2, .2], [r.x + r.w * .99, r.y + r.h * .04, b * .9, .9 + t * .01], [r.x + r.w * .97, r.y + r.h * .72, b * 1.3, .1], [r.x + r.w * .06, r.y + r.h * .78, b * .7, -.3], [r.x + r.w * .55, r.y - b * .2, b * .6, .3]]; },
    // services: a pool of glass beside the list: two large forms, three smaller ones drifting through them, merging and parting
    (t) => pool(rectOf($('.services')), t),
    // studio: James and Samuel's portraits, the rest withdraw
    () => { const fj = rectOf($('.p-j .form')), fs = rectOf($('.p-s .form')); const r = rectOf($('.studio')); return [[fj.x + fj.w / 2, fj.y + fj.h / 2, fj.w * .5, 0], [r.x + r.w * .9, r.y + r.h * .12, 18, .4], [fs.x + fs.w / 2, fs.y + fs.h / 2, fs.w * .44, .12], [r.x + r.w * .05, r.y + r.h * .95, 14, 0], [r.x + r.w * .96, r.y + r.h * .9, 16, -.5]]; },
    // cost: the same pool, slower and further down
    (t) => pool(rectOf($('.cost')), t * .6, .62),
    // process: one form on each step, the capsule joins the last
    () => { const ns = $$('.process .step-n').map(rectOf); const r = rectOf($('.process')); return [0, 1, 2, 3, 4].map((i) => { const n = ns[Math.min(3, i)]; return i < 4 ? [n.x + n.w / 2, n.y + n.h / 2, n.w * .62, ROT0[i]] : [r.x + r.w * .94, r.y + r.h * .2, 20, .3]; }); },
    // finale: a loose ring around the review
    (t) => { const r = rectOf($('.finale-in')); return spiral(r.x + r.w / 2, r.y + r.h / 2, Math.max(r.w, r.h) * .62, Math.min(80, r.w * .1), t).map((f, i) => [f[0], f[1], f[2] * (i ? .8 : 1), f[3]]); },
  ];

  const canvas = $('canvas.field');
  const scene = scenes();
  const keep = keeps(8);
  const O = window.OPEN;
  const T = () => (O.mode === 'full' ? O.t() : O.mode === 'short' ? O.t() * 2.4 + 1400 : 1e9);
  const st = { time: 20, forms: null, melt: new Array(N).fill(1), extra: 0, col: PAL.if.map((c) => c.slice()), colT: PAL.if, F: new Float32Array(N * 4), C: new Float32Array(N * 4), M: Object.assign(new Float32Array(N), { f1: true }) };
  let runner = null;

  function targets(t) {
    const s = scene(), i = Math.min(SCENES.length - 1, Math.floor(s)), f = sm(.62, 1, s - i); // forms hold their places through most of a section, then move on
    const a = SCENES[i](t), b = SCENES[Math.min(SCENES.length - 1, i + 1)](t);
    st.sceneMelt = SCENE_MELT[i] + (SCENE_MELT[Math.min(SCENES.length - 1, i + 1)] - SCENE_MELT[i]) * f;
    return a.map((x, k) => x.map((v, j) => v + (b[k][j] - v) * f));
  }
  function update(dt) {
    const t = T();
    const open = still() ? 1 : sm(0, 2600, t);
    if (!still()) st.time += dt;
    const tg = targets(st.time);
    // the opening: one drop at the screen's centre that spreads, divides and sets
    if (open < 1) {
      const c = tg.reduce((acc, f) => [acc[0] + f[0] / N, acc[1] + f[1] / N], [0, 0]);
      const spread = sm(.18, .62, open), grow = sm(0, .4, open);
      tg.forEach((f, i) => { f[0] = c[0] + (f[0] - c[0]) * spread; f[1] = c[1] + (f[1] - c[1]) * spread; f[2] *= .25 + .75 * grow; });
    }
    if (!st.forms || still()) st.forms = tg.map((f) => f.slice());
    else st.forms = st.forms.map((f, i) => f.map((v, j) => follow(v, tg[i][j], dt, j === 2 ? 5 : 6)));
    st.extra = follow(st.extra, 0, dt, 1.3);
    for (let i = 0; i < N; i++) {
      const set = open < 1 ? sm(.5 + i * .07, .78 + i * .07, open) : 1;
      // at rest one form at a time softens a little and sets again
      const breathe = still() ? 0 : .22 * Math.pow(Math.max(0, Math.sin(st.time * .16 + i * 1.26)), 6);
      st.melt[i] = Math.min(1, Math.max(1 - set, breathe, st.extra * (1 - i * .08), (st.sceneMelt || 0) * (i === 0 ? .6 : 1)));
      st.col[i] = still() ? st.colT[i] : st.col[i].map((v, j) => follow(v, st.colT[i][j], dt, 2.4));
    }
    // to shader space: x and y in screen heights from the bottom-left, y up
    const H = vh(), sy = scrollY;
    st.forms.forEach((f, i) => { st.F.set([f[0] / H, (H - (f[1] - sy)) / H, Math.max(0, f[2] / H), f[3]], i * 4); st.C.set([...st.col[i], 1], i * 4); st.M[i] = st.melt[i]; });
    const [K, KS] = keep();
    const rv = still() ? 1 : sm(1600, 2100, t);
    if (rv < 1) for (let j = 0; j < KS.length; j++) KS[j] = 1 - (1 - KS[j]) * rv;
    return { uTime: st.time, uOpen: open, uF: st.F, uCol: st.C, uM: st.M, uK: K, uKs: KS };
  }
  const settling = () => st.forms && st.forms.some((f, i) => { const tg = targets(st.time)[i]; return Math.abs(f[0] - tg[0]) + Math.abs(f[1] - tg[1]) + Math.abs(f[2] - tg[2]) > 1; });
  const boot = () => {
    try { runner = gl(canvas, FRAG, { scale: .55, small: .5, uniforms: ['uTime', 'uOpen', 'uF', 'uCol', 'uM', 'uK', 'uKs'], update, busy: () => T() < 3200 || st.extra > .01 || settling() }); } catch (e) { runner = null; }
    if (!runner) { document.documentElement.classList.add('no-gl'); if (O.finish) O.finish(); return; } // no light to watch: show the page at once
    window.L.field = runner; // for profiling
    runner.kick();
  };
  requestAnimationFrame(() => setTimeout(boot, 0));
  document.addEventListener('motionchange', () => runner && runner.kick());
  if (O.listeners) O.listeners.push(() => { O.t = () => 1e9; runner && runner.busy(500); });

  /* ---------- hero: a glass lens over the screen shows what the site was ---------- */
  const LR = 21; // lens radius, % of the screen's width
  const LY = 46; // lens centre height, % of the screen's height
  const ASPECT = 10 / 16;
  const isAfter = (pin, v) => Math.hypot(pin.x - v, (pin.y - LY) * ASPECT) > LR;
  const h = hero({
    buttons: '.take',
    isAfter,
    label: (v) => `Lens at ${Math.round(v)}% across`,
    sweep: { at: 2900, from: 84, rest: 30, path: [[30, 1400]], switchFrom: 80, switchPath: [[30, 1000]] },
    leave: async (k) => {
      st.colT = PAL[k]; st.extra = 1; runner && runner.busy(2600);
      $('.slab').classList.add('melt');
      await new Promise((r) => setTimeout(r, 300));
    },
    enter: () => { $('.slab').classList.remove('melt'); },
  });

  /* ---------- work: the chapter screen slides like a sheet of glass ---------- */
  chapters($('[data-folio]'), {
    start: 'pg', // the hero already shows Impressive Finishes; the story opens on the other project
    sizes: '(max-width: 899px) 92vw, 64vw',
    swap: async (el, html, dir) => {
      el.style.setProperty('--dir', dir);
      el.classList.add('out');
      await new Promise((r) => setTimeout(r, 200));
      el.innerHTML = html;
      el.classList.remove('out'); void el.offsetWidth; el.classList.add('in');
      setTimeout(() => el.classList.remove('in'), 520);
    },
    onShow: (p, i, fromUser) => { if (fromUser) { if (st.colT !== PAL[p]) st.colT = PAL[p]; st.extra = Math.max(st.extra, .45); runner && runner.busy(1600); } },
  });
  window.L.menu();
})();
