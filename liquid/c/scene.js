/* Concept C, Lattice.
   The light: flowing colour under fine-line geometry. Rings sit at powers of the golden ratio around one
   centre, each ring a polygon of 6 or 12 sides that turns the other way from its neighbours, with spokes and
   spiralling diagonals between them, so the same structure repeats at every scale. Where a slow noise field
   says so, the structure is defined; elsewhere it dissolves into the contour lines of the colour beneath.
   A few cells fill with that colour for a while and empty again. Near the pointer the lattice divides once
   more, so there is always a finer level to find.

   The centre belongs to the content: the screen in the hero, then the chapter screen, the studio triad, the
   process and the review form. The opening draws the lattice outward ring by ring from a single point,
   then lets the colour into its cells. */
(function () {
  const { $, $$, still, gl, hero, chapters, scenes, keeps, centre, hex, mix, sm, follow, fine } = window.L;

  const FRAG = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 uRes, uC, uPtr;
uniform float uTime, uOpen, uR, uStruct, uFlow, uRip, uSpin;
uniform vec3 uCa, uCb, uCc;
uniform vec4 uK[8];
uniform float uKs[8];
const float PI = 3.14159265, TAU = 6.2831853, LPHI = .2406059;  // half a golden-ratio step per ring
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
float fbm(vec2 p){ return .55 * noise(p) + .3 * noise(p * 2.1 + 3.7) + .15 * noise(p * 4.3 - 1.3); }
float sides(float n){ return n < .5 ? 6. : n < 3.5 ? 12. : n < 7.5 ? 24. : 48.; }  // cells keep their proportions as the rings grow
float turn(float n){ return (mod(n, 2.) < .5 ? 1. : -1.) * uTime * (.012 + .004 * mod(n, 3.)) * uSpin + n * .37; }
// radius of ring n's polygon in direction a
float polyR(float n, float a){ float k = sides(n), s = TAU / k; float q = mod(a - turn(n), s) - s * .5; return uR * exp(n * LPHI) * cos(PI / k) / cos(q); }
float line(float d, float w){ return smoothstep(w, 0., abs(d)); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 p = (uv - uC) * vec2(asp, 1.);
  float r = length(p) + 1e-5, a = atan(p.y, p.x);
  float px = 1. / uRes.y;
  // the colour underneath: slow, folded flow
  vec2 q = p * 1.3;
  vec2 w = vec2(fbm(q + vec2(0., uTime * .025)), fbm(q + vec2(5.2, -uTime * .02)));
  float flow = fbm(q + 1.6 * w + uTime * .01);
  vec3 fc = mix(uCa, uCb, smoothstep(.3, .7, flow));
  fc = mix(fc, uCc, smoothstep(.62, .8, w.x) * .8);
  vec3 paper = vec3(.933, .941, .949);
  vec3 col = mix(paper, fc, .07 * uFlow);
  vec3 base = col;
  // where the structure is defined right now (drifts slowly); the opening grows it outward from the centre
  float lr = log(r / uR) / LPHI;
  float reach = mix(-6., 17., uOpen);
  float grown = smoothstep(reach, reach - 1.2, lr);
  float S = uStruct * grown * smoothstep(.28, .62, fbm(p * .9 + vec2(uTime * .02, -uTime * .015)) + .18 * smoothstep(6., 0., lr));
  // contour lines of the flow, where the structure lets go
  float iso = abs(fract(flow * 9.) - .5);
  float isoL = line(iso, fwidth(flow * 9.) * 1.2) * (1. - S) * uFlow * .5 * grown;
  col = mix(col, mix(fc, vec3(.16, .18, .45), .45), isoL * .55);
  // the lattice: ring n is between polygon n and polygon n + 1
  float n = floor(lr);
  float rIn = polyR(n, a), rOut = polyR(n + 1., a);
  if (r < rIn) { n -= 1.; rOut = rIn; rIn = polyR(n, a); }
  else if (r > rOut) { n += 1.; rIn = rOut; rOut = polyR(n + 1., a); }
  float fw = fwidth(r) * 1.1 + px * .4;
  float ring = max(line(r - rIn, fw), line(r - rOut, fw));
  float k = sides(n), s = TAU / k;
  float u = (a - turn(n)) / s;                                       // position around the ring, in cells
  float t01 = clamp((r - rIn) / max(rOut - rIn, 1e-4), 0., 1.);    // position across the ring
  float spoke = line(fract(u + .5) - .5, fwidth(u) * 1.3);
  float diag = mod(n, 2.) > .5 ? max(line(fract(u - t01 * .5 + .5) - .5, fwidth(u) * 1.6), line(fract(u + t01 * .5 + .5) - .5, fwidth(u) * 1.6)) : 0.;
  // one level finer near the pointer
  vec2 pp = (uPtr - uC) * vec2(asp, 1.);
  float near = exp(-dot(p - pp, p - pp) * 18.) * step(0., uPtr.x);
  float fine = max(line(fract(u * 2. + .5) - .5, fwidth(u) * 2.6), line(abs(t01 - .5), fwidth(t01) * 1.3)) * near;
  float cellId = hash(vec2(n, floor(u)) + 11.);
  // a few cells fill with colour for a while, then empty
  float fillPh = fract(cellId * 7.3 + uTime * .018);
  float fill = smoothstep(.0, .15, fillPh) * smoothstep(.55, .3, fillPh) * step(.72, cellId) * smoothstep(-1., 5., lr) * (1. - smoothstep(12., 16., lr));
  fill *= smoothstep(reach - .4, reach - 2., lr);
  float fu = fract(u); fill *= smoothstep(0., fwidth(u) * 1.5, min(fu, 1. - fu)) * smoothstep(0., fwidth(t01) * 1.5, min(t01, 1. - t01)); // soft cell edges, no stair-steps                   // colour comes after the lines
  float ringVis = .45 + .55 * smoothstep(.2, .8, .5 + .5 * sin(uTime * .09 + n * .8));
  float lines = max(max(ring, spoke * .85), diag * .6) * ringVis;
  lines = max(lines, fine * .9);
  vec3 ink = mix(vec3(.165, .184, .478), fc * .55, .25);
  col = mix(col, mix(fc, vec3(1.), .1), fill * S * .62);
  col = mix(col, ink, lines * S * (.32 + .4 * smoothstep(8., 0., lr)) * smoothstep(18., 10., lr));
  // the point the lattice grows from
  col = mix(col, ink, line(r, px * 3. + .004 * (1. - uOpen)) * (1. - uOpen) * smoothstep(0., .05, uOpen));  // the seed point is only there while the lattice grows
  col += fc * uRip * .25 * exp(-pow((lr - mix(-3., 14., 1. - uRip)) * .9, 2.));  // a switch: a pulse of colour runs out through the rings
  // text keeps its room
  float allow = 1.;
  for (int i = 0; i < 8; i++) {
    vec4 rr = uK[i];
    if (rr.z <= rr.x) continue;
    vec2 c = (rr.xy + rr.zw) * .5, hh = abs(rr.zw - rr.xy) * .5;
    vec2 d = abs(uv - c) - hh; d.x *= asp;
    float sd = length(max(d, 0.)) + min(max(d.x, d.y), 0.);
    allow = min(allow, mix(1., uKs[i], smoothstep(.05, -.005, sd)));
  }
  col = mix(base, col, allow);
  col += (hash(gl_FragCoord.xy + fract(uTime)) - .5) / 220.;
  gl_FragColor = vec4(col, 1.);
}`;

  const PAL = {
    if: [hex('#2d5bff'), hex('#8a4dff'), hex('#ff6b5e')],
    pg: [hex('#2d8cff'), hex('#3fc7c0'), hex('#c6f26b')],
  };
  // each section: where the centre sits, how large the first ring is (screen heights), how defined, how much colour
  const SCENES = [
    { el: '.frame', fx: .5, fy: .5, R: .09, S: 1, F: 1, spin: 1 },
    { el: '.trace-screen', fx: .5, fy: .5, R: .07, S: .85, F: .8, spin: .8 },
    { el: '.services', fx: .96, fy: .5, R: .05, S: .25, F: .35, spin: .3 },
    { el: '.triad', fx: 1.02, fy: -.2, R: .05, S: .8, F: .7, spin: .6 },
    { el: '.cost', fx: .03, fy: .7, R: .05, S: .25, F: .35, spin: .3 },
    { el: '.steps', fx: .5, fy: .2, R: .045, S: .8, F: .7, spin: .7 },
    { el: '.finale-in', fx: .5, fy: .5, R: .1, S: 1, F: 1, spin: 1 },
  ];
  const canvas = $('canvas.field');
  const scene = scenes();
  const keep = keeps(8);
  const anchors = SCENES.map((s) => $(s.el));
  const O = window.OPEN;
  const T = () => (O.mode === 'full' ? O.t() : O.mode === 'short' ? O.t() * 2.2 + 1800 : 1e9);
  const st = { time: 40, c: null, R: .09, S: 1, F: 1, spin: 1, rip: 0, ptr: [-1, -1], ptrT: [-1, -1], pal: PAL.if.map((c) => c.slice()), palT: PAL.if };
  let runner = null;
  function update(dt) {
    const t = T();
    const open = still() ? 1 : sm(150, 2700, t);
    if (!still()) st.time += dt;
    const s = scene(), i = Math.min(SCENES.length - 1, Math.floor(s)), f = sm(.3, 1, s - i);
    const A = SCENES[i], B = SCENES[Math.min(SCENES.length - 1, i + 1)];
    const target = mix(centre(anchors[i], A.fx, A.fy), centre(anchors[Math.min(SCENES.length - 1, i + 1)], B.fx, B.fy), f);
    st.c = st.c && !still() ? [follow(st.c[0], target[0], dt, 7), follow(st.c[1], target[1], dt, 7)] : target;
    const k = still() ? 99 : 2.5;
    st.R = follow(st.R, A.R + (B.R - A.R) * f, dt, k);
    st.S = follow(st.S, A.S + (B.S - A.S) * f, dt, k);
    st.F = follow(st.F, A.F + (B.F - A.F) * f, dt, k);
    st.spin = follow(st.spin, A.spin + (B.spin - A.spin) * f, dt, k);
    st.rip = follow(st.rip, 0, dt, .9);
    st.ptr = [follow(st.ptr[0], st.ptrT[0], dt, 5), follow(st.ptr[1], st.ptrT[1], dt, 5)];
    st.pal = st.pal.map((c, j) => (still() ? st.palT[j] : c.map((v, m) => follow(v, st.palT[j][m], dt, 2))));
    const [K, KS] = keep();
    const rv = still() ? 1 : sm(1500, 2000, t);
    if (rv < 1) for (let j = 0; j < KS.length; j++) KS[j] = 1 - (1 - KS[j]) * rv;
    return { uTime: st.time, uOpen: open, uC: st.c, uR: st.R, uStruct: st.S, uFlow: st.F, uSpin: st.spin, uRip: st.rip, uPtr: st.ptr, uCa: st.pal[0], uCb: st.pal[1], uCc: st.pal[2], uK: K, uKs: KS };
  }
  const boot = () => {
    // fine lines need more pixels than soft light: a higher starting scale
    try { runner = gl(canvas, FRAG, { scale: .9, small: .85, min: .55, uniforms: ['uTime', 'uOpen', 'uC', 'uR', 'uStruct', 'uFlow', 'uSpin', 'uRip', 'uPtr', 'uCa', 'uCb', 'uCc', 'uK', 'uKs'], update, busy: () => T() < 3000 || st.rip > .02 }); } catch (e) { runner = null; }
    if (!runner) { document.documentElement.classList.add('no-gl'); if (O.finish) O.finish(); return; } // no light to watch: show the page at once
    window.L.field = runner; // for profiling
    runner.kick();
  };
  requestAnimationFrame(() => setTimeout(boot, 0));
  if (fine.matches) {
    addEventListener('pointermove', (e) => { if (still()) return; st.ptrT = [e.clientX / innerWidth, 1 - e.clientY / innerHeight]; if (st.ptr[0] < 0) st.ptr = st.ptrT.slice(); runner && runner.busy(600); }, { passive: true });
    document.addEventListener('pointerleave', () => { st.ptrT = [-1, -1]; st.ptr = [-1, -1]; });
  }
  document.addEventListener('motionchange', () => runner && runner.kick());
  if (O.listeners) O.listeners.push(() => { O.t = () => 1e9; runner && runner.busy(500); });

  /* ---------- hero: a hand turns around the screen's centre; the old site is the sector it has swept ---------- */
  const ASPECT = 10 / 16;
  const angleOf = (x, y) => { const d = Math.atan2(x - 50, -(y - 50) * ASPECT) * 180 / Math.PI; return (d + 360) % 360; };
  const h = hero({
    buttons: '.node',
    isAfter: (pin, v) => angleOf(pin.x, pin.y) > v * 3.6,
    label: (v) => `${Math.round(v)}% of the screen shows the old site`,
    pick: (e, r) => {
      const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
      const d = (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360;
      return d / 3.6;
    },
    sweep: { at: 2950, from: 100, rest: 30, path: [[30, 1700]], switchFrom: 100, switchPath: [[30, 1200]] },
    leave: async (k) => { st.palT = PAL[k]; st.rip = 1; runner && runner.busy(2500); await new Promise((r) => setTimeout(r, 120)); },
  });

  /* ---------- work: the chapter screen redraws from its centre ---------- */
  chapters($('[data-trace]'), {
    start: 'pg', // the hero already shows Impressive Finishes; the story opens on the other project
    sizes: '(max-width: 899px) 92vw, 62vw',
    swap: async (el, html) => {
      el.classList.add('out');
      await new Promise((r) => setTimeout(r, 200));
      el.innerHTML = html;
      el.classList.remove('out'); void el.offsetWidth; el.classList.add('in');
      setTimeout(() => el.classList.remove('in'), 620);
    },
    onShow: (p, i, fromUser) => { if (fromUser) { st.palT = PAL[p]; st.rip = Math.max(st.rip, .7); runner && runner.busy(1800); } },
  });
  window.L.menu();
})();
