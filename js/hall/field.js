// Words as distance fields: how far every place of a wall is from the edge of the letters, in four weights at once.
// That takes a tenth of a second, so it is worked out in small portions: every step of the generator does one.
import { DataUtils } from '../lib/three.module.min.js';

const FAR = 1e20, PORTION = 72; // rows or columns

// One row or column of squared distances, after Felzenszwalb and Huttenlocher.
function line(f, offset, step, n, v, z, g) {
  v[0] = 0; z[0] = -FAR; z[1] = FAR; for (let q = 0; q < n; q++) g[q] = f[offset + q * step];
  for (let q = 1, k = 0, s = 0; q < n; q++) {
    do { const r = v[k]; s = (g[q] - g[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
    k++; v[k] = q; z[k] = s; z[k + 1] = FAR;
  }
  for (let q = 0, k = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; f[offset + q * step] = g[r] + (q - r) * (q - r); }
}
function* distances(f, w, h) {
  const n = Math.max(w, h), v = new Uint16Array(n), z = new Float64Array(n + 1), g = new Float64Array(n);
  for (let x = 0; x < w; x++) { line(f, x, w, h, v, z, g); if (x % PORTION === 0) yield; }
  for (let y = 0; y < h; y++) { line(f, y * w, 1, w, v, z, g); if (y % PORTION === 0) yield; }
}

// draw(pen, k) paints the letters in weight k, 0 to 3. The result, for a texture: distances in units, positive inside the letters.
export function* field(w, h, unit, draw) {
  const canvas = document.createElement('canvas'), out = new Uint16Array(w * h * 4); canvas.width = w; canvas.height = h; const pen = canvas.getContext('2d', { willReadFrequently: true });
  for (let k = 0; k < 4; k++) {
    pen.clearRect(0, 0, w, h); pen.fillStyle = '#fff'; draw(pen, k); const { data } = pen.getImageData(0, 0, w, h), away = new Float64Array(w * h), deep = new Float64Array(w * h); yield;
    for (let i = 0; i < w * h; i++) { const e = data[i * 4 + 3] / 255; away[i] = e === 1 ? 0 : e ? Math.max(0, 0.5 - e) ** 2 : FAR; deep[i] = e === 1 ? FAR : e ? Math.max(0, e - 0.5) ** 2 : 0; }
    yield; yield* distances(away, w, h); yield* distances(deep, w, h);
    const d = new Float32Array(w * h); for (let i = 0; i < w * h; i++) d[i] = Math.sqrt(deep[i]) - Math.sqrt(away[i]);
    yield;
    for (let y = 0; y < h; y++) {
      const a = y * w, up = y ? a - w : a, low = y < h - 1 ? a + w : a, to = (h - 1 - y) * w;
      for (let x = 0; x < w; x++) { // a light blur takes the steps of the pixels out of the curves
        const l = x ? x - 1 : x, r = x < w - 1 ? x + 1 : x, sum = 4 * d[a + x] + 2 * (d[a + l] + d[a + r] + d[up + x] + d[low + x]) + d[up + l] + d[up + r] + d[low + l] + d[low + r];
        out[(to + x) * 4 + k] = DataUtils.toHalfFloat(sum / 16 / unit);
      }
      if (y % PORTION === 0) yield;
    }
  }
  return out;
}
