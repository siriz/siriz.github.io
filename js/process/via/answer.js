// The question and the answer as it arrives: piece by piece, with a hidden tag for the expression and, in Japanese, readings for the lips.
// Later the letters leave the block of text and fly to their moments in the score.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, soft = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const BLOCK = { left: -6, wide: 12, size: 0.74, line: 1.22, top: 0.55 };

// Sets characters in lines no wider than asked for. Japanese may break anywhere but before a mark; the others break at spaces.
function set(chars, width, size, measure, free) {
  const lines = [[]]; let x = 0, word = [], run = 0;
  const flush = () => { if (x + run > width && lines.at(-1).length) { lines.push([]); x = 0; } for (const c of word) { c.x = x + c.w / 2; c.line = lines.length - 1; x += c.w; lines.at(-1).push(c); } word = []; run = 0; };
  chars.forEach((c, i) => { c.w = measure(c.c, c) * size; word.push(c); run += c.w; const next = chars[i + 1]?.c; if (c.c === ' ' || !next || (free && !'、。？》'.includes(next) && c.c !== '《')) flush(); });
  return lines.length;
}

export function answer(turn, sheet, lang) {
  const all = []; let mode = 0, n = 0;
  turn.pieces.forEach(([t, text], piece) => [...text].forEach((c, i) => {
    if (c === '[') mode = 1; else if (c === '《') mode = 2;
    const item = { c, t, piece, first: !i, kind: mode }; if (!mode && (n || c.trim())) item.of = n++; all.push(item); if (c === ']' || c === '》') mode = 0;
  }));
  const free = lang === 'ja', bold = (c) => (c.kind === 1 ? 1 : 0), small = (c) => (c.kind === 2 ? 0.62 : 1), wide = (ch, c) => sheet.wide(ch, bold(c)) * small(c);
  const full = all.map((c) => ({ ...c })), lines = set(full, BLOCK.wide, BLOCK.size, wide, free), spoken = all.filter((c) => c.of !== undefined).map((c) => ({ ...c })), clean = set(spoken, BLOCK.wide, BLOCK.size, wide, free);
  const query = [...turn.question].map((c) => ({ c })), asked = set(query, 7.6, 0.44, (c) => sheet.wide(c, 1), free), first = turn.pieces[0][0], last = turn.pieces.at(-1)[0];
  const right = Math.max(...query.map((c) => c.x + c.w / 2)), rows = Math.max(lines, clean);
  const y = (line, count) => BLOCK.top + ((rows - 3) * BLOCK.line) / 2 - line * BLOCK.line;

  return {
    all, full, spoken, lines, rows,
    // Where a letter of the finished sentence stands in the block of text
    home: (i) => ({ x: BLOCK.left + spoken[i].x, y: y(spoken[i].line), size: BLOCK.size }),
    // typed: how much of the question is written, come: the moment up to which pieces have arrived, tidy: 0..1 the hidden parts leave
    draw(pen, { typed, come, tidy, seen, face, big = 1 }) {
      if (seen < 0.004) return;
      const w = right + 0.7, h = asked * 0.62 + 0.42, x0 = BLOCK.left + BLOCK.wide - w, y0 = y(0) + 1.75 + h, r = 0.26, count = Math.round(query.length * typed), show = seen * soft(typed * 12);
      const corner = (cx, cy, from) => Array.from({ length: 5 }, (_, i) => { const a = from + (i / 4) * (Math.PI / 2); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0]; });
      const ring = [...corner(x0 + w - r, y0 - r, 0), ...corner(x0 + r, y0 - r, Math.PI / 2), ...corner(x0 + r, y0 - h + r, Math.PI), [x0 + w, y0 - h, 0]];
      ring.forEach((p, i) => pen.stroke(p, ring[(i + 1) % ring.length], { wide: 1.5, seen: show * 0.8 }));
      query.forEach((c, i) => { if (i < count) sheet.put(pen, c.c, 1, x0 + 0.35 + c.x, y0 - 0.57 - c.line * 0.62, 0, 0.44, seen, 0); });
      const end = query[Math.min(query.length, count + 1) - 1]; if (typed < 0.999 && typed > 0) pen.stroke([x0 + 0.35 + end.x - end.w / 2, y0 - 0.68 - end.line * 0.62, 0], [x0 + 0.35 + end.x - end.w / 2, y0 - 0.2 - end.line * 0.62, 0], { wide: 2, seen });
      let label = { line: -1, x: 0 };
      full.forEach((c, i) => {
        const age = (come - c.t) / 0.045, here = soft(age), from = c.of === undefined ? null : spoken[c.of]; if (!here || !c.c.trim()) return;
        const drop = 1 - (1 - clamp(age)) ** 3; let x = BLOCK.left + c.x, yy = y(c.line), z = (1 - drop) * 3.2, size = BLOCK.size * small(c), a = seen * here, hot = c.kind === 1 ? 1 : 0;
        if (from) { x = mix(x, BLOCK.left + from.x, tidy); yy = mix(yy, y(from.line), tidy); }
        else if (c.kind === 1) { const k = soft(tidy * 1.5 - 0.5 * (i / 12)); x = mix(x, face[0] + (c.x - 2) * 0.62, k); yy = mix(yy, face[1], k); z = mix(z, face[2], k) + Math.sin(k * Math.PI) * 1.4; size = mix(size, size * 0.62, k); }
        else { yy += tidy * 0.5; a *= 1 - 0.55 * tidy; size *= 1 - 0.25 * tidy; a *= 1 - soft(tidy * 1.6 - 0.6); }
        sheet.put(pen, c.c, c.kind === 1 ? 1 : 0, x, yy, z, size, a * (c.kind === 2 ? 0.7 : 1), hot);
        // the first letter of a piece brings the time at which it arrived, where there is room for it
        if (!c.first) return; pen.stroke([x - c.w / 2 - 0.02, yy + 0.84, z], [x - c.w / 2 - 0.02, yy - 0.04, z], { wide: 1, seen: a * 0.4 * (1 - tidy) });
        if (label.line === c.line && c.x - label.x < 0.66 * big) return; label = c;
        [...c.t.toFixed(2)].forEach((d, j) => sheet.put(pen, d, 1, x - c.w / 2 + (0.07 + j * 0.145 - (j > 1 ? 0.07 : 0)) * big, yy + 0.68, z, 0.23 * big, a * 0.62 * (1 - tidy), 0));
      });
    },
    first, last,
  };
}
