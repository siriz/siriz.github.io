// Pictures standing in the scene: the face, the editor's windows and the running app. One can wipe over the other.
import * as T from '../../lib/three.module.min.js';

const shader = {
  vertexShader: `uniform vec4 part; out vec2 uv_; out vec2 spot; void main() { spot = position.xy * .5 + .5; uv_ = part.xy + vec2(spot.x, 1. - spot.y) * part.zw; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  // show: the part of the plane that is seen (left, foot, right, top). soft: how far its edges fade. wipe: how far the second picture has come from the left.
  fragmentShader: `precision highp float; uniform sampler2D map, next; uniform vec4 show, soft; uniform float wipe, seen, dim, line; uniform vec3 ground, ink; in vec2 uv_; in vec2 spot; out vec4 c;
void main() {
  vec2 px = fwidth(spot); float cut = smoothstep(-.5, .5, (wipe - spot.x) / px.x); vec4 got = mix(texture(map, uv_), texture(next, uv_), cut); vec3 col = got.rgb;
  if (wipe > .002 && wipe < .998) col = mix(vec3(1.), col, smoothstep(.8, 1.6, abs(spot.x - wipe) / px.x));
  vec4 in_ = vec4(spot - show.xy, show.zw - spot), edge = clamp(in_ / max(soft, px.xyxy), 0., 1.); edge = mix(edge, edge * edge * (3. - 2. * edge), step(px.xyxy * 1.01, soft));
  vec4 near = in_ / px.xyxy; float rim = line * (1. - smoothstep(1., 2., min(min(near.x, near.y), min(near.z, near.w)))); col = mix(mix(col, ground, dim), ink, rim * .3);
  float a = edge.x * edge.y * edge.z * edge.w * seen * got.a; if (a < .004) discard; c = vec4(col, a);
}`,
};
const blank = new T.DataTexture(new Uint8Array([90, 80, 84, 255]), 1, 1); blank.needsUpdate = true;

export function screens(shared, base, most) {
  const loader = new T.TextureLoader(), load = (name) => new Promise((ok, no) => loader.load(base + name, (t) => { t.colorSpace = T.NoColorSpace; t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = most; ok(t); }, undefined, no));
  const waiting = [], films = [];
  // A film that plays only while it is seen; until it does, its first picture stands there.
  function film(name, u) {
    const v = Object.assign(document.createElement('video'), { src: `${base}${name}.mp4`, muted: true, loop: true, playsInline: true, preload: 'none' }), map = new T.VideoTexture(v); map.colorSpace = T.NoColorSpace; map.flipY = false;
    v.addEventListener('playing', () => { for (const x of u) x.map.value = x.next.value = map; }); const f = { v, map, run(yes) { if (yes && v.paused) v.play().catch(() => {}); else if (!yes && !v.paused) v.pause(); }, end() { v.pause(); v.removeAttribute('src'); v.load(); map.dispose(); } }; films.push(f); return f;
  }
  return {
    ready: () => Promise.all(waiting), film, end() { films.forEach((f) => f.end()); },
    // files: one picture, or two of which the second wipes over the first. part: the piece of the picture that is used (x, y, width, height, from its top left).
    add(files, { part = [0, 0, 1, 1], line = 0, order = 0 } = {}) {
      const at = (value) => ({ value }), u = { map: at(blank), next: at(blank), part: at(new T.Vector4(...part)), show: at(new T.Vector4(0, 0, 1, 1)), soft: at(new T.Vector4(0, 0, 0, 0)), wipe: at(0), seen: at(1), dim: at(0), line: at(line), ground: shared.ground, ink: shared.ink };
      const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ glslVersion: T.GLSL3, ...shader, uniforms: u, transparent: true, depthWrite: false })); mesh.renderOrder = order; mesh.visible = false;
      files.forEach((f, i) => waiting.push(load(f).then((t) => { u[i ? 'next' : 'map'].value = t; if (files.length < 2) u.next.value = t; })));
      return { mesh, u,
        // Where it stands: its middle, its width and height, how much of it shows, how far it is turned (around the upright axis)
        set(x, y, z, w, h, seen, turn = 0) { mesh.visible = seen > 0.004; u.seen.value = seen; mesh.position.set(x, y, z); mesh.scale.set(w / 2, h / 2, 1); mesh.rotation.y = turn; } };
    },
  };
}
