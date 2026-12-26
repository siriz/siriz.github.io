// The figures on the page itself, in Hand and Simple. Each comes together when it arrives, and turns a little with the
// pointer or, in a list, with scrolling. Only what is in sight is drawn, 30 times a second.
import { sketch } from './sketch.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), COME = 1.7, NEXT = 0.1875; // seconds for one figure, and from one to the next
const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
export const rgb = (css) => { probe.fillStyle = css; probe.fillRect(0, 0, 1, 1); return [...probe.getImageData(0, 0, 1, 1).data].slice(0, 3); };

export function flatFigures(canvases, still) {
  const list = canvases.map((canvas, i) => ({ canvas, art: sketch(canvas, canvas.dataset.figure), row: i, seen: false, since: 0, page: canvas.closest('section') }));
  let on = false, scroll = false, colours = null, raf = 0, last = 0, odd = false, tx = 0, ty = 0, x = 0, y = 0;
  const eye = new IntersectionObserver((all) => { for (const { target, isIntersecting } of all) { const f = list.find((x) => x.canvas === target); f.seen = isIntersecting; if (!isIntersecting) f.since = 0; } wake(); }, { rootMargin: '80px' });
  const sizes = new ResizeObserver(() => { list.forEach((f) => f.art.size()); if (still) paint(0); });
  for (const { canvas } of list) { eye.observe(canvas); sizes.observe(canvas); }
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; } });

  function paint(dt, now = 3000) {
    for (const f of list) {
      if (!f.seen || !colours) continue;
      const box = f.canvas.getBoundingClientRect(), mid = (box.top + box.height / 2) / innerHeight; let done = 1;
      if (f.since || f.page.classList.contains('on')) f.since += dt; // once begun it stays until it is out of sight
      if (!still) done = scroll ? clamp((1.02 - mid) / 0.44) : clamp((f.since - 0.25 - f.row * NEXT) / COME);
      f.art.draw(now / 1000, done, still ? 0.2 : x * 0.7 + (scroll ? (mid - 0.5) * 0.7 : 0.16), y * 0.34 + 0.05, colours(f.canvas));
    }
  }
  function tick(now) {
    raf = on && list.some((f) => f.seen) ? requestAnimationFrame(tick) : 0; odd = !odd; if (odd) return;
    const dt = Math.min(0.1, (now - last) / 1000), k = 1 - Math.exp(-dt * 6); last = now; x += (tx - x) * k; y += (ty - y) * k; paint(dt, now);
  }
  function wake() { if (still) paint(0); else if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  return {
    // asList: the figures come together with the scrolling instead of all at once.
    show(want, asList) { on = want; scroll = asList; list.forEach((f) => { f.since = 0; if (want) f.art.size(); }); if (!want) { cancelAnimationFrame(raf); raf = 0; } else wake(); },
    tone(style) { const known = new Map(); colours = (el) => { const section = el.closest('section'); if (!known.has(section)) { const css = getComputedStyle(section); known.set(section, { ink: rgb(css.getPropertyValue('--ink')), hot: rgb(css.getPropertyValue('--accent')), paper: rgb(css.getPropertyValue('--bg')) }); } return known.get(section); }; wake(); return style; },
  };
}
