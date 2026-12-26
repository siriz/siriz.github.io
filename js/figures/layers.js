// A system structure that three sides agreed on: three plates come from three directions, stack up,
// and signals run through all of them to the display on top.
import { at, between, chance, clamp, ease } from './pen.js';

const W = 2.5, D = 1.5, LEVELS = [-0.62, 0.02, 0.66], TILT = 0.46;
const AWAY = [{ p: [-1.1, -0.55, 0.5], r: [0.2, -0.9, 0.18] }, { p: [0.35, 0.1, -1.4], r: [-0.35, 0.5, -0.1] }, { p: [1.15, 0.45, 0.6], r: [0.3, 0.95, -0.2] }];
const PINS = [[-0.95, -0.42], [-0.95, 0.4], [-0.3, 0.05], [0.28, -0.42], [0.45, 0.42], [0.98, 0.02]];
const BLOCKS = [[-0.85, -0.4, 0.5, 0.36, 0.2], [-0.85, 0.32, 0.5, 0.5, 0.12], [-0.1, -0.12, 0.6, 0.9, 0.16], [0.62, -0.4, 0.5, 0.36, 0.26], [0.75, 0.3, 0.62, 0.42, 0.14]]; // x, z, width, depth, height
const TRACKS = [[[-0.95, -0.42], [-0.3, -0.42], [-0.3, 0.05]], [[-0.95, 0.4], [-0.62, 0.4], [-0.62, 0.05], [-0.3, 0.05]], [[-0.3, 0.05], [0.28, 0.05], [0.28, -0.42]], [[0.28, 0.05], [0.45, 0.05], [0.45, 0.42]], [[0.28, -0.42], [0.98, -0.42], [0.98, 0.02]]];
const SCREENS = [[-0.66, 0.06, 0.98, 0.5], [0.42, 0.06, 0.98, 0.72], [1.1, 0.06, 0.2, 0.5]]; // a wide view, a centre display, controls

export function layers(pen, time, done) {
  const beat = time * 2, places = LEVELS.map((y, i) => {
    const k = ease(done * 1.45 - i * 0.2), { p, r } = AWAY[i], float = Math.sin(time * 0.8 + i) * 0.012;
    return at(between([p[0], y + p[1], p[2]], [0, y + float, 0], k), r.map((v, n) => v * (1 - k) + (n ? 0 : TILT)));
  });
  const on = (n) => ([x, z], up = 0) => places[n]([x, up, z]), lit = ease(done * 3 - 2);
  // The plates lie flat: x to the right, z towards the visitor.
  const plate = (n, x, z, w, d, up, style, fill) => pen.card(([u, v]) => on(n)([x + u, z - v], up), w, d, style, fill);
  places.forEach((_, n) => plate(n, 0, 0, W, D, 0, { wide: 1.4 }, 0.72));
  // Below: building blocks of different heights
  BLOCKS.forEach(([x, z, w, d, h], i) => pen.box(([u, v, s = 0]) => on(0)([x + u, z + s], h / 2 + v), w, h, d, { seen: 0.8, hot: lit * clamp(1 - Math.abs(((beat / 2 + i * 0.37) % 2) - 0.2) * 3) * 0.8 }, 0.85));
  // In the middle: the paths between them
  TRACKS.forEach((track, i) => pen.path(track.map((q) => on(1)(q, 0.004)), { seen: 0.75, grow: done * 2 - 0.6 - i * 0.1 }));
  PINS.forEach((q, i) => pen.circle(([u, v]) => on(1)([q[0] + u, q[1] + v], 0.006), 0.05, { hot: lit * (Math.floor(beat) % PINS.length === i ? 1 : 0.2), wide: 1.6 }, 0, 1, 10));
  // On top: a display, its fields lit in turn
  SCREENS.forEach(([x, z, w, d], i) => {
    const hot = lit * (Math.floor(beat / 2) % 3 === i ? 1 : 0); plate(2, x, z, w, d, 0.01, { hot, wide: 1 + hot * 0.8 }, 0.4 + hot * 0.4);
    for (let n = 0; n < (i === 2 ? 3 : 4); n++) { const y = z - d / 2 + 0.1 + n * ((d - 0.2) / 3), long = (i === 2 ? 0.1 : 0.3 + chance(i, n + Math.floor(beat / 6)) * 0.5) * (i === 2 ? 1 : w * 0.8); pen.line(on(2)([x - w / 2 + 0.05, y], 0.012), on(2)([x - w / 2 + 0.05 + long, y], 0.012), { seen: 0.6, hot }); }
  });
  // What holds them together, and what runs through
  PINS.forEach((q, i) => {
    const a = on(0)(q, 0.02), b = on(2)(q, 0), grow = clamp(done * 3 - 1.9 - i * 0.08); if (grow <= 0) return;
    pen.path([a, b], { seen: 0.5, grow }); const run = (beat * 0.5 + i * 0.29) % 1.6; if (lit > 0.9 && run < 1.15) pen.line(between(a, b, clamp(run - 0.2)), between(a, b, clamp(run)), { hot: 1, wide: 2.6 });
  });
}
