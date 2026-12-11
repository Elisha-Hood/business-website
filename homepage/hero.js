/* The homepage field. Below the hero, each section with data-bloom anchors a quieter bloom of the same
   material (three sheets and their own engraved lattice) at a point on the page, so it scrolls with its
   section, breathes, and turns a little with the scroll; the two nearest the view are drawn.
   The hero: Harmonic Geometry, bloom II (studies/harmonic-vii), with a final polish: the opening
   blooms outward (it starts a little smaller and expands) with much less rotational pull; the wind is
   looser and the breathing and the second curl a touch gentler, so the curves are broader; a project
   switch starts sooner, its front edge is softer, and the field's own lattice lights along the same
   front beyond the devices, so the switch reads as part of the artwork.
   Earlier notes follow. */
/* Harmonic Geometry, bloom II (harmonic-vii), grown from the approved harmonic-vi: a project switch keeps
   the current site in view while a curved front, travelling out from the artwork's source with the lattice
   lit along it, turns it into the next one; and a slow second curl on the left, shared by the sheets and
   the lattice, lets forms grow from that side too, meet the main sweeps and recede.
   Earlier notes follow. */
/* Harmonic Geometry, bloom (harmonic-vi), grown from harmonic-v: the spiral's source sits beyond the
   stage's upper right, partly off the frame, and the material is broader and less wound, so the hero is
   framed by sweeping curves rather than built on a central vortex; the opening blooms in from that side,
   the lattice growing at the same radius as the colour from the first frame; the opening spin is calmer
   and the core light is gone; project switches are a local bloom round the devices while the field keeps
   breathing.
   Earlier notes follow. */
/* Harmonic Geometry, signature (harmonic-v), grown from harmonic-iv: the artwork scrolls with the page
   again (page-relative centre) while its breathing stays local; the sheets are narrower with brightness
   travelling along them and the far layers deeper, for negative space and hierarchy; the lattice is
   engraved (a dark gap with a bright core) so it reads over bright colour; intricacy gathers in a band
   round the work and turns slowly instead of random blobs; a softer stretch keeps the cells round;
   the flow-round and frames use rounded distances (no angular voids); the reveal lattice is drawn with
   smooth curves and lit nodes at its crossings.
   Earlier notes follow. */
/* Harmonic Geometry, precision and motion (harmonic-iv), grown from harmonic-iii: the composition is
   anchored in the window and breathes (scale, twist, stretch on incommensurate rhythms) while the page
   scrolls through it; the lattice shares that breathing; its two spiral families carry two colours and
   meet in small lit nodes, with a third, finer golden layer in the intricate places; the sheets are
   denser and more saturated, with less white; switches play slower; the studio forms are small and quiet.
   Earlier notes follow. */
/* Harmonic Geometry, refined. A copy of the hero-studies engine (studies/shared/study.js), run as
   experiment 2 only; the original Harmonic Geometry still runs from the shared engine, unchanged.

   What this copy changes, and only for experiment 2:
   - Clarity: the field renders at up to 0.9 of the screen instead of 0.46; no star field, no grain; tighter
     rims on the sheets. The lattice's lines are the same function, now drawn with real pixels.
   - One material: the lattice is laid in the same warped coordinates as the sheets (the same slow stretch,
     the same flow noise), so as the sheets sweep and stretch the grid sweeps and stretches with them, and
     its lines take the colour of the sheet they cross: cyan, violet, pink, not a pale overlay.
   - Freedom: the spiral breathes between tight and open, and a slow, area-keeping stretch turns through
     it, so the composition moves between a round spiral and long asymmetric sweeps. Kept still during the
     opening so the original reveal reads exactly as before.
   - The reveal: the same SVG lattice drawn in front of the empty stage, parting from the core; its lines now
     carry the palette and follow the same stretch. Moving the comparison slider wakes the lattice and the
     frames round the work along the seam.
   - The studio: Meridian's idea of a distinct form for each person, made of this lattice: rings for you,
     a round lattice for James, a rounded-square lattice for Samuel, each assembling as it scrolls in.

   The original header follows. */
/* Hero studies: one engine, three experiments (html[data-exp] = 1, 2 or 3), all grown from Afterglow.

   The light is Afterglow's: translucent sheets wound on logarithmic spirals, thin-film colour, a core that
   wakes first. Each experiment adds one idea:
   1 Afterglow Refined:  faint golden-step contours inside the sheets. The hero opens through an iris whose
                         edge is drawn by the light itself.
   2 Harmonic Geometry:  a curved lattice of crossing log spirals, in two depths, that grows out of the
                         sheets and dissolves back into colour. It draws in front of the empty stage, the
                         devices rise behind it from depth, then the lines part and the lattice makes room.
   3 Continuum:          the spiral wakes at the centre of the screen and travels to the stage, and the
                         interface is assembled by it: the screen's frame is traced, its picture swept in
                         from the core, the phone carried out along an arc.

   Below the hero, the studio sample: the light leaves the hero and becomes the three portraits, driven by
   scroll. One clock (window.OPEN) runs the shader, the DOM reveal and the CSS text animations; any input
   hurries the rest of the opening to its end within about 240 ms. */
