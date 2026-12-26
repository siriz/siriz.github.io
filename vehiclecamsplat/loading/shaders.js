// What the graphics card runs. Colours go out as stored, on the page's own background.
const head = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
const vec3 night = vec3(.039, .051, .071), mint = vec3(.486, .961, .769);
`;

// Every pixel of the six photos rides outwards on its photo until it reaches its real distance, and stays there.
export const pixels = [head + `
uniform sampler2D photo, depth; uniform mat4 view, project; uniform vec3 at[6], eye; uniform mat3 turn[6]; uniform vec4 lens[6];
uniform float shown[6], shell, spread, wave, px, dot_; uniform int coarse; out vec3 tone; flat out float corner;
const ivec2 tile = ivec2(192, 108);
void main() {
  int wide = tile.x * 3 / coarse; ivec2 cell = ivec2(gl_VertexID % wide, gl_VertexID / wide) * coarse; int cam = cell.x / tile.x + cell.y / tile.y * 3;
  vec4 k = lens[cam]; float code = floor(texelFetch(depth, cell, 0).r * 255. + .5);
  float z = code > 254.5 ? 130. : code > 253.5 ? 72. : exp(code / 253. * log(46.)) - 1.; // sky, too far to tell, metres
  vec2 mid = (.5 - k.zw) / k.xy, ray = mix(mid, ((vec2(cell % tile) + .5) / vec2(tile) - k.zw) / k.xy, mix(.82, 1., spread));
  float s = shell * shown[cam], d = min(z, s), past = s - z, down = smoothstep(0., .12 * z + .3, past);
  vec3 p = at[cam] + turn[cam] * vec3(ray * d, d); vec4 e = view * vec4(p, 1.); float far = -e.z;
  float behind = smoothstep(-.2, .3, dot(turn[cam][2], normalize(eye - at[cam]))) * (1. - down); // a photo seen from its back
  float sky = code > 254.5 ? 1. - smoothstep(24., 72., s) : 1., near = smoothstep(1.5, 5., far);
  float flash = past > 0. ? exp(-past / (.35 + .07 * s)) : 0., ring = length(p.xy), pulse = exp(-pow((ring - wave) / (.7 + .07 * ring), 2.));
  tone = texelFetch(photo, cell, 0).rgb; tone = mix(tone, pow(tone, vec3(.82)) * 1.06, down); // a point has dark around it, so it may be lighter than in the photo
  tone = mix(tone, mint, .55 * flash * step(code, 253.5)) + mint * pulse * down * .26;
  tone = mix(night, tone, exp(-max(far - 12., 0.) * .0045) * (1. - .62 * behind) * mix(.35, 1., sky) * shown[cam]);
  corner = mix(1., .5, down); gl_Position = project * e;
  gl_PointSize = clamp(d / (k.x * float(tile.x)) * float(coarse) * mix(1.02, .74, down) * px / far, dot_ * 1.3, dot_ * 15.) * mix(.3, 1., sky) * near;
  if (near < .02 || shown[cam] < .01) gl_Position = vec4(2., 2., 2., 1.);
}`, `#version 300 es
precision highp float; in vec3 tone; flat in float corner; out vec4 c;
void main() { vec2 p = abs(gl_PointCoord - .5); if (corner < .99 && dot(p, p) > corner * corner * mix(1., 2., (corner - .5) * 2.)) discard; c = vec4(tone, 1.); }`];

// The truck, as points on its surface.
export const truck = [head + `
uniform sampler2D body; uniform mat4 view, project; uniform mat3 car; uniform vec3 low, size; uniform float px, dot_, rise, wave, grain; uniform int rows; out vec3 tone;
void main() {
  ivec2 cell = ivec2(gl_VertexID % 96, gl_VertexID / 96); vec3 q = low + size * texelFetch(body, cell, 0).rgb; tone = texelFetch(body, cell + ivec2(0, rows), 0).rgb;
  float up = smoothstep(q.z / size.z * .7, q.z / size.z * .7 + .3, rise); vec4 e = view * vec4(car * q, 1.);
  tone = mix(night, mix(mint, tone, smoothstep(.0, 1., up * rise)), up) + mint * exp(-pow((length(q.xy) - wave) / .8, 2.)) * .22;
  gl_Position = project * e; gl_PointSize = max(dot_ * 1.1, grain * px / -e.z) * up; if (up < .01) gl_Position = vec4(2., 2., 2., 1.);
}`, `#version 300 es
precision highp float; in vec3 tone; out vec4 c; void main() { vec2 p = gl_PointCoord - .5; if (dot(p, p) > .25) discard; c = vec4(tone, 1.); }`];

// Thin lines: the photos' frames, the rays from the lenses, the rings on the ground.
export const lines = [head + `
layout(location = 0) in vec4 point; uniform mat4 view, project; out float light; void main() { gl_Position = project * view * vec4(point.xyz, 1.); light = point.w; }`, head + `
in float light; out vec4 c; void main() { c = vec4(mint * light, light); }`];
