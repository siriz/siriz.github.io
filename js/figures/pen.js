// A pen for figures made of lines and thin plates in space. A figure draws itself anew for every moment;
// what it drew is then shown on a flat canvas (sketch.js) or as light in the corridor (hall/figures-in-hall.js).
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, k) => a + (b - a) * k;
export const ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const out = (k) => 1 - (1 - clamp(k)) ** 3;
export const between = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
// The same "random" number every time it is asked for.
export const chance = (n, k = 0) => { const v = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

// A frame of reference: where something stands and how it is turned.
export function at([x, y, z], [rx, ry, rz] = [0, 0, 0], size = 1) {
  const [a, b, c, d, e, f] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)];
  return ([u, v, w = 0]) => {
    let p = u * e - v * f, q = u * f + v * e, r = w; [q, r] = [q * a - r * b, q * b + r * a]; [p, r] = [p * c + r * d, r * c - p * d];
    return [x + p * size, y + q * size, z + r * size];
  };
}

export function pen() {
  const lines = [], plates = [];
  return {
    lines, plates,
    clear() { lines.length = plates.length = 0; },
    // hot: 0 is ink, 1 the accent. wide: in hairlines. seen: opacity. over: on top of a plate, however far to the side.
    line(a, b, { hot = 0, wide = 1, seen = 1, over = 0 } = {}) { if (seen > 0.01) lines.push([a, b, hot, wide, seen, over]); },
    // grow: how much of the way is drawn, from 0 to 1
    path(points, style = {}, closed = false) {
      const { grow = 1 } = style, last = points.length - (closed ? 0 : 1), end = last * clamp(grow);
      for (let i = 0; i < end; i++) { const a = points[i], b = points[(i + 1) % points.length]; this.line(a, end - i < 1 ? between(a, b, end - i) : b, style); }
    },
    circle(place, r, style, from = 0, to = 1, n = 28) {
      const points = []; for (let i = 0; i <= n; i++) { const a = (from + ((to - from) * i) / n) * Math.PI * 2; points.push(place([Math.sin(a) * r, Math.cos(a) * r])); }
      this.path(points, style);
    },
    // A thin card: it hides what lies behind it.
    card(place, w, h, style = {}, fill = 0.9) {
      const c = [[-w / 2, h / 2], [w / 2, h / 2], [w / 2, -h / 2], [-w / 2, -h / 2]].map(place), { hot = 0, seen = 1, over = 0 } = style;
      if (fill && seen > 0.01) plates.push([c, hot, fill * seen, over]); this.path(c, style, true);
    },
    box(place, w, h, d, style, fill = 0.9) {
      const f = (z) => [[-w / 2, h / 2, z], [w / 2, h / 2, z], [w / 2, -h / 2, z], [-w / 2, -h / 2, z]].map(place), a = f(-d / 2), b = f(d / 2), { hot = 0, seen = 1, over = 0 } = style;
      if (fill && seen > 0.01) for (const c of [a, b, ...[0, 1, 2, 3].map((i) => [a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]])]) plates.push([c, hot, fill * seen, over]);
      this.path(a, style, true); this.path(b, style, true); for (let i = 0; i < 4; i++) this.line(a[i], b[i], style);
    },
  };
}
// A wire that leaves and arrives along x (or along `way`).
export function wire(a, b, bow = 0.5, n = 18) {
  const reach = Math.abs(b[0] - a[0]) * bow + 0.08, points = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    points.push([0, 1, 2].map((j) => k[0] * a[j] + k[1] * (a[j] + (j ? 0 : reach)) + k[2] * (b[j] - (j ? 0 : reach)) + k[3] * b[j]));
  }
  return points;
}
// A piece of a path, for something that travels along it.
export function part(points, from, to) {
  const n = points.length - 1, spot = (t) => { const v = clamp(t) * n, i = Math.min(n - 1, Math.floor(v)); return between(points[i], points[i + 1], v - i); };
  const list = [spot(from)]; for (let i = Math.ceil(clamp(from) * n + 1e-6); i < clamp(to) * n; i++) list.push(points[i]); list.push(spot(to)); return list;
}
