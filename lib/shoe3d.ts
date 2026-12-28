// © 2026 Domen Arnuš. Vse pravice pridržane.
// Superga Domen Core od mreže do končnega modela (components/ShoeStory.tsx). Dve čeli potujeta
// po dolžini superge: za prvim mreža postane gladek model, za drugim model dobi barve in svetlobo.
// Nariše se samo, ko se kaj spremeni.

const PATH = "/3d/superga";
const DISTANCE = 1.5; // oddaljenost kamere v metrih
const PITCH = 0.2;
const [TOE, HEEL] = [-0.235, 0.155]; // pot čela
const FADE = 0.07; // kako daleč za čelom mreža še sledi modelu

type Head = {
  tock: number; trikotnikov: number; mreza: [number, number]; senca: number[]; vrh: number;
  peta: number[]; gladko: number; foto: number[];
};
type Program = { p: WebGLProgram; u: (name: string) => WebGLUniformLocation | null };
export type Shoe = { set(p: number): void; turn(by: number): void; spin(speed: number): void; destroy(): void };

const VIEW = `
  uniform vec4 turn; uniform vec2 scale; uniform float half_;
  vec3 look(vec3 p) {
    p = vec3(p.x * turn.x + p.z * turn.y, p.y, p.z * turn.x - p.x * turn.y);
    return vec3(p.x, p.y * turn.z - p.z * turn.w, p.z * turn.z + p.y * turn.w);
  }
  vec4 project(vec3 k) {
    vec3 p = look(k + vec3(0.06, -half_, 0.0)); float w = 1.0 - p.z / ${DISTANCE.toFixed(1)};
    return vec4(p.xy * scale, -p.z * 2.0 * w, w);
  }`;
const LIGHT = `
  uniform vec3 primary; uniform vec2 fronts;
  float along(vec3 k) { return k.x + k.y * 0.35; }
  float glow(float d) { return exp(-pow(d * 150.0, 2.0)); }
  float studio(vec3 m) {
    return 0.41 + 0.11 * m.y + 0.62 * max(0.0, dot(m, vec3(-0.36, 0.72, 0.59)) * 0.8 + 0.2) + 0.16 * max(0.0, dot(m, vec3(0.86, 0.22, 0.46)));
  }`;

const BODY_VERTEX = `#version 300 es
  layout(location=0) in vec3 position; layout(location=1) in vec3 normal; layout(location=2) in vec2 uv;
  layout(location=3) in vec4 color; layout(location=4) in vec2 extra; layout(location=5) in float around;
  out vec3 n, k, no; out vec2 t; out vec4 b; out vec2 s; out float lok;
  ${VIEW}
  void main() {
    k = position * 0.25; t = uv; b = color; s = extra; lok = around * 2.0 - 1.0; no = normal; n = look(normal);
    gl_Position = project(k);
  }`;

