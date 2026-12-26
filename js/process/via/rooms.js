// The two rooms in which she is made: the character editor, which opens around her face, and the stage with its lights and camera.
import { EDITOR, STAGE, SHOT, PX } from './places.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, ramp = (s, a, b) => { const x = clamp((s - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
export function rooms(stand, lang) {
  const editor = stand.add(['creator.webp'], { order: 1, line: 1 }), face = stand.add(['face-skin.webp', 'face-mesh.webp'], { order: 3, line: 1 }), preset = stand.add(['face-preset.webp'], { order: 4, line: 1 });
  const stage = stand.add(['stage.webp'], { order: 1, line: 1 }), level = stand.add(['stage-view.webp'], { order: 2, line: 1 }), link = stand.add(['livelink.webp'], { order: 4, line: 1 }), shot = stand.add([`flow-${lang}.jpg`], { order: 3, line: 1 });
  const put = (p, wall, px, py, w, h, off, seen, turn = 0, k = 1) => p.set(...wall.at(px, py, off), w * PX * k, h * PX * k, seen, turn);
  const frame = (pen, wall, [x0, y0, x1, y1], a, b, seen) => { for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) pen.stroke(wall.at(x, y, a), wall.at(x, y, b), { wide: 1, seen }); };

  return {
    meshes: [editor, face, preset, stage, level, link, shot].map((p) => p.mesh),
    // wipe: 0..1 from the left, how far the bare mesh reaches. hold: the last picture stays until the film has taken its place. dim: how far the windows step back
    draw(s, pen, wipe, hold, dim) {
      const come = ramp(s, 3.1, 3.42), open = ramp(s, 3.2, 3.75), off = ramp(s, 3.55, 3.95), go = 1 - ramp(s, 4.2, 4.5), a = come * go;
      editor.u.dim.value = dim; put(editor, EDITOR, 1280, 720, 2560, 1440, 0, open * go);
      face.u.wipe.value = wipe * ramp(s, 3.68, 3.95); put(face, EDITOR, 1289, 763, 994, 1114, off * 3.2, a);
      put(preset, EDITOR, 425, 925, 994, 1114, off * 6, off * go, 0, 0.6);
      if (off * go > 0.01) frame(pen, EDITOR, [792, 206, 1786, 1320], 0, off * 3.2, off * go * 0.5);
      const here = ramp(s, 4.12, 4.4), lift = ramp(s, 4.5, 4.92), leave = 1 - ramp(s, 5.2, 5.5);
      stage.u.dim.value = dim + 0.05; put(stage, STAGE, 1280, 720, 2560, 1440, 0, here * leave); put(level, STAGE, 865, 579, 1708, 744, 0.4 + lift * 1.2, here * leave);
      put(link, STAGE, 640, 1130, 1100, 384, lift * 7, lift * leave, 0, 0.92);
      const [x, y, z] = SHOT.at, b = ramp(s, 4.55, 4.95); shot.set(x, y, mix(STAGE.z, z, b), SHOT.w, SHOT.h, hold ? b : 0);
      if (b > 0.01) for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pen.stroke(STAGE.at(668, 628, 1.7), [x + (i * SHOT.w) / 2, y + (j * SHOT.h) / 2, mix(STAGE.z, z, b)], { wide: 1.25, seen: b * leave * 0.8, hot: 1 });
    },
  };
}
