/* The Living Canvas III: one material, surface and lattice, refined.

   What changed from II: the lattice is drawn as if on a rounded sheet (lines along it at equal angles round
   its curve, so they gather toward its edges like lines on a tube), with major and minor lines, minor ones
   only on the nearest sheet, golden rings only at the core. Its placement is composed: an intricate rosette
   at the core, a frame of structure round the work, open skin beyond, plus II's travelling regions. The
   comparison seam is a line of transformation: on its new side the material is structured and brighter, on
   its old side calmer; near it the lattice tightens; and while the slider moves, the seam itself becomes a
   braid of the material, strands that cross wherever the field's spiral families pass integer phase.

   From II:

   Everything visible is one field: logarithmic-polar coordinates around two sources (U = log of distance,
   Th = angle). The spiral sheets are bands of that field (Th + k·U). Its structure is a second family of
   phases in the same coordinates (Th − k·U), which divides each sheet into facets with real creases.

   The lattice is not drawn on top of the material: it is the material's own coordinates made visible. On
   each sheet, lines run along the sheet (fixed fractions of its width, so they stretch as it stretches),
   across it (the counter-phase, so they twist as it twists) and round it (golden steps of U). Where the
   lattice develops, the sheet's skin thins and its structure shows; where it relaxes, the skin closes over
   it again. Which parts are skin and which are structure is itself a slow field in the same coordinates,
   so the material is always partly one and partly the other, and the boundary travels.

   Depth is three sheets of the same material, scaled by shifting U, turning at different speeds, lit by one
   light and composited over each other. Lines are a constant width in pixels, so they stay crisp on a
   large display. Colour travels along the material (by U, across the fold and between facets).

   The two sources coincide during the opening. At rest they drift a little apart and come back together,
   so the spiral moves between an asymmetric, two-eyed form and a symmetric one; when they meet, the lattice
   briefly gains a finer level. In the studio they separate toward James and Samuel.

   The hero reveal: a second pass draws only the front sheet, as lattice, only over the stage, in front of
   the devices. It parts from the core; the devices are masked by the same circle. Around the screen, the
   material is pushed aside the way a fluid flows round an object, and keeps that room at rest. */
