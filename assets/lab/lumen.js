/* Hero lab: three versions of the signature light, behind the same hero.
   Same interface as assets/silk.js (window.Silk), so the hero code drives it unchanged.

   What's different from the site's light:
   - the light is a composition anchored to the hero's devices, not pools around elements;
   - text asks for room (data-light-keep="0..1"): the light thins to a pale veil there, so contrast
     holds at every moment of the opening, whatever the light is doing;
   - the opening is one timeline (0 = when the page starts the opening): colour arrives, unfolds with
     momentum, slows, and keeps moving at ambient speed. There is no point where one animation hands over
     to another loop.

   ?light=a  Sculptural silk: three ribbons of translucent fabric that twist, fold and overlap.
   ?light=b  Liquid light: a current of colour seen through a moving liquid surface that bends it.
   ?light=c  Luminous atmosphere: curved sheets of light at different depths, very little else. */
(function () {
  const KEEP = 8;
  const variant = (new URLSearchParams(location.search).get('light') || 'a').toLowerCase();
  window.LUMEN_VARIANT = /^[abc]$/.test(variant) ? variant : 'a';

  const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const HEAD = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 uRes, uPtr, uRipAt;
uniform float uTime, uOpen, uMom, uInk, uRip, uQual;
uniform vec3 uBg, uA0, uA1, uA2, uA3, uB0, uB1, uB2, uB3;
uniform vec3 uAnchor;      // composition origin (uv, y up) and unit (fraction of viewport height)
uniform vec4 uHero, uInkR; // hero rect and the carved word's rect, in uv (x0, y0, x1, y1)
uniform vec4 uK[${KEEP}];
uniform float uKs[${KEEP}];
float asp;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.1; a *= .5; } return s; }
float fbm3(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 3; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.1; a *= .5; } return s * 1.14; }
vec3 pal(float x, vec3 c0, vec3 c1, vec3 c2, vec3 c3){
  x = abs(fract(x * .5) * 2. - 1.) * 3.; float f = smoothstep(0., 1., fract(x));
  if (x < 1.) return mix(c0, c1, f); if (x < 2.) return mix(c1, c2, f); return mix(c2, c3, f);
}
// k: 0 = the colours being left, 1 = the colours arriving
vec3 tone(int i, float k){
  vec3 a = i == 0 ? uA0 : i == 1 ? uA1 : i == 2 ? uA2 : uA3;
  vec3 b = i == 0 ? uB0 : i == 1 ? uB1 : i == 2 ? uB2 : uB3;
  return mix(a, b, k);
}
vec3 palk(float x, float k){ return mix(pal(x, uA0, uA1, uA2, uA3), pal(x, uB0, uB1, uB2, uB3), k); }
float rectSD(vec2 uv, vec4 r){ vec2 c = (r.xy + r.zw) * .5, h = abs(r.zw - r.xy) * .5; vec2 d = abs(uv - c) - h; d.x *= asp; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
float ease(float x){ x = clamp(x, 0., 1.); return 1. - pow(1. - x, 3.); }
float lum(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
`;

  // Shared by all three: the path the light takes through the hero. It comes in low from the left under
  // the buttons, passes through the gap between the intro and the phone, runs behind the laptop and leaves
  // at the top right, so it shows around the devices and the text, not only behind the screens.
  // Its curvature drifts slowly.
  const PATH = `
float P(float x, float t){ return -.14 + .47 * (x + .87) + .1 * sin(x * .9 + t * .021) + .05 * sin(x * 1.9 - t * .017 + 1.); }
float dP(float x, float t){ return .47 + .09 * cos(x * .9 + t * .021) + .095 * cos(x * 1.9 - t * .017 + 1.); }
`;

  // Each variant defines: vec3 comp(vec2 c, vec2 uv, float t, float k)
  // c: composition space (origin at the devices, 1 unit = uAnchor.z of the viewport height, y up)
  // k: recolour progress at this pixel. Returns the light's colour; the page colour is uBg.
  const VARIANTS = {
    /* ------------------------------------------------------------------ A: sculptural silk */
    a: `
vec3 comp(vec2 c, vec2 uv, float t, float k){
  float acc = 0.;
  vec3 col = uBg;
  for (int j = 0; j < 3; j++) {
    float i = float(j);
    // back ribbon: broad and deep; middle: wide pale silk; front: a narrower ribbon carrying the warm accent
    float b  = j == 0 ? -.2 : j == 1 ? .14 : -.02;
    float w  = j == 0 ? .3 : j == 1 ? .26 : .1;
    float a1 = j == 0 ? .1 : j == 1 ? .12 : .16;
    float f1 = j == 0 ? .9 : j == 1 ? 1.1 : .8;
    float tw = j == 0 ? 1.1 : j == 1 ? 1.4 : 1.;
    float ft = j == 0 ? .55 : j == 1 ? .7 : .95;
    float sp = j == 0 ? .045 : j == 1 ? .06 : .075;
    float al = j == 0 ? .9 : j == 1 ? .62 : .82;
    // each ribbon arrives a little after the one behind it
    float o = ease((uOpen - i * .08) / (1. - i * .08 + .0001));
    float x = c.x, ph = t * sp + i * 2.3;
    float s2 = x * f1 * 1.7 - ph * .8 + i;
    float y0 = P(x, t) + b + a1 * sin(x * f1 + ph) + a1 * .4 * sin(s2);
    float dy = dP(x, t) + a1 * f1 * cos(x * f1 + ph) + a1 * .4 * f1 * 1.7 * cos(s2);
    float d = (c.y - y0) * inversesqrt(1. + dy * dy);
    // the silk is drawn in from the left, its free end tapering as it travels
    float head = mix(-4.5, 4.5, o);
    float tip = smoothstep(head, head - 1.6, x);
    float wv = w * (.8 + .3 * sin(x * .7 + ph * .6 + i * 1.7)) * (.3 + .7 * tip);
    // twist along the length: where it turns edge-on the ribbon narrows and shows its other side
    float th = tw * sin(x * ft - ph * .9 + i * 1.3) + (1. - o) * 1.3;
    float cw = cos(th);
    float hw = wv * max(abs(cw), .06);
    float v = d / hw;
    float aa = fwidth(v) * 1.5 + .02;
    float cov = (1. - smoothstep(1. - aa, 1. + aa, abs(v))) * smoothstep(head, head - .3, x);
    // soft shadow on whatever is behind, before this layer goes on
    float sv = (d + .08) / (wv * .9 + .03);
    col *= 1. - .1 * o * tip * smoothstep(2.2, .5, abs(sv)) * (1. - cov);
    if (cov <= 0.) continue;
    // the cloth is curved across its width; light from upper left (the pointer moves it a little)
    float ang = th + v * .8 * sign(cw);
    float la = -.55 + (uPtr.x - .5) * .35;
    float diff = .5 + .5 * cos(ang - la);
    float sheen = pow(max(cos(ang - la * .55 - .25), 0.), 30.);
    float broad = pow(max(cos(ang - la * .55 - .25), 0.), 4.);
    float ci = x * .11 + i * .31 + t * .006 + v * .04;
    vec3 face = j == 2 ? mix(tone(3, k), tone(1, k), .4 + .3 * sin(x * .8 + ph)) : palk(ci + (j == 1 ? -.35 : 0.), k);
    if (j == 1) face = mix(face, vec3(.93, .94, 1.), .5);                   // the pale silk: lavender toward silver
    vec3 back = mix(face, tone(2, k), .5) * .85;                             // the reverse side, deeper
    vec3 rc = mix(back, face, smoothstep(-.15, .15, cw));
    rc *= .5 + .62 * diff;
    rc += vec3(.96, .97, 1.) * (sheen * .55 + broad * .2);
    rc += smoothstep(.75, 1., abs(v)) * .06;                                // fabric edges catch light
    // where layers overlap the colour deepens, as light does through two layers of fine fabric
    rc = mix(rc, rc * (col * 1.1 + .1), acc * .35);
    float a = al * cov * mix(.82, 1., step(0., cw));
    col = mix(col, rc, a);
    acc = max(acc, a);
  }
  return col;
}`,
    /* ------------------------------------------------------------------ B: liquid light */
    b: `
float H(vec2 f, float tt, float warp){
  vec2 w1 = vec2(fbm3(f * 1.1 + vec2(0., tt)), fbm3(f * 1.1 + vec2(5.2, -tt * .8)));
  return fbm3(f * .9 + warp * w1 + vec2(tt * .6, 1.3));
}
vec3 comp(vec2 c, vec2 uv, float t, float k){
  float tt = t * .05;
  // coordinates that run along the current (u) and across it (n)
  float sl = dP(c.x, t);
  float n = (c.y - P(c.x, t) + .05) * inversesqrt(1. + sl * sl);
  vec2 f = vec2(c.x * .5 - tt * .9, n * 1.25);
  float warp = 1.4 + 2.4 * uMom;
  float h = H(f, tt, warp);
  float e = .04;
  vec2 g = vec2(H(f + vec2(e, 0.), tt, warp) - h, H(f + vec2(0., e), tt, warp) - h) / e;
  // the current: wide where it lifts behind the laptop, narrow where it runs in under the phone;
  // its banks move with the liquid
  float W = .34 + .16 * smoothstep(-1.5, .6, c.x);
  float body = W - abs(n) + (h - .5) * .5;
  // it flows in from the left as the light arrives
  float front = mix(-3.4, 2.6, ease(uOpen));
  body -= smoothstep(front - 1.1, front + .2, c.x) * .9;
  float m = smoothstep(0., .06, body);
  // colour seen through the surface: its slope bends where you look into the colour field,
  // and each colour bends a little differently at the steepest parts
  vec2 L = c + g * .5;
  // mostly lavender to ultramarine to indigo; the warm end of the palette only where it bends hardest
  // across the current: lavender at the banks, ultramarine, indigo where it is deepest
  float s = .58 + abs(n) * 1.1 + .4 * (fbm3(L * 1.1 - tt * .5) - .5) + dot(g, vec2(.16, .24)) + .06 * sin(t * .011);
  vec3 col = vec3(palk(s - .05, k).r, palk(s, k).g, palk(s + .05, k).b);
  vec3 N = normalize(vec3(-g * .55, 1.));
  vec3 Ld = normalize(vec3(-.45 + (uPtr.x - .5) * .3, .55, .9));
  col = mix(col, vec3(lum(col)), .15);                                   // a little less chroma: luminous, not electric
  col *= .74 + .42 * dot(N, Ld);
  col += pow(max(dot(reflect(-Ld, N), vec3(0., 0., 1.)), 0.), 16.) * .32;
  // caustics: light gathered into thin bright threads along the surface's contours
  float ca = pow(1. - abs(sin(h * 9. + tt * .8)), 10.) * smoothstep(.0, .2, body);
  col = mix(col, vec3(.94, .95, 1.), ca * .45);
  // the deep middle of the current darkens and saturates
  col = mix(col, col * (tone(2, k) * .85 + .25), smoothstep(.15, .5, body) * .35);
  // the banks: a thin meniscus of light, and a faint caustic on the page just outside
  col += exp(-pow((body - .02) / .025, 2.)) * .24 * vec3(.95, .96, 1.);
  float caustic = exp(-pow((body + .05) / .05, 2.)) * (.5 + .5 * sin(h * 30. + tt * 3.));
  vec3 page = uBg - caustic * .05 * (1. - tone(1, k)) * ease(uOpen);
  // translucent: the page shows through the thinner water, the colour gathers where it is deep
  return mix(page, col, m * (.42 + .4 * smoothstep(.06, .5, body)) + ca * .2 * m);
}`,
    /* ------------------------------------------------------------------ C: luminous atmosphere */
    c: `
vec3 comp(vec2 c, vec2 uv, float t, float k){
  float tt = t * .02;
  float o0 = ease(uOpen);
  vec3 col = uBg;
  // sheets of light stacked along the path, far to near. Each is the region below a long, slowly
  // bending edge; the far ones are softer and paler (air between them), the near one crisp.
  for (int j = 0; j < 3; j++) {
    float i = float(j);
    float o = ease((uOpen - i * .1) / (1. - i * .1 + .0001));
    float off = j == 0 ? .42 : j == 1 ? .08 : -.22;
    float soft_ = j == 0 ? .2 : j == 1 ? .07 : .018;
    float x = c.x + (uPtr.x - .5) * (.04 + i * .06);       // nearer sheets shift more with the pointer
    float y0 = P(x, t) + off + .09 * sin(x * (.7 + i * .25) + tt * (2.2 + i * .6) + i * 2.) - (1. - o) * (1.2 + i * .4);
    float sl = dP(x, t);
    float sd = (c.y - y0) * inversesqrt(1. + sl * sl);
    float inside = smoothstep(soft_, -soft_, sd) * o;
    // light gathers at each edge and falls away into the sheet, like light held in glass
    float glow = exp(min(sd, 0.) * (j == 0 ? 3. : j == 1 ? 4.5 : 6.));
    vec3 tint = j == 0 ? mix(tone(0, k), vec3(.95, .96, 1.), .45) : j == 1 ? mix(tone(1, k), tone(0, k), .35) : mix(tone(2, k), tone(1, k), .45);
    float a = (j == 0 ? .42 : j == 1 ? .4 : .5) * inside;
    vec3 sheet = mix(tint, mix(tint, vec3(1.), .6), glow * .7);
    col = mix(col, col * mix(vec3(1.), sheet * 1.06, .9), a);
    col += vec3(.95, .96, 1.) * exp(-abs(sd) * (j == 2 ? 80. : 34.)) * (j == 2 ? .4 : .18) * o;
  }
  // one warm note where the sheets cross, low and right
  vec2 wq = (c - vec2(.35, P(.35, t) - .1)) * vec2(.9, 2.);
  col = mix(col, col * (tone(3, k) * 1.05 + .18), exp(-dot(wq, wq)) * .32 * ease(uOpen - .2));
  // air above: a cool haze that lifts as the light arrives
  float haze = smoothstep(1.4, -.4, c.y - P(c.x, t)) * (1. - o0 * .6);
  return mix(col, mix(uBg, tone(0, k), .3), haze * .12 * o0);
}`,
  };

  const FOOT = `
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  asp = uRes.x / uRes.y;
  // below the hero the light lets go
  float heroFade = smoothstep(uHero.y - .02, uHero.y + .16, uv.y);
  vec2 c = vec2((uv.x - uAnchor.x) * asp, uv.y - uAnchor.y) / uAnchor.z;
  // recolouring travels along the composition from where it was asked for
  vec2 rc = vec2((uRipAt.x - uAnchor.x) * asp, uRipAt.y - uAnchor.y) / uAnchor.z;
  float rd = length((c - rc) * vec2(.7, 1.)) + (fbm3(c * .8 + uTime * .01) - .5) * .9;
  float k = smoothstep(uRip, uRip - .9, rd);
  vec3 col = comp(c, uv, uTime, k);
  // text keeps its room: the light thins to a veil, with a wide soft edge so no box ever shows
  float allow = 1.;
  for (int i = 0; i < ${KEEP}; i++) {
    vec4 r = uK[i];
    if (r.z <= r.x) continue;
    allow = min(allow, mix(1., uKs[i], smoothstep(.09, -.01, rectSD(uv, r))));
  }
  vec3 outc = mix(uBg, col, allow * heroFade);
  // the carved words: a deep, moving version of the same colours, dark enough to read against the page
  float ik = smoothstep(.01, -.004, rectSD(uv, uInkR)) * uInk;
  if (ik > 0.) {
    vec3 deep = palk(uv.x * 1.3 - uTime * .012 + (fbm3(uv * 4. + uTime * .03) - .5) * .7, k);
    vec3 ic = mix(mix(tone(2, k), deep, .6), col, .2);
    float L = lum(ic);
    if (L > .34) ic *= .34 / L;
    outc = mix(outc, ic, ik);
  }
  outc += (hash(gl_FragCoord.xy + fract(uTime)) - .5) / 190.;
  gl_FragColor = vec4(outc, 1.);
}`;

  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // A still frame chosen for each variant: what you see with motion paused or reduced.
  const REST_TIME = { a: 41.5, b: 36, c: 52 };

  window.Silk = function (canvas, opts = {}) {
    const V = window.LUMEN_VARIANT;
    let gl, prog, U = {};
    function init() {
      gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: 'low-power', preserveDrawingBuffer: false });
      if (!gl || !gl.getExtension('OES_standard_derivatives')) return false;
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, HEAD + PATH + VARIANTS[V] + FOOT));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      U = {};
      ['uRes', 'uTime', 'uOpen', 'uMom', 'uInk', 'uRip', 'uQual', 'uPtr', 'uRipAt', 'uBg', 'uA0', 'uA1', 'uA2', 'uA3', 'uB0', 'uB1', 'uB2', 'uB3', 'uAnchor', 'uHero', 'uInkR', 'uK', 'uKs']
        .forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
      return true;
    }
    if (!init()) return null;

    const s = {
      time: REST_TIME[V], open: 0, ink: 0, mom: 1, rip: 9, ripAt: [.8, .5], ptr: [.5, .5], ptrT: [.5, .5],
      bg: hex(opts.bg || '#f5f6fb'), A: [], B: [], scale: .5, qual: 1, still: false, running: false,
      busyUntil: 0, t0: null, dur: 1, visible: true,
    };
    const small = Math.min(screen.width, screen.height) < 700;
    s.scale = small ? .4 : .5;
    if ((navigator.hardwareConcurrency || 8) <= 4) s.scale *= .8;

    let anchorEl = null, inkEl = null, heroEl = null;
    const keepEls = [...document.querySelectorAll('[data-light-keep]')].slice(0, KEEP);
    const K = new Float32Array(KEEP * 4), KS = new Float32Array(KEEP);
    const anchor = [.7, .45, .5], hero = [0, 0, 1, 1], inkR = [0, 0, 0, 0];
    let raf = 0, last = 0, drawn = 0, lost = false, slow = 0, frames = 0;

    function size() {
      const w = Math.max(2, Math.round(innerWidth * s.scale)), h = Math.max(2, Math.round(innerHeight * s.scale));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    }
    const toUV = (r, vw, vh) => [r.left / vw, 1 - r.bottom / vh, r.right / vw, 1 - r.top / vh];
    function layout() {
      const vw = innerWidth, vh = innerHeight;
      if (anchorEl) {
        const r = anchorEl.getBoundingClientRect();
        // the composition is sized from the devices, but never smaller than a good part of the screen
        anchor[0] = (r.left + r.width * .55) / vw; anchor[1] = 1 - (r.top + r.height * .5) / vh;
        anchor[2] = Math.max(r.height / vh, .42) * (vw < 800 ? 1.15 : 1);
      }
      if (heroEl) hero.splice(0, 4, ...toUV(heroEl.getBoundingClientRect(), vw, vh));
      if (inkEl) {
        // while the words rise through their line's mask, the light under them stays inside the mask too
        const r = inkEl.getBoundingClientRect(), ln = inkEl.closest('.ln');
        const m = ln ? ln.getBoundingClientRect() : r;
        const top = Math.max(r.top, m.top), bottom = Math.min(r.bottom, m.bottom);
        inkR.splice(0, 4, ...(bottom > top ? toUV({ left: r.left, right: r.right, top, bottom }, vw, vh) : [0, 0, 0, 0]));
      }
      K.fill(0);
      keepEls.forEach((el, i) => {
        // only as much room as the text has actually taken: a line still below its mask asks for none,
        // and an element fading in asks in proportion
        let r = el.getBoundingClientRect();
        if (el.classList.contains('ln') && el.firstElementChild) {
          const c = el.firstElementChild.getBoundingClientRect();
          r = { left: r.left, right: r.right, top: Math.max(r.top, c.top), bottom: Math.min(r.bottom, c.bottom) };
        }
        const op = +getComputedStyle(el).opacity;
        if (r.right > r.left && r.bottom > r.top && op > .05) K.set(toUV(r, vw, vh), i * 4);
        KS[i] = 1 - (1 - (+el.dataset.lightKeep || 0)) * Math.min(1, op);
      });
      const hr = heroEl ? heroEl.getBoundingClientRect() : { bottom: vh };
      s.visible = hr.bottom > -40;
      return s.visible;
    }
    function draw() {
      if (lost) return;
      size();
      s.ptr = lerp(s.ptr, s.ptrT, s.still ? 1 : .05);
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform1f(U.uTime, s.time); gl.uniform1f(U.uOpen, s.open); gl.uniform1f(U.uMom, s.mom); gl.uniform1f(U.uInk, s.ink);
      gl.uniform1f(U.uRip, s.rip); gl.uniform1f(U.uQual, s.qual);
      gl.uniform2f(U.uPtr, ...s.ptr); gl.uniform2f(U.uRipAt, ...s.ripAt);
      gl.uniform3f(U.uBg, ...s.bg); gl.uniform3f(U.uAnchor, ...anchor);
      gl.uniform4f(U.uHero, ...hero); gl.uniform4f(U.uInkR, ...inkR);
      ['uA0', 'uA1', 'uA2', 'uA3'].forEach((n, i) => gl.uniform3f(U[n], ...s.A[i]));
      ['uB0', 'uB1', 'uB2', 'uB3'].forEach((n, i) => gl.uniform3f(U[n], ...s.B[i]));
      gl.uniform4fv(U.uK, K); gl.uniform1fv(U.uKs, KS);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function monitor(dt) {
      if (dt > 1 / 30 + .004) slow++; else slow = Math.max(0, slow - .5);
      if (++frames > 40 && slow > 18) { frames = 0; slow = 0; if (s.scale > .3) s.scale = Math.max(.26, s.scale * .8); }
    }
    // The opening, in ms from its start: colour arrives from ~80 ms and has unfolded by ~1250 ms,
    // the carved words take their light 900–1450 ms. Momentum decays with the same curve, so the
    // movement slows into the ambient drift rather than switching to it.
    function timeline(now) {
      if (s.t0 === null) return;
      const e = (now - s.t0) / s.dur;
      s.open = sm(0, 1150, e);
      s.ink = sm(950, 1150, e);
      s.mom = Math.pow(1 - s.open, 2);
      if (e > 1500) s.t0 = null;
    }
    function frame(now) {
      raf = 0;
      if (lost || !s.running || document.hidden) return;
      const lit = layout();
      timeline(now);
      const opening = s.t0 !== null;
      const busy = opening || now < s.busyUntil || s.rip < 9;
      if (!lit && !busy) { last = 0; return; }
      if (s.still) { draw(); last = 0; return; }
      const interval = busy ? 0 : 32; // ambient drift runs at ~30 fps; the opening and recolouring at full rate
      if (now - drawn < interval) { raf = requestAnimationFrame(frame); return; }
      const dt = Math.min(.05, (now - (last || now)) / 1000);
      if (busy && last) monitor(dt);
      last = now; drawn = now;
      // time runs fast while the light arrives and slows to the ambient pace on the same curve
      s.time += dt * (1 + 7 * s.mom + (s.rip < 9 ? 1.2 * Math.max(0, 1 - s.rip / 2.6) : 0));
      if (s.rip < 9) { s.rip += dt * 1.6; if (s.rip >= 4.2) { s.A = s.B.map((c) => c.slice()); s.rip = 9; } }
      draw();
      raf = requestAnimationFrame(frame);
    }
    const kick = (busyMs = 0) => {
      if (busyMs) s.busyUntil = Math.max(s.busyUntil, performance.now() + busyMs);
      if (!raf && s.running) raf = requestAnimationFrame(frame);
    };
    addEventListener('scroll', () => kick(200), { passive: true });
    addEventListener('resize', () => kick(200));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; cancelAnimationFrame(raf); raf = 0; opts.onLost && opts.onLost(); });
    canvas.addEventListener('webglcontextrestored', () => {
      try { lost = !init(); } catch (err) { lost = true; }
      if (!lost) { opts.onRestored && opts.onRestored(); kick(300); }
    });
    const settle = () => { s.t0 = null; s.open = 1; s.ink = 1; s.mom = 0; };

    const api = {
      variant: V,
      get scale() { return s.scale; },
      get quality() { return s.qual; },
      track(el) {
        if (+el.dataset.lightInk > 0) inkEl = el;
        else if (!anchorEl && el.closest('.stage')) { anchorEl = el.closest('.stage'); heroEl = el.closest('.hero'); }
        kick(100);
      },
      start() { s.running = true; kick(); },
      stop() { s.running = false; cancelAnimationFrame(raf); raf = 0; },
      set still(v) {
        s.still = v;
        if (v) { settle(); s.time = REST_TIME[V]; s.rip = 9; s.A = s.B.map((c) => c.slice()); s.ptr = s.ptrT.slice(); layout(); draw(); }
        kick();
      },
      /** The opening. Starts from the page's opening clock (window.OPEN_T0) so the light and the
          typography share one timeline; a returning visit gets a quicker arrival. */
      enter() {
        if (s.still) { settle(); layout(); draw(); return; }
        s.t0 = window.OPEN_T0 || performance.now();
        s.dur = window.LUMEN_SHORT ? .5 : 1;
        s.time = REST_TIME[V] - (window.LUMEN_SHORT ? 1.5 : 6); // arrive moving, come to rest at the composed frame
        kick(2200);
      },
      /** Someone started using the page mid-opening: get out of the way quickly, without a jump. */
      finish() {
        if (s.t0 === null) return;
        const from = { open: s.open, ink: s.ink }, t1 = performance.now();
        s.t0 = null;
        const step = () => {
          const k = sm(0, 260, performance.now() - t1);
          s.open = from.open + (1 - from.open) * k; s.ink = from.ink + (1 - from.ink) * k; s.mom = Math.pow(1 - s.open, 2);
          if (k < 1) requestAnimationFrame(step);
        };
        step(); kick(400);
      },
      pointer(x, y) { s.ptrT = [x, 1 - y]; kick(600); },
      /** Recolour: the new colours travel through the composition from `at` (viewport fractions, y down). */
      palette(colors, at) {
        if (!s.A.length) { s.A = colors.map(hex); s.B = colors.map(hex); kick(); return; }
        if (s.rip < 9) s.A = s.B.map((c) => c.slice());
        s.B = colors.map(hex);
        if (s.still || !at) { s.A = s.B.map((c) => c.slice()); s.rip = 9; layout(); draw(); kick(); return; }
        s.ripAt = [at[0], 1 - at[1]]; s.rip = 0; kick(3200);
      },
      redraw() { if (s.running) { layout(); draw(); } },
    };
    window.lumen = api;
    return api;
  };
})();
