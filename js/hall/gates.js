// Between two rooms stands a wall with the name of the next one cut out of it. The light of that room comes through the
// letters and falls on the floor. They open when that light goes on and grow bolder with every step, until one walks through
// the stroke of a letter.
import * as T from '../lib/three.module.min.js';
import { gateShader } from './gate-shaders.js';
import { path } from './shaders.js';
import { GAP, H, ROOMS, W } from './plan.js';
import { clamp, smooth } from './walls.js';
import { covers } from './aim.js';
import { field } from './field.js';
import { t, typeface } from '../lang.js';

const UNIT = 72, WEIGHTS = [200, 400, 650, 900], FACE = '"Hanken Grotesk","Noto Sans KR","Noto Sans JP",system-ui,sans-serif', TIGHT = -0.03; // pixels in a unit; letter spacing in ems
const WIDE = 6.8, HIGH = 4.5, RAISE = 0.7, SLICE = 0.2, OPEN = 0.8; // the place for the letters, and how much higher the first name stands, above the cue, in units; the part of a frame that may go into the letters; seconds until they are open

// All ways to set a name in one to three lines: it may be broken at a space, in "LiveBridge" and after a particle.
function settings(name) {
  const parts = name.split(/(?<=[a-z])(?=[A-Z])|(?<=\s)|(?<=での)/), all = [];
  for (let cut = 0; cut < 1 << (parts.length - 1); cut++) { const lines = ['']; parts.forEach((p, i) => { if (i && (cut >> (i - 1)) & 1) lines.push(''); lines[lines.length - 1] += p; }); all.push(lines.map((s) => s.trim())); }
  return all;
}
// The largest setting that fits. Every weight has the letters at the same places, so that they can grow in between.
function* letters(name, raise) {
  const w = W * UNIT, h = H * UNIT, pen = document.createElement('canvas').getContext('2d'), font = (k, size) => `${WEIGHTS[k]} ${size}px ${FACE}`; pen.font = font(3, 100);
  const wide = (s) => [...s].reduce((sum, c) => sum + pen.measureText(c).width / 100 + TIGHT, -TIGHT), m = pen.measureText(/[a-z]/i.test(name) ? 'H' : name), up = m.actualBoundingBoxAscent / 100, tall = up + (m.actualBoundingBoxDescent / 100), lead = tall + 0.2;
  const [size, lines] = settings(name).map((lines) => [Math.min(WIDE / Math.max(...lines.map(wide)), HIGH / ((lines.length - 1) * lead + tall)) * UNIT, lines]).reduce((a, b) => (b[0] > a[0] ? b : a));
  const x0 = (w - Math.max(...lines.map(wide)) * size) / 2, y0 = (h - ((lines.length - 1) * lead + tall) * size) / 2 - raise * UNIT;
  return yield* field(w, h, UNIT, (g, k) => lines.forEach((s, i) => { let x = x0; for (const c of s) { pen.font = font(3, size); const own = pen.measureText(c).width; g.font = font(k, size); g.fillText(c, x + (own - g.measureText(c).width) / 2, y0 + (up + i * lead) * size); x += own + TIGHT * size; } }));
}
// Where one walks through: deep inside a stroke, and near the middle of the wall
function way(data, out) {
  let best = -9; const w = W * UNIT, h = H * UNIT;
  for (let j = 0; j < h; j += 3) for (let i = 0; i < w; i += 3) { const f = T.DataUtils.fromHalfFloat(data[(j * w + i) * 4 + 3]); if (f <= 0) continue; const x = i / UNIT - W / 2, y = j / UNIT - H / 2, k = Math.min(f, 0.6) - 0.06 * Math.hypot(x, y); if (k > best) { best = k; out.set(x, y); } }
  return out;
}

