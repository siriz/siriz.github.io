// All 462 photos: first a wall of pictures, then each one at the place where its camera stood.
import * as T from '../../lib/three.module.min.js';
import { poses, sheet } from './poses.js';

export const AWAY = 1.1, COUNT = poses.length / 9; // a photo hangs this far in front of its camera (metres)
export const LIFT = 1.15; // the photo to follow is held up this much above the row

const vertex = `
in vec3 at, ahead, aside; in float n;
uniform vec2 grid, wallSize, wallAt; uniform float out_, moments, now, gone, hold, fade; uniform mat4 wall;
out vec2 v; out float shade, mine;
vec4 quat(vec3 x, vec3 y, vec3 z) { // from three axes
  float t = x.x + y.y + z.z; vec4 q;
  if (t > 0.) q = vec4(y.z - z.y, z.x - x.z, x.y - y.x, 1. + t);
  else if (x.x > y.y && x.x > z.z) q = vec4(1. + x.x - y.y - z.z, x.y + y.x, z.x + x.z, y.z - z.y);
  else if (y.y > z.z) q = vec4(x.y + y.x, 1. - x.x + y.y - z.z, y.z + z.y, z.x - x.z);
  else q = vec4(z.x + x.z, y.z + z.y, 1. - x.x - y.y + z.z, x.y - y.x);
  return normalize(q);
}
vec3 turn(vec4 q, vec3 p) { return p + 2. * cross(q.xyz, cross(q.xyz, p) + q.w * p); }
float rnd(float k) { return fract(sin(k * 12.9898) * 43758.5453); }
void main() {
  float moment = floor(n / 6.), late = .42 * moment / moments + .2 * rnd(n), q = clamp((out_ * 1.0 - late * .62) / .38, 0., 1.); q = q * q * (3. - 2. * q);
  vec2 cell = vec2(mod(n, grid.x), floor(n / grid.x)), tile = wallSize / grid;
  vec3 onWall = (wall * vec4(wallAt + (vec2(cell.x + .5, grid.y - cell.y - .5) - grid * .5) * tile, 0., 1.)).xyz;
  vec4 a = quat(normalize(wall[0].xyz), normalize(wall[1].xyz), normalize(wall[2].xyz)), b = quat(aside, cross(aside, ahead), -ahead); if (dot(a, b) < 0.) b = -b;
  vec3 place = mix(onWall, at + ahead * ${AWAY.toFixed(2)}, q) + (wall[2].xyz * (1.2 + 2. * rnd(n + 7.)) + wall[1].xyz * (rnd(n + 3.) - .3) * 2.) * sin(q * 3.14159);
  if (n == now) place.z += hold * ${LIFT.toFixed(2)};
  vec2 size = mix(tile, vec2(1.28, .72) * ${(AWAY / 1.0).toFixed(2)}, q);
  v = (cell + vec2(uv.x, 1. - uv.y)) / grid; shade = q; mine = n == now ? smoothstep(.9, 1., out_) : 0.;
  // The followed photo turns into dots just in front of its card, which then is only its frame. The others leave by growing small.
  if (n == now) { place += (ahead * .02 + (aside * -.0212 + cross(aside, ahead) * .0159) * ${AWAY.toFixed(2)}) * mine; /* its lens is not quite in the middle */ size *= mix(1., 1.06, hold) * (1. - gone); } else { float f = clamp(fade * 1.6 - .6 * rnd(n + 11.), 0., 1.); size *= f * f * (3. - 2. * f); }
  gl_Position = projectionMatrix * viewMatrix * vec4(place + turn(normalize(mix(a, b, q)), vec3(position.xy * size, 0.)), 1.);
}`;
const fragment = `
precision highp float; uniform sampler2D photos; uniform float hold; uniform vec2 grid; uniform vec3 ground, ink; in vec2 v; in float shade, mine; out vec4 c;
void main() {
  vec2 p = v * grid, cell = floor(p), in_ = p - cell; if (!gl_FrontFacing) in_.x = 1. - in_.x; // read from the outside, a photo is not mirrored
  vec3 col = texture(photos, (cell + clamp(in_, .02, .98)) / grid).rgb; col = mix(col, ground, (gl_FrontFacing ? 0. : .25) * shade);
  col = mix(col, ground, hold * .5 * (1. - mine)); vec2 rim = min(in_, 1. - in_) * vec2(16., 9.); col = mix(col, ink, mine * hold * step(min(rim.x, rim.y), .34)); // the photo to follow has a frame
  c = vec4(col, 1.);
}`;

export function cards(photos) {
  const g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1)), data = new T.InstancedInterleavedBuffer(new Float32Array(poses), 9);
  ['at', 'ahead', 'aside'].forEach((name, i) => g.setAttribute(name, new T.InterleavedBufferAttribute(data, 3, i * 3)));
  g.setAttribute('n', new T.InstancedBufferAttribute(Float32Array.from({ length: COUNT }, (_, i) => i), 1)); g.instanceCount = COUNT;
  const uniforms = {
    photos: { value: photos }, grid: { value: new T.Vector2(sheet.cols, sheet.rows) }, moments: { value: COUNT / 6 }, now: { value: sheet.moment * 6 },
    out_: { value: 0 }, gone: { value: 0 }, hold: { value: 0 }, ink: { value: new T.Color(1, 1, 1) }, fade: { value: 1 }, ground: { value: new T.Color() }, wall: { value: new T.Matrix4() }, wallSize: { value: new T.Vector2(1, 1) }, wallAt: { value: new T.Vector2() },
  };
  const mesh = new T.Mesh(g, new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: vertex, fragmentShader: fragment, uniforms, side: T.DoubleSide }));
  mesh.frustumCulled = false; return { mesh, uniforms };
}
// The camera behind photo n: where it stood and how it was turned.
export function eyeOf(n) {
  const p = poses.slice(n * 9, n * 9 + 9), v = (i) => new T.Vector3(...p.slice(i, i + 3)), ahead = v(3), aside = v(6);
  return { at: v(0), matrix: new T.Matrix4().makeBasis(aside, new T.Vector3().crossVectors(aside, ahead), ahead.clone().negate()).setPosition(v(0)) };
}
