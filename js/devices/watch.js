// A round watch with a domed glass, 45 mm across, on a closed strap. One unit is one millimetre.
import { CatmullRomCurve3, CylinderGeometry, Group, LatheGeometry, Mesh, Vector2, Vector3 } from '../lib/three.module.min.js';
import { outline, rim, slab, strap } from './solids.js';

export const BACK = 14.25; // it turns about the middle of its closed strap, this far behind the face
const LIT = 19.05; // the lit part is 38.1 mm across; around it the glass stays black

export function watch(mat, part) {
  const group = new Group(), whole = new Group(), display = mat.display(part, true), side = Math.PI / 2; whole.position.set(-1, 0, BACK); group.add(whole);
  const add = (geometry, material, [x, y, z] = [0, 0, 0], turn) => { const m = new Mesh(geometry, material); m.position.set(x, y, z); if (turn) m.rotation.set(...turn); whole.add(m); return m; };
  const spin = (points) => new LatheGeometry(points.map(([r, z]) => new Vector2(r, z)), 96);

  add(spin([[0, -6.3], [9, -6.2], [15.5, -5.5], [19.6, -3.9], [21.6, -1.6], [22.4, 0.6], [22.5, 1.9], [22.25, 2.7], [21.7, 3.1]]), mat.metal, undefined, [side, 0, 0]);
  add(spin([[22.05, 2.6], [22.05, 3.15], [21.6, 3.35]]), mat.glass, undefined, [side, 0, 0]);
  // The display follows the glass: its picture is laid on from straight above.
  const dome = spin(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * side; return [21.75 * Math.cos(a) + 1e-4, 3 + 3.5 * Math.sin(a) ** 0.92]; })), { position, uv } = dome.attributes;
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / LIT / 2 + 0.5, 0.5 - position.getZ(i) / LIT / 2);
  const screen = add(dome, display.m, undefined, [side, 0, 0]);

  add(new CylinderGeometry(3.3, 3.3, 2.1, 44), mat.metal, [23, 0, -0.2], [0, 0, side]); add(new CylinderGeometry(2.6, 3.1, 0.5, 44), mat.metal, [24.25, 0, -0.2], [0, 0, -side]);
  const a = 0.6, key = add(slab(outline(2.5, 9, 1.25, 2, 6), rim(0.5, -1, 0.3, 3)), mat.metal, [22.25 * Math.cos(a), 22.25 * Math.sin(a), 0], [0, side, 0]); key.rotation.set(0, side, 0); key.rotateX(-a);

  const curve = new CatmullRomCurve3([[16.5, 0.2], [21.5, -0.7], [26.2, -4], [29.4, -10.4], [30.2, -19], [27.4, -28.6], [19, -36.2], [7, -39.6], [-3, -40]].map(([y, z]) => new Vector3(0, y, z)));
  for (const way of [1, -1]) {
    add(strap((t) => { const p = curve.getPoint(way > 0 ? t : 1 - t); return [p.y * way, p.z]; }, (t) => 21 + 9 * Math.exp(-(way > 0 ? t : 1 - t) * 11), way > 0 ? 2.5 : 2.3), mat.rubber);
  }
  return { group, screen, show: display.show, power: display.power };
}
