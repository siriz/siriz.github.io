// The cases in the corridor: figures of light that stand in the hall. They come together while the visitor walks up to
// them, and swing aside for whoever walks on. Every line is a strip that keeps its width on the screen.
import * as T from '../lib/three.module.min.js';
import { path, strokeShader } from './shaders.js';
import { clamp, smooth } from './walls.js';
import { FIGURES as PLACES } from './plan.js';
import { FIGURES } from '../figures/index.js';
import { pen } from '../figures/pen.js';

const MOST = 760, SIZE = 1.2, NONE = [0, 0, 0]; // lines and plates of one figure; units in the hall for one of its own

// One mesh of quads: four corners of a plate, or the two ends of a line, and then warmth, width and opacity.
function strokes(uniforms) {
  const g = new T.InstancedBufferGeometry(), data = new Float32Array(MOST * 15), pack = new T.InstancedInterleavedBuffer(data, 15); pack.setUsage(T.DynamicDrawUsage);
  g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 2, 0, 0, 3, 0, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  ['p0', 'p1', 'p2', 'p3', 'how'].forEach((name, i) => g.setAttribute(name, new T.InterleavedBufferAttribute(pack, 3, i * 3)));
  const mesh = new T.Mesh(g, new T.ShaderMaterial({ ...strokeShader, side: T.DoubleSide, transparent: true, depthWrite: false, uniforms })); mesh.frustumCulled = false;
  return {
    mesh,
    // From back to front, as seen from the camera, so that plates hide what is behind them.
    fill(tool, cam) {
      mesh.updateMatrixWorld(); const e = eye.multiplyMatrices(cam.matrixWorldInverse, mesh.matrixWorld).elements, size = Math.hypot(e[0], e[1], e[2]), deep = (p) => (e[2] * p[0] + e[6] * p[1] + e[10] * p[2]) / size;
      const list = [];
      for (const [corners, hot, seen, over] of tool.plates) list.push([corners.reduce((sum, p) => sum + deep(p), 0) / 4 - 0.012 + over, corners, hot, 0, seen]);
      for (const [a, b, hot, wide, seen, over] of tool.lines) { const d = (deep(a) + deep(b)) / 2; list.push([d + 0.012 + over, [a, b, NONE, NONE], hot, wide, seen * clamp(0.86 + d * 0.24, 0.3, 1)]); }
      list.sort((a, b) => a[0] - b[0]); const count = Math.min(MOST, list.length);
      for (let i = 0; i < count; i++) { const [, p, hot, wide, seen] = list[i]; for (let k = 0; k < 4; k++) data.set(p[k], i * 15 + k * 3); data[i * 15 + 12] = Math.min(1, hot); data[i * 15 + 13] = wide; data[i * 15 + 14] = seen; }
      g.instanceCount = count; pack.clearUpdateRanges(); pack.addUpdateRange(0, count * 15); pack.needsUpdate = true;
    },
  };
}
const eye = new T.Matrix4();

export function hallFigures(hall) {
  const { bg, ink, dark, dim, fade, reveal } = hall.U, px = { value: new T.Vector2() }, a = new T.Vector3(), b = new T.Vector3(), tool = pen();
  const list = PLACES.map((spot, i) => {
    const own = { hue: { value: new T.Color(spot.hue) }, seen: { value: 0 }, hair: { value: 1 } }, art = strokes({ bg, ink, dark, px, ...own }), aim = path(spot.x, spot.y, -spot.s);
    path(spot.x, spot.y, -spot.s, a); path(0, 0, -spot.stop, b); hall.views[hall.views.indexOf(i)] = aim; hall.group.add(art.mesh);
    return { ...spot, ...art, own, aim, side: Math.sign(spot.x), face: Math.atan2(b.x - a.x, b.z - a.z), draw: FIGURES[spot.name] };
  });
  return {
    update(time, cam, tx, ty, still) {
      const here = -cam.position.z, narrow = cam.aspect < 1, front = reveal.value * 46 - 3; px.value.set(innerWidth / 2, innerHeight / 2);
      for (const f of list) {
        const way = f.s - here; f.mesh.visible = way > 0.4 && way < 24; if (!f.mesh.visible) continue;
        const done = still ? 1 : smooth((16.5 - way) / 9), go = smooth((4.6 - way) / 4), size = SIZE * (narrow ? clamp(0.72 + (cam.aspect - 0.5) * 1.1, 0.72, 1) : 1); // a tablet held upright has more room than a phone
        path(narrow ? f.side * (0.2 + go * 2) : f.x + f.side * go * 1.7, f.y - (narrow ? 0.9 : 0), -f.s, f.mesh.position); f.aim.copy(f.mesh.position);
        f.mesh.rotation.set(0.06 + ty * 0.07, f.face - f.side * (0.26 + (1 - done) * 0.5 - go * 1.5) + tx * 0.16, 0, 'YXZ'); f.mesh.scale.setScalar(size);
        f.own.seen.value = (0.25 + 0.75 * hall.rooms.light(f.s)) * dim.value * fade.value * Math.exp(-Math.max(0, way - 8) * 0.09) * smooth((22 - way) / 4) * smooth((way - 0.6) / 1.4) * (1 - smooth((way - front + 2) / 3));
        f.own.hair.value = clamp((innerHeight * size) / (2 * Math.tan((cam.fov * Math.PI) / 360) * way) / 80, 0.9, 2.1);
        tool.clear(); f.draw(tool, still ? 3 : time, done); f.fill(tool, cam);
      }
    },
  };
}
