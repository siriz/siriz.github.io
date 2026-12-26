// Wheel and keys for Hand: one gesture turns one page.
export function gestures(live, { here, last, go }) {
  let at = 0, size = 0;
  addEventListener('wheel', (e) => {
    if (!live() || e.ctrlKey) return;
    e.preventDefault();
    // Trackpad inertia (small, shrinking steps) does not count as a new gesture.
    const d = Math.abs(e.deltaY), fresh = e.timeStamp - at > 180 || d > size * 1.5 + 4 || (d >= size && d >= 50);
    at = e.timeStamp; size = d;
    if (fresh && d > 3) go(here() + Math.sign(e.deltaY));
  }, { passive: false });
  addEventListener('keydown', (e) => {
    if (!live() || e.altKey || e.ctrlKey || e.metaKey) return;
    const space = e.key === ' ' && !e.target.closest('a,button'), n = here();
    const to = { ArrowDown: n + 1, PageDown: n + 1, ArrowUp: n - 1, PageUp: n - 1, Home: 0, End: last }[e.key] ?? (space ? n + (e.shiftKey ? -1 : 1) : null);
    if (to !== null) { e.preventDefault(); go(to); }
  });
}
