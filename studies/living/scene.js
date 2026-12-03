/* The Living Canvas: one material.

   Everything visible is one field: logarithmic-polar coordinates around a source (U = log of distance,
   Th = angle). The spiral sheets are bands of that field (Th + k·U). Its structure is a second family of
   phases in the same coordinates (Th − k·U), which divides each sheet into facets with real creases, so
   when the material "becomes geometric" nothing is drawn on top of it: its own surface changes shape.
   Depth is three sheets of the same material, scaled by shifting U (in log-polar, a zoom is a shift), lit
   by one light and composited over each other, without glow or blur. Colour travels along the material
   (by U) and differs between sheets and between facets.

   The source is two points that coincide in the hero. In the studio they separate toward James and Samuel,
   and the same field becomes two complementary forms joined by the material between them.

   The hero reveal: a second pass draws only the front sheet, only over the stage, in front of the devices.
   The material opens from the core; the devices are masked by the same circle, so they appear exactly where
   the front sheet has parted. Around the screen, the material is pushed aside, the way a fluid flows round
   an object, and keeps that room at rest. */
(function () {
  const { $, $$, still, gl, hero, keeps, centre, magnetic, menu, sm, follow, fine, clamp } = window.L;
  const root = document.documentElement;
  const O = window.OPEN || { mode: 'still', t: () => 1e9 };
  const eo = (k) => 1 - Math.pow(1 - k, 3);
  const eio = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  root.classList.add('js-reveal');

  /* ---------- one clock (shared with the CSS text animations) ---------- */
  const END = 4600, RV0 = 2500, RV1 = 4000;
  let fin = null, field = null, front = null;
  const raw = () => (O.mode === 'full' ? O.t() : O.mode === 'short' ? O.t() * 2.6 + 1400 : 1e9);
  const T = () => (still() ? 1e9 : fin ? fin.t + (performance.now() - fin.at) * fin.k : raw());
  const finish = () => { if (fin) return; const t = raw(); fin = { t, at: performance.now(), k: Math.max(1, (END - t) / 240) }; field && field.busy(500); };
  if (O.listeners) O.listeners.push(finish);
  let tw = null; // a project switch: the reveal runs partly backwards, then forwards
  const sw = () => { if (!tw) return 1; const k = clamp((performance.now() - tw.at) / tw.ms, 0, 1), v = tw.from + (tw.to - tw.from) * eio(k); if (k >= 1 && tw.to === 1) tw = null; return v; };
  const tweenTo = (to, ms) => new Promise((done) => { if (still()) { tw = null; return done(); } tw = { from: sw(), to, at: performance.now(), ms }; field && field.busy(ms + 200); setTimeout(done, ms); });

  const FRAG = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 uRes, uC1, uC2, uL, uHoleC;
uniform float uUmax, uOpen, uTw, uTwB, uS, uSc, uObs, uPal, uSep, uFront, uFrontOn, uHole, uFlow, uRot, uRotB, uSoft;
uniform vec4 uStage;
uniform vec4 uKr[8];
uniform float uKs[8];
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float rectSD(vec2 uv, vec4 r, float asp){ vec2 c = (r.xy + r.zw) * .5, h = abs(r.zw - r.xy) * .5; vec2 d = abs(uv - c) - h; d.x *= asp; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
vec3 ramp(float x, vec3 a, vec3 b, vec3 c, vec3 d, vec3 e){
  float f = fract(x) * 5., k = smoothstep(0., 1., fract(f));
  if (f < 1.) return mix(a, b, k); if (f < 2.) return mix(b, c, k); if (f < 3.) return mix(c, d, k); if (f < 4.) return mix(d, e, k); return mix(e, a, k);
}
// Impressive Finishes: indigo, violet, rose, lavender, blue. ProGlide: blue, cyan, porcelain, lavender, indigo.
vec3 pal(float x){
  vec3 a = ramp(x, vec3(.22, .19, .62), vec3(.50, .33, .93), vec3(.90, .46, .76), vec3(.76, .70, .98), vec3(.32, .50, .96));
  vec3 b = ramp(x, vec3(.24, .45, .97), vec3(.42, .84, .97), vec3(.84, .88, .98), vec3(.66, .58, .97), vec3(.21, .22, .66));
  return mix(a, b, uPal);
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y, pix = 1. / uRes.y;
  float dS = rectSD(uv, uStage, asp);
  if (uFront > .5 && dS > 0.) { gl_FragColor = vec4(0.); return; }
  vec2 sp = uv * vec2(asp, 1.);
  vec2 sp0 = sp;
  // the material flows round the stage
  if (uObs > 0.) {
    vec2 e = vec2(.0015, 0.);
    vec2 gn = vec2(rectSD(uv + e.xy, uStage, asp) - rectSD(uv - e.xy, uStage, asp), rectSD(uv + e.yx, uStage, asp) - rectSD(uv - e.yx, uStage, asp));
    gn = normalize(gn + 1e-6);
    sp += gn * uObs * .075 * exp(-max(dS, 0.) * 7.);
  }
  // a slow, smooth current in the material itself
  sp += .022 * vec2(sin(sp.y * 2.3 + uFlow), sin(sp.x * 1.9 - uFlow * .8 + 1.3));
  vec2 pp = sp / uSc;
  vec2 a = pp - uC1 * vec2(asp, 1.) / uSc, b = pp - uC2 * vec2(asp, 1.) / uSc;
  float ra2 = dot(a, a) + 1e-7, rb2 = dot(b, b) + 1e-7;
  float Th = .5 * (atan(a.y, a.x) + atan(b.y, b.x));
  float U = .25 * (log(ra2) + log(rb2));
  vec2 gTh = .5 * (vec2(-a.y, a.x) / ra2 + vec2(-b.y, b.x) / rb2);
  vec2 gU = .5 * (a / ra2 + b / rb2);
  float side = sqrt(ra2) / (sqrt(ra2) + sqrt(rb2));             // 0 at the first source, 1 at the second
  float px = pix / uSc;
  // text keeps its room
  float allow = 1.;
  for (int i = 0; i < 8; i++) { vec4 r = uKr[i]; if (r.z <= r.x) continue; allow = min(allow, mix(1., uKs[i], smoothstep(.18, -.04, rectSD(uv, r, asp)))); }
  // the night the material lives in
  float rr = exp(U);
  vec3 col = mix(vec3(.026, .022, .085), vec3(.07, .055, .19), smoothstep(1.6, .0, rr) * .75 * smoothstep(0., .5, uOpen));
  float outA = 0.;
  vec3 Lt = normalize(vec3(uL, .85));
  vec3 H = normalize(Lt + vec3(0., 0., 1.));
  float Umax = mix(-4.2, uUmax, uOpen);
  for (int j = 0; j < 3; j++) {
    float fi = float(2 - j);
    if (uFront > .5 && fi > 0.) continue;
    float Ui = U + log(1. + fi * .3), Ti = Th + fi * 2.1 + uRot * (1. + fi * .28);
    float k = uTw * (1. + fi * .14);
    // the sheet
    float ph = (Ti + k * Ui) / 3.14159265;                         // two sheets per family (keeps the seam continuous)
    vec2 gph = (gTh + k * gU) / 3.14159265;
    float aa = length(gph) * px * 1.25 + 1e-4;
    float w = fract(ph) - .5;
    float wd = .13 + .075 * sin(Ui * 1.6 + fi * 2.1 + uFlow * .5) + .05 * sin(2. * Ti + uFlow * .3);
    wd *= smoothstep(0., .5, uOpen - fi * .12);
    float cover = smoothstep(wd + aa, wd - aa, abs(w));
    cover *= smoothstep(Umax, Umax - .45, Ui) * smoothstep(-3.7, -2.7, Ui);
    if (cover <= .001) continue;
    // the structure: a counter-phase in the same coordinates, dividing the sheet into facets
    float kb = uTwB * (1. + fi * .1);
    float phb = 3. * (Th + fi * 1.3 + uRotB * (1. - fi * .2) - kb * Ui) / 3.14159265;
    vec2 gphb = 3. * (gTh - kb * gU) / 3.14159265;
    float aab = length(gphb) * px * 1.25 + 1e-4;
    float wb = fract(phb) - .5;
    // nearer the source, the facets divide once more
    float inner = uS * smoothstep(-.7, -1.7, Ui);
    float wb2 = fract(phb * 2.) - .5;
    float crease = smoothstep(aab * 1.6, 0., .5 - abs(wb)) * uS + smoothstep(aab * 3.2, 0., .5 - abs(wb2)) * inner * .7;
    // the surface: a rounded sheet, then faceted by the structure, lit by one light
    vec2 g = normalize(gph + 1e-6), gb = normalize(gphb + 1e-6);
    float across = w / wd;
    vec2 nxy = g * across * .9 + gb * (wb * 2.) * .5 * uS + gb * (wb2 * 2.) * .24 * inner;
    vec3 N = normalize(vec3(nxy, 1.));
    float diff = .42 + .58 * max(dot(N, Lt), 0.);
    float spec = pow(max(dot(N, H), 0.), 70.);
    float fres = pow(1. - N.z, 2.5);
    float band = mod(floor(ph), 2.);
    vec2 cid = vec2(mod(floor(phb), 6.), band + fi * 3.);
    float tone = Ui * .2 + fi * .19 + band * .33 + (hash(cid) - .5) * .06 * uS + uFlow * .02 + side * .45 * uSep;
    vec3 base = pal(tone);
    vec3 lc = base * diff + mix(vec3(.95, .96, 1.), base, .35) * spec * (.55 + .35 * uS) + base * fres * .5;
    lc = mix(lc, lc * .66, crease);                                  // a crease is a fold in the surface, not a line on it
    float op = (fi == 0. ? .64 : fi == 1. ? .52 : .44) * cover;
    // the sheets thin out where they wind tight, rather than shimmer
    op *= smoothstep(.45, .18, aa / max(wd, .02));
    if (uFront > .5) op *= smoothstep(uHole, uHole + pix * 1.5, length(sp0 - uHoleC));
    else if (fi == 0. && uFrontOn > .5) op *= step(0., dS);
    op *= mix(1., allow, 1. - uFront);
    if (uFront > .5) { outA = op + outA * (1. - op); col = lc * op + col * (1. - op); }
    else col = mix(col, lc, op);
  }
  if (uFront > .5) { gl_FragColor = vec4(col * step(.0001, outA), outA); return; }
  gl_FragColor = vec4(col, 1.);
}`;

  const canvas = $('canvas.field'), frontCv = $('canvas.front'), stage = $('[data-stage]'), cam = $('[data-cam]'), heroEl = $('.hero');
  const pair = $('.pair'), forms = $$('.form'), persons = $$('.person');
  const keep = keeps(8);
  const HSC = innerWidth < 900 ? .5 : .62; // the size of the material in the hero (smaller on a phone)
  const st = { time: 0, rot: 0, rotB: 0, flow: 0, mom: 1, rip: 0, pal: 0, palT: 0, tw: 1.5, s: 0, open: 0, L: [-.45, .55], LT: [-.45, .55], c1: null, c2: null, sc: 1, obs: 0, hole: 0, holeC: [0, 0], frontOn: 0, rv: -1, sep: 0 };
  let U = null;

  const farCorner = (r, c) => Math.max(...[[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]].map(([x, y]) => Math.hypot(x - c[0], y - c[1])));
  const rectUV = (r) => [r.left / innerWidth, 1 - r.bottom / innerHeight, r.right / innerWidth, 1 - r.top / innerHeight];

  function update(dt) {
    const t = T(), S = still();
    st.open = S ? 1 : eo(sm(0, 2000, t));
    st.mom = S ? 0 : Math.pow(1 - sm(0, 2600, t), 2);
    st.rip = follow(st.rip, 0, dt, 1.4);
    if (!S) {
      st.time += dt;
      st.rot += dt * (.035 + st.mom * .9 + st.rip * .5);
      st.rotB -= dt * (.02 + st.mom * .3 + st.rip * .2);
      st.flow += dt * (.1 + st.rip * .3);
    }
    const tm = S ? 40 : st.time + 40;
    // life: the twist and the definition drift on incommensurate periods, so the material sometimes gathers
    // into a clearly defined structure and then relaxes, and never quite repeats
    const restS = .34 + .42 * Math.pow(.5 + .5 * Math.sin(tm * .09 + Math.sin(tm * .031) * 2.2), 3);
    const openS = sm(1200, 2200, t);
    const settle = sm(3600, 4600, t);
    st.pal = S ? st.palT : follow(st.pal, st.palT, dt, 1.8);
    st.L = S ? st.LT : [follow(st.L[0], st.LT[0], dt, 1.2), follow(st.L[1], st.LT[1], dt, 1.2)];
    if (!fine.matches && !S) st.LT = [-.45 + .12 * Math.sin(tm * .07), .55 + .08 * Math.cos(tm * .05)]; // phones: the light moves on its own

    // the studio: how far the pair has come up the screen
    const pr0 = pair.getBoundingClientRect();
    const pr = clamp((innerHeight * .95 - pr0.top) / (innerHeight * .55 + pr0.height * .3), 0, 1);
    const f = eio(sm(0, .7, pr));
    const core = centre(stage, .4, .42);
    const fc = forms.map((e) => centre(e, .5, .5));
    const c1 = [core[0] + (fc[0][0] - core[0]) * f, core[1] + (fc[0][1] - core[1]) * f];
    const c2 = [core[0] + (fc[1][0] - core[0]) * f, core[1] + (fc[1][1] - core[1]) * f];
    const exact = S || t < END || tw || !st.c1;
    st.c1 = exact ? c1 : [follow(st.c1[0], c1[0], dt, 6), follow(st.c1[1], c1[1], dt, 6)];
    st.c2 = exact ? c2 : [follow(st.c2[0], c2[0], dt, 6), follow(st.c2[1], c2[1], dt, 6)];
    const fr = forms[0].getBoundingClientRect();
    const scS = clamp((fr.width / innerHeight) * 1.5, .16, .4);
    st.sc = HSC + (scS - HSC) * f;
    st.sep = f;
    st.s = S ? .45 : (openS * (1 - settle * .55) + restS * settle) * (1 - f) + (.62 + .2 * (restS - .34)) * f;
    st.tw = 2.7 + .35 * Math.sin(tm * .047) + .18 * Math.sin(tm * .083 + 1) + st.mom * 2.2 + st.rip * .7;

    // the reveal
    const rvOpen = S ? 1 : clamp((t - RV0) / (RV1 - RV0), 0, 1);
    const rv = S ? 1 : Math.min(rvOpen, sw());
    const sr = stage.getBoundingClientRect();
    const cpx = [st.c1[0] * innerWidth, (1 - st.c1[1]) * innerHeight];
    const R = rv >= 1 ? 1e4 : farCorner(sr, cpx) * 1.06 * eo(sm(.18, .95, rv));
    st.hole = R / innerHeight;
    st.holeC = [cpx[0] / innerHeight, 1 - cpx[1] / innerHeight];
    st.obs = sm(.25, 1, rv) * (1 - f);
    const frontOn = !S && rv < 1 && (t > 1500 || tw);
    if (frontOn !== !!st.frontOn) { frontCv.classList.toggle('on', frontOn); if (frontOn && front) front.kick(); }
    st.frontOn = frontOn ? 1 : 0;
    if (rv < 1 || st.rv !== 1) {
      if (rv >= 1) { stage.style.maskImage = stage.style.webkitMaskImage = ''; cam.style.setProperty('--dz', 0); }
      else {
        const m = R < 1.5 ? 'linear-gradient(transparent, transparent)' : `radial-gradient(circle at ${(cpx[0] - sr.left).toFixed(1)}px ${(cpx[1] - sr.top).toFixed(1)}px, #000 ${(R - .5).toFixed(1)}px, transparent ${(R + .5).toFixed(1)}px)`;
        stage.style.maskImage = stage.style.webkitMaskImage = m;
        cam.style.setProperty('--dz', (-260 * (1 - eo(sm(.12, .9, rv)))).toFixed(1));
      }
    }
    st.rv = rv;
    persons.forEach((p, i) => p.style.setProperty('--f', sm(.55 + i * .1, .95, pr).toFixed(3)));

    const [K, KS] = keep();
    const rk = S ? 1 : sm(1700, 2300, t);
    if (rk < 1) for (let j = 0; j < KS.length; j++) KS[j] = 1 - (1 - KS[j]) * rk;
    U = {
      uC1: st.c1, uC2: st.c2, uL: st.L, uHoleC: st.holeC, uUmax: 1.9 - 1.2 * f, uOpen: st.open, uTw: st.tw, uTwB: 1.9 + .25 * Math.sin(tm * .061), uS: st.s, uSc: st.sc,
      uObs: st.obs, uPal: st.pal, uSep: st.sep, uFrontOn: st.frontOn, uHole: st.hole, uFlow: st.flow, uRot: st.rot, uRotB: st.rotB,
      uStage: rectUV(sr), uKr: K, uKs: KS, uFront: 0,
    };
    return U;
  }

  const NAMES = ['uUmax', 'uC1', 'uC2', 'uL', 'uHoleC', 'uOpen', 'uTw', 'uTwB', 'uS', 'uSc', 'uObs', 'uPal', 'uSep', 'uFront', 'uFrontOn', 'uHole', 'uFlow', 'uRot', 'uRotB', 'uStage', 'uKr', 'uKs'];
  const boot = () => {
    try { field = gl(canvas, FRAG, { scale: .5, small: .46, min: .35, uniforms: NAMES, update, busy: () => st.open < 1 || st.rv < 1 || !!tw || st.rip > .02, awake: () => true }); } catch (e) { field = null; }
    if (!field) { root.classList.add('no-gl'); persons.forEach((p) => p.style.setProperty('--f', 1)); if (O.finish) O.finish(); return; }
    // the front sheet, over the stage only, only while the material opens
    try { front = gl(frontCv, FRAG, { alpha: true, scale: .5, small: .46, min: .35, uniforms: NAMES, update: () => (U ? Object.assign({}, U, { uFront: 1 }) : { uFront: 1 }), busy: () => !!st.frontOn, awake: () => !!st.frontOn }); } catch (e) { front = null; }
    window.L.field = field;
    field.kick();
  };
  requestAnimationFrame(() => setTimeout(boot, 0));
  addEventListener('resize', () => { st.rv = -1; field && field.busy(300); });
  // the light leans a little toward the pointer; the geometry itself never follows it
  if (fine.matches) addEventListener('pointermove', (e) => { if (!still()) { st.LT = [-.45 + (e.clientX / innerWidth - .5) * .35, .55 - (e.clientY / innerHeight - .5) * .3]; } }, { passive: true });
  document.addEventListener('motionchange', () => { if (still()) tw = null; st.rv = -1; field && field.kick(); });

  /* ---------- the hero: the projects and the comparison ---------- */
  const h = hero({
    buttons: '.tile',
    sweep: { at: 4100, from: 100, rest: 24, path: [[24, 1100]], switchFrom: 100, switchPath: [[24, 900]] },
    // switching: the material gathers momentum, flows back over the work, takes the project's colour, opens again
    leave: async (k) => { st.palT = k === 'pg' ? 1 : 0; st.rip = 1; field && field.busy(2600); await tweenTo(.32, 380); },
    enter: () => { tweenTo(1, 900); },
  });
  if (fine.matches && h) {
    let raf = 0;
    heroEl.addEventListener('pointermove', (e) => {
      if (raf || still()) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = heroEl.getBoundingClientRect();
        cam.style.setProperty('--ry', `${(-14 + ((e.clientX - r.left) / r.width - .5) * 6).toFixed(2)}deg`);
        cam.style.setProperty('--rx', `${(5 - ((e.clientY - r.top) / r.height - .5) * 4).toFixed(2)}deg`);
      });
    });
    heroEl.addEventListener('pointerleave', () => { cam.style.removeProperty('--ry'); cam.style.removeProperty('--rx'); });
  }
  magnetic('.magnetic');
  menu();
})();
