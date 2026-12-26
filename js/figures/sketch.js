// Shows a figure on a flat canvas: thin lines in the ink of the page, plates in the colour of the paper.
import { pen } from './pen.js';
import { FIGURES } from './index.js';

const EYE = 6.2; // how far away the viewer stands
export function sketch(canvas, name) {
  const g = canvas.getContext('2d'), tool = pen(), draw = FIGURES[name]; let w = 1, h = 1, dot = 1;
  const colour = ([r, gr, b], a) => `rgba(${r},${gr},${b},${a.toFixed(3)})`;
  return {
    size() { dot = Math.min(devicePixelRatio, 2); w = canvas.clientWidth; h = canvas.clientHeight; if (canvas.width !== Math.round(w * dot) || canvas.height !== Math.round(h * dot)) { canvas.width = Math.round(w * dot); canvas.height = Math.round(h * dot); } },
    // turn and tip: how the visitor's place changes the view; ink, hot, paper: colours as [r, g, b]
    draw(time, done, turn, tip, { ink, hot, paper }, scale = 1) {
      tool.clear(); draw(tool, time, done); if (!w) return;
      const s = Math.min(w / 4.5, h / 2.75) * scale, hair = Math.max(1, Math.min(1.7, s / 78)), [c, d, e, f] = [Math.cos(turn), Math.sin(turn), Math.cos(tip), Math.sin(tip)];
      const see = ([x, y, z]) => { const u = x * c + z * d, v = z * c - x * d, q = y * e - v * f, r = y * f + v * e, k = (EYE / (EYE - r)) * s; return [w / 2 + u * k, h / 2 - q * k, r]; };
      const list = [];
      for (const [corners, warm, seen, over] of tool.plates) { const p = corners.map(see); list.push([p.reduce((sum, q) => sum + q[2], 0) / p.length - 0.012 + over, 0, p, warm, seen, over]); }
      for (const [a, b, warm, wide, seen, over] of tool.lines) { const p = [see(a), see(b)]; list.push([(p[0][2] + p[1][2]) / 2 + 0.012 + over, wide, p, warm, seen, over]); }
      list.sort((a, b) => a[0] - b[0]);
      g.setTransform(dot, 0, 0, dot, 0, 0); g.clearRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round';
      const tone = (warm) => ink.map((v, i) => Math.round(v + (hot[i] - v) * Math.min(1, warm)));
      for (const [order, wide, p, warm, seen, over] of list) {
        g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        if (wide) { g.lineWidth = wide * hair; g.strokeStyle = colour(tone(warm), seen * Math.min(1, Math.max(0.3, 0.86 + (order - over) * 0.24))); g.stroke(); }
        else { g.closePath(); g.fillStyle = colour(paper.map((v, i) => Math.round(v + (hot[i] - v) * warm * 0.16)), seen); g.fill(); }
      }
    },
  };
}
