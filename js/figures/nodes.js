// A tool around a node graph: a tangle of boxes and wires falls into order behind one panel with a picture and two sliders.
import { at, between, chance, clamp, ease, mix, part, wire } from './pen.js';

const LINKS = [[0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [3, 5], [4, 6], [5, 6], [0, 5]];
const HOME = [[-1.75, 0.35], [-1.75, -0.65], [-0.75, 1.02], [-1.0, -1.0], [0.45, 1.02], [0.35, -1.0], [1.72, 0.2]].map(([x, y]) => [x, y, -0.55]); // around the panel, so that it stays visible behind it
const LOOSE = HOME.map((_, i) => [mix(-1.55, 1.55, chance(i, 21)), mix(-0.85, 0.85, chance(i, 32)), mix(-0.9, 0.6, chance(i, 3))]);
const STEP = 0.0625; // seconds, as everywhere on this page
// Where a slider stands: it waits, then moves to its next place.
const slide = (time, seed) => { const n = Math.floor(time / 2), k = ease(((time / 2) % 1) * 3.2 - 0.3); return mix(0.12 + chance(n, seed) * 0.76, 0.12 + chance(n + 1, seed) * 0.76, k); };

export function nodes(pen, time, done) {
  const k = ease(done * 1.5 - 0.1), front = ease(done * 2.4 - 1.25), dim = mix(1, 0.5, front), box = HOME.map((home, i) => {
    const j = ease(done * 1.7 - i * 0.08), sway = Math.sin(time * 0.7 + i * 2) * 0.03 * (1 - j); return at(between(LOOSE[i], home, j).map((v, n) => v + (n === 1 ? sway : 0)), [(chance(i, 5) - 0.5) * (1 - j), (chance(i, 6) - 0.5) * 1.6 * (1 - j), 0]);
  });
  LINKS.forEach(([a, b], i) => {
    const way = wire(box[a]([0.27, 0.04 - (i % 2) * 0.12]), box[b]([-0.27, 0.06 - (i % 3) * 0.09]), mix(1.5, 0.5, k)); pen.path(way, { seen: 0.6 * dim });
    const run = (time * 0.5 + i * 0.23) % 1.3; if (run < 1.1) pen.path(part(way, run - 0.16, run), { hot: 1, wide: 2, seen: dim });
  });
  box.forEach((place, i) => {
    pen.card(place, 0.54, 0.4, { seen: dim }, 0.95); pen.line(place([-0.27, 0.11, 0.005]), place([0.27, 0.11, 0.005]), { seen: 0.6 * dim });
    for (let n = 0; n < 2 + (i % 2); n++) { pen.line(place([-0.2, 0.03 - n * 0.09, 0.005]), place([-0.2 + 0.2 + chance(i, n) * 0.18, 0.03 - n * 0.09, 0.005]), { seen: 0.5 * dim }); pen.circle(([u, v]) => place([(n % 2 ? 0.27 : -0.27) + u, 0.05 - n * 0.09 + v, 0.005]), 0.025, { hot: 1, seen: dim }, 0, 1, 8); }
  });
  if (front <= 0) return;
  // The panel a designer sees
  const lift = (1 - front) * -0.5, panel = at([-0.12, -0.12 + lift * 0.3, 0.5 + lift]), over = 3, on = over + 1, sun = slide(time, 1), ridge = slide(time + 1, 2), P = 0.02;
  pen.card(panel, 2.5, 1.6, { wide: 1.8, seen: front, over }, 0.96);
  const view = ([u, v]) => panel([-0.42 + u, 0.02 + v, P]), w = 1.42, h = 1.3; pen.card(view, w, h, { seen: 0.8 * front, over: on }, 0);
  // The picture follows the sliders: one moves the sun, the other raises the hills.
  const at0 = (n) => Math.floor(n / STEP) * STEP, x = mix(-0.45, 0.45, sun), y = 0.05 + Math.sin(sun * Math.PI) * 0.3;
  pen.circle(([u, v]) => view([x + u, y + v]), 0.17, { hot: 1, wide: 2, seen: front, over: on }, 0, 1, 26);
  for (let r = 0; r < 5; r++) {
    const points = []; for (let i = 0; i <= 24; i++) { const u = i / 24, a = u * 6.3; points.push(view([(u - 0.5) * w, -0.62 + r * 0.085 + (Math.sin(a + r * 1.7) * 0.5 + 0.5) * ridge * (0.5 - r * 0.045) + Math.sin(a * 2.7 + r) * 0.035 * ridge])); }
    pen.path(points, { seen: mix(1, 0.4, r / 5) * front, grow: front * 1.6 - r * 0.1, over: on });
  }
  [sun, ridge].forEach((v, i) => {
    const place = ([a, b]) => panel([0.78 + a, 0.34 - i * 0.62 + b, P]), knob = mix(-0.3, 0.3, clamp(at0(v * 4) / 4)), move = Math.abs(slide(time + 0.05 + i, i + 1) - v) > 0.002 ? 1 : 0;
    pen.line(place([-0.3, 0.17]), place([-0.3 + (i ? 0.2 : 0.28), 0.17]), { seen: 0.6 * front, over: on }); pen.line(place([-0.3, 0]), place([0.3, 0]), { seen: 0.4 * front, over: on }); pen.line(place([-0.3, 0]), place([knob, 0]), { hot: 1, wide: 2.4, seen: front, over: on });
    pen.circle(([a, b]) => place([knob + a, b]), 0.06 + move * 0.02, { hot: 1, wide: 2, seen: front, over: on }, 0, 1, 16);
  });
}
