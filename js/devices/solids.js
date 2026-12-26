// Solids with rounded outlines and rounded edges, in millimetres. Their normals are computed, not averaged,
// so a reflection runs around a corner without a break.
import { BufferGeometry, Float32BufferAttribute } from '../lib/three.module.min.js';

// Points [x, y, nx, ny] around a rectangle, counter-clockwise. The corners are superellipses:
// their curve begins softly, as on a real device.
export function outline(w, h, r, power = 2.5, steps = 14) {
  const list = [];
  for (const [sx, sy, back] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 0], [1, -1, 1]]) for (let i = 0; i <= steps; i++) {
    const a = ((back ? steps - i : i) / steps) * Math.PI / 2, c = Math.max(0, Math.cos(a)), s = Math.sin(a), n = 2 - 2 / power;
    const nx = c ** n, ny = s ** n, l = Math.hypot(nx, ny);
    list.push([sx * (w / 2 - r + r * c ** (2 / power)), sy * (h / 2 - r + r * s ** (2 / power)), (sx * nx) / l, (sy * ny) / l]);
  }
  return list;
}

// The way over the rim from the front to the back: [inset, z, angle of the normal].
export function rim(front, back, r, steps = 6) {
  const arc = (from, to, z) => Array.from({ length: steps + 1 }, (_, i) => { const a = (from + ((to - from) * i) / steps) * Math.PI / 2; return [r - r * Math.cos(a), z + r * Math.sin(a), a]; });
  return [...arc(1, 0, front - r), ...arc(0, -1, back + r)];
}

function mesh(pos, nor, uv, idx) {
  const g = new BufferGeometry(); g.setIndex(idx);
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  return g;
}

// An outline with a rim. The front carries texture coordinates 0..1 over its width and height.
export function slab(points, edge, { back = true } = {}) {
  const pos = [], nor = [], uv = [], idx = [], n = points.length, half = [0, 1].map((k) => Math.max(...points.map((p) => p[k])));
  const put = (x, y, z, a, b, c) => { pos.push(x, y, z); nor.push(a, b, c); uv.push(x / half[0] / 2 + 0.5, y / half[1] / 2 + 0.5); return pos.length / 3 - 1; };
  for (const [inset, z, a] of edge) for (const [x, y, nx, ny] of points) put(x - nx * inset, y - ny * inset, z, nx * Math.cos(a), ny * Math.cos(a), Math.sin(a));
  for (let j = 0; j < edge.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; idx.push(a, a + n, b + n, a, b + n, b); }
  const cap = ([inset, z], way) => {
    const o = put(0, 0, z, 0, 0, way), first = o + 1; for (const [x, y, nx, ny] of points) put(x - nx * inset, y - ny * inset, z, 0, 0, way);
    for (let i = 0; i < n; i++) { const a = first + i, b = first + (i + 1) % n; idx.push(o, ...(way > 0 ? [a, b] : [b, a])); }
  };
  cap(edge[0], 1); if (back) cap(edge.at(-1), -1);
  return mesh(pos, nor, uv, idx);
}
export const face = (points, z) => slab(points, [[0, z, Math.PI / 2]], { back: false });

// A strap: a rounded section led along a curve in the y-z plane. at(t) gives [y, z], width(t) the breadth.
export function strap(at, width, thick, steps = 40) {
  const pos = [], nor = [], uv = [], idx = [], n = outline(10, thick, thick / 2, 2, 6).length;
  for (let j = 0; j <= steps; j++) {
    const t = j / steps, [y, z] = at(t), [y1, z1] = at(Math.min(1, t + 0.01)), [y0, z0] = at(Math.max(0, t - 0.01)), l = Math.hypot(y1 - y0, z1 - z0), ty = (y1 - y0) / l, tz = (z1 - z0) / l;
    for (const [x, o, nx, no] of outline(width(t), thick, thick / 2, 2, 6)) { pos.push(x, y - tz * o, z + ty * o); nor.push(nx, -tz * no, ty * no); uv.push(x, t); }
    if (j < steps) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; idx.push(a, b, b + n, a, b + n, a + n); }
  }
  return mesh(pos, nor, uv, idx);
}
