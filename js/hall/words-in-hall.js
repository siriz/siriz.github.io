// Words on the walls: the skills, as posters on all four faces.
import * as T from '../lib/three.module.min.js';
import { path, wordShader } from './shaders.js';
import { extent, hang } from './walls.js';
import { clear, covers } from './aim.js';
import { POSTERS } from './plan.js';

const DOTS = innerWidth < 760 ? 64 : 112, SPEED = 8; // pixels for one unit of wall; half a square in 62.5 ms, in units per second
const FACE = '"Hanken Grotesk",system-ui,sans-serif', BOLD = `800 100px ${FACE}`, LIGHT = `200 100px ${FACE}`;

// Splits words into rows of about the same length.
function balance(items, rows) {
  const total = items.reduce((sum, [w]) => sum + w.length + 1, 0), list = Array.from({ length: rows }, () => []); let run = 0;
  for (const item of items) { const { length } = item[0]; list[Math.min(rows - 1, Math.floor(((run + length / 2) / total) * rows))].push(item); run += length + 1; }
  return list.filter((row) => row.length);
}
// Every row is as wide as the wall. A bold word was used in a work of this site and can be pressed: its place is written down
// in `marks`. On the floor and the ceiling the far rows are taller, like signs on a road.
function print(g, w, h, { items, rows, place: [face] }, marks) {
  const lines = balance(items, rows), far = (r) => 1 + 0.45 * (face === 'F' ? lines.length - 1 - r : face === 'C' ? r : 0);
  const set = lines.map((words, r) => {
    const parts = words.map(([word, ...made], i) => { const bold = made.length > 0, next = words[i + 1]; g.font = bold ? BOLD : LIGHT; return { word, bold, font: g.font, wide: g.measureText(word).width, gap: next ? (next.length > 1 === bold ? 56 : 34) : 0 }; }); // two of the same weight stand further apart
    const scale = w / parts.reduce((sum, p) => sum + p.wide + p.gap, 0); return { parts, scale, high: scale * far(r) };
  });
  const stretch = h / set.reduce((sum, row) => sum + 92 * row.high, 0); let y = 0;
  for (const { parts, scale, high: natural } of set) {
    let x = 0; const high = natural * stretch; y += 92 * high;
    for (const { word, bold, font, wide, gap } of parts) {
      const base = y - 14 * high; g.font = font; g.setTransform(scale, 0, 0, high, x, base); g.fillText(word, 0, 0);
      if (bold) marks.push({ name: word, x: x / w, w: (wide * scale) / w, y: (base - 71 * high) / h, h: (71 * high) / h }); x += (wide + gap) * scale;
    }
  }
}
export function hallWords(hall, renderer) {
  const { U } = hall, a = new T.Vector3(); let over = null, out = null; // the word under the pointer, and the one that has come off its wall
  const words = POSTERS.map((poster) => {
    const { place, hue } = poster, [w, h] = extent(place), own = { map: { value: null }, hue: { value: new T.Color(hue) }, front: { value: -1 }, mine: { value: new T.Vector4(2, 2, 2, 2) }, grip: { value: new T.Vector3() } };
    const mesh = hang(new T.Mesh(new T.PlaneGeometry(w, h, 26, 26), new T.ShaderMaterial({ ...wordShader, side: T.DoubleSide, transparent: true, depthWrite: false, uniforms: { ...U, ...own } })), place, 0.02);
    mesh.visible = false; hall.group.add(mesh); return { poster, mesh, own, w, h, from: place[1], to: place[2], marks: [] };
  });

  function paint(item) {
    const canvas = document.createElement('canvas'), dots = Math.min(DOTS, 4096 / Math.max(item.w, item.h)); canvas.width = Math.round(item.w * dots); canvas.height = Math.round(item.h * dots);
    const g = canvas.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, canvas.width, canvas.height); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
    item.marks = []; print(g, canvas.width, canvas.height, item.poster, item.marks);
    const map = new T.CanvasTexture(canvas); map.anisotropy = renderer.capabilities.getMaxAnisotropy(); item.own.map.value?.dispose(); item.own.map.value = map;
  }
  // A point of a word in the hall, from -.5 to .5 of its capitals
  const spot = ({ w, h, mesh }, mark) => (u, v, to) => { to.set((mark.x + (u + 0.5) * mark.w - 0.5) * w, (0.5 - mark.y - (0.5 - v) * mark.h) * h, 0).applyMatrix4(mesh.matrixWorld); return path(to.x, to.y, to.z, to); };
  const find = (name) => { for (const item of words) { const mark = item.marks.find((m) => m.name === name); if (mark) return [item, mark]; } return null; };

  return {
    // Which bold word is at x, y (-1..1)?
    pick(cam, x, y) {
      for (const item of words) if (item.mesh.visible && item.own.front.value > item.from && hall.rooms.light(item.from) > 0.5) for (const mark of item.marks) { const at = spot(item, mark); if (covers(cam, at, x, y) && clear(cam, at(0, 0, a))) return mark.name; }
      return null;
    },
    // The four corners of a word on the screen, clockwise from the upper left, in pixels
    corners(name, cam) {
      const found = find(name); if (!found?.[0].mesh.visible) return null; const at = spot(...found);
      return [[-0.5, 0.5], [0.5, 0.5], [0.5, -0.5], [-0.5, -0.5]].map(([u, v]) => { at(u, v, a).project(cam); return { x: ((a.x + 1) * innerWidth) / 2, y: ((1 - a.y) * innerHeight) / 2 }; });
    },
    hover(name) { over = name; },
    take(name) { out = name; },
    // The typeface must be there first. Until then the walls stay empty.
    ready() { words.forEach(paint); },
    update(dt, still) {
      const here = -U.camZ.value, mark = find(out ?? over), k = still ? 1 : 1 - Math.exp(-dt * 9);
      for (const w of words) { // the word in question stands out, the others step back
        const mine = mark?.[0] === w, m = mark?.[1], g = w.own.grip.value; if (mine) w.own.mine.value.set(m.x - 0.01, 1 - m.y - m.h * 1.4, m.x + m.w + 0.01, 1 - m.y + m.h * 0.3);
        g.x += ((mine && !out ? 1 : 0) - g.x) * k; g.y += ((mark ? 0.6 : 0) - g.y) * k; g.z = mine && out ? 1 : 0;
        w.mesh.visible = !!w.own.map.value && w.to > here - 1 && w.from < here + 34; if (!w.mesh.visible) { w.own.front.value = -1; continue; }
        // The light runs along the wall when the visitor is close.
        w.own.front.value = w.from - here >= 7.5 ? -1 : still ? w.to : Math.max(w.from, w.own.front.value) + dt * SPEED * 2;
      }
    },
  };
}
