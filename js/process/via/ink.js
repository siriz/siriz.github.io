// The ink of the scene: stamps (letters and mouths from one drawn sheet) and strokes (lines and bars). Both are laid out anew for every picture.
import * as T from '../../lib/three.module.min.js';

const corner = () => new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0]), 3);
const tint = `uniform vec3 ink, accent; uniform vec2 haze;`, far = `float away(float d) { return 1. - smoothstep(haze.x, haze.y, d); }`;

const stampShader = {
  vertexShader: `in vec3 at; in vec2 size; in vec4 cell; in vec2 look; ${tint} out vec2 uv_; out vec2 look_; ${far}
void main() { vec4 eye = viewMatrix * vec4(at + vec3(position.xy * size * .5, 0.), 1.); gl_Position = projectionMatrix * eye; uv_ = cell.xy + (position.xy * vec2(.5, -.5) + .5) * cell.zw; look_ = vec2(look.x, look.y * away(-eye.z)); }`,
  fragmentShader: `precision highp float; uniform sampler2D map; ${tint} in vec2 uv_; in vec2 look_; out vec4 c;
void main() { float a = texture(map, uv_).r * look_.y; if (a < .004) discard; c = vec4(mix(ink, accent, look_.x), a); }`,
};
// A stroke is as wide on screen as asked for, in pixels (pen.x), plus a width of its own in the world (pen.y). dash: length of one dash and gap, 0 for a full line.
const strokeShader = {
  vertexShader: `in vec3 a; in vec3 b; in vec4 pen; in float dash; uniform vec2 view; uniform float dot_; ${tint} out vec2 look_; out vec2 run; ${far}
void main() { vec4 p = viewMatrix * vec4(a, 1.), q = viewMatrix * vec4(b, 1.); p.z = min(p.z, -.05); q.z = min(q.z, -.05); vec4 m = projectionMatrix * p, n = projectionMatrix * q; float k = position.y * .5 + .5; vec4 e = mix(m, n, k);
  vec2 d = (n.xy / n.w - m.xy / m.w) * view; d = length(d) < 1e-4 ? vec2(0., 1.) : normalize(d); float wide = pen.x * dot_ + pen.y * projectionMatrix[1][1] * view.y * .5 / e.w;
  float thin = min(1., wide / 1.2); e.xy += vec2(-d.y, d.x) * position.x * max(wide, 1.2) / view * e.w; gl_Position = e; look_ = vec2(pen.z, pen.w * thin * away(e.w)); run = vec2(distance(a, b) * k, dash); }`,
  fragmentShader: `precision highp float; ${tint} in vec2 look_; in vec2 run; out vec4 c;
void main() { if (run.y > 0. && fract(run.x / run.y) > .55) discard; c = vec4(mix(ink, accent, look_.x), look_.y); }`,
};

function layer(shader, uniforms, parts, most) {
  const g = new T.InstancedBufferGeometry(), data = {}; g.setAttribute('position', corner());
  for (const [name, n] of Object.entries(parts)) { data[name] = new Float32Array(most * n); g.setAttribute(name, new T.InstancedBufferAttribute(data[name], n).setUsage(T.DynamicDrawUsage)); }
  const mesh = new T.Mesh(g, new T.ShaderMaterial({ glslVersion: T.GLSL3, ...shader, uniforms, transparent: true, depthWrite: false, side: T.DoubleSide })); mesh.frustumCulled = false;
  let n = 0;
  return { mesh, begin() { n = 0; }, end() { g.instanceCount = n; for (const name in parts) g.attributes[name].needsUpdate = true; mesh.visible = n > 0; },
    add(values) { if (n >= most) return; for (const name in parts) data[name].set(values[name], n * parts[name]); n++; } };
}

export function ink(map) {
  const at = (value) => ({ value }), uniforms = { map: at(map), ink: at(new T.Color(1, 1, 1)), accent: at(new T.Color(1, 0, 0)), haze: at(new T.Vector2(30, 60)), view: at(new T.Vector2(1, 1)), dot_: at(1) };
  const stamps = layer(stampShader, uniforms, { at: 3, size: 2, cell: 4, look: 2 }, 900), strokes = layer(strokeShader, uniforms, { a: 3, b: 3, pen: 4, dash: 1 }, 900);
  return {
    uniforms, meshes: [strokes.mesh, stamps.mesh], begin() { stamps.begin(); strokes.begin(); }, end() { stamps.end(); strokes.end(); },
    // hot: 0 is ink, 1 the accent. seen: opacity.
    stamp(cell, x, y, z, w, h, seen = 1, hot = 0) { if (seen > 0.004) stamps.add({ at: [x, y, z], size: [w, h], cell, look: [hot, seen] }); },
    stroke(a, b, { wide = 1, thick = 0, seen = 1, hot = 0, dash = 0 } = {}) { if (seen > 0.004) strokes.add({ a, b, pen: [wide, thick, hot, seen], dash: [dash] }); },
  };
}
