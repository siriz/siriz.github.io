// The answer as a score: every word stands at the moment it is spoken and is as large as it is long; below it run the voice and the mouths.
export const UNIT = 4; // one second is four units wide
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, soft = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const SMALL = 0.27, LARGE = 0.86;

export function score(turn, sheet) {
  const letters = turn.letters.map(([c, start, end], i) => ({ c, i, start, end, mid: (start + end) / 2 })), words = [];
  // Words: up to a space, or in Japanese the groups given with the recording.
  let k = 0; const groups = turn.groups ?? letters.map((l) => l.c).join('').split(/(?<= )/).map((w) => [...w].length);
  for (const n of groups) { words.push(letters.slice(k, k + n)); k += n; }
  let end = -Infinity, space = 0; // a word that is said very fast is wider than its time: the next one moves on a little
  for (const word of words) {
    const from = word[0].start, seen = word.filter((l) => l.c.trim()), to = seen.at(-1).end, natural = seen.reduce((sum, l) => sum + sheet.wide(l.c, 1), 0), size = clamp(((to - from) * UNIT) / natural, SMALL, LARGE); let x = Math.max(0, end + space - from * UNIT);
    for (const l of word) { const w = sheet.wide(l.c, 1) * size; Object.assign(l, { from, off: x + w / 2, size }); x += w; if (l.c.trim()) end = from * UNIT + x; }
    space = word.at(-1).c.trim() ? 0 : 0.11;
  }
  // Mouths, and for a closed one the letter that asks for it
  const near = (m, list) => list.reduce((a, l) => (Math.abs(l.mid - m.mid) < Math.abs(a.mid - m.mid) ? l : a));
  const shapes = turn.shapes.map(([from, to, shut, c, engine, own], i) => { const m = { i, shut, from, to, mid: (from + to) / 2, engine: engine[1], own: own[1], size: clamp((to - from) * UNIT * 1.15, 0.42, 0.92) }, same = letters.filter((l) => l.c === c); if (shut) m.of = near(m, same.length ? same : letters); return m; });
  const shut = shapes.filter((m) => m.shut); for (const m of shut) m.of.shut = m;

  return {
    letters, shapes, shut, words,
    // at: { x, y, z, k: size of the whole, mid: the moment that stands at x, pace: units for a second, exact: 0..1 letters leave their word for their own moment }
    // span: [from, to, how softly it ends, how much later each row of mouths begins], what is drawn from left to right.
    // rows: height and strength of each row. now: the moment that is heard. mark: 0..1 how far the closed lips are pointed out.
    x(l, at) { const pace = at.pace ?? UNIT; return at.x + mix((l.from - at.mid) * pace + l.off, ((l.shut?.mid ?? l.mid) - at.mid) * pace, at.exact ?? 0) * at.k; }, // a letter that closes the lips stands where they close
    draw(pen, at, rows, now, mark = 0, big = 1) {
      const k = at.k, pace = (at.pace ?? UNIT) * k, px = (t) => at.x + (t - at.mid) * pace, py = (y) => at.y + y * k, past = rows.past ?? 0.55, other = 1 - 0.68 * mark, [x0, x1, edge, late = 0] = at.span ?? [-1e3, 1e3, 1], within = (x, row = 0) => soft((x - x0 - row * late) / edge) * soft((x1 - x) / edge);
      const lit = (from, end) => soft((now - from) / 0.05) * mix(1, past, soft((now - end - 0.1) / 0.6));
      if (rows.text > 0.004) for (const l of letters) {
        const heard = lit(l.start, l.end), y = py(rows.textY + 0.12 * heard * (now < l.end + 0.1 ? 1 : 0)), x = this.x(l, at), m = l.shut ? mark : 0, size = l.size * k * mix(1, 1.25, m), seen = rows.text * within(x) * (l.shut ? 1 : other), bold = Math.max(heard, m);
        sheet.put(pen, l.c, 0, x, y, at.z, size, seen * (1 - bold) * 0.8, 0); sheet.put(pen, l.c, 2, x, y, at.z, size, seen * bold, m);
      }
      if (rows.voice > 0.004) for (let i = 0; i < turn.level.length; i++) {
        const t = i / 50; if (t < turn.from - 0.06 || t > turn.to + 0.1) continue; const up = Math.max(0.012, (turn.level[i] / 99) ** 0.75 * rows.amp), x = px(t);
        pen.stroke([x, py(rows.voiceY - up), at.z], [x, py(rows.voiceY + up), at.z], { wide: 0, thick: 0.0105 * pace, seen: rows.voice * within(x) * other * mix(0.3, 0.92, lit(t, t + 0.02)) });
      }
      const [w, h, low] = sheet.MOUTH;
      for (const [own, row] of [[0, 'engine'], [1, 'own']]) if (rows[row] > 0.004) for (const m of shapes) {
        const come = soft(((rows[`${row}To`] ?? 99) - m.from) / 0.12); if (!come) continue;
        const size = mix(m.size, 1.12, mark) * k * mix(0.6, 1, come), y = py(rows[`${row}Y`]), x = px(m.mid), seen = rows[row] * come * within(x, own + 1) * (m.shut ? 1 : other);
        pen.stamp(sheet.mouths[m.i][own], x, y - low * size, at.z, size * w, size * h, seen * (own ? 1 : mix(0.75, 1, mark)), own);
        if (m.shut && mark > 0.01) [...`${Math.round((own ? m.own : m.engine) * 100)}%`].forEach((c, j, all) => sheet.put(pen, c, own ? 2 : 1, x + (j - (all.length - 1) / 2) * 0.15 * k * big, y - 0.6 * k, at.z, 0.24 * k * big, mark * come * within(x) * rows[row], own));
      }
      // The guide line of a closed mouth goes from its letter through both rows and makes room for the number below the first.
      if (mark > 0.01) for (const m of shut) {
        const x = px(m.mid), top = py(rows.textY - 0.2), foot = mix(top, py(rows.ownY + 0.42), mark), number = py(rows.engineY) - 0.6 * k, look = { wide: 1.25, seen: mark * 0.7 * rows.text * within(x), hot: 1 };
        for (const [a, b] of [[top, number + (0.19 * big + 0.07) * k], [number - 0.08 * k, foot]]) if (Math.max(b, foot) < a) pen.stroke([x, a, at.z - 0.02], [x, Math.max(b, foot), at.z - 0.02], look);
      }
    },
  };
}
