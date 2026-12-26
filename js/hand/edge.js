// The two ends of the stack. Past the first and the last page the paper gives a little, holds, and slips back into place.
// Only what is on the page moves, not the page itself, so scrolling and snapping know nothing about it.
const MOST = 0.2, PULL = 0.3, STRAIN = 0.26; // the most it gives, in window heights; seconds to pull it tight and to struggle with it
const FADE = 8.5, SWING = 13; // the spring that takes it back: how fast it dies down and how fast it swings

export function edge(pages) {
  const bed = Object.assign(document.createElement('i'), { id: 'bed' }); pages[0].parentElement.before(bed); // the table under the paper
  let way = 0, held = 0; // 1: pulled down at the first page, -1: pulled up at the last
  let given = 0, back = 0, spring = null; // how far the paper is out: by a pull, and by the spring that is still taking it back

  function put(x = 0) {
    const y = given + back, open = Math.max(0, y * way), shift = x || y ? `${x.toFixed(2)}px ${y.toFixed(2)}px` : '';
    for (const part of pages.at(way < 0 ? -1 : 0).children) part.style.translate = shift;
    bed.classList.toggle('open', open > 0);
    bed.style.transform = way < 0 ? `translateY(${innerHeight - open}px) scaleY(-1)` : `translateY(calc(${open}px - 100%))`;
  }
  function turn(to) { if (to !== way) { spring = null; given = back = 0; put(); way = to; } }
  function free(speed = 0) {
    const from = given + back; held = given = 0; back = from;
    spring = { t: 0, from, more: (speed + FADE * from) / SWING };
  }

  return {
    get held() { return held; },
    // Someone wants the paper `far` beyond the end: the further, the harder. Returns how far it comes.
    hold(far) {
      if (!far) { if (held) free(); return 0; }
      held = Math.sign(far); turn(held); const most = innerHeight * MOST;
      given = held * most * (1 - 1 / (1 + (0.55 * Math.abs(far)) / most)); put(); return given;
    },
    // A wheel or key gesture: pulled tight, a short struggle, gone.
    strain(t, to) {
      turn(to); const tight = 1 - (1 - Math.min(1, t / PULL)) ** 3, s = Math.min(1, Math.max(0, t - PULL) / STRAIN);
      const x = Math.sin(s * 6 * Math.PI) * 4 * (1 - s * 0.5); given = to * Math.min(100, innerHeight * 0.11) * (tight + 0.06 * s); put(x);
      return { x, y: given, gone: s >= 1 };
    },
    free,
    step(dt) {
      if (!spring) return; const t = (spring.t += dt), a = SWING * t;
      back = t > 0.8 ? 0 : Math.exp(-FADE * t) * (spring.from * Math.cos(a) + spring.more * Math.sin(a));
      if (t > 0.8) spring = null; put();
    },
    reset() { spring = null; held = given = back = 0; put(); },
  };
}