// Ista svetloba in materiali kot v trgovini: usnje, blago, vezalke in krojena peta.
const BODY_FRAGMENT = `#version 300 es
  precision highp float;
  in vec3 n, k, no; in vec2 t; in vec4 b; in vec2 s; in float lok; out vec4 result;
  uniform sampler2D photo; uniform float shine; uniform vec4 heel;
  ${LIGHT}
  float grey(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
  float grain(vec3 p) {
    vec3 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f);
    vec4 a = fract(sin(vec4(0.0, 57.0, 113.0, 170.0) + dot(i, vec3(1.0, 57.0, 113.0))) * 43758.5453), c = fract(sin(vec4(1.0, 58.0, 114.0, 171.0) + dot(i, vec3(1.0, 57.0, 113.0))) * 43758.5453);
    vec4 x = mix(a, c, f.x); vec2 y = mix(x.xz, x.yw, f.y); return mix(y.x, y.y, f.z);
  }
  void main() {
    float at = along(k);
    if (at > fronts.x) discard;
    float done = smoothstep(0.002, -0.002, at - fronts.y), cloth = floor(s.y * 255.0 + 0.5), flat_ = b.a;
    vec2 du = dFdx(t) * 0.62, dv = dFdy(t) * 0.62;
    vec3 foto = textureGrad(photo, t, du, dv).rgb;
    foto = clamp(foto + clamp(foto - textureGrad(photo, t, du * 4.0, dv * 4.0).rgb, -0.16, 0.16) * 0.55, 0.0, 1.0);
    float onHeel = cloth > 1.5 ? 0.0 : (1.0 - smoothstep(0.48, 0.60, abs(lok))) * (1.0 - flat_);
    vec2 place = vec2(clamp(k.y * heel.x + heel.y, 0.004, 0.996) * 0.5, mix(heel.z, 1.0, clamp(lok / heel.w * 0.5 + 0.5, 0.004, 0.996)));
    vec2 hx2 = dFdx(place), hy2 = dFdy(place);
    vec3 relief = textureGrad(photo, place + vec2(0.5, 0.0), hx2, hy2).rgb;
    foto = mix(foto, textureGrad(photo, place, hx2, hy2).rgb, onHeel);
    vec3 m = normalize(n); if (!gl_FrontFacing) m = -m;
    m = normalize(vec3(m.xy, max(m.z, 0.15)));

    float height = grey(foto) * (1.0 - flat_) * (1.0 - onHeel);
    if (cloth == 2.0) height = 0.30 * sin((t.x * 520.0 + abs(t.y - 0.25) * 9.0) * 3.14159) * sin(t.y * 37.7);
    if (cloth == 3.0) height = 0.16 * sin(k.x * 2600.0) * sin((k.z + k.y * 0.3) * 2600.0);
    if (cloth == 4.0) height = 0.10 * sin(k.x * 3000.0) * sin((k.y + k.z) * 3000.0);
    vec3 px = dFdx(k), py = dFdy(k);
    float fine = 1.0 - smoothstep(0.00035, 0.0011, length(px) + length(py));
    if (cloth == 0.0) height += (grain(k * 1500.0) * 0.6 + grain(k * 3100.0) * 0.4 - 0.5) * 0.10 * fine * (1.0 - flat_);
    if (cloth < 1.5 || cloth > 5.5) fine = 1.0;
    vec3 zx = normalize(vec3(1.0, 0.0, -m.x / max(m.z, 0.25))), zy = normalize(vec3(0.0, 1.0, -m.y / max(m.z, 0.25)));
    vec3 r = normalize(m - (zx * dFdx(height) + zy * dFdy(height)) * (cloth < 1.5 ? 0.55 : 0.8) * fine);
    vec3 round_ = normalize(zx * dFdx(lok) + zy * dFdy(lok) + vec3(1e-6)), up = normalize(zx * px.y + zy * py.y + vec3(1e-6));
    vec2 tilt = (relief.xy * 2.0 - 1.0) * onHeel;
    r = normalize(r + (round_ * tilt.x + up * tilt.y) * 0.9);
    r = normalize(mix(m, r, done)); // model brez barv je še gladek

    vec3 base = mix(vec3(0.44, 0.46, 0.50), pow(mix(foto, b.rgb, flat_), vec3(2.2)), done);
    vec3 c = base * studio(r) * mix(0.35, 1.0, smoothstep(0.0, 0.85, s.x)) * 1.08;
    float gloss = mix(0.5, cloth == 0.0 ? shine : cloth == 1.0 ? 0.22 : 0.05, done);
    float rim = pow(1.0 - max(r.z, 0.0), 4.0);
    c += (vec3(0.95, 0.97, 1.0) * smoothstep(0.45, 1.0, dot(reflect(vec3(0.0, 0.0, -1.0), r), normalize(vec3(-0.30, 0.88, 0.36)))) * (0.04 + 0.30 * rim) + vec3(0.45, 0.60, 1.0) * rim * 0.05) * gloss * s.x;
    float edge = 1.0 - max(m.z, 0.0);
    c += vec3(0.42, 0.54, 0.95) * edge * edge * 0.016 * s.x * (1.0 - smoothstep(0.02, 0.25, grey(base)));
    c = mix(c, 0.7 + 0.3 * (1.0 - exp(-(c - 0.7) / 0.3)), step(0.7, c));
    c = pow(c, vec3(1.0 / 2.2));
    c = mix(c, primary, 0.85 * max(glow(at - fronts.x), glow(at - fronts.y)));
    result = vec4(c, 1.0);
  }`;

const MESH_VERTEX = `#version 300 es
  layout(location=0) in vec3 position; layout(location=1) in vec3 corner;
  out vec3 k, c, p; ${VIEW}
  void main() { k = position * 0.25; c = corner; p = look(k); gl_Position = project(k); }`;
