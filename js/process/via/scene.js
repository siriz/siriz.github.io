// The making of VIA as one continuous scene. s runs from 0 (every layer at once) to 7 (the running app); the steps rest at whole numbers.
import * as T from '../../lib/three.module.min.js';
import { typeface } from '../../lang.js';
import { rgb } from '../../figures/flat.js';
import { ink } from './ink.js';
import { sheet } from './sheet.js';
import { screens } from './screens.js';
import { answer } from './answer.js';
import { score } from './score.js';
import { rooms } from './rooms.js';
import { ROWS, SHOT, clip as clipAt, isSmall } from './places.js';
import { VIEWS, PATH, FOV } from './views.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, ramp = (s, a, b) => { const x = clamp((s - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); }, up = (s, a, b) => clamp((s - a) / (b - a));
const WHITE = new T.Color(1, 1, 1);

export async function makeScene(canvas, base, lang, exchange) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); renderer.setClearColor(0, 0);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 16 / 9, 0.1, 400), box = { x: 0, y: 0, w: 1, h: 1 }, hit = new T.Vector3(), at = { target: new T.Vector3(), yaw: 0, pitch: 0, far: 10 };
  let W = 1, H = 1, ratio = 1, pen = null, parts = null, light = false;
  const ground = new T.Color(), dark = new T.Color(), stand = screens({ ground: { value: ground }, ink: { value: dark } }, base, renderer.capabilities.getMaxAnisotropy());
  const face = stand.add(['bust.webp'], { order: 0 }), walls = rooms(stand, lang); // her face, cut out of the picture of her waiting
  const mouths = [0, 0.5].map((y) => stand.add(['lips.jpg'], { order: 6, part: [0, y, 1, 0.5] })), lips = stand.film('lips', mouths.map((m) => m.u)); // above as the engine moves them, below as VIA does

  const ready = Promise.all([exchange, stand.ready()]).then(async ([turn]) => {
    const words = turn.question + turn.pieces.map(([, p]) => p).join('') + turn.letters.map(([c]) => c).join('') + '0123456789.%';
    await typeface(words); const drawn = sheet(words, turn.shapes, lang, innerWidth < 760); pen = ink(drawn.map); drawn.map.anisotropy = renderer.capabilities.getMaxAnisotropy(); pen.uniforms.ink.value = new T.Color();
    pen.meshes.forEach((m) => { m.renderOrder = 5; scene.add(m); }); scene.add(face.mesh, ...walls.meshes, ...mouths.map((m) => m.mesh));
    const line = score(turn, drawn), first = line.shut.slice(0, 3).filter((m, i, all) => m.mid - all[0].mid < 1);
    parts = { turn, sheet: drawn, line, text: answer(turn, drawn, lang), focus: (first[0].mid + first.at(-1).mid) / 2, pace: Math.min(9.4, 6.6 / (first.at(-1).mid - first[0].mid)) };
  });

  function place(s, lookX, lookY) {
    const tall = box.x > 0 ? 'none' : 'tall', view = (name) => ({ ...VIEWS[name], ...VIEWS[name][tall] }), v = view(PATH[0][0]); at.target.set(...v.target); Object.assign(at, { yaw: v.yaw, pitch: v.pitch, far: v.far });
    for (const [name, from, to] of PATH.slice(1)) { const q = ramp(s, from, to), n = q && view(name); if (!q) continue; at.target.lerp(hit.set(...n.target), q); at.yaw += (n.yaw - at.yaw) * q; at.pitch += (n.pitch - at.pitch) * q; at.far *= (n.far / at.far) ** q; }
    const yaw = at.yaw + lookX, pitch = clamp(at.pitch + lookY, -0.5, 0.9);
    cam.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(at.far).add(at.target); cam.lookAt(at.target);
    cam.aspect = box.w / box.h; cam.fov = (2 * Math.atan(Math.tan((FOV * Math.PI) / 360) * Math.max(1, 16 / 9 / cam.aspect)) * 180) / Math.PI; cam.setViewOffset(box.w, box.h, -box.x, -box.y, W, H);
    pen.uniforms.haze.value.set(at.far * 1.25, at.far * 1.25 + 26);
  }

  // The score in each of its places; time is the moment heard when the app itself plays
  function play(s, heard, voice, k) {
    const { turn, line, text, sheet: drawn, focus, pace } = parts, big = clamp(9.5 / (0.23 * (box.w / 15)), 1, 1.5), // small figures stay legible in a small frame
      open = 1 - ramp(s, 0.05, 0.38), whole = (turn.from + turn.to) / 2, size = Math.min(0.88, 17 / (turn.to - turn.from) / 4);
    if (open > 0) line.draw(pen, { x: box.x > 0 ? -2.4 : -3.5, y: -3.2, z: 0, k: size, mid: whole, span: box.x > 0 ? [-8.4, 99, 3.4, 1.5] : undefined }, { text: open, textY: 0.95, voice: open, voiceY: 0.25, amp: 0.5, engine: open, engineY: box.x > 0 ? -0.62 : -0.7, own: open, ownY: box.x > 0 ? -1.4 : -1.6, past: 1 }, 99);
    text.draw(pen, { typed: up(s, 0.3, 0.52), come: mix(text.first - 0.02, text.last + 0.06, up(s, 0.55, 0.9)), tidy: ramp(s, 1.04, 1.22), seen: s > 1.22 ? 0 : 1, face: [2.4, -2.1, -4.5], big });
    if (s > 1.22 && s < 3.4) {
      const close = ramp(s, 2.08, 2.55), by = (a, b) => mix(a, b, k), now = by(mix(turn.from - 0.1, turn.from + (turn.to - turn.from) * 0.56, up(s, 1.62, 1.96)) + (turn.to + 1 - turn.from) * up(s, 2.06, 2.3), voice), run = by(mix(turn.from + 0.9, turn.from + (turn.to - turn.from) * 0.56, ramp(s, 1.5, 1.95)), voice);
      const v = { x: -ROWS.pad * close, y: 0, z: 0, k: 1, mid: mix(run, focus, close), pace: mix(4, pace, close), exact: close, span: close ? [mix(-14, -5.3, close), mix(14, 5.1, close), 0.9] : undefined }, gone = 1 - ramp(s, 3.04, 3.2), flying = s < 1.62, sweep = (a, b) => mix(turn.from - 0.3, turn.to + 0.3, up(s, a, b));
      if (flying) for (const l of line.letters) { const h = text.home(l.i), d = 0.45 * (l.i / line.letters.length), k = ramp(s, 1.22 + d * 0.4, 1.4 + d * 0.4); drawn.put(pen, l.c, 0, mix(h.x, line.x(l, v), k), mix(h.y, 1.05, k), Math.sin(k * Math.PI) * 2.2, mix(h.size, l.size, k), mix(1, 0.8, k), 0); }
      line.draw(pen, v, { text: flying ? 0 : gone, textY: mix(1.05, 2.05, close), voice: gone * ramp(s, 1.45, 1.62), voiceY: mix(0.2, 1.45, close), amp: mix(0.62, 0.22, close), engine: gone * close, engineY: ROWS.engine, engineTo: sweep(2.3, 2.6), own: gone * close, ownY: ROWS.own, ownTo: sweep(2.6, 2.9) }, now, ramp(s, 2.6, 2.95), big);
      const c = clipAt(isSmall(box.w)); mouths.forEach((m, i) => m.set(c.x, c.y[i], 0.05, c.w, c.h, gone * ramp(s, i ? 2.7 : 2.45, i ? 2.9 : 2.65)));
    }
    const talk = ramp(s, 5.6, 5.9); if (talk) line.draw(pen, { x: SHOT.at[0], y: SHOT.at[1] - SHOT.h / 2, z: SHOT.at[2] + 0.02, k: 1, mid: heard, span: [SHOT.at[0] - SHOT.w / 2 + 0.2, SHOT.at[0] + SHOT.w / 2 - 0.2, 1.6] }, { text: talk, textY: 0.95, voice: talk, voiceY: 0.5, amp: 0.26, past: 0.7 }, heard);
  }

  return {
    ready, rest: ready,
    size(w, h, b, most = 2) { W = w; H = h; Object.assign(box, b); this.sharpness(most); },
    ground(page, black, warm) { [[ground, page], [dark, black], [pen.uniforms.accent.value, warm]].forEach(([c, css]) => c.setRGB(...rgb(css).map((v) => v / 255), T.LinearSRGBColorSpace)); light = ground.r > 0.5; },
    // wipe: how far the mesh reaches over her face in the editor. film: the running app plays, heard is its moment
    draw(s, lookX = 0, lookY = 0, { wipe = 0.5, film = false, heard = 0, voice = 0, k = 0, clip = false } = {}) {
      if (!parts) return; place(s, lookX, lookY); pen.begin(); pen.uniforms.view.value.set(W * ratio, H * ratio); pen.uniforms.dot_.value = ratio; pen.uniforms.ink.value.copy(dark).lerp(WHITE, ramp(s, 5.4, 5.6));
      face.u.dim.value = mix(mix(0, 0.74, ramp(s, 0.1, 0.55)) + 0.12 * ramp(s, 1.1, 1.5), 0, ramp(s, 3.02, 3.2)); face.u.soft.value.set(0, 0.22, 0, 0); face.set(0.02, -0.18, -6, 12.07, 11.63, 1 - ramp(s, 3.2, 3.36), at.yaw * 0.75 * (s < 3 ? 1 : 0));
      walls.draw(s, pen, wipe, !film, light ? 0.3 : 0.5); if (s < 2.4 || s > 3.3) mouths.forEach((m) => m.set(0, 0, 0, 1, 1, 0)); play(s, heard, voice, k); lips.run(clip); pen.end(); renderer.render(scene, cam);
    },
    get beat() { return lips.v.paused ? 0 : lips.v.currentTime; }, // moves on while a film in the scene plays
    // Where a place of the scene is on the canvas, in CSS pixels, and how far away it is
    spot([x, y, z]) { const far = -hit.set(x, y, z).applyMatrix4(cam.matrixWorldInverse).z; hit.applyMatrix4(cam.projectionMatrix); return [((hit.x + 1) / 2) * W, ((1 - hit.y) / 2) * H, far]; },
    sharpness(most) { ratio = Math.min(devicePixelRatio, most); renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); return ratio; },
    end() { stand.end(); renderer.dispose(); renderer.forceContextLoss(); }, get parts() { return parts; },
  };
}