(function () {
  const { vh, $, $$, still, gl, hero, keeps, centre, magnetic, menu, hex, mix, sm, follow, fine, clamp } = window.L;
  const root = document.documentElement;
  const EXP = +root.dataset.exp || 1;
  const O = window.OPEN || { mode: 'still', t: () => 1e9 };
  const eo = (k) => 1 - Math.pow(1 - k, 3);
  const eio = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  root.classList.add('js-reveal'); // the script runs the stage reveal; the CSS hold is only a fallback

  /* ---------- the clock ---------- */
  const END = 4300;
  let fin = null, runner = null;
  const raw = () => (O.mode === 'full' ? O.t() : O.mode === 'short' ? O.t() * 2.6 + 1400 : 1e9);
  const T = () => (still() ? 1e9 : fin ? fin.t + (performance.now() - fin.at) * fin.k : raw());
  const finish = () => { if (fin) return; const t = raw(); fin = { t, at: performance.now(), k: Math.max(1, (END - t) / 240) }; runner && runner.busy(500); };
  if (O.listeners) O.listeners.push(finish);

  // project switches play the reveal backwards part of the way, then forwards again
  let tw = null;
  const sw = () => { if (!tw) return 1; const k = clamp((performance.now() - tw.at) / tw.ms, 0, 1), v = tw.from + (tw.to - tw.from) * eio(k); if (k >= 1 && tw.to === 1) tw = null; return v; };
  const tweenTo = (to, ms) => new Promise((done) => { if (still()) { tw = null; return done(); } tw = { from: sw(), to, at: performance.now(), ms }; runner && runner.busy(ms + 150); setTimeout(done, ms); });

  /* ---------- the shader ---------- */
  const FRAG = `#define EXP ${EXP}
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 uRes, uC, uPtr;
uniform float uOff;  // the canvas rides with the page: where the window starts above its bottom, in buffer pixels
uniform float uHv;  // how much of the hero's own artwork is in view (0 once it has scrolled well away)
uniform float uTime, uOpen, uMom, uTw, uInt, uRip, uArms, uSc, uGeo, uSpin, uIr, uIrA, uIrPh, uStr, uStrA, uWarp, uF, uClean;  // uClean: a phone's quieter drawing (fewer sheets, one arm each, only the main grid)
uniform vec3 uCa, uCb, uCc, uCd;
uniform vec4 uK[8];
uniform float uKs[8];
uniform vec4 uStage;
uniform vec4 uB;    // a second curl: centre (uv), turn, reach
uniform vec4 uL[3];  // lower blooms: centre (uv), size, strength
uniform vec4 uLt[3]; // their wind, turn, hue offset, mirror
uniform float uLc[3]; // how far each opens its core (0 for the middle sections; the close opens it, so no coil shows)
uniform vec4 uN[3];
uniform float uNa[3];
// our own atan2: some phone GPUs get the built-in one wrong where x crosses zero, which shows as a vertical
// seam straight through each spiral's centre. A polynomial (error ~1e-5 rad), continuous everywhere but the usual cut
float at2(float y, float x){
  float ax = abs(x), ay = abs(y), t = min(ax, ay) / max(max(ax, ay), 1e-20), z = t * t;
  float r = ((-.0464964749 * z + .15931422) * z - .327622764) * z * t + t;
  r = ay > ax ? 1.5707963 - r : r; r = x < 0. ? 3.1415927 - r : r; return y < 0. ? -r : r;
}
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
// the noise's corner values from whole-number arithmetic only (every step exact below 2^24), so two neighbouring
// cells always agree on the corner they share. hash() magnifies rounding, and phone compilers may reorder
// (i + 1) * k, so the cells disagreed and each sheet's flow broke along straight lines on phones
vec2 perm(vec2 x){ return mod((x * 34. + 1.) * x, 289.); }
float noise(vec2 p){ vec2 i = mod(floor(p), 289.), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  vec2 j = mod(i + 1., 289.), a = perm(perm(vec2(i.x, j.x)) + i.y), b = perm(perm(vec2(i.x, j.x)) + j.y);
  a = abs(fract(a * 7. / 289.) * 2. - 1.); b = abs(fract(b * 7. / 289.) * 2. - 1.);  // a triangle wave: still uniform, and the same for any value congruent mod 289
  return mix(mix(a.x, a.y, u.x), mix(b.x, b.y, u.x), u.y); }
float rectSD(vec2 uv, vec4 r, float asp){ vec2 c = (r.xy + r.zw) * .5, h = abs(r.zw - r.xy) * .5; vec2 d = abs(uv - c) - h; d.x *= asp; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
vec3 film(float x){ return .5 + .5 * cos(6.2831853 * (x + vec3(0., .33, .67))); }
// a line at every integer of v, antialiased with a known derivative (atan's seam would break fwidth)
float lines(float v, float aa){ float d = .5 - abs(fract(v) - .5); return smoothstep(aa * 1.4, 0., d) * smoothstep(.45, .12, aa); }
// two families of logarithmic spirals crossing: curved cells that keep their shape at every scale
float lat(vec2 q, float N, float K, float rot, float pix){
  float r = length(q) + 1e-4, a = at2(q.y, q.x) - rot, L = log(r);
  float aa = N / 6.2831853 * sqrt(1. + K * K) * pix / r;
  return max(lines((a + K * L) * N / 6.2831853, aa), lines((a - K * L) * N / 6.2831853, aa));
}
// the material's slow, area-keeping stretch along a turning axis; the lattice and the sheets share it
float bend(float rr, float fi){ return .3 * sin(log(rr + .06) * 1.6 - uTime * .021 + fi * .7); }  // shared by sheets and grid
vec2 stretch(vec2 v){ vec2 e = vec2(cos(uStrA), sin(uStrA)), n = vec2(-e.y, e.x); return e * dot(v, e) * uStr + n * dot(v, n) / uStr; }
// the lattice, with the sheets' own flow added to its angle so the grid bends with them
float latw(vec2 q, float N, float K, float rot, float pix, float da){
  float r = length(q) + 1e-4, a = at2(q.y, q.x) - rot + da, L = log(r);
  float aa = N / 6.2831853 * sqrt(1. + K * K) * pix / r;
  return max(lines((a + K * L) * N / 6.2831853, aa), lines((a - K * L) * N / 6.2831853, aa));
}
// the two families of the lattice apart, so each can carry its own colour
vec2 lat2(vec2 q, float N, float K, float rot, float pix, float da){
  float r = length(q) + 1e-4, a = at2(q.y, q.x) - rot + da, L = log(r);
  float aa = N / 6.2831853 * sqrt(1. + K * K) * pix / r;
  return vec2(lines((a + K * L) * N / 6.2831853, aa), lines((a - K * L) * N / 6.2831853, aa));
}
float roundSD(vec2 uv, vec4 r, float asp, float rad){ vec4 s = r + vec4(rad / asp, rad, -rad / asp, -rad); s.zw = max(s.zw, s.xy + 1e-3); return rectSD(uv, s, asp) - rad; }
float segSD(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); return length(pa - ba * h); }
// a sheet's cross-section as a curved surface: the normal across its width (x in -1..1) lit by a light that
// slowly rolls along it (t), so each ribbon reads as turning in depth. x: diffuse, y: a soft sheen
vec2 curv(float x, float t){
  vec2 n = vec2(x, sqrt(max(1. - x * x, 0.)));
  vec2 L = normalize(vec2(-.45 + .3 * sin(t), 1.));
  float dif = max(dot(n, L), 0.);
  float sh = exp(-pow((x - L.x * .82) / .17, 2.));
  return vec2(dif, sh);
}
vec3 mini(vec2 q, float a){
  float rq = length(q), aq = at2(q.y, q.x); vec3 c = vec3(0.);
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float s = aq + uTw * 1.15 * log(rq + .06) - uTime * (.09 + .03 * fi) + fi * 3.1;
    float w = fract(s / 6.2831853 + fi * .5) - .5, d = abs(w);
    float aa = fwidth(w) * 1.5 + .004;
    float body = smoothstep(.17, .03, d);
    float rim = smoothstep(aa * 2.2, 0., abs(d - .1)) * smoothstep(.22, .06, fwidth(w));
    vec3 sc = mix(mix(uCa, uCb, .5 + .5 * sin(fi * 2. + rq * 3.)), film(w * 1.6 + rq * 1.4 + fi * .3) * (uCa + .3), .4);
    c += sc * (body * .34 + rim * .7) * exp(-rq * 1.5) * smoothstep(.0, .14, rq);
  }
  return c * a;
}
vec3 mg2(vec3 pk, vec3 vi){ return vec3(.86, .24, 1.) * mix(pk, vi, .4) * 1.9; }
vec3 pal5(float hc){
  vec3 mg = mg2(uCb, uCa); float h5 = fract(hc) * 5.;
  return h5 < 1. ? mix(uCa, uCb, smoothstep(0., 1., h5)) : h5 < 2. ? mix(uCb, mg, smoothstep(1., 2., h5)) : h5 < 3. ? mix(mg, uCd, smoothstep(2., 3., h5)) : h5 < 4. ? mix(uCd, uCc, smoothstep(3., 4., h5)) : mix(uCc, uCa, smoothstep(4., 5., h5));
}
// a lower bloom: three broad sheets of the hero's light round another centre, nothing else. Each only adds
// light (no dark shapes), its rim fades smoothly where it would get too fine to draw, and there is no lattice,
// so no line here is ever cut off.
void bloomL(inout vec3 col, vec2 uv, float asp, float pix, vec4 L, vec4 Lt, float Lc){
  if (L.w <= .001) return;
  vec2 q0 = (uv - L.xy) * vec2(asp, 1.); q0.x *= Lt.w;
  vec2 p = stretch(q0) / L.z;
  float soft = 0., shw = 0.; vec3 shc = vec3(0.);
  for (int j = 0; j < 3; j++) {
    float fi = float(2 - j);
    vec2 q = p * (1. + fi * .3);
    float rr = length(q), aq = at2(q.y, q.x);
    // a fan of three ribbons aimed into the section (Lt.y), each swaying on its own slow rhythm, curling lightly
    float sway = .24 * sin(uTime * (.07 + .016 * fi) + fi * 2.1 + Lt.z * 6.) + .1 * sin(uTime * .15 + fi * 4.);
    float curl = Lt.x * .45 + .22 * sin(uTime * .061 + fi * 1.4 + Lt.z * 5.);  // its wind tightens and opens, as the hero's does
    float s = aq - Lt.y - .55 * (fi - 1.) - sway + curl * log(rr + .06)
            + .4 * (noise(q * 1.1 + vec2(fi * 3.1 + 7.3, uTime * .055)) - .5) + bend(rr, fi);
    float w = fract(s / 6.2831853 + .5) - .5, d = abs(w);
    float width = .075 + .02 * sin(rr * 2.2 + fi * 1.3 + uTime * .09);
    float fw = fwidth(w), aa = min(fw, .05) * .9 + 1e-4;
    float body = smoothstep(width + aa, width - aa, d), x = w / width;
    float dout = max(d - width, 0.) * 6.2831853 * rr;                       // distance outside the sheet, in screen units
    float halo = exp(-dout * dout / .006);
    vec2 cv = curv(x, rr * 1.6 - uTime * .07 + fi * 2.1 + Lt.z * 4.);
    float shade = mix(.5 + .5 * sqrt(max(1. - x * x, 0.)), .34 + .7 * cv.x, .7), hl = mix(exp(-pow((x + .38) / .22, 2.)), cv.y, .75);
    float edge = smoothstep(aa * 1.8, 0., abs(d - width)) * smoothstep(.06, .025, fw);
    float fall = smoothstep(Lc * .5, .25 + Lc, rr) * exp(-rr * (.52 + fi * .12));
    vec3 sc = pal5(fi * .29 + rr * .42 - uTime * .026 + sin(w * 6.2831853) / (6.2831853 * width) * .06 + Lt.z);
    float glow = .45 + .55 * pow(.5 + .5 * sin(rr * 2. - uTime * .26 + fi * 2.3), 2.);
    float near = mix(.6, 1., (2. - fi) / 2.);
    float a = body * (.6 + .3 * shade) * fall * L.w * near;
    vec3 surf = (sc * (.42 + .86 * shade) + mix(sc, vec3(1.), .16) * hl * .42) * glow * near;
    col = mix(col, max(col, surf), a);
    col += sc * halo * (1. - body) * .16 * fall * L.w * glow * near;      // the light it gives off
    col += mix(sc, vec3(1.), .15) * edge * .28 * fall * fall * 1.6 * L.w * glow * near;  // the rim fades with its sheet, never a lone line
    float open = smoothstep(Lc * .5, .25 + Lc, rr);
    soft += smoothstep(width + .07, width - .02, d) * open * near;  // a soft footprint: the grid gathers over a sheet without an edge
    shc += sc * body * open; shw += body * open;
  }
  // the bloom's grid, drawn in the front sheet's own coordinates: the same centre, turn, sway and flow, and
  // part of its wind, so the geometry bends, breathes and turns with the colour as one material. Where it
  // shows comes from a slow field of its own, so it gathers in places and leaves others open
  float gr = length(p) + 1e-4, Lg = log(gr);
  float sway0 = .24 * sin(uTime * .07 + Lt.z * 6.) + .1 * sin(uTime * .15);
  float da = -Lt.y - sway0 + .4 * (noise(p * 1.1 + vec2(7.3, uTime * .055)) - .5) + (Lt.x * .45 + .22 * sin(uTime * .061 + Lt.z * 5.)) * .5 * Lg + bend(gr, 0.);
  vec2 F = lat2(p, 20., 1.1, 0., pix / L.z, da);
  float def = smoothstep(.32, .78, noise(p * 1.15 + vec2(uTime * .03, -uTime * .022) + Lt.z * 9.));
  float vis = (.05 + .45 * def * def + .5 * clamp(soft, 0., 1.)) * smoothstep(Lc * .5 + .05, Lc + .4, gr) * exp(-gr * .55) * L.w * (1. - .15 * uClean);
  vec3 gc = shw > .001 ? shc / shw : uCc;
  float cs = .5 + .5 * sin(Lg * 2.2 - uTime * .08);
  vec3 cA = mix(mix(uCc, uCd, cs), gc, .35) * 1.25, cB = mix(mix(uCb, mg2(uCb, uCa), 1. - cs), gc, .35) * 1.2;
  col += ((cA * F.x + cB * F.y) * .3 + mix(gc, vec3(1.), .5) * F.x * F.y * .35 * (1. - .6 * uClean)) * vis;
  // cells that fill with colour for a while, as in the hero's lattice
  float a1 = at2(p.y, p.x) + da;
  vec2 cl = vec2(a1 + 1.1 * Lg, a1 - 1.1 * Lg) * 20. / 6.2831853, id = floor(cl), fc = fract(cl);
  float ph = uTime * .07 + hash(id) * 7.;
  float on = step(.9, hash(id + floor(ph))) * pow(sin(fract(ph) * 3.14159), 2.);
  float inner = smoothstep(0., .3, min(min(fc.x, 1. - fc.x), min(fc.y, 1. - fc.y)));
  col += mix(gc, film(hash(id) + uTime * .01) * (uCa + .25), .5) * on * inner * .14 * vis;
}
void main(){
  vec2 uv = (gl_FragCoord.xy - vec2(0., uOff)) / uRes;
  float asp = uRes.x / uRes.y, pix = 1. / uRes.y;
  // the material flows freely behind the work: nothing bends it into the stage's shape
  vec2 uvf = uv;
  // the second curl: the material turns round a slow point on the left, so forms grow from that side too
  // and meet the main sweeps; the lattice reads the same coordinates, so it curls with them
  if (uB.z != 0.) {
    vec2 dB = (uvf - uB.xy) * vec2(asp, 1.);
    float wB = uB.z * exp(-dot(dB, dB) / (uB.w * uB.w));
    float cB = cos(wB), sB = sin(wB);
    uvf = uB.xy + vec2(cB * dB.x - sB * dB.y, sB * dB.x + cB * dB.y) / vec2(asp, 1.);
  }
  vec2 p = stretch((uvf - uC) * vec2(asp, 1.)) / uSc;
  float o = uOpen;
  vec3 night = mix(vec3(.014, .016, .062), vec3(.04, .03, .15), smoothstep(1.5, 0., length(p)) * .85);
  vec3 col = vec3(0.);
  float r0 = length(p);
  float bodies = 0.;
  vec3 shc = vec3(0.); float shw = 0.;
  // the sheets, farthest first, each one a defined surface: a crisp edge, shading across its width as if
  // it were curved, a contour where it turns, a fold line inside it, and translucent over the ones behind.
  // The same pixel-exact antialiasing as the lattice, so the two have the same definition.
  float bsoft = 0.;
  for (int j = 0; j < 5; j++) {
    float fi = float(4 - j);
    if (uHv <= .002) break;
    if (fi > 2.5) continue;  // three broad sheets, no stack of parallel bands
    float oi = smoothstep(fi * .07, .55 + fi * .09, o);
    if (oi <= 0.) continue;
    float depth = 1. + fi * .32;
    vec2 q = p * depth + (uPtr - .5) * (.03 + fi * .035);
    float rq = length(q), aq = at2(q.y, q.x);
    float rr = rq / (.08 + .92 * oi);
    float spin = uTime * (.045 + .018 * fi) * (1. + uMom * 1.5 + uRip * 2.);
    float s = aq + (uTw * (1. + .06 * fi) + uMom * .35 + uRip * .4) * log(rr + .06) - spin + fi * 1.9
            + .55 * (noise(q * 1.3 + vec2(fi * 3.1, uTime * .04)) - .5)
            + uWarp * bend(rr, fi);  // a slow S along each sheet once the opening settles, so no edge runs straight
    float arms = 1.;
    float w = fract(s * arms / 6.2831853 + fi * .37) - .5, d = abs(w);
    float width = .12 + .04 * sin(rr * 2.6 + fi * 1.3 + uTime * .05);
    float fw = fwidth(w);
    float aa = min(fw, .05) * .9 + 1e-4;
    float body = smoothstep(width + aa, width - aa, d);
    float x = w / width;                                                  // -1..1 across the sheet
    vec2 cv = curv(x, rr * 1.5 - uTime * .06 + fi * 1.7);                // a light rolling along it, so it turns in depth
    float shade = mix(.5 + .5 * sqrt(max(1. - x * x, 0.)), .34 + .7 * cv.x, .7);  // rounder in the middle, one side in shade
    float hl = mix(exp(-pow((x + .38) / .2, 2.)), cv.y, .75);           // where its curve catches the light
    float edge = smoothstep(aa * 1.6, 0., abs(d - width)) * smoothstep(.08, .035, fw);
    float fall = smoothstep(.0, .16, rr) * exp(-rr * (.62 + fi * .14));
    vec3 irid = film(w * 1.6 + rr * 1.1 + fi * .23 + uTime * .015);
    // Afterglow's colours travel along each sheet, each sheet starting elsewhere in the cycle, so neighbours
    // separate: violet, pink, electric blue, cyan
    float hc = fract(fi * .29 + rr * .42 - uTime * .014 + sin(w * 6.2831853) / (6.2831853 * width) * .06);  // continuous where w wraps
    // five stops: violet, pink, magenta, electric blue, cyan (magenta is pink leaning into violet)
    vec3 mg = mg2(uCb, uCa);  // rich magenta, kept in the palette's family
    float h5 = hc * 5.;
    vec3 base = h5 < 1. ? mix(uCa, uCb, smoothstep(0., 1., h5)) : h5 < 2. ? mix(uCb, mg, smoothstep(1., 2., h5)) : h5 < 3. ? mix(mg, uCd, smoothstep(2., 3., h5)) : h5 < 4. ? mix(uCd, uCc, smoothstep(3., 4., h5)) : mix(uCc, uCa, smoothstep(4., 5., h5));
    vec3 sc = mix(base, irid * (base + .2), .07);
    // brightness travels along each sheet in slow pulses, and the far layers sit deeper: a hierarchy of
    // a few lit curves over quieter ones, with dark between them
    float glow = .45 + .55 * pow(.5 + .5 * sin(rr * 2.4 - uTime * .16 + fi * 2.3), 2.);
    float near = mix(.55, 1., (4. - fi) / 4.);
    float a = body * (.36 + .3 * shade) * fall * oi * mix(.75, 1., near) * uHv;
    vec3 surf = sc * (.38 + .82 * shade) + mix(sc, vec3(1.), .14) * hl * .42;
    col = mix(col, surf * uInt * glow * near, a);
    col += mix(sc, vec3(1.), .1) * (edge * .3) * fall * oi * uHv * uInt * (.55 + .45 * glow) * near;
    bodies += body * oi * smoothstep(.0, .16, rr);
    bsoft += smoothstep(width + .07, width - .03, d) * oi * smoothstep(.0, .16, rr);  // a soft footprint, so the grid fades in and out over a sheet instead of switching at its edge
    shc += sc * body * oi; shw += body * oi;
  }
  // the core wakes first, and stays as a small light at the centre
  float coreR = mix(.002, .05, smoothstep(0., .35, o)) * (1. + .08 * sin(uTime * .7));
  col += uCa * exp(-r0 * r0 / coreR) * .3 * uInt * uHv;  // a small coloured light at the source, no white
  bloomL(col, uv, asp, pix, uL[0], uLt[0], uLc[0]);
  bloomL(col, uv, asp, pix, uL[1], uLt[1], uLc[1]);
  bloomL(col, uv, asp, pix, uL[2], uLt[2], uLc[2]);
  
  bodies = clamp(bodies, 0., 1.);
  vec3 lc = mix(mix(uCc, vec3(.92, .94, 1.), .45), film(length(p) * .9 + uTime * .01) * (uCa + .35), .3);

#if EXP == 1
  // contours etched into the sheets: half-golden steps on a softened hexagon, turning slowly
  {
    float a = at2(p.y, p.x) - uSpin * .5, seg = 1.0471976;
    float hr = r0 * mix(1., cos(mod(a, seg) - seg * .5) / .8660254, .55) + 1e-4;
    float lv = log(hr) / .2406;
    float ln = lines(lv, pix / uSc / (hr * .2406));
    col += lc * ln * bodies * .26 * uGeo * smoothstep(.03, .16, r0) * exp(-r0 * .5) * uInt;
  }
  // the iris the hero opens through: its edge is a line of the same light
  if (uIrA > 0.) {
    vec2 q = (uv - uC) * vec2(asp, 1.);
    float th = at2(q.y, q.x);
    float R = uIr * (1. + .07 * sin(3. * th + uIrPh));
    float d = length(q) - R;
    vec3 rc = mix(vec3(1.), film(sin(th) * .25 + R * .8 + uTime * .05) * (uCa + .4), .55);
    col += rc * (exp(-d * d / (.003 * .003)) * .85 + exp(-max(d, 0.) * 26.) * .22 * step(0., d)) * uIrA;
  }
#endif

#if EXP == 2
  if (uHv > .002) {
    vec2 g = stretch((uvf - uC) * vec2(asp, 1.));
    float da = uWarp * .55 * (noise(g / uSc * 1.3 + vec2(0., uTime * .04)) - .5);   // the nearest sheet's own flow, bending the grid
    float gr = length(g) + 1e-4;
    // the lattice blooms at the same radius as the front sheet's colour, a little ahead of it
    float front = 2.6 * (.08 + .92 * smoothstep(0., .55, o)) * uSc + .25;
    float grow = smoothstep(front, front - .35, gr);
    float def = smoothstep(.3, .72, noise(g * 1.35 + vec2(uTime * .02, -uTime * .015)));
    float vis = clamp(mix(.07, .025, uWarp) + .3 * def * def + clamp(bsoft, 0., 1.) * .95, 0., 1.) * uHv * (1. - .85 * uF) * grow * smoothstep(.04, .3, gr) * exp(-gr * .75);  // kept back from the source, where the grid would crowd
    float ds = roundSD(uv, uStage, asp, .03);
    // the lattice breathes with the sheets: the same scale (expansion moves the cells outward in log space)
    // and part of the same twist, so when the spiral curls tighter the grid curls with it
    vec2 gb = g / uSc;
    float tws = (uTw - .62) * .45 * log(gr / uSc + .06);
    float dab = da + tws + uWarp * bend(gr / uSc, 0.);  // the front sheet's S as well
    vec2 F1 = lat2(gb, 12., 1.1, uSpin, pix / uSc, dab);
    float L1 = max(F1.x, F1.y);
    float R1 = lines(log(gr / uSc) / .4812 , pix / (gr * .4812));                 // rings at golden steps
    vec2 g2 = gb * 1.618 + (uPtr - .5) * .06;                                // a deeper, finer layer that moves more
    float L2 = latw(g2, 12., 1.1, -uSpin * .7, pix * 1.618 / uSc, dab * .6);
    // cells that fill with colour for a while
    float a1 = at2(gb.y, gb.x) - uSpin + dab, Lg = log(gr / uSc);
    vec2 cs = vec2(a1 + 1.1 * Lg, a1 - 1.1 * Lg) * 12. / 6.2831853;
    vec2 id = floor(cs), fc = fract(cs);
    float ph = uTime * .05 + hash(id) * 7.;
    float on = step(.88, hash(id + floor(ph))) * pow(sin(fract(ph) * 3.14159), 2.);
    float inner = smoothstep(0., .3, min(min(fc.x, 1. - fc.x), min(fc.y, 1. - fc.y)));
    col += (film(hash(id) + uTime * .01) * (uCa + .25)) * on * inner * .1 * vis * uInt * (1. - uClean);
    // the slider: along the seam, above and below the work, the lattice wakes
    // the lines take the colour of the sheet they cross, a little lighter; outside the sheets, Afterglow's ice
    vec3 sheetC = shc / max(shw, .001);
    vec3 gc = mix(uCc * .95, sheetC * 1.35, smoothstep(.05, .6, shw));
    // each family its own colour, travelling along it: one leans cyan and electric blue, the other pink and
    // magenta; where they cross they meet in a small lit node
    float tA = .5 + .5 * sin(Lg * 2.2 - uTime * .09 + cs.x * .21);
    float tB = .5 + .5 * sin(Lg * 2.2 - uTime * .07 + cs.y * .21 + 2.);
    vec3 cA = mix(mix(uCc, uCd, tA), gc, .35) * 1.25, cB = mix(mix(uCb, mg2(uCb, uCa), tB), gc, .35) * 1.2;
    vec2 nd = min(fc, 1. - fc) * vec2(length(vec2(1., 1.1)) * gr / uSc * 6.2831853 / 12.);
    float node = smoothstep(pix * 3.2, pix * 1.2, length(nd));
    // intricate places come and go: some regions gather a finer golden layer, others stay open
    float band = exp(-pow((log(gr / uSc) + .55) / .55, 2.));                  // a ring of intricacy round the work
    float sector = pow(.5 + .5 * cos(at2(gb.y, gb.x) - uTime * .035 - 1.), 2.); // turning slowly, so it comes and goes
    float dense = clamp(band * (.35 + .65 * sector) + .25 * smoothstep(.55, .85, def), 0., 1.);
    float L3 = latw(gb * 2.618, 12., 1.1, uSpin * 1.3, pix * 2.618 / uSc, dab * .4);
    float rich = .35 * (1. - uClean);                                                    // a phone draws only the main grid and its nodes
    vec3 lat = cA * F1.x * .32 + cB * F1.y * .32 + mix(cA, cB, .5) * R1 * .16 * rich + mix(gc, vec3(1.), .55) * node * .32 * (1. - .6 * uClean);  // on a phone the nodes are a whisper
    lat += (gc * L2 * (.05 + .22 * dense) + mix(cB, cA, .5) * L3 * .16 * dense * dense) * rich;
    vis *= 1. - .45 * uClean;
    // engraved: a fine dark gap either side of each line, then its lit core, so it reads over bright colour
    float gap = max(max(F1.x, F1.y), L2 * .5 * rich);
    col *= 1. - .32 * (1. - .6 * uClean) * gap * vis * smoothstep(.0, .5, shw);
    col += lat * vis * uInt * (1. + .5 * smoothstep(.1, .6, shw));
  }
#endif

  // the studio: the light becomes the three portraits
  for (int i = 0; i < 3; i++) {
    float a = uNa[i];
    if (a <= .001) continue;
    vec4 n = uN[i];
    vec2 q = (uv - n.xy) * vec2(asp, 1.) / n.z;
#if EXP == 1
    col += mini(q / (.3 + .7 * a), a);
#elif EXP == 2
    // Meridian's distinct forms, kept small and quiet: a crisp rim round each portrait (round for James,
    // a rounded square for Samuel), and a soft light round it that breathes
    float sq = i == 2 ? 1. : 0.;
    vec2 qa = abs(q);
    float r = mix(length(q), pow(pow(qa.x, 4.) + pow(qa.y, 4.), .25), sq) + 1e-4;
    float ang = at2(q.y, q.x), dir = i == 1 ? 1. : -1.;
    float px = pix / n.z;
    float rim = smoothstep(px * 1.5, 0., abs(r - .68));
    vec3 nc = i == 1 ? mix(uCc, uCd, .35 + .3 * sin(ang + uTime * .1)) : i == 2 ? mix(uCb, uCa, .35 + .3 * sin(ang + uTime * .1)) : mix(uCa, uCc, .3);
    float halo = exp(-pow((r - .68) / .07, 2.));                          // a soft light round the rim, breathing
    col += nc * (rim * .55 + halo * (.1 + .05 * sin(uTime * .4 + float(i) * 2.))) * a;
#else
    col += mix(uCa, vec3(1.), .4) * exp(-dot(q, q) * 1.6) * .45 * a;
#endif
  }
#if EXP == 2
  // and a thread of the grid joins them: a gentle curve like the lattice's own, tapering to nothing at both
  // ends (no caps, so never an empty outline), its colour passing from one portrait's to the next, with a
  // soft light drifting along it from one person to the next
  for (int i = 0; i < 2; i++) {
    float a = smoothstep(.92, 1., min(uNa[i], uNa[i + 1]));  // only once both have arrived: never a line across the text
    if (a <= .001) continue;
    vec2 pa = uN[i].xy * vec2(asp, 1.), pb = uN[i + 1].xy * vec2(asp, 1.), pp = uv * vec2(asp, 1.);
    vec2 dir = normalize(pb - pa);
    pa += dir * uN[i].z * .8; pb -= dir * uN[i + 1].z * .8;  // from just outside one rim (at .68) to the next
    float len = length(pb - pa);
    vec2 nrm = vec2(-dir.y, dir.x); if (nrm.x > .01) nrm = -nrm;      // a row bows upward, a column toward the margin
    float h = len * .035, R = (len * len * .25 + h * h) / (2. * h);
    vec2 cc = (pa + pb) * .5 - nrm * (R - h);
    float t = dot(pp - pa, dir) / len;
    float d = abs(length(pp - cc) - R);
    float taper = smoothstep(0., .1, t) * smoothstep(1., .9, t);
    float drift = exp(-pow((t - fract(uTime * .06 + float(i) * .5)) / .09, 2.));
    vec3 tc = mix(i == 0 ? mix(uCa, uCc, .3) : mix(uCc, uCd, .35), i == 0 ? mix(uCc, uCd, .35) : mix(uCb, uCa, .35), clamp(t, 0., 1.));
    col += mix(tc, vec3(1.), .25) * exp(-pow(d / (pix * 1.2), 2.)) * taper * (.32 + .4 * drift) * a;
    col += tc * exp(-pow(d / (pix * 6.), 2.)) * taper * drift * .12 * a;  // the drifting light's soft glow
  }
#endif

  col = 1. - exp(-col * 1.45);
  col = max(mix(vec3(dot(col, vec3(.3, .55, .15))), col, 1.28), 0.);
  float allow = 1., keepAll = 1.;
  for (int i = 0; i < 8; i++) {
    vec4 r = uK[i];
    if (r.z <= r.x) continue;
    // behind text the light only softens. Each block's softening is measured from its edge in screen units
    // (the same in every direction, whatever the block's shape) and the blocks combine as one field, so
    // there is no crease where one takes over from another and no band in the gap between two
    vec2 kc = (r.xy + r.zw) * .5 * vec2(asp, 1.), kh = (r.zw - r.xy) * .5 * vec2(asp, 1.);
    vec2 kq = abs(uv * vec2(asp, 1.) - kc) - kh;
    float sd = length(max(kq, 0.)) + min(max(kq.x, kq.y), 0.);
    float dim = (1. - uKs[i]) * (.55 + .2 * uClean) * smoothstep(.3, -.06, sd);
    keepAll *= 1. - dim;
  }
  allow = keepAll;
  vec3 outc = night + col * allow;
  // a fixed, invisible grain of about one level: dark gradients would otherwise step into bands, and a phone
  // enlarging the drawing turns each step into a faint vertical line
  outc += (hash(gl_FragCoord.xy) + hash(gl_FragCoord.xy + 37.1) - 1.) * 1.3 / 255.;
  gl_FragColor = vec4(outc, 1.);
}`;

  const PAL = {
    // violet, pink, cyan, and Afterglow's electric blue as a fourth
    if: [hex('#6d45ff'), hex('#ff4fb4'), hex('#3fe2ff'), hex('#2f63ff')],
    pg: [hex('#2f7bff'), hex('#6ff0ff'), hex('#a46bff'), hex('#4b3dff')],
  };
  // where the light rests in the studio, per experiment: brightness, twist, size of the main spiral
  const STUDIO = { 1: { int: .5, tw: 1.6, sc: 1 }, 2: { int: .55, tw: .9, sc: 1 }, 3: { int: .85, tw: 2.2, sc: .55 } }[EXP];
  const SRC = innerWidth < 700 ? [1.3, -.85] : [1.07, -.34], SC0 = innerWidth < 700 ? 2 : 1.4, TW0 = .62; // on a phone, further out, so no vortex sits mid-screen // the source's place in stage units, its size, its wind
  const NODE = { 1: 3.4, 2: 1.55, 3: 1.6 }[EXP]; // a portrait's light, in orb radii

  const canvas = $('canvas.field'), stage = $('[data-stage]'), cam = $('[data-cam]'), heroEl = $('.hero');
  const screenEl = $('.screen'), cmpD = $('[data-cmp=d]'), phone = $('.phone'), baseEl = $('.base');
  const orbit = $('.orbit'), orbs = $$('.orb'), nodes = $$('.node'), studio = $('.studio');
  // the other pages: a bloom per section (the first large, like a hero; tall sections get more), alternating
  // sides and turning through the palette; and the text blocks ask the light for room. A page can still say
  // exactly what it wants with its own data-bloom / data-keep, which this leaves alone
  if (!stage) {
    // a phone is narrow and its sections tall: the blooms sit further in and come more often
    let side = 1, n = 0; const nar = innerWidth < 700, xr = nar ? .9 : 1.05, xl = nar ? .1 : -.08, bz = nar ? .78 : .68;
    $$('main > section, main > nav, body > .foot').forEach((sec, i) => {
      if (sec.dataset.bloom) return;
      if (i === 0) { sec.dataset.bloom = '1.02,.02,1.15,1.0,1,.15,1.1,.4'; return; }
      const k = Math.max(1, Math.min(4, Math.round(sec.offsetHeight / (innerHeight * (nar ? .8 : 1.1)))));
      sec.dataset.bloom = Array.from({ length: k }, (_, j) => {
        side = -side; n++;
        const y = ((j + .5) / k).toFixed(2), hue = ((n * .23) % 1).toFixed(2);
        return side > 0 ? `${xr},${y},${bz},1.0,1,${hue},.85` : `${xl},${y},${bz},1.05,-1,${hue},.8`;
      }).join(';');
    });
    $$('.top, .crumbs, .page-head-grid, .work-head, .reel, .next, .split, .numbered, .faq, .steps, .facts, .said, .project, .cost-grid, .duo, .chain, .contact-grid, .finale-grid, .lost .wrap, .intro-p, .cmp-foot, .foot').forEach((el) => { if (!el.dataset.keep) el.dataset.keep = '.18'; });
  }
  const keep = keeps(8, vh);
  // on a page without the hero (every page but the homepage) only the blooms, their grid and the text's
  // room are drawn: everything the hero measures reads as an empty box far above the page
  const NONE = { left: 0, right: 0, top: -1e5, bottom: -1e5, width: 0, height: 0 };
  // the lower blooms: data-bloom="x, y, size, wind, mirror, hue, strength[, open core]" (x, y in section fractions);
  // a section may hold several, split by ;
  const blooms = $$('[data-bloom]').flatMap((el) => el.dataset.bloom.split(';').map((b) => { const v = b.split(',').map(Number); return { el, x: v[0], y: v[1], z: v[2], tw: v[3], m: v[4], hue: v[5], k: v[6], core: v[7] || 0 }; })).map((b, i) => ((b.i = i), b));
  const LA = new Float32Array(12), LT = new Float32Array(12); LA.many = LT.many = true;
  const LC = new Float32Array(3); LC.f1 = true;
  let h = null;
  const N = new Float32Array(12); N.many = true;
  const NA = new Float32Array(3); NA.f1 = true;
  const st = { time: 30, spin: 0, open: 0, mom: 1, rip: 0, ptr: [.5, .5], ptrT: [.5, .5], pal: PAL.if.map((c) => c.slice()), palT: PAL.if, c: null, sc: 1, tw: .62, int: 1.15, rv: -1, ir: 0, irA: 0, irPh: 0, geo: 0, fr: 0, pr: -1, str: 1, strA: .6, warp: 0, obs: 0, f: 0, sv: null, seamV: 0, seamA: 0 };

  const rectUV = (r) => [r.left / innerWidth, 1 - r.bottom / vh(), r.right / innerWidth, 1 - r.top / vh()];
  const farCorner = (r, c) => Math.max(...[[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]].map(([x, y]) => Math.hypot(x - c[0], y - c[1])));
  const svgEl = (tag, attrs) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  /* ---------- 1: the iris ---------- */
  function reveal1(rv, c) {
    if (rv >= 1) { stage.style.clipPath = ''; st.irA = 0; cam.style.setProperty('--dz', 0); cam.style.setProperty('--glow', 1); return; }
    const r = stage.getBoundingClientRect();
    const R = farCorner(r, c) * 1.12 * eo(rv), ph = st.time * .4, pts = [];
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2, rr = R * (1 + .07 * Math.sin(3 * a + ph));
      pts.push(`${(c[0] - r.left + Math.cos(a) * rr).toFixed(1)}px ${(c[1] - r.top - Math.sin(a) * rr).toFixed(1)}px`);
    }
    stage.style.clipPath = `polygon(${pts.join(',')})`;
    st.ir = R / vh(); st.irPh = ph; st.irA = sm(0, .05, rv) * (1 - sm(.82, 1, rv));
    cam.style.setProperty('--dz', (-200 * (1 - eo(rv))).toFixed(1));
    cam.style.setProperty('--glow', sm(.5, 1, rv).toFixed(3));
  }

  /* ---------- 2: the lattice in front of the stage ---------- */
  let latSvg = null, latG = null, latN = null, latC = [0, 0];
  // its size is held to the window's height at load (re-read only when the width changes), so a change of
  // height alone, like a preview frame or a phone's toolbar, neither stretches nor rescales it
  let AN = null, HR0 = 0, H0 = vh(), W0 = innerWidth;
  // on a phone the artwork is an ambience: broader, calmer, one curl. It is fixed to the page (no parallax):
  // the canvas rides with the scroll, so art and content always move together
  const MOB = innerWidth < 700, PAR = 1, CALM = MOB ? .5 : 1;
  const kH = () => H0 / vh();
  function buildLat() {
    if (latSvg) latSvg.remove();
    const r = stage.getBoundingClientRect(), c = [r.left + r.width * SRC[0], r.top + r.height * SRC[1]];
    latC = [c[0] - r.left, c[1] - r.top];
    latSvg = svgEl('svg', { class: 'lat', width: r.width, height: r.height, viewBox: `0 0 ${r.width} ${r.height}`, 'aria-hidden': 'true' });
    const defs = svgEl('defs', {}), grad = svgEl('linearGradient', { id: 'lat-g', gradientUnits: 'userSpaceOnUse', x1: 0, y1: r.height, x2: r.width, y2: 0 });
    [['0', '#4fe6ff'], ['.3', '#3f6bff'], ['.55', '#8a5cff'], ['.8', '#e04cff'], ['1', '#ff5fbf']].forEach(([o, c]) => grad.appendChild(svgEl('stop', { offset: o, 'stop-color': c })));
    defs.appendChild(grad); latSvg.appendChild(defs);
    latG = svgEl('g', { stroke: 'url(#lat-g)' });
    const rMax = farCorner(r, c) * 1.1, H = H0 * SC0, K = 1.1;
    for (const s of [1, -1]) for (let j = 0; j < 12; j++) {
      const th0 = (j / 12) * Math.PI * 2;
      let d = '';
      for (let i = 0; i <= 160; i++) {
        const rr = 28 * Math.pow(rMax / 28, i / 160), th = th0 - s * K * Math.log(rr / H);
        d += `${i ? 'L' : 'M'}${(latC[0] + Math.cos(th) * rr).toFixed(1)} ${(latC[1] - Math.sin(th) * rr).toFixed(1)}`;
      }
      latG.appendChild(svgEl('path', { d, pathLength: 1 }));
    }
    // the finer family between them, as in the field's deeper layer; shown only while it crosses the devices
    for (const s of [1, -1]) for (let j = 0; j < 36; j++) {
      if (j % 3 === 0) continue;  // thirds between the main lines: at the devices the main cells are wide, so the band subdivides them
      const th0 = ((j / 3) / 12) * Math.PI * 2;
      let d = '';
      for (let i = 0; i <= 160; i++) {
        const rr = 28 * Math.pow(rMax / 28, i / 160), th = th0 - s * K * Math.log(rr / H);
        d += `${i ? 'L' : 'M'}${(latC[0] + Math.cos(th) * rr).toFixed(1)} ${(latC[1] - Math.sin(th) * rr).toFixed(1)}`;
      }
      latG.appendChild(svgEl('path', { d, pathLength: 1, class: 'lat-f' }));
    }
    for (let rr = 28 * 1.618; rr < rMax; rr *= Math.pow(1.618, 1 / 3)) latG.appendChild(svgEl('circle', { cx: latC[0], cy: latC[1], r: rr.toFixed(1), pathLength: 1, class: 'lat-f', 'stroke-opacity': .32 }));
    // and its golden rings, as in the field behind
    for (let rr = 28 * 1.618; rr < rMax; rr *= 1.618) latG.appendChild(svgEl('circle', { cx: latC[0], cy: latC[1], r: rr.toFixed(1), pathLength: 1, 'stroke-opacity': .55 }));
    // lit nodes where the two families cross, as in the field
    latN = svgEl('g', { class: 'lat-n', fill: 'url(#lat-g)' });
    for (let j = 0; j < 12; j++) for (let k = 0; k < 12; k++) for (let m = -6; m <= 6; m++) {
      const L = (((j - k) / 12) * Math.PI * 2 - Math.PI * 2 * m) / (2 * K), rr = H * Math.exp(L);
      if (rr < 40 || rr > rMax) continue;
      const th = (j / 12) * Math.PI * 2 - K * L;
      latN.appendChild(svgEl('circle', { cx: (latC[0] + Math.cos(th) * rr).toFixed(1), cy: (latC[1] - Math.sin(th) * rr).toFixed(1), r: Math.min(2.6, 1 + rr / 260).toFixed(2) }));
    }
    latSvg.appendChild(latG);
    latSvg.appendChild(latN);
    stage.appendChild(latSvg);
  }
  // the same stretch as the field (inverse, in screen space), then the lattice's turn
  function latLook() {
    const aD = (st.strA * 180 / Math.PI).toFixed(2);
    const tf = `translate(${latC[0]} ${latC[1]}) rotate(${-aD}) scale(${(1 / st.str).toFixed(4)} ${st.str.toFixed(4)}) rotate(${aD}) rotate(${(-st.spin * 180 / Math.PI).toFixed(2)}) scale(${(st.sc / SC0).toFixed(4)}) translate(${-latC[0]} ${-latC[1]})`;
    latG.setAttribute('transform', tf); latN.setAttribute('transform', tf);
  }
  function reveal2(rv, c, local) {
    if (!latSvg) buildLat();
    if (rv >= 1) { stage.style.maskImage = stage.style.webkitMaskImage = ''; latSvg.style.display = 'none'; latSvg.style.maskImage = latSvg.style.webkitMaskImage = ''; cam.style.maskImage = cam.style.webkitMaskImage = ''; st.fr = 1; cam.style.setProperty('--dz', 0); cam.style.setProperty('--glow', 1); return; }
    latSvg.style.display = '';
    if (local) return bloom(rv);
    latSvg.style.maskImage = latSvg.style.webkitMaskImage = ''; cam.style.maskImage = cam.style.webkitMaskImage = '';
    const d = sm(0, .4, rv), e = sm(.58, 1, rv);
    latG.style.strokeDasharray = `${Math.max(0, d - e).toFixed(4)} 2`;
    latG.style.strokeDashoffset = (-e).toFixed(4);
    latN.style.opacity = (sm(.2, .4, rv) * (1 - sm(.6, .9, rv))).toFixed(3);
    latSvg.style.opacity = 1;
    latLook();
    const r = stage.getBoundingClientRect(), k = eo(sm(.25, .88, rv)), R = farCorner(r, c) * 1.1 * k;
    const m = `radial-gradient(circle at ${(c[0] - r.left).toFixed(1)}px ${(c[1] - r.top).toFixed(1)}px, #000 ${(R * .78).toFixed(1)}px, transparent ${R.toFixed(1)}px)`;
    stage.style.maskImage = stage.style.webkitMaskImage = m;
    cam.style.setProperty('--dz', (-280 * (1 - k)).toFixed(1));
    cam.style.setProperty('--glow', sm(.6, 1, rv).toFixed(3));
    st.fr = sm(.45, 1, rv);
  }

  // a project switch: a small bloom round the devices. The same lattice (aligned with the field) shows only
  // in a ring that closes over the work and opens again from its centre; the rest of the field breathes on.
  function bloom(rv) {
    latLook();
    latG.style.strokeDasharray = 'none'; latG.style.strokeDashoffset = 0;
    latN.style.opacity = .9;
    const r = stage.getBoundingClientRect(), cx = r.width * .5, cy = r.height * .46;
    const k = eo(sm(.25, .9, rv)), R = Math.hypot(r.width, r.height) * .62 * k;
    const ring = `radial-gradient(circle at ${cx.toFixed(1)}px ${cy.toFixed(1)}px, transparent ${(R * .55).toFixed(1)}px, #000 ${(R * .8).toFixed(1)}px, #000 ${(R + 50).toFixed(1)}px, transparent ${(R + 220).toFixed(1)}px)`;
    latSvg.style.maskImage = latSvg.style.webkitMaskImage = ring;
    latSvg.style.opacity = (1 - sm(.8, 1, rv)).toFixed(3);
    // only the devices close and open; the lattice in front blooms over the empty stage meanwhile
    const cr = cam.getBoundingClientRect(), ox = r.left + cx - cr.left, oy = r.top + cy - cr.top;
    const m = `radial-gradient(circle at ${ox.toFixed(1)}px ${oy.toFixed(1)}px, #000 ${(R * .8).toFixed(1)}px, transparent ${(R + 20).toFixed(1)}px)`;
    stage.style.maskImage = stage.style.webkitMaskImage = '';
    cam.style.maskImage = cam.style.webkitMaskImage = m;
    cam.style.setProperty('--dz', (-120 * (1 - k)).toFixed(1));
    cam.style.setProperty('--glow', sm(.6, 1, rv).toFixed(3));
    st.fr = sm(.45, 1, rv);
  }

  // a project switch: the current site stays (a frozen copy over the devices) while a curved front, centred on
  // the artwork's source so it bends like the lattice, travels across the work; the lattice is lit along the
  // front, the copy gives way behind it to the next site, and the lattice recedes into the field
  let gx = null;
  const readoutEl = $('[data-readout]');
  const NS = 'http://www.w3.org/2000/svg';
  // A project switch, in the language of the opening, made by the grid itself: the lattice draws itself in
  // over the devices (with its finer thirds), and the outgoing site, a frozen copy over the live devices, is
  // cut along those same curves into cells. Each cell closes in on its own centre at its own moment, leaning
  // outward from the artwork's source towards Impressive Finishes and back inward towards ProGlide, so the
  // grid turns one site into the other with no travelling edge; then the lattice draws itself out again.
  const GN = 36, GK = 1.1;
  // the lattice's gradient (buildLat's stops) at t in 0..1
  const LATS = [[0, 79, 230, 255], [.3, 63, 107, 255], [.55, 138, 92, 255], [.8, 224, 76, 255], [1, 255, 95, 191]];
  const latCol = (t) => { t = Math.min(1, Math.max(0, t)); let i = 1; while (i < 4 && LATS[i][0] < t) i++; const a = LATS[i - 1], b = LATS[i], k = (t - a[0]) / (b[0] - a[0] || 1); return `rgb(${[1, 2, 3].map((j) => Math.round(a[j] + (b[j] - a[j]) * k)).join(',')})`; };
  function gxStop() {
    readoutEl && readoutEl.classList.remove('swapping');
    if (!gx) return;
    gx.timers.forEach(clearTimeout); gx.anims.forEach((a) => a.cancel()); if (gx.raf) cancelAnimationFrame(gx.raf);
    gx.clone.remove(); if (gx.done) gx.done(); const wasGL = gx.gl; gx = null; if (wasGL || gxGL) idle(gxPrime);
    if (latSvg) { latSvg.style.display = 'none'; latSvg.classList.remove('gx'); }
  }
  // the lattice's own placement (as latLook draws it): lattice coordinates to the stage's
  const latM = () => new DOMMatrix().translate(latC[0], latC[1]).rotate(-st.strA * 180 / Math.PI).scale(1 / st.str, st.str)
    .rotate(st.strA * 180 / Math.PI).rotate(-st.spin * 180 / Math.PI).scale(st.sc / SC0).translate(-latC[0], -latC[1]);
  // a point of the lattice from its two family coordinates (u along one, v along the other)
  const latPt = (u, v) => { const th = Math.PI * (u + v) / GN, rr = H0 * SC0 * Math.exp(Math.PI * (u - v) / (GN * GK)); return [latC[0] + Math.cos(th) * rr, latC[1] - Math.sin(th) * rr]; };
  /* The switch is built once, then left to the compositor: every cell of the outgoing screens is its own small
     tile (its slice of the old picture, painted once) that shrinks to its centre with a transform animation, and
     the lattice is drawn once and fades in and out. Nothing is repainted while it runs, so it stays smooth on
     phones whose browsers paint canvas and SVG on the CPU (Firefox on Android stuttered at 10-25 fps). */
  /* The switch on the graphics chip: one small WebGL canvas per screen, made once and reused. The outgoing
     screen is a texture; a shader finds, for every pixel, its cell of the lattice, and draws that cell closing on
     its centre (turning a little, its edge in the lattice's colours, fading at the end). Starting it costs one
     image upload per screen and each frame one tiny draw, so nothing has to be built or juggled while it runs. */
  const GX_FS = `precision highp float;
uniform sampler2D uA, uB; uniform vec4 uAc, uBc; uniform float uSeam, uHasB; uniform vec2 uRes, uSize, uStage, uC; uniform vec4 uScr; uniform vec3 uM0, uM1, uI0, uI1;
uniform float uH, uGN, uGK, uT, uDir, uD0, uD1, uDpr;
const float PI = 3.14159265;
vec2 toLat(vec2 S){ vec2 q = vec2(dot(uI0, vec3(S, 1.)), dot(uI1, vec3(S, 1.))) - uC; float th = atan(-q.y, q.x), rr = max(length(q), 1e-3);
  float a = th * uGN / PI, b = log(rr / uH) * uGN * uGK / PI; return vec2(a + b, a - b) * .5; }
vec2 fromLat(vec2 l){ float th = PI * (l.x + l.y) / uGN, rr = uH * exp(PI * (l.x - l.y) / (uGN * uGK)); vec2 q = uC + vec2(cos(th), -sin(th)) * rr;
  return vec2(dot(uM0, vec3(q, 1.)), dot(uM1, vec3(q, 1.))); }
vec3 pal(float t){ t = clamp(t, 0., 1.);
  vec3 c0 = vec3(.31,.90,1.), c1 = vec3(.25,.42,1.), c2 = vec3(.54,.36,1.), c3 = vec3(.88,.30,1.), c4 = vec3(1.,.37,.75);
  return t < .3 ? mix(c0, c1, t / .3) : t < .55 ? mix(c1, c2, (t - .3) / .25) : t < .8 ? mix(c2, c3, (t - .55) / .25) : mix(c3, c4, (t - .8) / .2); }
bool same(vec2 a, vec2 b){ vec2 d = a - b; return (d.x == 0. && d.y == 0.) || (abs(d.x) == uGN && d.x == d.y); }
void main(){
  vec2 P = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uRes * uSize;          // the screen's own css px, top-left origin
  vec2 S = uScr.xy + P / uScr.zw;                                                 // the stage's
  vec2 l = toLat(S), id = floor(l);
  vec2 C = fromLat(id + .5);
  float x = clamp((length(C - uC) - uD0) / max(1., uD1 - uD0), 0., 1.); if (uDir < 0.) x = 1. - x;
  float rnd = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453);
  float k = clamp((uT - (.01 + .52 * (.88 * x + .12 * rnd))) / .22, 0., 1.);  // a long, soft wave from the tap on: each cell takes a little over a fifth
  float e = k < .5 ? 4. * k * k * k : 1. - pow(2. - 2. * k, 3.) * .5;
  if (e > .999) { gl_FragColor = vec4(0.); return; }
  float sc = e < .55 ? mix(1., .45, e / .55) : mix(.45, .02, (e - .55) / .45);
  float an = radians(14.) * uDir * (e < .55 ? .7 * e / .55 : mix(.7, 1., (e - .55) / .45));
  float op = e < .55 ? 1. : 1. - (e - .55) / .45;
  vec2 D = (S - C) / sc; float ca = cos(an), sa = sin(an);
  vec2 Q = C + vec2(ca * D.x + sa * D.y, -sa * D.x + ca * D.y);                   // where this pixel was before the cell turned and closed
  vec2 lq = toLat(Q), T = (Q - uScr.xy) * uScr.zw;
  if (!same(floor(lq), id) || T.x < 0. || T.y < 0. || T.x > uSize.x || T.y > uSize.y) { gl_FragColor = vec4(0.); return; }
  // the outgoing screen as it stood: the old site left of the seam, the new right, each an object-fit cover from the top
  vec3 col = (uHasB > .5 && T.x < uSeam) ? texture2D(uB, (T - uBc.xy) / uBc.zw).rgb : texture2D(uA, (T - uAc.xy) / uAc.zw).rgb;
  // its edge: a fine line of the lattice's gradient, closing with the cell
  vec2 f = fract(lq); float m = min(min(f.x, 1. - f.x), min(f.y, 1. - f.y));
  vec2 g = fract(toLat(Q + vec2(1. / uDpr, 0.))) - f, h = fract(toLat(Q + vec2(0., 1. / uDpr))) - f;
  float px = max(max(abs(g.x), abs(g.y)), max(abs(h.x), abs(h.y))); px = px > .5 ? .01 : max(px, 1e-4);  // lattice units per device px, at Q
  float lw = 1.2 * uDpr * px;
  float line = 1. - smoothstep(lw, lw + px / sc, m);
  col = mix(col, pal((S.x * uStage.x + (uStage.y - S.y) * uStage.y) / dot(uStage, uStage)), line * .85);
  gl_FragColor = vec4(col * op, op);
}`;
  let gxGL;
  function gxGLGet() {
    if (gxGL !== undefined) return gxGL;
    gxGL = null;
    try {
      const make = () => {
        const cv = document.createElement('canvas'); cv.className = 'gx-gl';
        const g = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
        if (!g) return null;
        const sh = (t, src) => { const o = g.createShader(t); g.shaderSource(o, src); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; };
        const pr = g.createProgram();
        g.attachShader(pr, sh(g.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }'));
        g.attachShader(pr, sh(g.FRAGMENT_SHADER, GX_FS)); g.linkProgram(pr);
        if (!g.getProgramParameter(pr, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(pr));
        g.useProgram(pr);
        g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
        const a = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
        g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        const U = {}; ['uA', 'uB', 'uAc', 'uBc', 'uSeam', 'uHasB', 'uRes', 'uSize', 'uStage', 'uC', 'uScr', 'uM0', 'uM1', 'uI0', 'uI1', 'uH', 'uGN', 'uGK', 'uT', 'uDir', 'uD0', 'uD1', 'uDpr'].forEach((n) => (U[n] = g.getUniformLocation(pr, n)));
        g.uniform1i(U.uA, 0); g.uniform1i(U.uB, 1);
        return { cv, g, U, cache: new Map() };
      };
      const a = make(), b = a && make();
      if (a && b) gxGL = [a, b];
    } catch (e) { gxGL = null; }
    return gxGL;
  }
  // each screen's current pictures, uploaded ahead of time (on idle, and again after every switch), so a tap
  // only starts the clock. False when a picture is not ready: the switch then uses its DOM tiles.
  const okImg = (im) => !!(im && im.complete && im.naturalWidth);
  // a picture on the graphics chip, kept by its address in each screen's context (two projects, two screens:
  // at most eight, all uploaded while the page rests)
  function gxTex(G, im) {
    const url = im.currentSrc || im.src, have = G.cache.get(url);
    if (have) return have;
    const g = G.g, t = g.createTexture(); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, t);
    [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(([k, v]) => g.texParameteri(g.TEXTURE_2D, k, v));
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im);
    const e = { t, w: im.naturalWidth, h: im.naturalHeight }; G.cache.set(url, e); return e;
  }
  // binds each screen's current pictures (uploading any not yet there); false when a picture is not ready,
  // and the switch then uses its DOM tiles
  function gxPrime() {
    const GLs = gxGLGet(), orig = [...cam.querySelectorAll('.cmp')];
    if (!GLs || orig.length > 2) return false;
    try {
      return orig.every((o, n) => {
        const G = GLs[n], g = G.g, a = o.querySelector('.cmp-after'), b = o.querySelector('.cmp-before img');
        if (!okImg(a)) return false;
        const A = gxTex(G, a), B = okImg(b) ? gxTex(G, b) : null;
        g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, A.t);
        if (B) { g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, B.t); }
        G.ia = [A.w, A.h]; G.ib = B && [B.w, B.h];
        return true;
      });
    } catch (e) { return false; }
  }
  function gxWarm(sel, im) {
    const GLs = gxGLGet(); if (!GLs || !okImg(im)) return;
    try { gxTex(GLs[sel.endsWith('-m') ? 1 : 0], im); } catch (e) { /* uploaded at the switch instead */ }
  }
  const idle = (f) => (window.requestIdleCallback || ((f) => setTimeout(f, 300)))(f, { timeout: 3000 });
  if (EXP === 2 && stage) idle(() => { gxGLGet(); idle(gxPrime); });
  function gxStart(dir) {
    gxStop();
    if (gxStartGL(dir)) return;
    const T = 1900; // the opening's own timing, a little longer so the cells can be seen to turn
    const clone = cam.cloneNode(true);
    // a picture only: no ids and no data hooks, so the hero's own queries never find it
    [clone, ...clone.querySelectorAll('*')].forEach((e) => { e.removeAttribute('id'); [...e.attributes].forEach((at) => at.name.startsWith('data-') && e.removeAttribute(at.name)); });
    clone.setAttribute('aria-hidden', 'true'); clone.inert = true; clone.classList.add('cam-was');
    clone.style.width = cam.offsetWidth + 'px';
    cam.after(clone);
    if (!latSvg) buildLat();
    Object.assign(latSvg.style, { display: '', opacity: 1, maskImage: '', webkitMaskImage: '' });
    latSvg.classList.add('gx');
    latG.style.strokeDasharray = 'none'; latG.style.strokeDashoffset = '0'; latN.style.opacity = .85;
    latLook();
    const sr = stage.getBoundingClientRect(), M = latM();
    const dpr = Math.min(2, devicePixelRatio || 1), orig = [...cam.querySelectorAll('.cmp')];
    const screens = [...clone.querySelectorAll('.cmp')].map((cmp, n) => {
      const w = cmp.offsetWidth, h = cmp.offsetHeight, o = orig[n], r = cmp.getBoundingClientRect();
      // the outgoing screen as one picture: object-fit cover, anchored to the top, the old site left of the seam
      const src = document.createElement('canvas'); src.width = Math.max(1, Math.round(w * dpr)); src.height = Math.max(1, Math.round(h * dpr));
      const x = src.getContext('2d'); x.scale(dpr, dpr);
      const cover = (img) => { const iw = img && img.naturalWidth, ih = img && img.naturalHeight; if (!iw || !ih) return; const k = Math.max(w / iw, h / ih); try { x.drawImage(img, (w - iw * k) / 2, 0, iw * k, ih * k); } catch (e) { /* not drawable */ } };
      cover(o && o.querySelector('.cmp-after'));
      const pv = parseFloat((o || cmp).style.getPropertyValue('--p'));
      x.save(); x.beginPath(); x.rect(0, 0, w * (isNaN(pv) ? 50 : pv) / 100, h); x.clip(); cover(o && o.querySelector('.cmp-before img')); x.restore();
      cmp.querySelectorAll('.cmp-after, .cmp-before').forEach((e) => e.remove());
      // the screen's own coordinates (it is tilted with its device, so measure its projected box)
      return { cmp, w, h, r, src, kx: w / r.width, ky: h / r.height, ox: r.left - sr.left, oy: r.top - sr.top };
    });
    // the cells over the screens, in the lattice's place at the start
    const cells = [], ds = [];
    for (let a = 0; a < 2 * GN; a++) for (let b = -60; b <= 60; b++) {
      if ((a + b) & 1) continue;
      const u = (a + b) / 2, v = (a - b) / 2;
      const c = M.transformPoint(new DOMPoint(...latPt(u + .5, v + .5)));
      if (!screens.some(({ r }) => c.x + sr.left > r.left - 40 && c.x + sr.left < r.right + 40 && c.y + sr.top > r.top - 40 && c.y + sr.top < r.bottom + 40)) continue;
      const pts = [];
      // four steps an edge, so each cell's sides follow the lattice's curves rather than cutting across them
      for (let t = 0; t < 4; t++) pts.push([u + t / 4, v]);
      for (let t = 0; t < 4; t++) pts.push([u + 1, v + t / 4]);
      for (let t = 0; t < 4; t++) pts.push([u + 1 - t / 4, v + 1]);
      for (let t = 0; t < 4; t++) pts.push([u, v + 1 - t / 4]);
      const d = Math.hypot(c.x - latC[0], c.y - latC[1]);
      cells.push({ poly: pts.map(([x, y]) => M.transformPoint(new DOMPoint(...latPt(x, y)))), mid: c, d, rnd: Math.abs(Math.sin(u * 12.9898 + v * 78.233) * 43758.5453) % 1 });
      ds.push(d);
    }
    const dMin = Math.min(...ds), dMax = Math.max(...ds);
    // each cell's moment: mostly where it lies along the direction of travel, partly its own
    cells.forEach((c) => { const x = (c.d - dMin) / Math.max(1, dMax - dMin); c.t0 = .01 + .52 * (.88 * (dir > 0 ? x : 1 - x) + .12 * c.rnd); });
    const anims = [], ease = 'cubic-bezier(.65, 0, .35, 1)';
    screens.forEach((sc) => {
      const frag = document.createDocumentFragment();
      for (const c of cells) {
        // the cell in the screen's own pixels; its box, clipped to the screen
        const P = c.poly.map((q) => [(q.x - sc.ox) * sc.kx, (q.y - sc.oy) * sc.ky]);
        const xs = P.map((q) => q[0]), ys = P.map((q) => q[1]);
        const x0 = Math.max(0, Math.floor(Math.min(...xs))), y0 = Math.max(0, Math.floor(Math.min(...ys)));
        const x1 = Math.min(sc.w, Math.ceil(Math.max(...xs))), y1 = Math.min(sc.h, Math.ceil(Math.max(...ys)));
        if (x1 - x0 < 1 || y1 - y0 < 1) continue;
        const el = document.createElement('canvas');
        el.className = 'gx-cell';
        el.width = Math.round((x1 - x0) * dpr); el.height = Math.round((y1 - y0) * dpr);
        const g = el.getContext('2d');
        g.drawImage(sc.src, x0 * dpr, y0 * dpr, el.width, el.height, 0, 0, el.width, el.height);
        // the cell carries its own edge in the lattice's colour, so as it closes the grid gathers with it
        g.scale(dpr, dpr); g.beginPath(); P.forEach(([px, py], i) => g[i ? 'lineTo' : 'moveTo'](px - x0, py - y0)); g.closePath();
        g.lineWidth = 2.4; g.strokeStyle = latCol((c.mid.x * sr.width + (sr.height - c.mid.y) * sr.height) / (sr.width * sr.width + sr.height * sr.height)); g.globalAlpha = .85; g.stroke();
        const mx = (c.mid.x - sc.ox) * sc.kx - x0, my = (c.mid.y - sc.oy) * sc.ky - y0;
        Object.assign(el.style, {
          left: x0 + 'px', top: y0 + 'px', width: (x1 - x0) + 'px', height: (y1 - y0) + 'px',
          clipPath: `polygon(${P.map(([px, py]) => `${(px - x0).toFixed(1)}px ${(py - y0).toFixed(1)}px`).join(',')})`,
          transformOrigin: `${mx.toFixed(1)}px ${my.toFixed(1)}px`,
        });
        frag.appendChild(el);
        // it closes with a slight turn along the spiral, and fades as it reaches its centre: no cell pops out
        const rot = 14 * dir;
        anims.push(el.animate([{ transform: 'rotate(0deg) scale(1)', opacity: 1 }, { transform: `rotate(${rot * .7}deg) scale(.45)`, opacity: 1, offset: .55 }, { transform: `rotate(${rot}deg) scale(0.02)`, opacity: 0 }], { duration: T * .22, delay: T * c.t0, easing: ease, fill: 'forwards' }));
      }
      sc.cmp.prepend(frag);
    });
    // the lattice comes in, holds while the cells turn, and goes, as the opening's does
    // it settles onto the devices, holds as they turn (a drift too small to part it from the cells), and recedes:
    // one movement from start to end. Transform and opacity only, so the compositor runs it.
    latSvg.style.transformOrigin = `${latC[0].toFixed(1)}px ${latC[1].toFixed(1)}px`;
    anims.push(latSvg.animate([
      { opacity: 0, transform: 'scale(1.06) rotate(-2deg)', easing: 'cubic-bezier(.2, .7, .3, 1)' },
      { opacity: 1, transform: 'scale(1) rotate(0deg)', offset: .24 },
      { opacity: 1, transform: 'scale(.996) rotate(.15deg)', offset: .74, easing: 'cubic-bezier(.5, 0, .75, .4)' },
      { opacity: 0, transform: 'scale(.97) rotate(1.2deg)' }], { duration: T, fill: 'forwards' }));
    gx = { clone, dir, anims, css: clone.style.cssText, timers: [] };
    // the notes change halfway; then it is over
    gx.timers.push(setTimeout(() => readoutEl && readoutEl.classList.remove('swapping'), T * .5), setTimeout(gxStop, T + 30));
  }
  function gxStartGL(dir) {
    if (!gxPrime()) return false;
    const T = 1800, GLs = gxGL;
    if (!latSvg) buildLat();
    latLook();
    // everything measured first, from the live devices, before anything is added to the page
    const sr = stage.getBoundingClientRect(), M = latM(), I = M.inverse(), dpr = Math.min(2, devicePixelRatio || 1);
    const screens = [...cam.querySelectorAll('.cmp')].map((o) => { const r = o.getBoundingClientRect(), w = o.offsetWidth, h = o.offsetHeight, p = parseFloat(o.style.getPropertyValue('--p'));
      return { w, h, r, kx: w / r.width, ky: h / r.height, ox: r.left - sr.left, oy: r.top - sr.top, seam: w * (isNaN(p) ? 50 : p) / 100 }; });
    const cw = cam.offsetWidth;
    // the nearest and farthest a screen's cell can lie from the source, for the order of the wave
    let d0 = Infinity, d1 = 0;
    screens.forEach(({ r }) => { const x0 = r.left - sr.left, y0 = r.top - sr.top, x1 = r.right - sr.left, y1 = r.bottom - sr.top;
      const cx = Math.min(Math.max(latC[0], x0), x1), cy = Math.min(Math.max(latC[1], y0), y1); d0 = Math.min(d0, Math.hypot(cx - latC[0], cy - latC[1]));
      [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach(([x, y]) => (d1 = Math.max(d1, Math.hypot(x - latC[0], y - latC[1])))); });
    const cover = (w, h, [iw, ih]) => { const k = Math.max(w / iw, h / ih); return [(w - iw * k) / 2, 0, iw * k, ih * k]; };
    const runs = screens.map((sc, n) => {
      const { cv, g, U, ia, ib } = GLs[n];
      const W = Math.max(1, Math.round(sc.w * dpr)), H = Math.max(1, Math.round(sc.h * dpr));
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      g.viewport(0, 0, W, H);
      g.uniform4f(U.uAc, ...cover(sc.w, sc.h, ia)); if (ib) g.uniform4f(U.uBc, ...cover(sc.w, sc.h, ib)); g.uniform1f(U.uHasB, ib ? 1 : 0); g.uniform1f(U.uSeam, sc.seam);
      g.uniform2f(U.uRes, W, H); g.uniform2f(U.uSize, sc.w, sc.h); g.uniform2f(U.uStage, sr.width, sr.height);
      g.uniform2f(U.uC, latC[0], latC[1]); g.uniform4f(U.uScr, sc.ox, sc.oy, sc.kx, sc.ky);
      g.uniform3f(U.uM0, M.a, M.c, M.e); g.uniform3f(U.uM1, M.b, M.d, M.f); g.uniform3f(U.uI0, I.a, I.c, I.e); g.uniform3f(U.uI1, I.b, I.d, I.f);
      g.uniform1f(U.uH, H0 * SC0); g.uniform1f(U.uGN, GN); g.uniform1f(U.uGK, GK); g.uniform1f(U.uDir, dir); g.uniform1f(U.uD0, d0); g.uniform1f(U.uD1, d1); g.uniform1f(U.uDpr, dpr);
      return (t) => { g.uniform1f(U.uT, t); g.drawArrays(g.TRIANGLES, 0, 3); };
    });
    // the copy: the devices' frames and labels as they stood, its screens left to the canvases
    const clone = cam.cloneNode(true);
    [clone, ...clone.querySelectorAll('*')].forEach((e) => { e.removeAttribute('id'); [...e.attributes].forEach((at) => at.name.startsWith('data-') && e.removeAttribute(at.name)); });
    clone.setAttribute('aria-hidden', 'true'); clone.inert = true; clone.classList.add('cam-was');
    clone.style.width = cw + 'px';
    clone.querySelectorAll('.cmp').forEach((c, n) => { c.querySelectorAll('.cmp-after, .cmp-before').forEach((e) => e.remove()); c.prepend(GLs[n].cv); });
    const draw = (t) => runs.forEach((f) => f(t));
    draw(0);  // the first frame before the copy goes in, so the new site never shows through
    cam.after(clone);
    Object.assign(latSvg.style, { display: '', opacity: 0, maskImage: '', webkitMaskImage: '' });
    latSvg.classList.add('gx');
    latG.style.strokeDasharray = 'none'; latG.style.strokeDashoffset = '0'; latN.style.opacity = .85;
    const anims = [latSvg.animate([{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .58 }, { opacity: 0 }], { duration: T, easing: 'ease-in-out', fill: 'forwards' })];
    gx = { clone, dir, anims, css: clone.style.cssText, timers: [], gl: true };
    const me = gx, start = performance.now();
    const step = () => { if (gx !== me) return; const t = Math.min(1, (performance.now() - start) / T); draw(t); if (t < 1) me.raf = requestAnimationFrame(step); };
    me.raf = requestAnimationFrame(step);
    // the slider glides in while the last cells close and the grid fades: one movement, no pause before it
    const release = () => { if (gx === me && me.done) { const d = me.done; me.done = null; d(); } };
    gx.timers.push(setTimeout(() => readoutEl && readoutEl.classList.remove('swapping'), T * .45), setTimeout(release, T * .5), setTimeout(gxStop, T + 30));
    return true;
  }
  // the copy follows the devices only if they move during the switch (a style write only when they did)
  function gxFrame() {
    if (!gx) return;
    const css = cam.style.cssText + `;width:${cam.offsetWidth}px`;
    if (css !== gx.css) { gx.css = css; gx.clone.style.cssText = css; }
  }

  /* ---------- 3: the interface assembled by the light ---------- */
  let trace = null, pBase = null;
  function buildTrace() {
    if (trace) trace.remove();
    const w = screenEl.offsetWidth, h = screenEl.offsetHeight;
    trace = svgEl('svg', { class: 'trace', width: w, height: h, viewBox: `0 0 ${w} ${h}`, 'aria-hidden': 'true' });
    trace.appendChild(svgEl('rect', { x: .75, y: .75, width: w - 1.5, height: h - 1.5, rx: 16, pathLength: 1 }));
    trace.s = 1 - (h / 2) / (2 * w + 2 * h); // where the trace starts: the left edge, nearest the core
    screenEl.appendChild(trace);
  }
  function reveal3(rv, c) {
    if (!trace) buildTrace();
    const rect = trace.firstChild;
    if (rv >= 1) {
      trace.style.opacity = 0;
      [screenEl, baseEl].forEach((e) => e.style.setProperty('--bz', 1));
      cmpD.style.maskImage = cmpD.style.webkitMaskImage = '';
      phone.style.translate = phone.style.scale = phone.style.opacity = '';
      cam.style.setProperty('--glow', 1);
      return;
    }
    const tr = sm(0, .45, rv), swp = sm(.32, .86, rv), ph = sm(.6, 1, rv);
    trace.style.opacity = 1 - sm(.86, 1, rv);
    rect.style.strokeDasharray = `${tr.toFixed(4)} ${(1 - tr).toFixed(4)}`;
    rect.style.strokeDashoffset = (-(trace.s - tr / 2)).toFixed(4);
    [screenEl, baseEl].forEach((e) => e.style.setProperty('--bz', sm(.3, .65, rv).toFixed(3)));
    const cr = cmpD.getBoundingClientRect();
    const m = swp >= 1 ? '' : `conic-gradient(from 0deg at ${(c[0] - cr.left).toFixed(1)}px ${(c[1] - cr.top).toFixed(1)}px, #000 ${(swp * 360).toFixed(1)}deg, transparent 0)`;
    cmpD.style.maskImage = cmpD.style.webkitMaskImage = m;
    // the phone leaves the core along an arc
    const sr = stage.getBoundingClientRect();
    if (!pBase) { phone.style.translate = ''; const r = phone.getBoundingClientRect(); pBase = [r.left + r.width / 2 - sr.left, r.top + r.height / 2 - sr.top]; }
    const k = eo(ph), dx = c[0] - sr.left - pBase[0], dy = c[1] - sr.top - pBase[1];
    const bend = Math.sin(Math.PI * k) * .35;
    phone.style.translate = `${(dx * (1 - k) - dy * bend).toFixed(1)}px ${(dy * (1 - k) + dx * bend).toFixed(1)}px ${(-240 * (1 - k)).toFixed(1)}px`;
    phone.style.scale = (.5 + .5 * k).toFixed(3);
    phone.style.opacity = sm(0, .3, ph).toFixed(3);
    cam.style.setProperty('--glow', sm(.7, 1, rv).toFixed(3));
  }
  const REVEAL = { 1: reveal1, 2: reveal2, 3: reveal3 }[EXP];

  /* ---------- 3: the ribbon through the portraits ---------- */
  let rib = null, ribLen = 0, ribAt = [];
  function buildRibbon() {
    if (rib) rib.remove();
    const or = orbit.getBoundingClientRect();
    const pts = orbs.map((o) => { const r = o.getBoundingClientRect(); return [r.left + r.width / 2 - or.left, r.top + r.height / 2 - or.top]; });
    const vertical = Math.abs(pts[2][1] - pts[0][1]) > Math.abs(pts[2][0] - pts[0][0]);
    // on a phone the row is a column: the ribbon starts just above the first portrait, clear of the text
    const a = vertical ? [pts[0][0] - 20, pts[0][1] - 70] : [pts[0][0] - 140, pts[0][1] + 50];
    const z = vertical ? [pts[2][0] + 20, pts[2][1] + 90] : [pts[2][0] + 140, pts[2][1] - 50];
    const P = [a, ...pts, z];
    // Catmull-Rom through the portraits, as cubic curves
    let d = `M${P[0][0]} ${P[0][1]}`;
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    rib = svgEl('svg', { class: 'ribbon', width: or.width, height: or.height, viewBox: `0 0 ${or.width} ${or.height}`, 'aria-hidden': 'true' });
    const defs = svgEl('defs', {}), grad = svgEl('linearGradient', { id: 'rib-g', gradientUnits: 'userSpaceOnUse', x1: a[0], y1: a[1], x2: z[0], y2: z[1] });
    [['0', '#7fe3ff'], ['.5', '#b9a4ff'], ['1', '#ff8fc8']].forEach(([o, c]) => grad.appendChild(svgEl('stop', { offset: o, 'stop-color': c })));
    defs.appendChild(grad); rib.appendChild(defs);
    const path = svgEl('path', { d, stroke: 'url(#rib-g)' });
    rib.appendChild(path);
    orbit.prepend(rib);
    ribLen = path.getTotalLength();
    ribAt = pts.map((q) => { let best = 0, bd = 1e9; for (let i = 0; i <= 200; i++) { const l = (i / 200) * ribLen, s = path.getPointAtLength(l), dd = Math.hypot(s.x - q[0], s.y - q[1]); if (dd < bd) { bd = dd; best = l; } } return best; });
    st.pr = -1;
  }

  /* ---------- per frame ---------- */
  function update(dt) {
    const t = T(), S = still();
    st.open = S ? 1 : sm(0, 1700, t);
    st.mom = Math.pow(1 - st.open, 2);
    if (!S) { st.time += dt; st.spin += dt * .02; }
    st.rip = follow(st.rip, 0, dt, 1.6);
    st.ptr = S ? st.ptrT : [follow(st.ptr[0], st.ptrT[0], dt, 2.5), follow(st.ptr[1], st.ptrT[1], dt, 2.5)];
    st.pal = st.pal.map((c, i) => (S ? st.palT[i] : c.map((v, j) => follow(v, st.palT[i][j], dt, 2.2))));

    // the studio's progress: how far the portraits' row has come up the screen
    const or = orbit ? orbit.getBoundingClientRect() : NONE;
    // every measurement this frame needs comes first, before anything is written, so no frame forces the
    // browser to lay the page out again halfway through (that was a stutter in the opening and in the studio)
    const orbR = orbs.map((o) => o.getBoundingClientRect()), bloomR = blooms.map((b) => b.el.getBoundingClientRect());
    const keepV = keep(), stageR = stage ? stage.getBoundingClientRect() : NONE, hr = heroEl ? heroEl.getBoundingClientRect() : NONE;
    const pr = orbit ? clamp((innerHeight * .9 - or.top) / (innerHeight * .5 + or.height * .4), 0, 1) : 0;
    const f = eio(sm(.0, .55, pr)); // hero → studio (from scroll, also when still)
    let anchor = orbit ? centre(orbit, .5, .5) : [0, 0];
    if (EXP === 3 && rib) {
      const p = rib.lastChild.getPointAtLength(Math.max(.001, pr) * ribLen);
      anchor = [(or.left + p.x) / innerWidth, 1 - (or.top + p.y) / vh()];
      if (pr !== st.pr) rib.lastChild.style.strokeDasharray = S ? 'none' : `${(pr * ribLen).toFixed(1)} ${ribLen.toFixed(1)}`;
    }
    // the artwork's centre is fixed to the page: measured once from the stage, then held in pixels from the
    // hero's top, so nothing in the layout (content arriving, a frame resizing) can pull it
    if (!AN) { const s0 = stageR; AN = [s0.left - hr.left + s0.width * SRC[0], s0.top - hr.top + s0.height * SRC[1]]; HR0 = hr.top; }
    // the stage's place at the top of the page, so scrolling moves the content, not the artwork
    // the artwork belongs to the hero: its centre scrolls with the page; only its breathing is its own
    // the source sits beyond the stage's upper right, partly off the frame: the hero is framed by its sweeps
    let c = EXP === 2 ? [(hr.left + AN[0]) / innerWidth, 1 - (HR0 + (hr.top - HR0) * PAR + AN[1]) / vh()] : mix(centre(stage, .36, .38), anchor, f);
    let sc = (EXP === 2 ? SC0 : 1) + (STUDIO.sc - 1) * f;
    const tm0 = st.time, alive = S ? 0 : sm(END - 400, END + 900, t);
    // breathing: expansion and contraction on two slow rhythms
    // the opening blooms outward: the material starts a little smaller and opens into the frame
    if (EXP === 2 && !S) sc *= .74 + .26 * eo(st.open);
    if (EXP === 2) sc *= 1 + alive * (.1 * Math.sin(tm0 * .031) + .05 * Math.sin(tm0 * .071 + 2));
    if (EXP === 3) { const k = S ? 1 : eio(sm(1500, 2700, t)); c = mix([.5, .5], c, k); sc *= 1.45 + (1 - 1.45) * k; }
    const exact = S || t < END || tw || !st.c || EXP === 2;  // no lag behind the scroll
    st.c = exact ? c : [follow(st.c[0], c[0], dt, 5), follow(st.c[1], c[1], dt, 5)];
    st.sc = exact ? sc : follow(st.sc, sc, dt, 5);
    st.int = 1.15 + (STUDIO.int - 1.15) * f;
    // freedom: after the opening the spiral breathes between tight and open, and a slow stretch turns
    // through it; both incommensurate, so the composition does not repeat. Still during the opening.
    const settle = S ? 1 : sm(END - 400, END + 900, t), tm = st.time;
    const free = EXP === 2 ? settle * (1 - .4 * f) : settle * (1 - f);
    st.tw = TW0 + (STUDIO.tw - TW0) * f + free * CALM * (.16 * Math.sin(tm * .047) + .08 * Math.sin(tm * .083 + 1)) - (MOB ? .12 * settle : 0);  // a light curl that breathes
    st.str = 1 + free * CALM * (S ? .14 : .14 + .08 * Math.sin(tm * .037));
    st.strA = S ? .6 : .6 + tm * .021 + 1.3 * Math.sin(tm * .013);
    // the second curl wanders along the left and lower edge, sometimes beyond it, and swells and turns back
    st.B = [.08 + .2 * Math.sin(tm * .017), .22 + .22 * Math.sin(tm * .011 + 1), 0, .5];  // the second curl is retired: it pinched the sheets into streaks
    st.warp = settle;
    st.geo = EXP === 2 ? 3.2 * (S ? 1 : eo(sm(.45, 1, st.open))) : sm(.45, 1, st.open);

    // the hero's reveal
    const rvOpen = S ? 1 : clamp((t - (EXP === 3 ? 2400 : 2500)) / (EXP === 3 ? 1600 : 1400), 0, 1);
    const rv = S ? 1 : Math.min(rvOpen, sw());
    if (EXP === 2) { if (S) gxStop(); else gxFrame(); }
    if (stage && (rv < 1 || st.rv !== 1)) REVEAL(rv, [st.c[0] * innerWidth, (1 - st.c[1]) * vh()], !!tw && rvOpen >= 1);
    st.rv = rv;
    // after the reveal the material flows round the work; during a switch it lets go and closes over it
    st.f = f;

    // the portraits: as in Meridian, each form travels from the light in the hero to its place beside the
    // name as the row scrolls in, growing as it arrives; then it assembles
    const home = [st.c[0], st.c[1]];
    for (let i = 0; i < orbs.length; i++) {
      const r = orbR[i];
      const na = S ? 1 : sm(i * .14, .5 + i * .14, pr);
      // on a phone the rows are stacked: each light simply wakes in place
      const k = MOB ? 1 : eio(na), tx = (r.left + r.width / 2) / innerWidth, ty = 1 - (r.top + r.height / 2) / vh();
      N.set([home[0] + (tx - home[0]) * k, home[1] + (ty - home[1]) * k, (r.width / 2) * NODE / vh() * (.35 + .65 * k), 0], i * 4);
      if (Math.abs(na - NA[i]) > .002 || st.pr < 0) nodes[i].style.setProperty('--na', na.toFixed(3));
      NA[i] = na;
    }
    st.pr = pr;

    // the comparison slider is the page's, not the artwork's: nothing it does reaches the field

    // the lower blooms nearest the view; each is placed on its section, so it scrolls with it
    LA.fill(0); LT.fill(0); LC.fill(0);
    if (blooms.length) {
      const H = vh(), alive2 = S ? 1 : sm(END - 200, END + 1400, t);
      let ws = blooms.map((b) => { const r = bloomR[b.i]; const ov = (Math.min(r.bottom, H * 1.35) - Math.max(r.top, -H * .35)) / (H * 1.7); return { b, r, ov, w: sm(0, .35, ov) }; })
        .filter((o) => o.w > .001).sort((a, b) => b.ov - a.ov);
      // three slots (a short section puts three in reach); a fourth would hand over slowly, never in one frame
      const ov4 = ws[3] ? ws[3].ov : -1;
      ws.length = Math.min(ws.length, 3);
      ws.forEach((o) => { o.w *= sm(0, .25, o.ov - ov4); });
      ws.sort((a, b) => a.b.i - b.b.i);
      ws.forEach(({ b, r, w }, j) => {
        // each bloom lives on its own: its centre wanders a little, it breathes on two slow rhythms, its wind
        // tightens and opens, and it turns as its section passes through the view
        const tm = st.time, live = S ? 0 : 1;
        const dx = live * (.035 * Math.sin(tm * .037 + b.i * 1.9) + .015 * Math.sin(tm * .09 + b.i)), dy = live * (.04 * Math.sin(tm * .031 + b.i * 2.6) + .018 * Math.sin(tm * .078 + b.i * .7));
        const br = 1 + live * (.13 * Math.sin(tm * .045 + b.i * 2) + .06 * Math.sin(tm * .1 + b.i * 1.3));
        const py = (y) => 1 - (H * .5 + (y - H * .5) * PAR) / H;
        const lx = (r.left + r.width * b.x) / innerWidth + dx, ly = py(r.top + r.height * b.y) + dy;
        const aim = Math.atan2(py(r.top + r.height * .5) - ly, ((r.left + r.width * .5) / innerWidth - lx) * (innerWidth / H) * b.m);
        LA.set([lx, ly, b.z * kH() * br, w * b.k * alive2 * (MOB ? 1.15 : 1.1)], j * 4);
        LT.set([b.tw + live * (.2 * Math.sin(tm * .047 + b.i * 1.7) + .1 * Math.sin(tm * .083 + b.i)), aim, b.hue, b.m], j * 4); LC[j] = b.core;
      });
    }
    const [K, KS] = keepV;
    const rk = S ? 1 : sm(1700, 2300, t);
    if (rk < 1) for (let j = 0; j < KS.length; j++) KS[j] = 1 - (1 - KS[j]) * rk;
    return {
      uHv: EXP === 2 ? sm(-vh() * .9, vh() * .15, hr.bottom) : 1, uTime: st.time, uOpen: st.open, uMom: st.mom, uTw: st.tw, uInt: st.int, uRip: st.rip, uArms: 2, uSc: st.sc * kH(), uGeo: st.geo, uSpin: st.spin,
      uIr: st.ir, uIrA: st.irA, uIrPh: st.irPh, uStage: rectUV(stageR),
      uStr: st.str, uStrA: st.strA, uWarp: st.warp,
      uC: st.c, uPtr: st.ptr, uCa: st.pal[0], uCb: st.pal[1], uCc: st.pal[2], uCd: st.pal[3], uF: st.f, uClean: MOB ? 1 : 0, uB: st.B || [0, 0, 0, 1], uL: LA, uLt: LT, uLc: LC, uK: K, uKs: KS, uN: N, uNa: NA,
    };
  }

  const boot = () => {
    if (EXP === 3) buildRibbon();
    try {
      runner = gl(canvas, FRAG, {
        scale: .8, small: .58, dpr: 2, min: .7, vh: true, // clarity: device pixels up to 2x; the runner still lowers this on slow machines
        uniforms: ['uHv', 'uTime', 'uOpen', 'uMom', 'uTw', 'uInt', 'uRip', 'uArms', 'uSc', 'uGeo', 'uSpin', 'uIr', 'uIrA', 'uIrPh', 'uStr', 'uStrA', 'uWarp', 'uStage', 'uC', 'uPtr', 'uCa', 'uCb', 'uCc', 'uCd', 'uF', 'uClean', 'uB', 'uL', 'uLt', 'uLc', 'uK', 'uKs', 'uN', 'uNa'],
        update, busy: () => st.open < 1 || st.rv < 1 || !!tw || !!gx || st.rip > .01, awake: () => true,
        // while the switch runs the field steps back to about 30 fps, leaving the frame to the switch
        lite: () => !!gx && !gx.gl, ride: true,
        fluid: true,  // during a switch the field paints every other frame, leaving the screens the time
      });
    } catch (e) { runner = null; }
    if (!runner) {
      // no light to watch: show the page at once, complete
      root.classList.add('no-gl');
      if (stage) REVEAL(1, [0, 0]);
      nodes.forEach((n) => n.style.setProperty('--na', 1));
      if (rib) rib.lastChild.style.strokeDasharray = 'none'; // the ribbon is simply there
      if (O.finish) O.finish();
      return;
    }
    window.L.field = runner;
    runner.kick();
  };
  requestAnimationFrame(() => setTimeout(boot, 0));
  // the other project's pictures are fetched and decoded while the page rests, so a switch never waits on them
  const warm = () => {
    if (!stage) return;
    const D = (sel) => $(`[data-img=${sel}]`, stage);
    Object.values(window.L.PROJECTS).forEach((p) => [[D('after-d'), ...p.after], [D('before-d'), ...p.before], [D('after-m'), p.afterM], [D('before-m'), p.beforeM]].forEach(([el, src, set]) => {
      if (!el || !src) return;
      const im = new Image(); if (el.sizes) im.sizes = el.sizes; if (set) im.srcset = set; im.src = src;
      const sel = el.dataset.img;
      // decoded, then onto the graphics chip on idle, one picture at a time
      (im.decode ? im.decode() : Promise.resolve()).then(() => idle(() => gxWarm(sel, im))).catch(() => {});
    }));
  };
  if (document.readyState === 'complete') setTimeout(warm, 2500); else addEventListener('load', () => setTimeout(warm, 2500), { once: true });
  let rz = 0;
  addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => {
      pBase = null;
      if (innerWidth !== W0) { W0 = innerWidth; H0 = vh(); AN = null; }
      if (EXP === 2 && latSvg) { latSvg.remove(); latSvg = null; }
      if (EXP === 3) { if (trace) { trace.remove(); trace = null; } buildRibbon(); }
      st.rv = -1; runner && runner.busy(300);
    }, 150);
  });
  if (fine.matches) addEventListener('pointermove', (e) => { if (!still()) { st.ptrT = [e.clientX / innerWidth, 1 - e.clientY / vh()]; runner && runner.busy(500); } }, { passive: true });
  document.addEventListener('motionchange', () => { if (still()) tw = null; st.rv = -1; runner && runner.kick(); });

  /* ---------- the hero: same projects and comparison as Afterglow ---------- */
  h = hero({
    buttons: '.tile',
    sweep: { at: EXP === 3 ? 4000 : 3800, from: 100, rest: 24, path: [[24, 1100]], switchFrom: 100, switchPath: [[24, EXP === 2 ? 1300 : 900, 0, EXP === 2 ? (k) => 1 - Math.pow(1 - k, 3) : undefined]] },  // after the switch it glides in already moving (ease-out), so the two read as one
    leave: EXP === 2 ? async (k) => { st.palT = PAL[k]; st.rip = .06; runner && runner.busy(3200); if (st.rv < 1) return; gxStart(k === 'if' ? 1 : -1); readoutEl && readoutEl.classList.add('swapping'); } : async (k) => { st.palT = PAL[k]; st.rip = EXP === 2 ? .1 : 1; runner && runner.busy(3000); await tweenTo(EXP === 1 ? .1 : EXP === 2 ? .24 : .3, EXP === 2 ? 520 : 340); },
    enter: EXP === 2 ? () => { if (!gx) return; runner && runner.busy(2600); return new Promise((r) => (gx.done = r)); } : () => { tweenTo(1, EXP === 3 ? 900 : EXP === 2 ? 1350 : 760); },
  });
  if (fine.matches && h) {
    let raf = 0;
    heroEl.addEventListener('pointermove', (e) => {
      if (raf || still()) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = heroEl.getBoundingClientRect();
        cam.style.setProperty('--ry', `${(-16 + ((e.clientX - r.left) / r.width - .5) * 8).toFixed(2)}deg`);
        cam.style.setProperty('--rx', `${(6 - ((e.clientY - r.top) / r.height - .5) * 6).toFixed(2)}deg`);
      });
    });
    heroEl.addEventListener('pointerleave', () => { cam.style.removeProperty('--ry'); cam.style.removeProperty('--rx'); });
  }
  magnetic('.magnetic');
  menu();
})();
