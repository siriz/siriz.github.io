// One photo as dots. Each dot slides along its own line of sight to its measured distance, so from the camera's place nothing changes.
// layers: red = distance (log scale, 45 m at 255), green = class * 28, blue = 0 taken out, 60 too far, 120 above what is rebuilt, 255 stays.
import * as T from '../../lib/three.module.min.js';
import { AWAY, LIFT } from './cards.js';
import { CLASS, SCALE } from '../../../data/making-splat.js';

const LENS = [1252.8131 / 1600, 1252.8131 / 900, 826.5881 / 1600, 469.9847 / 900]; // focal length and centre, as parts of the picture
const vec = (list) => list.map((c) => `vec3(${c.map((v) => (v / 255).toFixed(4))})`).join(',');

const vertex = `
uniform sampler2D photo, layers; uniform mat4 lens; uniform vec4 glass; uniform float hold, lift, far, apart, sort, back, drop, trim, px, grow, dim, across; uniform vec3 ground;
out vec3 col;
const vec3 SCALE[7] = vec3[7](${vec(SCALE)}); const vec3 CLASS[9] = vec3[9](${vec(CLASS)});
float ease(float x) { x = clamp(x, 0., 1.); return x * x * (3. - 2. * x); }
void main() {
  vec2 uv = position.xy; float r = position.z; vec3 m = texture(layers, uv).rgb; int k = int(m.g * 255. / 28. + .5);
  float z = exp(m.r * log(46.)) - 1.; bool gone = m.b < .1, tooFar = m.b > .1 && m.b < .3, high = m.b > .3 && m.b < .6;
  float d = mix(${AWAY.toFixed(2)}, z, ease(lift * 1.25 - .25 * m.r)); vec3 ray = vec3((uv - glass.zw) / glass.xy * vec2(1., -1.), -1.);
  vec4 w = lens * vec4(ray * d, 1.); w.z += hold * ${LIFT.toFixed(2)};
  col = texture(photo, uv).rgb;
  float wave = far * 1.25 - m.r, tint = smoothstep(0., .1, wave) * (1. - smoothstep(0., .1, sort * 1.15 - uv.x)); // near to far, like a pulse going out
  float s = m.r * 6.; vec3 scale = mix(SCALE[int(min(s, 5.))], SCALE[int(min(s, 5.)) + 1], fract(min(s, 5.999)));
  col = mix(col, scale, tint * .92); col = mix(col, vec3(1.), .8 * smoothstep(0., .05, wave) * (1. - smoothstep(.05, .13, wave)) * step(far, .999));
  float named = smoothstep(0., .1, sort * 1.15 - uv.x) * (1. - back); col = mix(col, CLASS[k] * (.55 + .6 * dot(texture(photo, uv).rgb, vec3(.33))), named);
  // Taken out: people first, then cars, then the sky. Later also what is too far or too high.
  float turn = k == 6 ? 0. : k == 7 ? .22 : .45, out_ = gone ? ease((drop - turn - .2 * r) / .35) : tooFar || high ? ease(trim * 1.4 - .4 * r) : 0.;
  w.z += out_ * out_ * (k == 5 ? 9. : 2.6) * (.5 + r); w.xy += (vec2(fract(r * 17.), fract(r * 31.)) - .5) * out_ * 2.;
  col = mix(col, ground, dim); vec4 eye = viewMatrix * w; gl_Position = projectionMatrix * eye;
  float thin = m.r > .965 ? 1. - smoothstep(0., .1, apart * 1.1 - fract(r * 53.)) * step(.22, fract(r * 91.)) * (1. - named) : 1.; // beyond the measured range: only hinted at
  gl_PointSize = thin * (1. - out_) * grow * d / glass.x / across * px / -eye.z; if (out_ > .985) gl_Position = vec4(2., 2., 2., 1.);
}`;
const fragment = `precision highp float; in vec3 col; out vec4 c; void main() { vec2 p = gl_PointCoord - .5; if (dot(p, p) > .25) discard; c = vec4(col, 1.); }`;

// W: how many dots across.
export function dots(photo, layers, lens, W) {
  const H = Math.round(W * 9 / 16), n = W * H, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = ((i % W) + 0.5) / W; p[i * 3 + 1] = (Math.floor(i / W) + 0.5) / H; p[i * 3 + 2] = Math.random(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
  const at = (v) => ({ value: v }), uniforms = { photo: at(photo), layers: at(layers), lens: at(lens), glass: at(new T.Vector4(...LENS)), hold: at(0), lift: at(0), far: at(0), apart: at(0), sort: at(0), back: at(0), drop: at(0), trim: at(0), px: at(1), grow: at(1.5), across: at(W), dim: at(0), ground: at(new T.Color()) };
  const mesh = new T.Points(g, new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: vertex, fragmentShader: fragment, uniforms })); mesh.frustumCulled = false; return { mesh, uniforms };
}