(function () {
  const { $, $$, still, gl, hero, keeps, centre, magnetic, menu, sm, follow, fine, clamp } = window.L;
  const root = document.documentElement;
  const O = window.OPEN || { mode: 'still', t: () => 1e9 };
  const eo = (k) => 1 - Math.pow(1 - k, 3);
  const eio = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  root.classList.add('js-reveal');

  /* ---------- one clock (shared with the CSS text animations) ---------- */
  const END = 5000, RV0 = 2800, RV1 = 4300;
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
uniform float uUmax, uOpen, uTw, uTwB, uS, uSc, uObs, uPal, uSep, uFront, uFrontOn, uHole, uFlow, uRot, uRotB;
uniform float uGrid, uGrow, uReg, uFine, uBright, uSeamA, uSeamR;
uniform vec3 uSeam;
uniform vec4 uStage;
uniform vec4 uKr[8];
uniform float uKs[8];
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float rectSD(vec2 uv, vec4 r, float asp){ vec2 c = (r.xy + r.zw) * .5, h = abs(r.zw - r.xy) * .5; vec2 d = abs(uv - c) - h; d.x *= asp; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
vec3 ramp(float x, vec3 a, vec3 b, vec3 c, vec3 d, vec3 e){
  float f = fract(x) * 5., k = smoothstep(.1, .9, fract(f));
  if (f < 1.) return mix(a, b, k); if (f < 2.) return mix(b, c, k); if (f < 3.) return mix(c, d, k); if (f < 4.) return mix(d, e, k); return mix(e, a, k);
}
// Impressive Finishes: electric blue, cyan, violet, magenta, lavender.
// ProGlide: blue, cyan, porcelain, violet, deep indigo.
vec3 pal(float x){
  vec3 a = ramp(x, vec3(.17, .27, .92), vec3(.26, .82, 1.), vec3(.50, .29, .95), vec3(.95, .33, .74), vec3(.76, .68, 1.));
  vec3 b = ramp(x, vec3(.16, .38, 1.), vec3(.32, .90, 1.), vec3(.82, .86, 1.), vec3(.54, .38, .98), vec3(.20, .20, .70));
  return mix(a, b, uPal);
}
// a line of constant width in pixels: d is the distance in the coordinate, g its gradient length in pixels
float line(float d, float g, float w){ float p = d / max(g, 1e-6); return 1. - smoothstep(w - .65, w + .65, p); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y, pix = 1. / uRes.y;
  float dS = rectSD(uv, uStage, asp);
  if (uFront > .5 && dS > 0.) { gl_FragColor = vec4(0.); return; }
  vec2 sp = uv * vec2(asp, 1.);
  vec2 sp0 = sp;
  if (uObs > 0.) {
    vec2 e = vec2(.0015, 0.);
    vec2 gn = vec2(rectSD(uv + e.xy, uStage, asp) - rectSD(uv - e.xy, uStage, asp), rectSD(uv + e.yx, uStage, asp) - rectSD(uv - e.yx, uStage, asp));
    gn = normalize(gn + 1e-6);
    sp += gn * uObs * .075 * exp(-max(dS, 0.) * 7.);
  }
  sp += .022 * vec2(sin(sp.y * 2.3 + uFlow), sin(sp.x * 1.9 - uFlow * .8 + 1.3));
  vec2 pp = sp / uSc;
  vec2 a = pp - uC1 * vec2(asp, 1.) / uSc, b = pp - uC2 * vec2(asp, 1.) / uSc;
  float ra2 = dot(a, a) + 1e-7, rb2 = dot(b, b) + 1e-7;
  float Th = .5 * (atan(a.y, a.x) + atan(b.y, b.x));
  float U = .25 * (log(ra2) + log(rb2));
  vec2 gTh = .5 * (vec2(-a.y, a.x) / ra2 + vec2(-b.y, b.x) / rb2);
  vec2 gU = .5 * (a / ra2 + b / rb2);
  float side = sqrt(ra2) / (sqrt(ra2) + sqrt(rb2));
  float px = pix / uSc;
  float allow = 1.;
  for (int i = 0; i < 8; i++) { vec4 r = uKr[i]; if (r.z <= r.x) continue; allow = min(allow, mix(1., uKs[i], smoothstep(.18, -.04, rectSD(uv, r, asp)))); }
  float rr = exp(U);
  vec3 col = mix(vec3(.022, .02, .075), vec3(.06, .05, .18), smoothstep(1.6, .0, rr) * .75 * smoothstep(0., .5, uOpen));
  float outA = 0.;
  vec3 Lt = normalize(vec3(uL, .85));
  vec3 H = normalize(Lt + vec3(0., 0., 1.));
  float Umax = mix(-4.2, uUmax, uOpen);
  // the reveal seam: a line of transformation through the material. Near it the lattice tightens; on the new
  // side (right) the material is articulated and luminous, on the old side it is calmer skin.
  float sx = (uv.x - uSeam.x) * asp;
  float sy = max(max(uSeam.y - uv.y, uv.y - uSeam.z), 0.);
  float vfall = exp(-sy * sy * 14.);
  float seamBand = exp(-sx * sx * 140.) * vfall * uSeamA;
  float newSide = smoothstep(-.015, .05, sx) * exp(-max(sx, 0.) * 2.2) * vfall * uSeamA;
  float oldSide = smoothstep(.015, -.05, sx) * exp(-max(-sx, 0.) * 2.2) * vfall * uSeamA;
  // composition: an intricate rosette at the core, a frame of structure round the stage, open skin beyond
  float frameG = exp(-pow((dS - .06) * 9., 2.)) * smoothstep(-.02, .02, dS) * uObs;
  for (int j = 0; j < 3; j++) {
    float fi = float(2 - j);
    if (uFront > .5 && fi > 0.) continue;
    float Ui = U + log(1. + fi * .3), Ti = Th + fi * 2.1 + uRot * (1. + fi * .28);
    float k = uTw * (1. + fi * .14);
    float ph = (Ti + k * Ui) / 3.14159265;
    vec2 gph = (gTh + k * gU) / 3.14159265;
    float lg = length(gph) * px;                                       // one pixel, in sheet phase
    float aa = lg * 1.25 + 1e-4;
    float w = fract(ph) - .5;
    float wd = .15 + .075 * sin(Ui * 1.6 + fi * 2.1 + uFlow * .5) + .05 * sin(2. * Ti + uFlow * .3);
    wd *= smoothstep(0., .5, uOpen - fi * .12);
    float cover = smoothstep(wd + aa, wd - aa, abs(w));
    cover *= smoothstep(Umax, Umax - .45, Ui) * smoothstep(-3.7, -2.7, Ui);
    if (cover <= .001) continue;
    float kb = uTwB * (1. + fi * .1);
    float phb = 3. * (Th + fi * 1.3 + uRotB * (1. - fi * .2) - kb * Ui) / 3.14159265;
    vec2 gphb = 3. * (gTh - kb * gU) / 3.14159265;
    float lgb = length(gphb) * px;
    float aab = lgb * 1.25 + 1e-4;
    float wb = fract(phb) - .5;
    float inner = uS * smoothstep(-.7, -1.7, Ui);
    float wb2 = fract(phb * 2.) - .5;
    float crease = smoothstep(aab * 1.6, 0., .5 - abs(wb)) * uS + smoothstep(aab * 3.2, 0., .5 - abs(wb2)) * inner * .7;
    vec2 g = normalize(gph + 1e-6), gb = normalize(gphb + 1e-6);
    float across = w / max(wd, .02);
    vec2 nxy = g * across * .9 + gb * (wb * 2.) * .5 * uS + gb * (wb2 * 2.) * .24 * inner;
    vec3 N = normalize(vec3(nxy, 1.));
    float diff = .4 + .6 * max(dot(N, Lt), 0.);
    float spec = pow(max(dot(N, H), 0.), 70.);
    float fres = pow(1. - N.z, 2.5);
    float band = mod(floor(ph), 2.);
    vec2 cid = vec2(mod(floor(phb), 6.), band + fi * 3.);
    // colour travels along the material and turns across the fold: cyan on the lit face, violet in the fold
    float tone = Ui * .2 + fi * .19 + band * .33 + across * .07 + (hash(cid) - .5) * .06 * uS + uFlow * .03 + side * .45 * uSep;
    vec3 base = pal(tone);
    vec3 lc = base * diff + mix(vec3(.95, .97, 1.), base, .3) * spec * (.6 + .35 * uS) + pal(tone + .2) * fres * .55;
    lc = mix(lc, lc * .62, crease);
    lc *= 1. + .22 * uBright;

    // where this part of the material is structure rather than skin: a slow travelling field in the same
    // coordinates, plus the composed places (core, frame round the work, the new side of the seam)
    float reg = .5 + .5 * sin(2. * Ti + Ui * 1.7 - uFlow * .35 + fi * 1.1 + .9 * sin(Ui * .9 + uFlow * .21 - fi * .7));
    float coreG = smoothstep(-.2, -1.1, Ui);
    float place = max(smoothstep(.4, .66, reg) * .8, max(coreG, frameG));
    place = max(place, max(newSide, seamBand));
    float G = uGrid * mix(1., .3 + .7 * place, uReg);
    G *= smoothstep(uGrow + .5, uGrow - .3, Ui);                       // during the opening it grows outward from the core
    G = max(G * (1. - oldSide * .7), seamBand);
    if (uFront > .5) G = max(G, smoothstep(.0, .15, -dS) * uGrid);    // the front sheet opens as lattice
    // the lattice, drawn as if on a rounded sheet: lines along it at equal angles round the curve (so they
    // gather toward its edges, the way lines on a tube do), across it on the counter-phase, and golden rings
    // only at the core. Major lines and minor lines, and the minor ones only on the nearest sheet.
    float ac = clamp(across, -.985, .985);
    float ang = asin(ac) / 1.5707963;                                  // -1..1, equal steps round the curve
    float dAng = 1. / (1.5707963 * sqrt(1. - ac * ac) * max(wd, .02)); // d(ang)/d(phase)
    float vA = (ang + 1.) * 3.;                                        // six steps round the visible half
    float gA = 3. * dAng * lg;
    float lAmaj = line(abs(fract(vA * .5 + .5) - .5) * 2., gA, .62);
    float lAmin = line(abs(fract(vA + .5) - .5), gA, .42);
    float tight = max(seamBand, max(inner, uFine));
    float lBmaj = line(abs(wb), lgb, .62);
    float lBmin = line(abs(wb2) * .5, lgb, .42) * mix(.45, 1., tight);
    float wb4 = fract(phb * 4.) - .5;
    float lB4 = line(abs(wb4) * .25, lgb, .38) * seamBand;            // the seam tightens the lattice once more
    float uR = Ui * 2.078 + uFlow * .1;                                // 1 / log(golden ratio)
    float lR = line(abs(fract(uR) - .5), 2.078 * length(gU) * px, .5) * coreG;
    float edge = line(wd - abs(w), lg, .75);                           // the sheet's own contour
    float depth = fi == 0. ? 1. : fi == 1. ? .7 : .48;
    float facing = sqrt(1. - ac * ac);                                 // lines are clearest where the sheet faces us
    float maj = max(lAmaj, lBmaj);
    float mn = max(max(lAmin, lBmin), max(lB4, lR * .7)) * (fi == 0. ? 1. : .35);
    float lat = max(maj, mn * .62) * G * depth * (.45 + .55 * facing);
    lat *= smoothstep(.34, .14, lgb) * smoothstep(.5, .2, aa / max(wd, .02));
    float con = edge * (.32 + .5 * G) * depth;
    // colour: a neighbouring hue on the ramp, brighter on major lines, and brightest at the seam
    float lift = 1.2 + .45 * uBright + .35 * newSide + .6 * seamBand;
    vec3 lcL = pal(tone + .3 + ang * .08 + maj * .06) * lift * (.82 + .18 * maj) + vec3(.9, .95, 1.) * spec * .6;
    vec3 lcE = mix(lcL, vec3(.92, .94, 1.), .25);
    lc = mix(lc, lc * vec3(.72, .74, .9), oldSide * .45);              // the old side: quieter, cooler
    lc *= 1. + .25 * newSide;

    float opBase = (fi == 0. ? .66 : fi == 1. ? .54 : .46) * cover;
    float thin = smoothstep(.45, .18, aa / max(wd, .02));
    float opF = opBase * thin * mix(1., .26, G);                       // the skin thins where structure shows
    float opL = lat * cover * thin * .95;
    float opE = con * thin;
    float m = 1.;
    if (uFront > .5) m *= smoothstep(uHole, uHole + pix * 1.5, length(sp0 - uHoleC));
    else if (fi == 0. && uFrontOn > .5) m *= step(0., dS);
    m *= mix(1., allow, 1. - uFront);
    opF *= m; opL *= m; opE *= m;
    if (uFront > .5) {
      outA = opF + outA * (1. - opF); col = lc * opF + col * (1. - opF);
      outA = opE + outA * (1. - opE); col = lcE * opE + col * (1. - opE);
      outA = opL + outA * (1. - opL); col = lcL * opL + col * (1. - opL);
    } else {
      col = mix(col, lc, opF);
      col = mix(col, lcE, opE);
      col = mix(col, lcL, opL);
    }
  }
  if (uFront > .5) {
    // while the slider moves, the seam becomes a braid of the material: strands either side of it that cross
    // the seam wherever the field's two spiral families pass integer phase, so the braid moves as the material
    // turns. Clean curves, in the field's own colours.
    float amp = clamp((uSeam.z - uSeam.y) / .37, .5, 1.);            // narrower on a small screen
    float rib = smoothstep(.012, 0., sy) * uSeamR * smoothstep(.06, .03, abs(sx) / amp);
    if (rib > .002) {
      float pa = 3. * (Th + uRot + uTw * U) / 3.14159265;
      float pb = 4. * (Th + uRotB - uTwB * U) / 3.14159265;
      float c1 = cos(3.14159265 * pb), c2 = sin(3.14159265 * pa);
      float s1 = line(min(abs(sx - .021 * amp * c1), abs(sx + .021 * amp * c1)), pix, .62);
      float s2 = line(min(abs(sx - .012 * amp * c2), abs(sx + .012 * amp * c2)), pix, .48);
      vec3 rc1 = pal(U * .2 + uFlow * .03 + .25) * 1.5, rc2 = pal(U * .2 + uFlow * .03 + .62) * 1.45;
      float o2 = s2 * rib * .85, o1 = s1 * rib;
      outA = o2 + outA * (1. - o2); col = rc2 * o2 + col * (1. - o2);
      outA = o1 + outA * (1. - o1); col = rc1 * o1 + col * (1. - o1);
    }
    gl_FragColor = vec4(col * step(.0001, outA), outA); return;
  }
  gl_FragColor = vec4(col, 1.);
}`;

  const canvas = $('canvas.field'), frontCv = $('canvas.front'), stage = $('[data-stage]'), cam = $('[data-cam]'), heroEl = $('.hero');
  const pair = $('.pair'), forms = $$('.form'), persons = $$('.person');
  const keep = keeps(8);
  const seamEl = $('[data-stage] .seam');
  let h = null;
  const HSC = innerWidth < 900 ? .5 : .62;
  const st = { time: 0, rot: 0, rotB: 0, flow: 0, mom: 1, rip: 0, pal: 0, palT: 0, tw: 1.5, s: 0, open: 0, L: [-.45, .55], LT: [-.45, .55], c1: null, c2: null, sc: 1, obs: 0, hole: 0, holeC: [0, 0], frontOn: 0, revealOn: 0, seamR: 0, rv: -1, sep: 0, sv: null, seamV: 0, seamA: 0 };
  let U = null;

  const seamNow = () => { const se = seamEl && seamEl.getBoundingClientRect(); return se && se.height ? [(se.left + se.right) / 2 / innerWidth, 1 - se.bottom / innerHeight, 1 - se.top / innerHeight] : [-9, 0, 0]; };
  const farCorner = (r, c) => Math.max(...[[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]].map(([x, y]) => Math.hypot(x - c[0], y - c[1])));
  const rectUV = (r) => [r.left / innerWidth, 1 - r.bottom / innerHeight, r.right / innerWidth, 1 - r.top / innerHeight];

  function update(dt) {
    const t = T(), S = still();
    st.open = S ? 1 : eo(sm(0, 2000, t));
    st.mom = S ? 0 : Math.pow(1 - sm(0, 2800, t), 2);
    st.rip = follow(st.rip, 0, dt, 1.4);
    if (!S) {
      st.time += dt;
      st.rot += dt * (.035 + st.mom * .9 + st.rip * .5);
      st.rotB -= dt * (.024 + st.mom * .35 + st.rip * .25);
      st.flow += dt * (.1 + st.rip * .3);
    }
    const tm = S ? 40 : st.time + 40;
    // life: definition and twist drift on incommensurate periods, so the material gathers into a defined
    // structure, relaxes, and never quite repeats
    const restS = .34 + .42 * Math.pow(.5 + .5 * Math.sin(tm * .09 + Math.sin(tm * .031) * 2.2), 3);
    // the two sources meet now and then: the spiral becomes symmetric and the lattice gains a finer level
    const meet = Math.pow(.5 + .5 * Math.cos(tm * .052 + Math.sin(tm * .019) * 1.7), 6);
    const openS = sm(1200, 2200, t);
    const settle = sm(4000, 5000, t);
    st.pal = S ? st.palT : follow(st.pal, st.palT, dt, 1.8);
    st.L = S ? st.LT : [follow(st.L[0], st.LT[0], dt, 1.2), follow(st.L[1], st.LT[1], dt, 1.2)];
    if (!fine.matches && !S) st.LT = [-.45 + .12 * Math.sin(tm * .07), .55 + .08 * Math.cos(tm * .05)];

    const pr0 = pair.getBoundingClientRect();
    const pr = clamp((innerHeight * .95 - pr0.top) / (innerHeight * .55 + pr0.height * .3), 0, 1);
    const f = eio(sm(0, .7, pr));
    const core = centre(stage, .4, .42);
    // at rest the sources drift apart a little, never in the opening, never in the studio
    const dd = (S ? .012 : .022 * (1 - meet)) * settle * (1 - f), da = tm * .043;
    const off = [Math.cos(da) * dd * innerHeight / innerWidth, Math.sin(da) * dd];
    const fc = forms.map((e) => centre(e, .5, .5));
    const c1 = [core[0] + off[0] + (fc[0][0] - core[0]) * f, core[1] + off[1] + (fc[0][1] - core[1]) * f];
    const c2 = [core[0] - off[0] + (fc[1][0] - core[0]) * f, core[1] - off[1] + (fc[1][1] - core[1]) * f];
    const exact = S || t < END || tw || !st.c1;
    st.c1 = exact ? c1 : [follow(st.c1[0], c1[0], dt, 6), follow(st.c1[1], c1[1], dt, 6)];
    st.c2 = exact ? c2 : [follow(st.c2[0], c2[0], dt, 6), follow(st.c2[1], c2[1], dt, 6)];
    const fr = forms[0].getBoundingClientRect();
    const scS = clamp((fr.width / innerHeight) * 1.5, .16, .4);
    st.sc = (HSC * (1 + .03 * Math.sin(tm * .057))) * (1 - f) + scS * f;
    st.sep = f;
    st.s = S ? .5 : (openS * (1 - settle * .5) + restS * settle) * (1 - f) + (.62 + .2 * (restS - .34)) * f;
    st.tw = 2.7 + .35 * Math.sin(tm * .047) + .18 * Math.sin(tm * .083 + 1) + st.mom * 2.2 + st.rip * .7;

    // the lattice: grows from the core during the opening, is fullest through the reveal, then settles into
    // regions of structure and regions of skin; definition comes and goes with the material's own rhythm
    const grow = S ? 9 : -3.6 + 5.4 * eo(sm(1100, 2600, t));
    const gOpen = sm(1100, 1900, t);
    const gRest = .78 + .22 * (restS - .34) / .42;
    const grid = S ? .7 : (gOpen * (1 - settle) + gRest * settle) * (1 - f) + .85 * f;
    const reg = S ? 1 : (.6 + .4 * sm(3800, 5000, t)) * (1 - f * .6);
    const bright = S ? .3 : sm(1400, 2600, t) * (1 - settle * .7) + st.rip * .5;

    const rvOpen = S ? 1 : clamp((t - RV0) / (RV1 - RV0), 0, 1);
    const rv = S ? 1 : Math.min(rvOpen, sw());
    const sr = stage.getBoundingClientRect();
    const mid = [(st.c1[0] + st.c2[0]) / 2, (st.c1[1] + st.c2[1]) / 2];
    const cpx = [mid[0] * innerWidth, (1 - mid[1]) * innerHeight];
    const R = rv >= 1 ? 1e4 : farCorner(sr, cpx) * 1.06 * eo(sm(.18, .95, rv));
    st.hole = R / innerHeight;
    st.holeC = [cpx[0] / innerHeight, 1 - cpx[1] / innerHeight];
    st.obs = sm(.25, 1, rv) * (1 - f);
    const revealOn = !S && rv < 1 && (t > 1500 || tw);
    st.revealOn = revealOn ? 1 : 0;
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

    // the seam, where it is on screen; the material answers more while the slider moves
    const seamU = seamNow();
    const sv = h ? h.seam.value : 0;
    if (st.sv != null && !S) st.seamV = Math.min(1, st.seamV + Math.abs(sv - st.sv) * .12);
    st.sv = sv;
    st.seamV = S ? 0 : follow(st.seamV, 0, dt, 1.1);
    st.seamA = (S ? .5 : (.42 * sm(.6, 1, rv) + .58 * st.seamV)) * (1 - f);
    st.seamR = S ? 0 : sm(.02, .5, st.seamV) * sm(.9, 1, rv) * (1 - f);
    const frontOn = st.revealOn || st.seamR > .004;
    if (frontOn !== !!st.frontOn) { frontCv.classList.toggle('on', frontOn); if (frontOn && front) front.kick(); }
    st.frontOn = frontOn ? 1 : 0;

    const [K, KS] = keep();
    const rk = S ? 1 : sm(2100, 2700, t);
    if (rk < 1) for (let j = 0; j < KS.length; j++) KS[j] = 1 - (1 - KS[j]) * rk;
    U = {
      uC1: st.c1, uC2: st.c2, uL: st.L, uHoleC: st.holeC, uUmax: 1.9 - 1.2 * f, uOpen: st.open, uTw: st.tw, uTwB: 1.9 + .25 * Math.sin(tm * .061), uS: st.s, uSc: st.sc,
      uObs: st.obs, uPal: st.pal, uSep: st.sep, uFrontOn: st.revealOn, uHole: st.hole, uFlow: st.flow, uRot: st.rot, uRotB: st.rotB,
      uSeam: seamU, uSeamA: st.seamA, uSeamR: st.seamR, uGrid: grid, uGrow: grow, uReg: reg, uFine: S ? 0 : meet * settle * (1 - f), uBright: bright,
      uStage: rectUV(sr), uKr: K, uKs: KS, uFront: 0,
    };
    return U;
  }

  const NAMES = ['uUmax', 'uC1', 'uC2', 'uL', 'uHoleC', 'uOpen', 'uTw', 'uTwB', 'uS', 'uSc', 'uObs', 'uPal', 'uSep', 'uFront', 'uFrontOn', 'uHole', 'uFlow', 'uRot', 'uRotB', 'uGrid', 'uGrow', 'uReg', 'uFine', 'uBright', 'uSeam', 'uSeamA', 'uSeamR', 'uStage', 'uKr', 'uKs'];
  // lines are one to two pixels wide, so this renders nearer full resolution than the first Living Canvas;
  // the runner still lowers it on machines that cannot keep up
  const RES = { scale: .85, small: .7, min: .4 };
  const boot = () => {
    try { field = gl(canvas, FRAG, { ...RES, uniforms: NAMES, update, busy: () => st.open < 1 || st.rv < 1 || !!tw || st.rip > .02 || st.seamV > .01, awake: () => true }); } catch (e) { field = null; }
    if (!field) { root.classList.add('no-gl'); persons.forEach((p) => p.style.setProperty('--f', 1)); if (O.finish) O.finish(); return; }
    try { front = gl(frontCv, FRAG, { alpha: true, ...RES, uniforms: NAMES, update: () => (U ? Object.assign({}, U, { uFront: 1, uSeam: seamNow() }) : { uFront: 1 })  /* the seam read fresh: no frame of lag */, busy: () => !!st.frontOn, awake: () => !!st.frontOn }); } catch (e) { front = null; }
    window.L.field = field;
    field.kick();
  };
  requestAnimationFrame(() => setTimeout(boot, 0));
  addEventListener('resize', () => { st.rv = -1; field && field.busy(300); });
  if (fine.matches) addEventListener('pointermove', (e) => { if (!still()) { st.LT = [-.45 + (e.clientX / innerWidth - .5) * .35, .55 - (e.clientY / innerHeight - .5) * .3]; } }, { passive: true });
  document.addEventListener('motionchange', () => { if (still()) tw = null; st.rv = -1; field && field.kick(); });

  /* ---------- the hero: the projects and the comparison ---------- */
  h = hero({
    buttons: '.tile',
    sweep: { at: 4500, from: 100, rest: 24, path: [[24, 1100]], switchFrom: 100, switchPath: [[24, 900]] },
    // switching: the material gathers momentum, its lattice closes over the work, it takes the project's
    // colour and opens again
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
