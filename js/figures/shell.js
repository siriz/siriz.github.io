// A desktop shell: three loose files slip into one window and run there.
import { at, between, clamp, ease } from './pen.js';

const FILES = [{ p: [-1.55, 0.5, 0.5], r: [0.2, 0.7, 0.2] }, { p: [-1.75, -0.35, 0.1], r: [-0.2, 0.5, -0.15] }, { p: [-1.2, -0.75, 0.9], r: [0.1, 0.9, 0.1] }];
const MARKS = [[[-0.03, 0.07], [-0.1, 0], [-0.03, -0.07]], [[0.03, 0.09], [-0.03, 0.04], [-0.06, 0], [-0.03, -0.04], [0.03, -0.09]], [[-0.07, 0.07], [0, 0], [-0.07, -0.07]]];

export function shell(pen, time, done) {
  const loop = done < 0.98 ? 0 : clamp(Math.sin(time * 0.785) * 2.5 - 1.2), k = ease(done * 1.6 - 0.2) * (1 - loop), window = at([0.35, 0, 0], [0.05, -0.22, 0]), open = ease(k * 3 - 2);
  pen.card(window, 2.2, 1.45, { wide: 1.7 }, 0.85); pen.line(window([-1.1, 0.52, 0.01]), window([1.1, 0.52, 0.01]), { seen: 0.7 });
  for (let i = 0; i < 3; i++) pen.circle(([u, v]) => window([0.72 + i * 0.13 + u, 0.625 + v, 0.01]), 0.03, { hot: i === 2 ? 1 : 0 }, 0, 1, 10);
  FILES.forEach(({ p, r }, i) => {
    const j = ease(k * 1.5 - i * 0.2), place = at(between(p, [-0.35 + i * 0.72, -0.08, 0.12], j), r.map((v, n) => v * (1 - j) + (n === 1 ? -0.22 * j : 0)), 1 - open * 0.15), hot = clamp(1 - Math.abs(((time * 2) % 8) - i * 2 - 0.5)) * open;
    const over = 2; pen.card(place, 0.5, 0.62, { hot, wide: 1.2 + hot, over }, 0.95); pen.path(MARKS[i].map(([x, y]) => place([x, y + 0.12, 0.01])), { hot: 1, wide: 2, over: over + 0.1 }); if (i < 2) pen.path(MARKS[i].map(([x, y]) => place([-x + 0.02, y + 0.12, 0.01])), { hot: 1, wide: 2, over: over + 0.1 });
    for (let n = 0; n < 3; n++) pen.line(place([-0.17, -0.08 - n * 0.07, 0.01]), place([-0.17 + [0.3, 0.2, 0.26][(n + i) % 3], -0.08 - n * 0.07, 0.01]), { seen: 0.55, over: over + 0.1 });
  });
}
