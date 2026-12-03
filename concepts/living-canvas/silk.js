/* Living Canvas: a WebGL "silk" field. One fragment shader, drawn at a fraction of the screen's resolution
   and stretched up (the field is soft, so nobody can tell), paused whenever none of it is on screen. */
(function () {
  const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FRAG = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 uRes; uniform float uTime, uIntro, uDark, uRip; uniform vec2 uPtr, uRipAt;
uniform vec3 uZone; uniform vec3 uBg;
uniform vec3 uA0, uA1, uA2, uA3, uB0, uB1, uB2, uB3;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6); for (int i = 0; i < 2; i++) { v += a * noise(p); p = m * p; a *= .5; } return v; }
vec3 pal(float x, vec3 c0, vec3 c1, vec3 c2, vec3 c3){
  x = abs(fract(x * .5) * 2. - 1.) * 3.; float f = smoothstep(0., 1., fract(x));
  if (x < 1.) return mix(c0, c1, f); if (x < 2.) return mix(c1, c2, f); return mix(c2, c3, f);
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * asp, uv.y) * 1.25;
  float t = uTime;
  // A slow, mostly diagonal flow, bent by two layers of noise: the folds of the cloth.
  vec2 q = vec2(fbm(p * .5 + vec2(0., t * .05)), fbm(p * .5 + vec2(3.1, -t * .045)));
  vec2 r = vec2(fbm(p * .6 + 1.4 * q + vec2(1.7, 9.2) + t * .03), fbm(p * .6 + 1.4 * q + vec2(8.3, 2.8) - t * .035));
  float F = p.x * .9 + p.y * .7 + 1.5 * r.x + .6 * q.y + .2 * sin(p.y * 1.4 + t * .12);
  // Satin: treat sin(F) as a height, light it from the pointer.
  float k = 8.;
  vec2 gF = vec2(dFdx(F), dFdy(F)) * uRes.y;
  vec2 gH = .5 * k * cos(F * k) * gF;
  vec3 n = normalize(vec3(-gH * .14, 1.));
  vec3 L = normalize(vec3((uPtr - .5) * .7 + vec2(-.25, .35), 1.));
  float dif = smoothstep(.3, 1., dot(n, L));
  float spec = pow(clamp(dot(reflect(-L, n), vec3(0., 0., 1.)), 0., 1.), 40.);
  float ci = F * .5 + t * .008;
  vec3 ca = pal(ci, uA0, uA1, uA2, uA3), cb = pal(ci, uB0, uB1, uB2, uB3);
  // Recolouring travels outward from where the visitor clicked, like dye through water.
  float d = length((uv - uRipAt) * vec2(asp, 1.)) + (r.y - .5) * .35;
  float wave = smoothstep(uRip - .25, uRip, d);
  vec3 base = mix(cb, ca, wave);
  // Shadows lean blue-violet rather than toward black; crests lift toward white light.
  vec3 deep = mix(base * vec3(.6, .55, .9), vec3(.16, .14, .42), .25 + .3 * uDark);
  vec3 col = mix(deep, base, dif);
  col = mix(col, vec3(1.), pow(dif, 4.) * mix(.5, .28, uDark));
  col += spec * mix(.55, .3, uDark);
  // Where the silk lives (uZone.xy is the direction it grows, z the offset), with an organic edge.
  float z = dot(uv - .5, uZone.xy) + .5 - uZone.z + (fbm(p * 1.3 + t * .03) - .5) * .42;
  float m = smoothstep(.0, .34, z);
  // Entrance: colour floods in from the far side of the zone.
  float flood = smoothstep(1.05 - uIntro * 1.6, 1.3 - uIntro * 1.6, z + (q.x - .5) * .5);
  m *= flood;
  col = mix(uBg, col, m);


  col += (hash(gl_FragCoord.xy + fract(t)) - .5) / 128.;
  gl_FragColor = vec4(col, 1.);
}`;
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

  window.Silk = function (canvas) {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'low-power' });
    if (!gl || !gl.getExtension('OES_standard_derivatives')) return null;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['uRes', 'uTime', 'uIntro', 'uDark', 'uRip', 'uPtr', 'uRipAt', 'uZone', 'uBg', 'uA0', 'uA1', 'uA2', 'uA3', 'uB0', 'uB1', 'uB2', 'uB3'].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));

    const s = {
      time: 20, intro: 0, dark: 0, rip: 9, ripAt: [.8, .5], ptr: [.75, .7], ptrT: [.75, .7],
      zone: [1, 0, .32], zoneT: [1, 0, .32], bg: hex('#f4f5fb'), bgT: hex('#f4f5fb'),
      A: [], B: [], scale: 0.5, running: false, still: false, visible: true,
    };
    const setPal = (arr, to) => arr.splice(0, 4, ...to.map(hex));
    let raf = 0, last = 0;

    function size() {
      const w = Math.max(2, Math.round(innerWidth * s.scale)), h = Math.max(2, Math.round(innerHeight * s.scale));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    }
    function draw() {
      size();
      const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
      s.ptr = lerp(s.ptr, s.ptrT, .05);
      s.zone = lerp(s.zone, s.zoneT, s.still ? 1 : .08);
      s.bg = lerp(s.bg, s.bgT, s.still ? 1 : .08);
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform1f(U.uTime, s.time); gl.uniform1f(U.uIntro, s.intro); gl.uniform1f(U.uDark, s.dark); gl.uniform1f(U.uRip, s.rip);
      gl.uniform2f(U.uPtr, ...s.ptr); gl.uniform2f(U.uRipAt, ...s.ripAt);
      gl.uniform3f(U.uZone, ...s.zone); gl.uniform3f(U.uBg, ...s.bg);
      ['uA0', 'uA1', 'uA2', 'uA3'].forEach((n, i) => gl.uniform3f(U[n], ...s.A[i]));
      ['uB0', 'uB1', 'uB2', 'uB3'].forEach((n, i) => gl.uniform3f(U[n], ...s.B[i]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    let drawn = 0;
    function frame(now) {
      raf = 0;
      // Once the intro and any ripple have settled, the slow drift only needs ~30 fps: half the GPU work.
      if (s.rip >= 9 && s.time > 3 && now - drawn < 30) { raf = requestAnimationFrame(frame); return; }
      drawn = now;
      const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      s.time += dt;
      if (s.rip < 9) { s.rip += dt * 1.35; if (s.rip >= 2.4) { s.A = s.B.map((c) => c.slice()); s.rip = 9; } }
      draw();
      if (s.running && !s.still && s.visible && !document.hidden) raf = requestAnimationFrame(frame);
    }
    const api = {
      ok: true,
      start() { s.running = true; if (!raf) { last = 0; raf = requestAnimationFrame(frame); } },
      stop() { s.running = false; cancelAnimationFrame(raf); raf = 0; },
      once() { draw(); },
      set still(v) { s.still = v; if (v) { api.stop(); s.intro = 1; s.rip = 9; s.A = s.B.map((c) => c.slice()); s.ptr = s.ptrT.slice(); draw(); } else api.start(); },
      set visible(v) { s.visible = v; if (v && s.running && !s.still) api.start(); },
      set intro(v) { s.intro = v; if (s.still) draw(); },
      set scale(v) { s.scale = v; },
      pointer(x, y) { s.ptrT = [x, y]; },
      zone(dir, offset, bg, dark = 0) { s.zoneT = [dir[0], dir[1], offset]; s.bgT = hex(bg); s.dark = dark; if (s.still) draw(); },
      palette(colors, at) {
        if (!s.A.length) { setPal(s.A, colors); setPal(s.B, colors); if (s.still) draw(); return; }
        if (s.rip < 9) s.A = s.B.map((c) => c.slice());
        setPal(s.B, colors);
        if (s.still || !at) { s.A = s.B.map((c) => c.slice()); s.rip = 9; draw(); return; }
        s.ripAt = at; s.rip = 0;
      },
    };
    addEventListener('resize', () => { if (s.still || !s.running) draw(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && s.running && !s.still) api.start(); });
    return api;
  };
})();