// Najprej zadnje stranice, komaj vidne, nato sprednje s polnilom, ki skrije, kar je za njimi.
const MESH_FRAGMENT = `#version 300 es
  precision highp float;
  in vec3 k, c, p; out vec4 result; uniform vec3 paper; uniform float behind, width; ${LIGHT}
  void main() {
    float d = along(k) - fronts.x, shown = smoothstep(-${FADE.toFixed(2)}, 0.0, d);
    if (shown <= 0.0) discard;
    vec3 w = fwidth(c), q = smoothstep(w * (width - 0.6), w * (width + 0.6), c);
    float line = 1.0 - min(q.x, min(q.y, q.z));
    if (behind > 0.5) { if (d < 0.0) discard; result = vec4(primary, 1.0) * line * 0.13; return; }
    if (d < 0.0) { result = vec4(primary, 1.0) * line * shown * 0.55; return; }
    vec3 n = normalize(cross(dFdx(p), dFdy(p)));
    vec3 fill = mix(paper, primary, 0.05 + 0.17 * max(0.0, dot(n, vec3(-0.36, 0.72, 0.59))));
    result = vec4(mix(fill, primary, line * 0.92), 1.0);
  }`;

const FLOOR_VERTEX = `#version 300 es
  uniform vec4 area; out vec2 t; out vec3 k; ${VIEW}
  void main() {
    vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); k = vec3(mix(-0.46, 0.34, q.x), 0.0, mix(-0.32, 0.32, q.y));
    t = (k.xz - area.xz) / (area.yw - area.xz); gl_Position = project(k);
  }`;
const FLOOR_FRAGMENT = `#version 300 es
  precision highp float;
  in vec2 t; in vec3 k; out vec4 result; uniform sampler2D photo; uniform float dark, wire; ${LIGHT}
  void main() {
    vec2 g = k.xz * 40.0, w = fwidth(g), q = abs(fract(g - 0.5) - 0.5) / w;
    float fade = 1.0 - smoothstep(0.08, 0.27, length((k.xz + vec2(0.06, 0.0)) * vec2(0.8, 1.0)));
    float grid = (1.0 - min(min(q.x, q.y), 1.0)) * fade * smoothstep(-0.02, 0.02, along(k) - fronts.x) * 0.32 * wire;
    vec2 rim = smoothstep(0.0, 0.3, t) * smoothstep(1.0, 0.7, t); // senca se do roba svoje slike izteče
    float shade = texture(photo, clamp(t, 0.0, 1.0)).r * rim.x * rim.y * dark * smoothstep(0.02, -0.02, along(k) - fronts.x);
    result = vec4(primary * grid, grid + shade * (1.0 - grid));
  }`;

async function unpack() {
  const file = await fetch(`${PATH}.bin`);
  if (!file.ok || !file.body) throw new Error(String(file.status));
  const buffer = await new Response(file.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const size = new Uint32Array(buffer, 0, 1)[0];
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, size))) as Head;
  let at = 4 + size;
  const read = <T extends ArrayBufferView>(Kind: new (b: ArrayBuffer, o: number, n: number) => T, n: number) => {
    const a = new Kind(buffer, at, n);
    at += Math.ceil(a.byteLength / 4) * 4;
    return a;
  };
  // V datoteki so razlike med sosednjimi števili, ker se tako bolje stisne.
  const sum = (a: Int32Array) => {
    const out = new Uint32Array(a.length);
    for (let i = 0, v = 0; i < a.length; i += 1) out[i] = v += a[i];
    return out;
  };
  const n = head.tock;
  const points = new ArrayBuffer(n * 24);
  const layout = [[Int16Array, 3, 0], [Int8Array, 3, 8], [Uint16Array, 2, 12], [Uint8Array, 4, 16], [Uint8Array, 2, 20], [Uint16Array, 1, 22]] as const;
  for (const [Kind, parts, offset] of layout) {
    const from = read<Int16Array | Int8Array | Uint16Array | Uint8Array>(Kind, n * parts);
    const to = new Kind(points);
    const step = 24 / Kind.BYTES_PER_ELEMENT;
    const start = offset / Kind.BYTES_PER_ELEMENT;
    for (let d = 0; d < parts; d += 1) for (let i = 0, v = 0; i < n; i += 1) to[i * step + start + d] = v += from[d * n + i];
  }
  const triangles = sum(read(Int32Array, head.trikotnikov * 3));
  const shadow = read(Uint8Array, head.senca[0] * head.senca[1]);
  const [m, faces] = head.mreza;
  const mesh = new Int16Array(m * 3);
  const from = read(Int16Array, m * 3);
  for (let d = 0; d < 3; d += 1) for (let i = 0, v = 0; i < m; i += 1) mesh[i * 3 + d] = v += from[d * m + i];
  // Vsak trikotnik ima svoja oglišča, da senčilnik ve, kako blizu stranice je točka.
  const corners = new Int16Array(faces * 12);
  sum(read(Int32Array, faces * 3)).forEach((v, i) => {
    corners.set(mesh.subarray(v * 3, v * 3 + 3), i * 4);
    corners[i * 4 + 3] = i % 3;
  });
  return { head, points, triangles, shadow, corners };
}

