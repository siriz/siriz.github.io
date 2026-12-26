// Where things are: the way the camera takes, the photos' frames, the rings on the ground. Metres, z is up, the truck starts at 0, 0.
const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); }, mix = (a, b, x) => a + (b - a) * x;
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };

export function lookAt(eye, target) {
  const z = unit(sub(eye, target)), x = unit(cross([0, 0, 1], z)), y = cross(z, x);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
}

export function perspective(tan, aspect, near = 0.3, far = 400) {
  return [1 / (tan * aspect), 0, 0, 0, 0, 1 / tan, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0];
}

// From above, turning slowly around the photos, down to the place behind the truck where the 3D view begins.
export function path({ chase, car, move }, { done, since, gone, lean, tan, aspect }) {
  const reach = 9, [bx, by, bz] = chase.back, end = chase.at.map((v, i) => v - chase.back[i] * reach), turnEnd = Math.atan2(by, bx), riseEnd = Math.asin(bz);
  const down = ease((done - 0.22) / 0.78), from = [car[0] * 1.3, car[1] * 1.3, 1.1], idle = (1 - down) * (0.62 - 0.14 * Math.min(since, 60) * 0.12 + 0.05 * Math.sin(since * 0.35) - 0.16 * lean[0]);
  const wide = Math.max(15, 7.4 / (tan * aspect)), length = mix(wide, reach, down), rise = mix(0.66 + 0.09 * lean[1], riseEnd, down), turn = turnEnd + idle;
  const target = from.map((v, i) => mix(v, end[i], down) + move[i] * gone), flat = Math.cos(rise) * length;
  return { target, eye: [target[0] + Math.cos(turn) * flat, target[1] + Math.sin(turn) * flat, target[2] + Math.sin(rise) * length] };
}

// The rays from each lens to its photo, and the photo's edge.
export function* frames(cams, shell, spread, shown, light) {
  if (light < 0.005) return;
  for (const [i, { at, turn, lens }] of cams.entries()) {
    const d = shell * shown[i], small = mix(0.82, 1, spread) * 0.5 + 0.004, corner = (u, v) => { const x = (0.5 + u * small - lens[2]) / lens[0] * d, y = (0.5 + v * small - lens[3]) / lens[1] * d; return at.map((p, k) => p + turn[k] * x + turn[k + 3] * y + turn[k + 6] * d); };
    const c = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)], a = light * shown[i];
    for (let k = 0; k < 4; k++) { yield* [...at, 0]; yield* [...c[k], a * 0.55]; yield* [...c[k], a]; yield* [...c[(k + 1) % 4], a]; }
  }
}

// Rings of 5, 10, 20 and 40 metres, and the one the photos have reached.
export function* rings(shell, done, light) {
  const edge = 0.55 * light * (1 - ease((done - 0.55) / 0.45)), all = [[5, 0.10], [10, 0.09], [20, 0.07], [40, 0.05]].map(([r, a]) => [r, a * light]); all.push([shell, edge]);
  for (const [r, a] of all) for (let i = 0; i < 128; i++) for (const k of [i, i + 1]) yield* [Math.cos(k / 64 * Math.PI) * r, Math.sin(k / 64 * Math.PI) * r, 0.03, a];
}
