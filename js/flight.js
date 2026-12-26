// Something leaves four points of the screen, a word on a wall for example, and flies to its own place on the page; or back.
const OFF = 760, BACK = 440, LAG = [0, 0.1, 0.16, 0.05]; // ms; and how much later each corner follows, so that it swings a little
const ease = (k) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 4;

// The style that sets the rectangle r of an element on four points, clockwise from the upper left: a plane seen in perspective.
function pose(r, [a, b, c, d]) {
  const ux = b.x - c.x, uy = b.y - c.y, vx = d.x - c.x, vy = d.y - c.y, sx = a.x - b.x + c.x - d.x, sy = a.y - b.y + c.y - d.y, det = ux * vy - vx * uy;
  const g = (sx * vy - vx * sy) / det, h = (ux * sy - sx * uy) / det;
  const m = [(b.x - a.x + g * b.x) / r.w, (b.y - a.y + g * b.y) / r.w, 0, g / r.w, (d.x - a.x + h * d.x) / r.h, (d.y - a.y + h * d.y) / r.h, 0, h / r.h, 0, 0, 1, 0, a.x, a.y, 0, 1];
  return `matrix3d(${m.map((n) => +n.toFixed(8)).join()}) translate(${-r.x}px,${-r.y}px)`;
}

// r: the part of el that lies on the points, in its own pixels. from(): where the points are now, on the screen; null when they
// cannot be seen any more. Only the last flight of an element goes on.
const flights = new WeakMap();
export function fly(el, r, from, back = false) {
  const { left, top } = el.parentElement.getBoundingClientRect(), x = left + el.offsetLeft, y = top + el.offsetTop, start = performance.now(), id = {}; flights.set(el, id);
  const own = [{ x: r.x, y: r.y }, { x: r.x + r.w, y: r.y }, { x: r.x + r.w, y: r.y + r.h }, { x: r.x, y: r.y + r.h }]; el.style.transformOrigin = '0 0'; let last = null;
  return new Promise((done) => {
    const step = () => {
      if (flights.get(el) !== id) return; const t = (performance.now() - start) / (back ? BACK : OFF); last = from() ?? last;
      if (t >= 1 || !last) { el.style.transform = ''; done(); return; }
      el.style.transform = pose(r, own.map((p, i) => { const k = ease(back ? 1 - t : t * (1 + LAG[i]) - LAG[i]), q = last[i]; return { x: q.x - x + (p.x + x - q.x) * k, y: q.y - y + (p.y + y - q.y) * k }; })); requestAnimationFrame(step);
    };
    step();
  });
}
