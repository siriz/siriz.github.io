// One sheet with everything that is stamped: each letter in three weights, and each mouth twice, as the engine moved it and as VIA did.
import * as T from '../../lib/three.module.min.js';

const FACES = { en: '', ja: '"Noto Sans JP",', ko: '"Noto Sans KR",' }, WEIGHTS = [200, 500, 800], SIDE = 2560;

// A mouth from four values of the face: jaw open, lips together, lips rounded, corners pulled. Drawn around 0,0; 1 is a relaxed mouth's width.
function mouth(g, [jaw, shut, round, wide], own) {
  const w = 0.5 * (1 + 0.3 * wide - 0.46 * round), open = 1.15 * jaw * (1 - shut) * (1 - 0.2 * round), up = (0.13 + 0.05 * round) * (1 - 0.3 * shut), low = (0.17 + 0.05 * round) * (1 - 0.3 * shut), top = -open * 0.4, foot = open * 0.6;
  const outer = new Path2D(), inner = new Path2D();
  outer.moveTo(-w, 0); outer.bezierCurveTo(-w * 0.72, top * 0.6 - up * 0.5, -w * 0.42, top - up * 1.12, -w * 0.2, top - up * 1.08); outer.quadraticCurveTo(-w * 0.08, top - up * 1.02, 0, top - up * 0.8);
  outer.quadraticCurveTo(w * 0.08, top - up * 1.02, w * 0.2, top - up * 1.08); outer.bezierCurveTo(w * 0.42, top - up * 1.12, w * 0.72, top * 0.6 - up * 0.5, w, 0); outer.bezierCurveTo(w * 0.7, foot * 0.8 + low * 0.7, w * 0.34, foot + low, 0, foot + low); outer.bezierCurveTo(-w * 0.34, foot + low, -w * 0.7, foot * 0.8 + low * 0.7, -w, 0); outer.closePath();
  const i = w * 0.84; inner.moveTo(-i, 0); inner.bezierCurveTo(-i * 0.6, top * 0.95, -i * 0.3, top, 0, top * 0.94); inner.bezierCurveTo(i * 0.3, top, i * 0.6, top * 0.95, i, 0); inner.bezierCurveTo(i * 0.6, foot * 0.95, i * 0.3, foot, 0, foot); inner.bezierCurveTo(-i * 0.3, foot, -i * 0.6, foot * 0.95, -i, 0); inner.closePath();
  g.lineJoin = g.lineCap = 'round';
  if (own) { g.lineWidth = 0.05; g.stroke(outer); if (open > 0.02) g.fill(inner); g.lineWidth = 0.04; g.stroke(inner); } else { g.lineCap = 'butt'; g.setLineDash([0.05, 0.035]); g.lineWidth = 0.032; g.stroke(outer); g.stroke(inner); g.setLineDash([]); }
}

export function sheet(text, shapes, language, small) {
  const letters = [...new Set(text)].filter((c) => c.trim()), C = small ? 112 : 160, F = C * 0.7, M = small ? [140, 112] : [200, 160], face = `"Hanken Grotesk",${FACES[language]}system-ui,sans-serif`;
  const across = Math.floor(SIDE / C), rows = Math.ceil((letters.length * 3) / across), over = Math.floor(SIDE / M[0]), canvas = Object.assign(document.createElement('canvas'), { width: SIDE, height: rows * C + Math.ceil((shapes.length * 2) / over) * M[1] });
  const g = canvas.getContext('2d'), wide = new Map(), cells = new Map(), W = canvas.width, H = canvas.height; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.fillStyle = g.strokeStyle = '#fff'; g.textAlign = 'center';
  letters.forEach((c, i) => WEIGHTS.forEach((weight, k) => {
    const n = i * 3 + k, x = (n % across) * C, y = Math.floor(n / across) * C; g.font = `${weight} ${F}px ${face}`; g.fillText(c, x + C / 2, y + C * 0.74); wide.set(c + k, g.measureText(c).width / F); cells.set(c + k, [x / W, y / H, C / W, C / H]);
  }));
  const mouths = shapes.map(([, , , , engine, own], i) => [engine, own].map((v, k) => {
    const n = i * 2 + k, x = (n % over) * M[0], y = rows * C + Math.floor(n / over) * M[1]; g.save(); g.translate(x + M[0] / 2, y + M[1] * 0.42); g.scale(M[0] * 0.68, M[0] * 0.68); mouth(g, v, k); g.restore(); return [x / W, y / H, M[0] / W, M[1] / H];
  }));
  const map = new T.CanvasTexture(canvas); map.format = T.RedFormat; map.flipY = false; map.anisotropy = 8;
  return {
    map, canvas, mouths, MOUTH: [1 / 0.68, M[1] / M[0] / 0.68, (0.5 - 0.42) * (M[1] / M[0] / 0.68)], // size of a mouth's cell for a mouth 1 wide, and how far its middle lies below the cell's
    wide: (c, k = 0) => (c.trim() ? wide.get(c + k) ?? 0.5 : 0.26),
    // A letter by its middle and its baseline
    put(pen, c, k, x, y, z, size, seen, hot) { const cell = cells.get(c + k); if (cell) pen.stamp(cell, x, y + (0.24 / 0.7) * size, z, size / 0.7, size / 0.7, seen, hot); },
  };
}
