/* The studio's light: one sheet of illuminated silk behind the whole page.
   It only shows through "pools" anchored to elements (data-light), so it moves with the content,
   gathers where the page needs atmosphere and clears where people read.

   Cost control, in order of impact:
   - pixels outside every pool return the page colour straight away (most of any page);
   - the field is drawn at a fraction of the screen's resolution and stretched (it is soft, nobody can tell);
   - frames are only drawn when something changes: 60 fps while scrolling, entering or recolouring,
     ~30 fps for the slow drift, and none at all where the page asks for stillness or nothing is lit;
   - the resolution steps down by itself if frames run long; the second layer of cloth goes last;
   - nothing runs while the tab is hidden; a lost GPU context falls back to the CSS version. */
(function () {
  const MAX = 6;
  const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FRAG = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 uRes, uPtr, uRipAt, uFloodAt;
uniform float uTime, uIntro, uRip, uQual;
uniform vec3 uBg, uA0, uA1, uA2, uA3, uB0, uB1, uB2, uB3;
uniform vec4 uP[${MAX}], uQ[${MAX}], uS[${MAX}];
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
float fbm(vec2 p){ return .5 * noise(p) + .25 * noise(mat2(1.6, 1.2, -1.2, 1.6) * p); }
vec3 pal(float x, vec3 c0, vec3 c1, vec3 c2, vec3 c3){
  x = abs(fract(x * .5) * 2. - 1.) * 3.; float f = smoothstep(0., 1., fract(x));
  if (x < 1.) return mix(c0, c1, f); if (x < 2.) return mix(c1, c2, f); return mix(c2, c3, f);
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * asp, uv.y) * 1.25;
  float t = uTime;
  vec2 q = vec2(fbm(p * .5 + vec2(0., t * .05)), fbm(p * .5 + vec2(3.1, -t * .045)));

  // ---- where the light is allowed: soft, slightly irregular pools around elements
  float m = 0., ink = 0., night = 0., calm = 0.;
  float edge = (fbm(p * 1.6 + q * 1.5 + t * .035) - .5);
  for (int i = 0; i < ${MAX}; i++) {
    vec4 r = uP[i]; vec4 s = uQ[i];
    if (s.y <= 0.) continue;
    vec2 c = (r.xy + r.zw) * .5, h = abs(r.zw - r.xy) * .5;
    vec2 d = abs(uv - c) - h; d.x *= asp;
    float rad = min(uS[i].x, min(h.x * asp, h.y));
    d += rad;
    float sd = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - rad;
    float k = s.y * smoothstep(s.x, -s.x * .3, sd + edge * s.x * uS[i].y);
    if (k > m) { m = k; }
    ink = max(ink, k * s.z); night = max(night, k * s.w); calm = max(calm, k * uS[i].z);
  }
  // entrance: the light arrives from a point and spreads, like dye let into water
  float fd = length((uv - uFloodAt) * vec2(asp, 1.)) + (q.x - .5) * .55;
  m *= 1. - smoothstep(uIntro * 2.5 - .45, uIntro * 2.5, fd);
  if (m < .004) { gl_FragColor = vec4(uBg + (hash(gl_FragCoord.xy + fract(t)) - .5) / 255., 1.); return; }

  // ---- the cloth: a slow diagonal flow, bent by two layers of noise into folds
  vec2 r = vec2(fbm(p * .6 + 1.4 * q + vec2(1.7, 9.2) + t * .03), fbm(p * .6 + 1.4 * q + vec2(8.3, 2.8) - t * .035));
  float F = p.x * .9 + p.y * .7 + 1.6 * r.x + .7 * q.y + .32 * sin(p.x * 1.6 - p.y * .9 + q.x * 3. + t * .06);
  // fold spacing varies across the sheet: folds bunch where the cloth gathers and open out where it's pulled flat
  float ph = F * (6.2 + 3.6 * q.y);
  vec2 gH = .5 * cos(ph) * vec2(dFdx(ph), dFdy(ph)) * uRes.y;
  // a second, broader undulation gives the sheet depth: big folds carrying the fine ones
  float G = p.x * -.35 + p.y * .95 + 1.1 * r.y + t * .018;
  float gp = G * 2.6;
  gH += .5 * cos(gp) * vec2(dFdx(gp), dFdy(gp)) * uRes.y * .6;
  vec3 n = normalize(vec3(-gH * .2, 1.));
  vec3 L = normalize(vec3((uPtr - .5) * .6 + vec2(-.28, .38), 1.));
    float spec = pow(clamp(dot(reflect(-L, n), vec3(0., 0., 1.)), 0., 1.), 70.);

  // colour drifts along the folds and shifts a little with their angle, like light through silk
  float ci = F * .38 + q.x * .7 + t * .008 + n.x * .16;
  vec3 ca = pal(ci, uA0, uA1, uA2, uA3), cb = pal(ci, uB0, uB1, uB2, uB3);
  float rd = length((uv - uRipAt) * vec2(asp, 1.)) + (r.y - .5) * .35;
  vec3 base = mix(cb, ca, smoothstep(uRip - .25, uRip, rd));

  // shading: troughs fall into blue-violet shadow, crests lift toward white light
  float sh = smoothstep(.22, 1., dot(n, L));
  vec3 deep = mix(base * vec3(.42, .4, .78), vec3(.09, .08, .3), .35 + .35 * night);
  vec3 col = mix(deep, base, sh);
  col = mix(col, vec3(1.), pow(sh, 5.) * mix(.62, .26, night));
  col += spec * mix(.7, .3, night);

  // ---- a second, translucent sheet drifting across the first: where they overlap the colour deepens
  //      and saturates, as light does through two layers of fine fabric; its folded edge catches a soft glow
  if (uQual > .5) {
    float v = sin(G * 2.1 + r.x * 2.6 - t * .05) * .5 + .5;
    float a2 = smoothstep(.45, .95, v);
    vec3 tint = pal(ci + .6, uB0, uB1, uB2, uB3);
    col = mix(col, col * (tint * 1.25 + .1), a2 * .38);
    col += smoothstep(.12, 0., abs(v - .6)) * .07 * (1. - night) * sh;
  }
  // where words are cut out of the light, keep it deep enough to read
  col = mix(col, mix(col, vec3(.1, .1, .34), .62) * .82, ink);
  // night: the same silk, turned down
  // at night the cloth stays deep enough for light text anywhere on it (white text keeps at least 7:1)
  col = mix(col, min(col * vec3(.5, .5, .72) + vec3(.02, .02, .07), vec3(.22, .23, .46)), night);
  // calm: a whisper of the light, mostly washed back into the page colour
  col = mix(col, mix(uBg, col, .42), calm);

  col = mix(uBg, col, m);
  col += (hash(gl_FragCoord.xy + fract(t)) - .5) / 128.;
  gl_FragColor = vec4(col, 1.);
}`;
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const num = (v, d) => (v === undefined || v === '' ? d : +v);

  window.Silk = function (canvas, opts = {}) {
    let gl, prog, U = {};
    function init() {
      gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: 'low-power', preserveDrawingBuffer: false });
      if (!gl || !gl.getExtension('OES_standard_derivatives')) return false;
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      U = {};
      ['uRes', 'uTime', 'uIntro', 'uRip', 'uQual', 'uPtr', 'uRipAt', 'uFloodAt', 'uBg', 'uA0', 'uA1', 'uA2', 'uA3', 'uB0', 'uB1', 'uB2', 'uB3', 'uP', 'uQ', 'uS']
        .forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
      return true;
    }
    if (!init()) return null;

    const s = {
      time: 30 + Math.random() * 20, intro: 0, floodAt: [1, .6], rip: 9, ripAt: [.8, .5], ptr: [.6, .7], ptrT: [.6, .7],
      bg: hex(opts.bg || '#f5f6fb'), A: [], B: [], scale: 0.5, qual: 1, still: false, running: false,
      busyUntil: 0, flow: 1,
    };
    // Lower-powered devices start a step down; the frame monitor below adjusts from there.
    const small = Math.min(screen.width, screen.height) < 700;
    s.scale = small ? .36 : .5;
    if ((navigator.hardwareConcurrency || 8) <= 4) { s.scale *= .8; }
    const tracked = []; // {el, soft, strength, ink, night, radius, wobble, calm, flow}
    const P = new Float32Array(MAX * 4), Q = new Float32Array(MAX * 4), S = new Float32Array(MAX * 4);
    let raf = 0, last = 0, drawn = 0, lost = false, slow = 0, frames = 0;

    function size() {
      const w = Math.max(2, Math.round(innerWidth * s.scale)), h = Math.max(2, Math.round(innerHeight * s.scale));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    }
    // Measure the pools: element rects in the viewport, as fractions with y pointing up (as the shader sees it).
    function layout() {
      const vw = innerWidth, vh = innerHeight;
      const vis = [];
      for (const t of tracked) {
        const r = t.el.getBoundingClientRect();
        const pad = 1.6 * t.soft * vh; // the feather reaches ~1.5 x soft x vh past the rect
        if (r.bottom < -pad || r.top > vh + pad || r.width === 0) continue;
        // how far the pool (with its feather) is from the viewport: 0 when it overlaps
        vis.push([t, r, Math.max(0, r.top - vh, -r.bottom) / pad]);
      }
      // more pools near the screen than the shader takes: keep the ones nearest the viewport, not the first in the page
      if (vis.length > MAX) vis.sort((a, b) => a[2] - b[2]);
      P.fill(0); Q.fill(0); S.fill(0);
      let flow = 0;
      vis.slice(0, MAX).forEach(([t, r], i) => {
        P.set([r.left / vw, 1 - r.bottom / vh, r.right / vw, 1 - r.top / vh], i * 4);
        Q.set([t.soft, t.strength, t.ink, t.night], i * 4);
        S.set([t.radius, t.wobble, t.calm, 0], i * 4);
        const onScreen = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0)) / vh;
        flow = Math.max(flow, t.flow * Math.min(1, onScreen * 3));
      });
      s.flow = flow;
      return vis.length > 0;
    }
    function draw() {
      if (lost) return;
      size();
      s.ptr = lerp(s.ptr, s.ptrT, s.still ? 1 : .06);
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform1f(U.uTime, s.time); gl.uniform1f(U.uIntro, s.intro); gl.uniform1f(U.uRip, s.rip); gl.uniform1f(U.uQual, s.qual);
      gl.uniform2f(U.uPtr, ...s.ptr); gl.uniform2f(U.uRipAt, ...s.ripAt); gl.uniform2f(U.uFloodAt, ...s.floodAt);
      gl.uniform3f(U.uBg, ...s.bg);
      ['uA0', 'uA1', 'uA2', 'uA3'].forEach((n, i) => gl.uniform3f(U[n], ...s.A[i]));
      ['uB0', 'uB1', 'uB2', 'uB3'].forEach((n, i) => gl.uniform3f(U[n], ...s.B[i]));
      gl.uniform4fv(U.uP, P); gl.uniform4fv(U.uQ, Q); gl.uniform4fv(U.uS, S);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    // Step the resolution down if frames keep running long while we're actively animating.
    function monitor(dt) {
      if (dt > 1 / 30 + .004) slow++; else slow = Math.max(0, slow - .5);
      if (++frames > 40 && slow > 18) {
        frames = 0; slow = 0;
        if (s.scale > .3) s.scale = Math.max(.26, s.scale * .78);
        else s.qual = 0;
      }
    }
    function frame(now) {
      raf = 0;
      if (lost || !s.running || document.hidden) return;
      const anyLit = layout();
      const busy = now < s.busyUntil || s.rip < 9 || s.intro < 1;
      const pointerMoving = Math.abs(s.ptr[0] - s.ptrT[0]) + Math.abs(s.ptr[1] - s.ptrT[1]) > .002;
      const drifting = s.flow > .01 && !s.still;
      if (!anyLit && !busy) { last = 0; return; } // nothing to light: sleep until the next scroll or resize
      if (!busy && !pointerMoving && !drifting) { draw(); last = 0; return; } // stillness: one exact frame, then sleep
      const interval = busy ? 0 : 30;
      if (now - drawn < interval) { raf = requestAnimationFrame(frame); return; }
      const dt = Math.min(.05, (now - (last || now)) / 1000);
      if (busy && last) monitor(dt);
      last = now; drawn = now;
      s.time += dt * (s.still ? 0 : Math.max(s.flow, busy ? .35 : 0));
      if (s.rip < 9) { s.rip += dt * 1.25; if (s.rip >= 2.6) { s.A = s.B.map((c) => c.slice()); s.rip = 9; } }
      draw();
      raf = requestAnimationFrame(frame);
    }
    const kick = (busyMs = 0) => {
      if (busyMs) s.busyUntil = Math.max(s.busyUntil, performance.now() + busyMs);
      if (!raf && s.running) raf = requestAnimationFrame(frame);
    };
    addEventListener('scroll', () => kick(250), { passive: true });
    addEventListener('resize', () => kick(250));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });

    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; cancelAnimationFrame(raf); raf = 0; opts.onLost && opts.onLost(); });
    canvas.addEventListener('webglcontextrestored', () => {
      try { lost = !init(); } catch (err) { lost = true; }
      if (!lost) { opts.onRestored && opts.onRestored(); kick(300); }
    });

    const api = {
      get scale() { return s.scale; },
      get quality() { return s.qual; },
      track(el) {
        const d = el.dataset;
        tracked.push({
          el,
          soft: num(d.lightSoft, .16), strength: num(d.lightStrength, 1), ink: num(d.lightInk, 0), night: num(d.lightNight, 0),
          radius: num(d.lightRadius, .12), wobble: num(d.lightWobble, .9), calm: num(d.lightCalm, 0), flow: num(d.lightFlow, 1),
        });
        kick(100);
      },
      start() { s.running = true; kick(); },
      stop() { s.running = false; cancelAnimationFrame(raf); raf = 0; },
      set still(v) {
        s.still = v;
        if (v) { s.intro = 1; s.rip = 9; s.A = s.B.map((c) => c.slice()); s.ptr = s.ptrT.slice(); layout(); draw(); }
        kick();
      },
      /** Entrance: light spreads from a point (fractions of the viewport, y down) over `ms`. */
      enter(x, y, ms = 1800) {
        s.floodAt = [x, 1 - y];
        if (s.still) { s.intro = 1; layout(); draw(); return; }
        const t0 = performance.now();
        const step = () => {
          const k = Math.min(1, (performance.now() - t0) / ms);
          s.intro = 1 - Math.pow(1 - k, 2.4);
          if (k < 1) requestAnimationFrame(step);
        };
        s.intro = 0; requestAnimationFrame(step); kick(ms + 200);
      },
      pointer(x, y) { s.ptrT = [x, 1 - y]; kick(); },
      /** Recolour: four colours; with `at` (viewport fractions, y down) the new colour ripples out from there. */
      palette(colors, at) {
        if (!s.A.length) { s.A = colors.map(hex); s.B = colors.map(hex); kick(); return; }
        if (s.rip < 9) s.A = s.B.map((c) => c.slice());
        s.B = colors.map(hex);
        if (s.still || !at) { s.A = s.B.map((c) => c.slice()); s.rip = 9; layout(); draw(); kick(); return; }
        s.ripAt = [at[0], 1 - at[1]]; s.rip = 0; kick(3000);
      },
      redraw() { if (s.running) { layout(); draw(); } },
    };
    return api;
  };
})();
