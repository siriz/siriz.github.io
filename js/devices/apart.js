// Two devices that turn side by side. Each gets the room to go all the way round, so they never cover each other.
export const SWEEP = { phone: 36.6, watch: 29.1 }; // the circle each one needs to turn, in millimetres

// a stands to the left of b, both as { c, q(size) }: the centre, and the circle at a size of 1 or less, measured on a
// plane that lies F in front of the eye. They are moved only as far as needed to keep the gap and to stay between
// left and right; where that is too narrow for both, they get smaller. Returns the size.
export function apart(F, [left, right], a, b, gap) {
  const lean = (x) => Math.hypot(1, x / F); // an edge at x is seen at an angle: the circle that touches it is that much further in
  const first = (p) => left + p * lean(left), last = (q) => right - q * lean(right);
  const next = (c, p, q) => { const x = F * Math.tan(Math.atan(c / F) + Math.asin(Math.min(0.95, p / Math.hypot(c, F)))) + gap; return x + q * lean(x); }; // the first place for b beside a
  const fits = (k) => next(first(a.q(k)), a.q(k), b.q(k)) <= last(b.q(k));
  let size = 1; if (!fits(1)) for (let step = 0.5; step > 0.001; step /= 2) if (!fits(size)) size -= step; else if (fits(size + step)) size += step;
  if (!fits(size)) size -= 0.002;
  const p = a.q(size), q = b.q(size); a.c = Math.max(a.c, first(p)); b.c = Math.min(b.c, last(q));
  for (let k = 0; k < 40; k++) { const miss = next(a.c, p, q) - b.c; if (miss <= 0) break; a.c = Math.max(first(p), a.c - miss / 2); b.c = Math.min(last(q), b.c + miss / 2); }
  return size;
}
