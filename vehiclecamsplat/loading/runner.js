// The clock of the loading view. It runs in a worker where the browser can, so that it keeps moving while the page is busy building the 3D view.
import { View } from './view.js';
import { scenes, body } from './scenes.js';

const frame = globalThis.requestAnimationFrame?.bind(globalThis) ?? ((f) => setTimeout(() => f(performance.now()), 16));
export function run(canvas, say) {
  const view = new View(canvas), slow = []; let size = [1, 1, 1], want = 0, done = 0, start = 0, last = 0, drawn = 0, ring = 0, gone = 0, on = true, lean = [0, 0], tilt = [0, 0];

  function tick(now) {
    if (!on) return;
    if (view.busy && now - last * 1000 < 2000) return frame(tick);
    const time = now / 1000, real = time - (last || time), dt = Math.min(0.1, real), since = time - (start ||= time); last = time;
    // Follows the download, never faster than a second and a half for all of it; once the 3D view is there, it hurries to the end.
    const gap = Math.max(0, want - done); done += gone ? (1 - done) * (1 - Math.exp(-dt * 7)) : Math.min(gap * (1 - Math.exp(-real * 3.4)), real / 1.5); if (want >= 1 && done > 0.9985) done = 1;
    if (gone) gone += dt;
    ring = since < 1.5 ? 0 : ring + dt / 2.3; const reach = 4 * Math.exp(done * Math.log(76 / 4)) * 1.04, part = ring % 1;
    tilt = tilt.map((v, i) => v + (lean[i] - v) * (1 - Math.exp(-dt * 4)));
    view.draw({ since, done, gone, lean: tilt, wave: ring && !gone ? 2 + part * part * (Math.min(reach, 62) + 4) : -99 });
    // A computer without a graphics card draws a quarter of the points, at one pixel per point of the page.
    if (view.coarse === 1 && since > 0.4 && want < 1) { slow.push(dt); if (slow.length === 15) { if (slow.sort((a, b) => a - b)[7] > 0.055) { view.coarse = 2; view.size(size[0], size[1], 1); } slow.length = 0; } }
    if (++drawn === 2) say({ first: true }); // the first picture has reached the screen
    if (view.coarse > 1) setTimeout(() => frame(tick), 60); else frame(tick);
  }

  return function hear(m) {
    if (m.size) { size = m.size; view.size(size[0], size[1], view.coarse > 1 ? 1 : size[2]); }
    if (m.lean) lean = m.lean;
    if (m.want !== undefined) want = m.want;
    if (m.gone && !gone) gone = 0.001;
    if (m.stop) { on = false; view.close(); }
    if (m.pictures) { view.show(scenes[m.scene], body, m.pictures); frame(tick); }
  };
}
