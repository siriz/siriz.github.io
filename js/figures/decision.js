// A decision-support assistant: loose notes line up, are read by one core, and leave as three options, of which one is taken.
import { at, between, chance, clamp, ease, mix, out, part, wire } from './pen.js';

const NOTES = 12, TURN = 4; // seconds until the next question
const loose = Array.from({ length: NOTES }, (_, i) => ({ p: [mix(-1.9, 1.7, chance(i, 1)), mix(-1, 1, chance(i, 2)), mix(-0.9, 0.7, chance(i, 3))], r: [mix(-0.9, 0.9, chance(i, 4)), mix(-1.2, 1.2, chance(i, 5)), mix(-0.7, 0.7, chance(i, 6))] }));

export function decision(pen, time, done) {
  const round = Math.floor(time / TURN), now = (time / TURN) % 1, pick = [1, 0, 2, 1, 2, 0][round % 6], core = [0.1, 0, 0];
  for (let i = 0; i < NOTES; i++) {
    const k = ease(done * 1.5 - (i / NOTES) * 0.5), column = i % 2, row = i >> 1, home = [-1.72 + column * 0.46, 0.83 - row * 0.33, column ? 0.12 : -0.12], drift = Math.sin(time * 0.9 + i * 1.7) * 0.02;
    const p = between(loose[i].p, home, k), place = at([p[0], p[1] + drift, p[2]], loose[i].r.map((v) => v * (1 - k)));
    const read = clamp(1 - Math.abs(now * 2.2 - 0.1 - i * 0.05) * 6) * done; // one after another is read
    pen.card(place, 0.36, 0.23, { hot: read, seen: 0.9 });
    for (const [n, long] of [[0, 0.24], [1, 0.17], [2, 0.21]]) pen.line(place([-0.12, 0.06 - n * 0.06, 0.005]), place([-0.12 + long * mix(0.7, 1, chance(i, n + 9)), 0.06 - n * 0.06, 0.005]), { seen: 0.55, hot: read });
    const way = wire(place([0.18, 0]), [core[0] - 0.36, home[1] * 0.12, 0], 0.55), grow = ease(done * 2 - 1);
    pen.path(way, { seen: 0.42, grow });
    const run = now * 2.2 - 0.1 - i * 0.05; if (done > 0.9 && run > 0 && run < 1) pen.path(part(way, run - 0.22, run), { hot: 1, wide: 2 });
  }
  // The core: three rings that turn into each other
  const wake = ease(done * 2 - 0.7), busy = clamp(1 - Math.abs(now - 0.45) * 3.2);
  for (let i = 0; i < 3; i++) pen.circle(at(core, [time * 0.7 + i * 1.05, time * 0.45 + i * 2.1, i]), 0.34, { hot: 0.35 + busy * 0.65, wide: 1.3 + busy * 0.7, grow: wake }, 0, 1, 30);
  pen.circle(at(core), 0.12 + busy * 0.03, { hot: 1, wide: 2, seen: wake });
  // The options and how strongly each is supported
  for (let i = 0; i < 3; i++) {
    const y = 0.68 - i * 0.68, k = ease(done * 2.2 - 1.05 - i * 0.12), take = i === pick ? clamp((now - 0.52) * 9) * clamp((1 - now) * 14) : 0, place = at([1.52 + (1 - k) * 0.5, y, 0.1 + take * 0.12]);
    const way = wire([core[0] + 0.37, y * 0.12, 0], place([-0.36, 0]), 0.5), run = (now - 0.42) * 6;
    pen.path(way, { seen: 0.45 * k, grow: k }); if (take) pen.path(way, { hot: 1, wide: 2.2, grow: clamp(run) });
    pen.card(place, 0.72, 0.46, { hot: take, wide: 1 + take, seen: k });
    const full = out((now - 0.4) * 5), was = 0.2 + chance(round * 3 + i, 1) * 0.3, long = mix(was, i === pick ? 0.56 : was * 0.8, full);
    pen.line(place([-0.28, -0.12, 0.01]), place([0.28, -0.12, 0.01]), { seen: 0.25 * k }); pen.line(place([-0.28, -0.12, 0.01]), place([-0.28 + long, -0.12, 0.01]), { hot: take, wide: 2.4, seen: k });
    for (const [n, w] of [[0, 0.34], [1, 0.24]]) pen.line(place([-0.28, 0.12 - n * 0.09, 0.01]), place([-0.28 + w, 0.12 - n * 0.09, 0.01]), { seen: 0.6 * k, hot: take });
    if (take) pen.path([place([0.14, 0.08, 0.02]), place([0.19, 0.03, 0.02]), place([0.29, 0.15, 0.02])], { hot: 1, wide: 2.6, grow: (now - 0.58) * 7 });
  }
}