async function image(name: string) {
  const file = await fetch(`${PATH}${name}.webp`);
  if (!file.ok) throw new Error(String(file.status));
  return createImageBitmap(await file.blob(), { premultiplyAlpha: "none" });
}

export async function showShoe(canvas: HTMLCanvasElement): Promise<Shoe> {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, failIfMajorPerformanceCaveat: true });
  if (!context) throw new Error("WebGL2");
  const gl = context;
  const background = gl.getExtension("KHR_parallel_shader_compile");

  function build(vertex: string, fragment: string) {
    const p = gl.createProgram();
    const shaders = ([[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const).map(([kind, code]) => {
      const s = gl.createShader(kind)!;
      gl.shaderSource(s, code);
      gl.compileShader(s);
      gl.attachShader(p, s);
      return s;
    });
    gl.linkProgram(p);
    const known = new Map<string, WebGLUniformLocation | null>();
    const u = (name: string) => {
      if (!known.has(name)) known.set(name, gl.getUniformLocation(p, name));
      return known.get(name)!;
    };
    // Kartica prevaja v ozadju; stanje preberemo šele, ko konča, sicer bi stran zastala.
    const ready = (async () => {
      while (background && !gl.isContextLost() && !gl.getProgramParameter(p, background.COMPLETION_STATUS_KHR)) await new Promise((ok) => setTimeout(ok, 12));
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(shaders.map((s) => gl.getShaderInfoLog(s)).join("") || "WebGL");
    })();
    return { p, u, ready };
  }

  const programs = [build(BODY_VERTEX, BODY_FRAGMENT), build(MESH_VERTEX, MESH_FRAGMENT), build(FLOOR_VERTEX, FLOOR_FRAGMENT)];
  const [data, outside, inside] = await Promise.all([unpack(), image(""), image("-notri"), ...programs.map((q) => q.ready)]);
  const [body, mesh, floor] = programs;
  const { head } = data;

  const buffer = (kind: number, bytes: BufferSource) => {
    gl.bindBuffer(kind, gl.createBuffer());
    gl.bufferData(kind, bytes, gl.STATIC_DRAW);
  };
  const solid = gl.createVertexArray();
  gl.bindVertexArray(solid);
  buffer(gl.ARRAY_BUFFER, data.points);
  ([[3, gl.SHORT, 0], [3, gl.BYTE, 8], [2, gl.UNSIGNED_SHORT, 12], [4, gl.UNSIGNED_BYTE, 16], [2, gl.UNSIGNED_BYTE, 20], [1, gl.UNSIGNED_SHORT, 22]] as const).forEach(([size, kind, offset], i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, size, kind, true, 24, offset);
  });
  buffer(gl.ELEMENT_ARRAY_BUFFER, data.triangles);

  const wires = gl.createVertexArray();
  gl.bindVertexArray(wires);
  buffer(gl.ARRAY_BUFFER, data.corners);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.SHORT, true, 8, 0);
  const marks = new Uint8Array(data.corners.length / 4 * 3);
  for (let i = 0; i < marks.length / 3; i += 1) marks[i * 3 + (i % 3)] = 255;
  buffer(gl.ARRAY_BUFFER, marks);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.UNSIGNED_BYTE, true, 0, 0);
  const none = gl.createVertexArray();

  const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
  function texture(load: () => void, small: number) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    load();
    ([[gl.TEXTURE_MIN_FILTER, small], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const).forEach(([key, value]) => gl.texParameteri(gl.TEXTURE_2D, key, value));
    return t;
  }
  const picture = (bitmap: ImageBitmap) => texture(() => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
    gl.generateMipmap(gl.TEXTURE_2D);
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    bitmap.close();
  }, gl.LINEAR_MIPMAP_LINEAR);
  const [outer, inner] = [picture(outside), picture(inside)];
  const shadow = texture(() => {
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, head.senca[0], head.senca[1], 0, gl.RED, gl.UNSIGNED_BYTE, data.shadow);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  }, gl.LINEAR);

  let [progress, dragged, speed, frame, last] = [0, 0, 0, 0, 0];
  let colors = { primary: [0, 0, 0], paper: [0, 0, 0], dark: 0 };
  function readColors() {
    const style = getComputedStyle(document.documentElement);
    const rgb = (name: string) => style.getPropertyValue(name).trim().split(/\s+/).map((v) => Number(v) / 255);
    const paper = rgb("--color-bg");
    colors = { primary: rgb("--color-primary"), paper, dark: paper[0] > 0.5 ? 0.42 : 0.75 };
  }

  // Drsnik supergo tudi malo obrne, da se vidi oblika; kar zavrti obiskovalec, se prišteje.
  const angle = () => -0.62 + 1.02 * progress + dragged;

  function draw(now: number) {
    frame = 0;
    if (gl.isContextLost()) return;
    const step = Math.min(0.04, (now - (last || now - 16)) / 1000);
    last = now;
    if (speed) {
      dragged += speed * step;
      speed *= Math.exp(-step * 2.6);
      if (Math.abs(speed) < 0.02) speed = 0;
    }
    const density = Math.min(2, devicePixelRatio || 1);
    const [w, h] = [Math.round(canvas.clientWidth * density), Math.round(canvas.clientHeight * density)];
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
    const zoom = Math.min(5.3, (8.2 * h) / w);
    const a = angle();
    const at = (from: number, to: number) => TOE + (HEEL + FADE - TOE) * Math.min(1, Math.max(0, (progress - from) / (to - from)));
    // Na začetku in koncu sta čeli zunaj superge.
    const fronts = [at(0.04, 0.46), at(0.54, 0.96)];

    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const choose = ({ p, u }: Program) => {
      gl.useProgram(p);
      gl.uniform4f(u("turn"), Math.cos(a), Math.sin(a), Math.cos(PITCH), Math.sin(PITCH));
      gl.uniform2f(u("scale"), zoom, (zoom * w) / h);
      gl.uniform1f(u("half_"), head.vrh / 2);
      gl.uniform2f(u("fronts"), fronts[0], fronts[1]);
      gl.uniform3fv(u("primary"), colors.primary);
    };

    gl.enable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    choose(floor);
    gl.uniform4f(floor.u("area"), head.senca[2], head.senca[3], head.senca[4], head.senca[5]);
    gl.uniform1f(floor.u("dark"), colors.dark);
    gl.uniform1f(floor.u("wire"), Math.max(0, 1 - progress / 0.44));
    gl.bindTexture(gl.TEXTURE_2D, shadow);
    gl.bindVertexArray(none);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.enable(gl.DEPTH_TEST);
    if (fronts[0] > TOE) {
      gl.disable(gl.BLEND);
      choose(body);
      gl.uniform1f(body.u("shine"), head.gladko);
      gl.uniform4fv(body.u("heel"), head.peta);
      // Notranja stran ima svojo sliko, da se znak na njej bere prav.
      gl.bindTexture(gl.TEXTURE_2D, Math.cos(a) > 0 ? outer : inner);
      gl.bindVertexArray(solid);
      gl.drawElements(gl.TRIANGLES, data.triangles.length, gl.UNSIGNED_INT, 0);
      gl.enable(gl.BLEND);
    }
    if (fronts[0] < HEEL + FADE) {
      choose(mesh);
      gl.uniform3fv(mesh.u("paper"), colors.paper);
      gl.uniform1f(mesh.u("width"), density * 0.5);
      gl.bindVertexArray(wires);
      gl.depthMask(false);
      gl.uniform1f(mesh.u("behind"), 1);
      gl.drawArrays(gl.TRIANGLES, 0, data.corners.length / 4);
      gl.depthMask(true);
      gl.uniform1f(mesh.u("behind"), 0);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(-2, -24);
      gl.drawArrays(gl.TRIANGLES, 0, data.corners.length / 4);
      gl.disable(gl.POLYGON_OFFSET_FILL);
    }
    if (speed) wake(); else last = 0;
  }
  function wake() { frame ||= requestAnimationFrame(draw); }

  readColors();
  const theme = new MutationObserver(() => { readColors(); wake(); });
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-accent"] });
  const size = new ResizeObserver(wake);
  size.observe(canvas);

  return {
    set(p) { progress = p; wake(); },
    turn(by) { speed = 0; dragged += by; wake(); },
    spin(value) { speed = Math.max(-7, Math.min(7, value)); wake(); },
    destroy() {
      cancelAnimationFrame(frame);
      theme.disconnect();
      size.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
