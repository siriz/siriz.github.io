// A workshop: what stands finished on the desk in the middle spreads. As the wave passes, every flat plan becomes a thing of its own.
import { at, chance, clamp, ease } from './pen.js';

const TILT = 0.62, GAP = [0.98, 0.86], BEATS = 8; // one round is eight beats
const DESKS = [-1, 0, 1].flatMap((z) => [-1, 0, 1].map((x) => ({ x: x * GAP[0], z: z * GAP[1], far: Math.hypot(x * GAP[0], z * GAP[1]) })));
const SIDES = [3, 4, 6, 5, 12, 4, 6, 3, 5]; // how many sides each thing has
const POINTED = [1, 0, 0, 1, 0, 1, 1, 0, 0]; // whether it ends in a point

export function workshop(pen, time, done) {
  const floor = at([0, -0.32, 0], [TILT, 0, 0]), beat = time * 2, age = beat % BEATS, reach = done < 0.98 ? done * 2.1 : 9, wave = (age / BEATS) * 3.4;
  const flat = ([x, z], up = 0) => floor([x, up, z]);
  pen.circle(([u, v]) => flat([u, v]), Math.max(0.01, wave), { hot: 1, wide: 1.6, seen: done * clamp(1.5 - wave * 0.75) }, 0, 1, 44);
  DESKS.forEach(({ x, z, far }, i) => {
    const middle = far === 0, up = middle ? ease(done * 4) : ease((reach - far) * 2), hit = clamp(1 - Math.abs(wave - far) * 3.2) * done, hot = middle ? 1 : hit, bounce = Math.abs(Math.sin(Math.PI * beat)) * 0.03 * (middle ? 1 : hit);
    pen.card(([u, v]) => flat([x + u, z + v]), 0.72, 0.6, { seen: 0.55, hot: hit * 0.7 }, 0.6);
    const n = SIDES[i], turn = time * (middle ? 0.8 : 0.25) * (i % 2 ? 1 : -1) + i, tall = (middle ? 0.52 : 0.26 + chance(i, 3) * 0.24) * up, r = middle ? 0.23 : 0.2;
    const ring = (h, size) => Array.from({ length: n }, (_, k) => { const a = turn + (k / n) * Math.PI * 2; return flat([x + Math.sin(a) * r * size, z + Math.cos(a) * r * size], h + bounce); });
    const base = ring(0.015, 1), style = { hot, wide: 1.3 + hot * 0.7, seen: 0.95 }, top = POINTED[i] ? ring(tall, 0.02) : ring(tall, 1);
    if (tall > 0.03) for (let k = 0; k < n; k++) { const m = (k + 1) % n; pen.plates.push([[base[k], base[m], top[m], top[k]], hot, 0.82]); }
    pen.path(base, style, true); if (tall > 0.03) { if (!POINTED[i]) { pen.plates.push([top.length > 4 ? top : [...top, top[0]].slice(0, 4), hot, 0.6]); pen.path(top, style, true); } for (let k = 0; k < n; k += n > 6 ? 2 : 1) pen.line(base[k], top[k], style); }
    if (!middle && up < 1) pen.line(flat([x - 0.26, z + 0.24], 0.01), flat([x + 0.1, z + 0.24], 0.01), { seen: 0.4 }); // still a plan with a note
  });
}
