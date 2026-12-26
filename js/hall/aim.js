// What lies under a point of the screen: outlines in the hall, bent as its walls are.
import { Vector3 } from '../lib/three.module.min.js';
import { path } from './shaders.js';
import { H, W } from './plan.js';

const a = new Vector3(), b = new Vector3(), c = new Vector3();
const EDGE = Array.from({ length: 16 }, (_, i) => { const e = (i % 4) / 4 - 0.5; return [[e, -0.5], [0.5, e], [-e, 0.5], [-0.5, -e]][i >> 2]; }); // a square, 16 points on its edge

// Is x, y (-1..1) inside the outline? at(u, w, out): a point of the thing in the hall, from -.5 to .5
export function covers(cam, at, x, y) {
  const pts = []; let inside = false;
  for (const [u, w] of EDGE) { at(u, w, a); if (b.copy(a).applyMatrix4(cam.matrixWorldInverse).z < -0.2) { a.project(cam); pts.push([a.x, a.y]); } }
  let prev = pts[pts.length - 1];
  for (const q of pts) { if (q[1] > y !== prev[1] > y && x < ((prev[0] - q[0]) * (y - q[1])) / (prev[1] - q[1]) + q[0]) inside = !inside; prev = q; }
  return inside;
}
// Can the visitor see a point of the hall, or is a wall in the way?
export function clear(cam, to) {
  for (let t = 0.1; t < 0.95; t += 0.08) { b.lerpVectors(cam.position, to, t); path(0, 0, b.z, c); if (Math.abs(b.x - c.x) > W / 2 + 0.15 || Math.abs(b.y - c.y) > H / 2 + 0.15) return false; }
  return true;
}
