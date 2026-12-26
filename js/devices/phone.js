// A slim phone with a flat metal frame, 152.7 x 71.9 x 8.4 mm, its screen 65.7 x 146.5 mm. One unit is one millimetre.
import { BoxGeometry, CircleGeometry, CylinderGeometry, Group, Mesh, RingGeometry } from '../lib/three.module.min.js';
import { face, outline, rim, slab } from './solids.js';

export const SIZE = [71.9, 152.7], SCREEN = [65.7, 146.5];

export function phone(mat, part) {
  const group = new Group(), display = mat.display(part);
  const add = (geometry, material, [x, y, z] = [0, 0, 0], turn) => { const m = new Mesh(geometry, material); m.position.set(x, y, z); if (turn) m.rotation.set(...turn); group.add(m); return m; };
  const inner = outline(69.6, 150.4, 12.3), side = Math.PI / 2;
  add(slab(outline(...SIZE, 13.4), rim(4.2, -4.2, 1.1)), mat.metal);
  add(slab(inner, rim(4.42, 3.5, 0.3, 3), { back: false }), mat.glass); add(slab(inner, rim(-3.5, -4.38, 0.3, 3)), mat.cover);
  const screen = add(face(outline(...SCREEN, 10.3), 4.46), display.m);
  add(new CircleGeometry(1.8, 32), mat.lens, [0, SCREEN[1] / 2 - 5.7, 4.5]);

  // Keys on the right, antenna gaps in the frame, the port below
  const key = (length) => slab(outline(3, length, 1.5, 2, 6), rim(0.42, -0.6, 0.25, 3));
  add(key(10), mat.metal, [36, 27, 0], [0, side, 0]); add(key(23), mat.metal, [36, 4, 0], [0, side, 0]);
  for (const x of [-36, 36]) for (const y of [-55, 55]) add(new BoxGeometry(0.06, 1.1, 6.3), mat.dull, [x, y, 0]);
  for (const y of [-76.4, 76.4]) add(new BoxGeometry(1.1, 0.06, 6.3), mat.dull, [y < 0 ? -20 : 20, y, 0]);
  add(slab(outline(9, 3.1, 1.55, 2, 6), rim(0.05, -0.2, 0.05, 1)), mat.glass, [0, -76.4, 0], [side, 0, 0]);

  // The back: a low bar of black glass in a thin metal edge, with three lenses and a light in a ring
  const bar = [0, 50, 0]; add(slab(outline(61, 24, 12, 2.1), rim(-4, -6.2, 0.9, 4)), mat.metal, bar); add(slab(outline(58.4, 21.4, 10.7, 2.1), rim(-5.8, -6.35, 0.2, 2)), mat.glass, bar);
  for (const [x, r] of [[20, 6.3], [6.4, 6.3], [-7.2, 6.3], [-18.6, 1.9]]) {
    add(new CylinderGeometry(r, r, 0.5, 40), r > 3 ? mat.dull : mat.cover, [x, 50, -6.4], [side, 0, 0]); if (r > 3) add(new CircleGeometry(r * 0.62, 32), mat.lens, [x, 50, -6.67], [0, Math.PI, 0]);
  }
  add(new RingGeometry(2.6, 3.2, 40), mat.dull, [-18.6, 50, -6.4], [0, Math.PI, 0]);
  return { group, screen, show: display.show, power: display.power };
}
