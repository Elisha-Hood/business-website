/* Concept A, Afterglow.
   The light: translucent sheets wound on logarithmic spirals around a glowing core, at five depths. Their
   colour is thin-film interference (the colour of a soap film or an oil sheen), so it shifts as a sheet
   curls and thins. The spiral is anchored to the content: behind the devices in the hero, then it drifts
   with the page to each section's own anchor, changing its twist, brightness and colours on the way.

   The opening: a point of light wakes in the dark, the sheets unwind from it with momentum and slow into
   the ambient drift on the same curve (no handover to a loop), then the type and the devices arrive. */
(function () {
  const { $, $$, still, gl, hero, chapters, scenes, keeps, centre, magnetic, arrive, menu, hex, mix, sm, follow, fine } = window.L;

  const FRAG = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 uRes, uC, uPtr;
uniform float uTime, uOpen, uMom, uTw, uInt, uRip, uArms;
uniform vec3 uCa, uCb, uCc;
uniform vec4 uK[8];
uniform float uKs[8];
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
float rectSD(vec2 uv, vec4 r, float asp){ vec2 c = (r.xy + r.zw) * .5, h = abs(r.zw - r.xy) * .5; vec2 d = abs(uv - c) - h; d.x *= asp; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 p = (uv - uC) * vec2(asp, 1.);
  float o = uOpen;
  // the night: deep indigo, a little lighter toward the core
  vec3 night = mix(vec3(.028, .024, .095), vec3(.055, .045, .17), smoothstep(1.4, 0., length(p)) * .8);
  vec3 col = vec3(0.);
  // the core: a point that wakes first, then breathes
  float r0 = length(p);
  float coreR = mix(.002, .05, smoothstep(0., .35, o)) * (1. + .08 * sin(uTime * .7));
  col += mix(uCa, vec3(1.), .55) * exp(-r0 * r0 / coreR) * (.35 + .45 * smoothstep(0., .25, o)) * uInt;
  col += uCa * exp(-r0 * 3.2) * .16 * smoothstep(0., .5, o) * uInt;
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float oi = smoothstep(fi * .07, .55 + fi * .09, o);              // each sheet unwinds a little after the one before
    if (oi <= 0.) continue;
    float depth = 1. + fi * .32;
    vec2 q = p * depth + (uPtr - .5) * (.03 + fi * .035);            // nearer sheets move more with the pointer
    float rq = length(q);
    float aq = atan(q.y, q.x);
    float rr = rq / (.08 + .92 * oi);                                // opening: the sheets grow out of the core
    float spin = uTime * (.045 + .018 * fi) * (1. + uMom * 9. + uRip * 4.);
    float s = aq + (uTw * (1. + .22 * fi) + uMom * 2.2 + uRip * .8) * log(rr + .06) - spin + fi * 1.9
            + .55 * (noise(q * 1.3 + vec2(fi * 3.1, uTime * .04)) - .5);
    float arms = fi < 2. ? 1. : uArms;
    float w = fract(s * arms / 6.2831853 + fi * .37) - .5;           // position across a sheet, -.5..5
    float d = abs(w);
    float width = .14 + .07 * sin(rr * 2.6 + fi * 1.3 + uTime * .05);
    float aa = fwidth(w) * 1.5 + .004;
    float body = smoothstep(width, width * .2, d);                   // the translucent sheet
    float rim = smoothstep(aa * 2.2, 0., abs(d - width * .62)) * .9  // its defined edge
              + exp(-pow((d - width * .62) / (aa * 6. + .012), 2.)) * .35;
    rim *= smoothstep(.22, .06, fwidth(w));                         // far out the arms wind too tight to draw cleanly: let the edge go
    float fold = exp(-pow(w / (width * .25), 2.));                   // where it turns, the sheet brightens
    float fall = smoothstep(.0, .18, rr) * exp(-rr * (1.05 + fi * .18));
    // thin-film colour: changes with the sheet's thickness across its width and along its length
    float film = w * 1.6 + rr * 1.1 + fi * .23 + uTime * .015;
    vec3 irid = .5 + .5 * cos(6.2831853 * (film + vec3(0., .33, .67)));
    vec3 base = mix(uCa, uCb, .5 + .5 * sin(fi * 2.1 + rr * 1.8 - uTime * .03));
    base = mix(base, uCc, smoothstep(.25, .95, irid.z) * .55);
    vec3 sc = mix(base, irid * (base + .25), .35);
    col += sc * (body * .2 + fold * body * .16 + rim * .42) * fall * oi * uInt;
  }
  // a little dust of light caught in the field, very sparse
  vec2 g = floor(gl_FragCoord.xy / 5.), gf = fract(gl_FragCoord.xy / 5.) - .5;
  float star = step(.9975, hash(g)) * smoothstep(.5, .1, length(gf)) * smoothstep(.0, .6, o) * (.5 + .5 * sin(uTime * 1.3 + hash(g + 3.) * 40.));
  col += vec3(.75, .8, 1.) * star * .35 * exp(-r0 * .8) * uInt;
  // tone: highlights roll off softly instead of clipping
  col = 1. - exp(-col * 1.25);
  // text keeps its room: the light dims to a fraction behind it, with a wide soft edge
  float allow = 1.;
  for (int i = 0; i < 8; i++) {
    vec4 r = uK[i];
    if (r.z <= r.x) continue;
    allow = min(allow, mix(1., uKs[i], smoothstep(.2, -.05, rectSD(uv, r, asp))));
  }
  vec3 outc = night + col * allow;
  outc += (hash(gl_FragCoord.xy + fract(uTime)) - .5) / 160.;
  gl_FragColor = vec4(outc, 1.);
}`;

  // Each project tints the field: Impressive Finishes violet and rose, ProGlide ice blue and lavender.
  const PAL = {
    if: [hex('#7b5cff'), hex('#ff7ac6'), hex('#5fd2ff')],
    pg: [hex('#3f8cff'), hex('#8ee6ff'), hex('#b48cff')],
  };
  // How the light behaves in each section: anchor element (and point within it), twist, brightness, arms.
  const SCENES = [
    { el: '[data-stage]', fx: .36, fy: .38, tw: 1.6, int: 1.15, arms: 2 },
    { el: '.ch-view', fx: .3, fy: .55, tw: 2.2, int: .8, arms: 2 },
    { el: '.services', fx: 1.05, fy: .5, tw: 1.2, int: .35, arms: 1 },   // calm: the light steps aside
    { el: '.orbit', fx: .5, fy: .5, tw: 2.6, int: .75, arms: 3 },
    { el: '.cost', fx: -.05, fy: .6, tw: 1.3, int: .35, arms: 1 },
    { el: '.path', fx: .75, fy: .5, tw: 1, int: .6, arms: 2 },
    { el: '.finale', fx: .5, fy: .35, tw: 2, int: 1.05, arms: 3 },
  ];

  const canvas = $('canvas.field');
  const scene = scenes();
  const keep = keeps(8);
  const anchors = SCENES.map((s) => $(s.el));
  const st = { time: 30, open: 0, mom: 1, rip: 0, ptr: [.5, .5], ptrT: [.5, .5], pal: PAL.if.map((c) => c.slice()), palT: PAL.if, c: null, tw: 1.6, int: 1, arms: 2 };
  const O = window.OPEN;
  const T = (t) => (O.mode === 'full' ? t : O.mode === 'short' ? t * 2.6 + 900 : 1e9); // short arrival: the same curve, faster

  let runner = null;
  const boot = () => {
    try { runner = gl(canvas, FRAG, { scale: .46, small: .42, uniforms: ['uTime', 'uOpen', 'uMom', 'uTw', 'uInt', 'uRip', 'uArms', 'uC', 'uPtr', 'uCa', 'uCb', 'uCc', 'uK', 'uKs'], update, busy: (now) => st.open < 1 || st.rip > .01, awake: () => true }); } catch (e) { runner = null; }
    if (!runner) { document.documentElement.classList.add('no-gl'); if (O.finish) O.finish(); return; } // no light to watch: show the page at once
    window.L.field = runner; // for profiling
    runner.kick();
  };
  function update(dt) {
    const t = T(O.t());
    st.open = still() ? 1 : sm(0, 1900, t);
    st.mom = Math.pow(1 - st.open, 2);
    if (!still()) st.time += dt;
    st.rip = follow(st.rip, 0, dt, 1.6);
    st.ptr = still() ? st.ptrT : [follow(st.ptr[0], st.ptrT[0], dt, 2.5), follow(st.ptr[1], st.ptrT[1], dt, 2.5)];
    st.pal = st.pal.map((c, i) => (still() ? st.palT[i] : c.map((v, j) => follow(v, st.palT[i][j], dt, 2.2))));
    // where the light lives right now: between this section's anchor and the next one's
    const s = scene(), i = Math.min(SCENES.length - 1, Math.floor(s)), f = sm(.35, 1, s - i);
    const a = SCENES[i], b = SCENES[Math.min(SCENES.length - 1, i + 1)];
    const ca = centre(anchors[i] || document.body, a.fx, a.fy), cb = centre(anchors[Math.min(SCENES.length - 1, i + 1)] || document.body, b.fx, b.fy);
    const target = mix(ca, cb, f);
    st.c = st.c && !still() ? [follow(st.c[0], target[0], dt, 4), follow(st.c[1], target[1], dt, 4)] : target;
    st.tw = still() ? a.tw + (b.tw - a.tw) * f : follow(st.tw, a.tw + (b.tw - a.tw) * f, dt, 2);
    st.int = follow(st.int, a.int + (b.int - a.int) * f, dt, still() ? 99 : 2.5);
    st.arms = f > .5 ? b.arms : a.arms;
    const [K, KS] = keep();
    const rv = still() ? 1 : sm(1250, 1750, t);  // text asks for room only as it arrives, so no dark patch waits for it
    if (rv < 1) for (let j = 0; j < KS.length; j++) KS[j] = 1 - (1 - KS[j]) * rv;
    return { uTime: st.time, uOpen: st.open, uMom: st.mom, uTw: st.tw, uInt: st.int, uRip: st.rip, uArms: st.arms, uC: st.c, uPtr: st.ptr, uCa: st.pal[0], uCb: st.pal[1], uCc: st.pal[2], uK: K, uKs: KS };
  }
  requestAnimationFrame(() => setTimeout(boot, 0));
  if (fine.matches) addEventListener('pointermove', (e) => { if (!still()) { st.ptrT = [e.clientX / innerWidth, 1 - e.clientY / innerHeight]; runner && runner.busy(500); } }, { passive: true });
  document.addEventListener('motionchange', () => runner && runner.kick());
  if (O.listeners) O.listeners.push(() => { O.t = () => 1e9; runner && runner.busy(400); });

  /* ---------- hero: a console-like selector; the set glides away in depth and the next arrives ---------- */
  const cam = $('[data-cam]');
  const h = hero({
    buttons: '.tile',
    sweep: { at: 3050, from: 100, rest: 24, path: [[24, 1200]], switchFrom: 100, switchPath: [[24, 900]] },
    leave: async (k) => {
      st.palT = PAL[k]; st.rip = 1; runner && runner.busy(2400);
      cam.classList.remove('glide-in'); cam.classList.add('glide-out');
      await new Promise((r) => setTimeout(r, 330));
    },
    enter: () => { cam.classList.remove('glide-out'); void cam.offsetWidth; cam.classList.add('glide-in'); },
  });
  // the set leans toward the pointer
  if (fine.matches && h) {
    const heroEl = $('.hero');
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

  /* ---------- work: channels; the screen slides through depth to the next chapter ---------- */
  chapters($('[data-channels]'), {
    start: 'pg', // the hero already shows Impressive Finishes; the story opens on the other project
    sizes: '(max-width: 899px) 92vw, 58vw',
    swap: async (el, html, dir) => {
      el.style.setProperty('--dir', dir);
      el.classList.add('ch-out');
      await new Promise((r) => setTimeout(r, 220));
      el.innerHTML = html;
      el.classList.remove('ch-out'); void el.offsetWidth; el.classList.add('ch-in');
      setTimeout(() => el.classList.remove('ch-in'), 600);
    },
    onShow: (p, i, fromUser) => { if (fromUser) { st.palT = PAL[p]; st.rip = Math.max(st.rip, .5); runner && runner.busy(1500); } },
  });

  /* ---------- the process path draws itself as it comes into view ---------- */
  const path = $('[data-path]');
  if (path) {
    const upd = () => { const r = path.getBoundingClientRect(); path.style.setProperty('--draw', still() ? 1 : Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .3))).toFixed(3)); };
    addEventListener('scroll', upd, { passive: true }); upd();
    document.addEventListener('motionchange', upd);
  }
  magnetic('.magnetic');
  arrive();
  menu();
})();