export function hallGates(hall, eye) {
  const { U, rooms, beam } = hall, sheet = new T.PlaneGeometry(W, H), broad = new T.PlaneGeometry(W * 6, H * 6), a = new T.Vector3(), queue = [], blank = new T.DataTexture(new Uint16Array(4).fill(T.DataUtils.toHalfFloat(-9)), 1, 1, T.RGBAFormat, T.HalfFloatType); blank.needsUpdate = true; let ahead = null, over = false;
  const list = ROOMS.slice(1).map(({ name, from, hue }, i) => {
    const own = { map: { value: blank }, grow: { value: 0 }, zoom: { value: new T.Vector3(0, 0, 1) }, glare: { value: 1 }, on: { value: 0 }, seen: { value: 1 }, hue: { value: new T.Color(hue) }, eye: { value: eye } };
    const put = (defines, extra) => { const m = new T.Mesh(ROOMS[i].bare ? broad : sheet, new T.ShaderMaterial({ ...gateShader, defines, side: T.DoubleSide, uniforms: { ...U, ...own }, ...extra })); m.position.z = -from; m.frustumCulled = m.visible = false; m.updateMatrixWorld(); hall.group.add(m); return m; };
    // The wall covers what is behind it (all around, where the room before it has no walls), its edges are smoothed by coverage; the light in the letters lies over it.
    const wall = put({ WALL: 1 }, { alphaToCoverage: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.ZeroFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor });
    wall.renderOrder = -1; // drawn first, so that nothing is worked out behind it
    return { i: i + 1, name, s: from, own, wall, air: put({}, { transparent: true, depthWrite: false }), way: new T.Vector2(), bold: 0, open: 0 };
  });
  function work() { // the next portion of a name that is not there yet
    const g = queue[0], { done, value } = g.work.next(); if (!done) return; queue.shift(); if (g.own.map.value !== blank) g.own.map.value.dispose(); if (g.fresh) g.open = 0; way(value, g.way);
    const map = g.own.map.value = new T.DataTexture(value, W * UNIT, H * UNIT, T.RGBAFormat, T.HalfFloatType); map.minFilter = map.magFilter = T.LinearFilter; map.needsUpdate = true;
  }
  function cut(late) { for (const g of list) { const text = t(g.name); g.fresh = g.text !== text; if (!g.fresh && !late) continue; g.text = text; g.work = letters(text, g.i === 1 ? RAISE : 0); if (!queue.includes(g)) queue.push(g); } }
  return {
    // In the language of the page: at once, and again if its typeface comes later.
    speak() { const all = list.map((g) => t(g.name)).join(''); let early = true; typeface(all).then(() => cut()); setTimeout(() => { early = false; }, 900); typeface(all, 0).then(() => { if (!early) cut(true); }); },
    get limit() { return ahead?.s ?? 999; }, // nothing behind this wall can be reached
    // Which wall is at x, y (-1..1)? Its room is counted like the sections of the page.
    pick(cam, x, y) { return ahead && ahead.own.on.value > 0.5 && ahead.s - -U.camZ.value > 2 && covers(cam, (u, w, out) => path(u * W, w * H, -ahead.s, out), x, y) ? ahead.i : 0; },
    hover(yes) { over = yes; },
    // The place of the cue, in pixels: below the first name, or in a low window beside its wall, clear of the headline
    foot(cam) { const low = innerHeight <= 520 && innerWidth > innerHeight; path(low ? 6.4 : 0.35, low ? 0.4 : -1.75, -list[0].s, a).project(cam); return [((a.x + 1) * innerWidth) / 2, ((1 - a.y) * innerHeight) / 2]; },
    // read: how clearly the text of a job, or a word off its wall, can be read. The wall behind it waits.
    update(dt, read, still) {
      const here = -U.camZ.value, end = performance.now() + Math.max(4, dt * 1000 * SLICE); queue.sort((p, q) => Math.abs(p.s - here) - Math.abs(q.s - here)); while (queue.length && performance.now() < end) work();
      ahead = null; beam.on.value = 0;
      for (const g of list) {
        const { own } = g, d = g.s - here; g.wall.visible = g.air.visible = d > 0.05 && d < 46; if (d <= 0.05) { g.open = 1; continue; } ahead ??= g;
        g.bold += ((over && g === ahead ? 1 : 0) - g.bold) * (still ? 1 : 1 - Math.exp(-dt * 10)); if (!g.wall.visible) continue;
        own.glare.value = smooth((d - 4.2) / 11); own.seen.value = 1 - read; own.on.value = rooms.light(g.s + 0.3) * (1 - read);
        g.open = own.map.value === blank || own.on.value < 0.3 ? Math.max(0, g.open - dt * 4) : still ? 1 : Math.min(1, g.open + dt / OPEN);
        const shut = (1 - g.open) ** 3; own.grow.value = Math.min(3, 3 * smooth((15 - d) / 10.4) + g.bold * 0.8) * (1 - shut) - shut;
        // Close by, the stroke in the way opens and comes to where one walks.
        const open = 1 + 11 * clamp((4.5 - d) / 4.2) ** 2.4, aside = 1 - smooth((open - 1) / 4); own.zoom.value.set(g.way.x * (1 - aside / open), g.way.y * (1 - aside / open), open);
        if (g === ahead) { beam.word.value = own.map.value; beam.shape.value.set(g.s, own.grow.value, d < GAP + 22 ? 1 : 0); beam.zoom.value.copy(own.zoom.value); beam.shine.value.copy(own.hue.value); beam.on.value = own.on.value; }
      }
    },
  };
}
