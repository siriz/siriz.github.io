// The street as the training left it: its 974,356 points averaged into 280,632, enough to be seen from afar.
// They pour out of the places where the photos were taken.
import * as T from '../../lib/three.module.min.js';
import { street as S } from './poses.js';

const vertex = `
uniform sampler2D data; uniform vec3 low, size, ground; uniform vec2 from, dir; uniform float len, rise, first, px, grow, dim; out vec3 col;
float ease(float x) { x = clamp(x, 0., 1.); return x * x * (3. - 2. * x); }
void main() {
  ivec2 at = ivec2(position.xy); int h = ${S.h}; vec3 hi = texelFetch(data, at, 0).rgb, lo = texelFetch(data, at + ivec2(0, h), 0).rgb; float r = texelFetch(data, at + ivec2(0, h * 3), 0).r * .42;
  vec3 p = low + size * (hi * 255. * 256. + lo * 255.) / 65535.; col = texelFetch(data, at + ivec2(0, h * 2), 0).rgb * 1.012;
  float along = clamp(dot(p.xy - from, dir), 0., len), away = abs(along / len - first), q = ease((rise * 1.5 - away * .95 - .25 * position.z) / .3);
  vec3 lens = vec3(from + dir * along, 1.5); vec3 w = mix(lens, p, q) + vec3(0., 0., sin(q * 3.14159) * 1.4 * position.z);
  col = mix(col, ground, dim); vec4 eye = viewMatrix * vec4(w, 1.); gl_Position = projectionMatrix * eye; gl_PointSize = max(1.2, r * 2. * grow * q * px / -eye.z);
  if (q < .01) gl_Position = vec4(2., 2., 2., 1.);
}`;
const fragment = `precision highp float; in vec3 col; out vec4 c; void main() { vec2 p = gl_PointCoord - .5; if (dot(p, p) > .25) discard; c = vec4(col, 1.); }`;

export function street(data, first) {
  const p = new Float32Array(S.n * 3); for (let i = 0; i < S.n; i++) { p[i * 3] = i % S.w; p[i * 3 + 1] = Math.floor(i / S.w); p[i * 3 + 2] = Math.random(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
  const at = (v) => ({ value: v }), uniforms = { data: at(data), low: at(new T.Vector3(...S.min)), size: at(new T.Vector3(...S.size)), from: at(new T.Vector2(...S.from)), dir: at(new T.Vector2(...S.dir)), len: at(S.len), first: at(first), rise: at(0), px: at(1), grow: at(1), dim: at(0), ground: at(new T.Color()) };
  const mesh = new T.Points(g, new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: vertex, fragmentShader: fragment, uniforms })); mesh.frustumCulled = false; return { mesh, uniforms };
}
