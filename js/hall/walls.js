// The wireframe walls, floor and ceiling. The mesh is a length of hall that travels with the visitor;
// the nearest lights shine on it.
import * as T from '../lib/three.module.min.js';
import { wallShader } from './shaders.js';
import { W, H, LENGTH, ROOMS } from './plan.js';

const NEAREST = 14, REACH = 78, BEHIND = 8; // lights at a time, and the length of the mesh
const sideways = (face) => face === 'R' || face === 'L';
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };

// Width and height of a place on the wall, as someone in front of it sees it.
export const extent = ([face, s0, s1, a0, a1]) => (sideways(face) ? [s1 - s0, a1 - a0] : [a1 - a0, s1 - s0]);
export function hang(mesh, [face, s0, s1, a0, a1], gap) {
  const x = W / 2 - gap, y = H / 2 - gap, mid = (a0 + a1) / 2, z = -(s0 + s1) / 2;
  if (sideways(face)) { mesh.position.set(face === 'R' ? x : -x, mid, z); mesh.rotation.y = face === 'R' ? -Math.PI / 2 : Math.PI / 2; }
  else { mesh.position.set(mid, face === 'F' ? -y : y, z); mesh.rotation.x = face === 'F' ? -Math.PI / 2 : Math.PI / 2; }
  mesh.frustumCulled = false; mesh.updateMatrixWorld(); return mesh;
}
// A thing that shines: where it is and how far it reaches. lit is set while the hall runs.
export function light(hue, place) {
  const [w, h] = extent(place), { position } = hang(new T.Object3D(), place, 0.03);
  return { s: -position.z, centre: position, size: sideways(place[0]) ? new T.Vector3(0.04, h / 2, w / 2) : new T.Vector3(w / 2, 0.04, h / 2), hue: new T.Color(hue), lit: 0 };
}

function geometry() {
  const pos = [], cell = [], idx = [], across = 16, rows = REACH * 2;
  for (const [x0, y0, x1, y1] of [[-1, -1, 1, -1], [-1, 1, 1, 1], [-1, -1, -1, 1], [1, -1, 1, 1]]) {
    const o = pos.length / 3;
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= across; i++) {
      const t = i / across, x = (x0 + (x1 - x0) * t) * W / 2, y = (y0 + (y1 - y0) * t) * H / 2, z = BEHIND - j / 2;
      pos.push(x, y, z); cell.push(x0 === x1 ? y : x, z);
      if (j < rows && i < across) { const k = o + j * (across + 1) + i, n = k + across + 1; idx.push(k, k + 1, n, k + 1, n + 1, n); }
    }
  }
  const g = new T.BufferGeometry(); g.setIndex(idx);
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('cell', new T.Float32BufferAttribute(cell, 2));
  return g;
}

export function walls(U, room, beam) {
  const each = (make) => ({ value: Array.from({ length: NEAREST }, make) });
  const own = { from: { value: 0 }, centre: each(() => new T.Vector3()), size: each(() => new T.Vector3()), tint: each(() => new T.Color()), lit: each(() => 0), room };
  const mesh = new T.Mesh(geometry(), new T.ShaderMaterial({ ...wallShader(NEAREST, ROOMS.length, ROOMS.findIndex((r) => r.bare)), side: T.DoubleSide, uniforms: { ...U, ...own, word: beam.word, shape: beam.shape, zoom: beam.zoom, shine: beam.shine, lamp: beam.on } }));
  mesh.frustumCulled = false;
  return {
    mesh,
    update(lights) {
      const here = -U.camZ.value, far = here + 44, away = (l) => Math.abs(l.s - here);
      own.from.value = clamp(Math.floor(here) - 2, 0, LENGTH + BEHIND - REACH); // whole squares, so the lines stay where they are
      const near = lights.filter((l) => l.lit > 0.001 && l.s > here - 16 && l.s < far).sort((a, b) => away(a) - away(b));
      for (let i = 0; i < NEAREST; i++) {
        const l = near[i]; own.lit.value[i] = l ? l.lit * clamp((far - l.s) / 8) : 0; if (!l) continue;
        own.centre.value[i].copy(l.centre); own.size.value[i].copy(l.size); own.tint.value[i].copy(l.hue);
      }
    },
  };
}
