// Simple: the page has depth. When a screen of it fills the window, everything lies in one plane. On the way there and away from
// it, each part travels at its own speed: near ones run ahead of the page, far ones lag behind. js/arrive.js has the parts that
// do more than that: titles, and films behind their frames.
import { frame, title } from './arrive.js';

// Where an element stands on the page, whatever its movement
export const place = (el) => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y; };
// The screens of a section: itself, and every step that the stylesheet gives a screen of its own
export const screens = (section) => [section, ...[...section.querySelectorAll('.step+.step')].filter((e) => getComputedStyle(e).scrollSnapAlign.startsWith('start'))];

// part, pixels it gains on the page per screen of scrolling while it arrives and while it leaves, and how many more each of its
// neighbours to the right (or, for rows, each one below while it arrives and each one above while it leaves)
const SHIFT = [
  ['h1', 0, -170], ['h1>span', 0, 90], ['.copy>.bill', 0, -170], ['.copy>.more>.lead', 110, 60], ['.copy>.more>.fig', 190, 190], ['.copy>.more>.solid', 190, 170], ['.media>:is(.device,.flat)', 90, 90],
  ['.case', 40, 40, 70], ['.desk .fig', 20, 40], ['.tool', 50, 40, 50], ['.worded', 50, 70], ['.group', 100, 50, 50, -40], ['.job', 0, 0, 44, 44, true], ['.job .fig', 30, 20], ['.squares', 50, 20],
  ['.me img', 30, 0], ['.role', 50, 0], ['.credits>div', 90, 0, 40], ['.links', 150, 0],
];
const FAR = 1.1, CALM = 0.07, FOLLOW = 11; // screens away where a part moves no further, and where it is as good as in place; how fast the parts follow a page that the browser moves, per second
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), calm = (t) => Math.sign(t) * (Math.hypot(t, CALM) - CALM);
// draw(t, to): t is how many screens the page is past the place where the part rests, below zero before that; to rounds pixels.
const shift = (el, before, after) => (t, to) => { el.style.translate = `0 ${to(t < 0 ? -t * before : -t * after)}px`; };
const fade = (el) => (t) => { el.style.opacity = t > 0.005 ? clamp(1 - t * 9, 0, 1).toFixed(2) : ''; }; // the invitation to scroll is gone as soon as it has been taken

export function drift(sections, still) {
  let parts = [], on = false, y = 0, raf = 0, last = 0, h = 1; const STYLES = ['translate', 'scale', 'transform', 'clipPath', 'backgroundSize', 'opacity', 'willChange'];

  function fit() {
    if (!on) return;
    h = innerHeight; const end = document.body.offsetHeight - h, small = innerWidth < 760 || h < 520, share = small ? 0.5 : 1, upright = innerWidth < h * 1.25;
    parts = sections.flatMap((s, i) => {
      const own = screens(s), tops = [...own.map(place), place(s) + s.offsetHeight], room = parseFloat(getComputedStyle(s).marginTop) * (small ? 0.7 : 0.95);
      // The first screen rests at the top of the page, the last one at its end; what is longer than the window passes its middle.
      const part = (el, draw, apart = '') => { const mid = place(el) + el.offsetHeight / 2, k = own.findLastIndex((x) => x.contains(el)); return { el, apart, draw, mid, half: el.offsetHeight / 2, rest: !i ? 0 : i === sections.length - 1 ? end : clamp(tops[k + 1] - tops[k] < h * 1.1 ? tops[k] : mid - h / 2, 0, end) }; };
      const each = (name, make, apart) => [...s.querySelectorAll(name)].map((el) => part(el, make(el), apart));
      return [
        ...SHIFT.flatMap(([name, before, after, more = 0, later = more, rows]) => each(name, (el) => {
          const all = [...el.parentElement.children], n = rows ? all.indexOf(el) : all.filter((x) => x.offsetTop === el.offsetTop && x.offsetLeft < el.offsetLeft).length;
          // Where the words stand below each other they arrive one after the other, but leave together.
          return shift(el, (before + more * n) * share, upright && i ? 0 : (after + later * (rows ? all.length - 1 - n : n)) * share);
        }, 'translate')),
        ...each('.copy>.head,.title', (el) => title(el, room)), ...each('.me>div', (el) => title(el, h * 0.08)), ...each('.media', frame), ...each('.best,.down', fade),
      ];
    });
    for (const { el, apart } of parts) if (apart) el.style.willChange = apart;
    if (!raf) y = scrollY; draw(true); // on phones the address bar resizes the page while it scrolls
  }
  function draw(all) {
    const dot = devicePixelRatio, to = y === scrollY && !raf ? (v) => Math.round(v * dot) / dot : (v) => +v.toFixed(2);
    for (const { mid, rest, half, draw } of parts) if (all || Math.abs(mid - scrollY - h / 2) < h / 2 + half + 320) draw(calm(clamp((y - rest) / h, -FAR, FAR)), to); // else it is out of sight
  }
  function step(now) {
    const dt = Math.min(0.05, (now - last) / 1000), gap = scrollY - y; last = now;
    y = Math.abs(gap) < 0.5 ? scrollY : clamp(y + gap * (1 - Math.exp(-dt * FOLLOW)), scrollY - h * 0.3, scrollY + h * 0.3);
    raf = y === scrollY ? 0 : requestAnimationFrame(step); draw();
  }
  addEventListener('scroll', () => { if (on && !raf && y !== scrollY) { last = performance.now(); raf = requestAnimationFrame(step); } }, { passive: true });
  addEventListener('resize', fit); new ResizeObserver(fit).observe(sections[0].parentElement);

  return {
    fit,
    // The page has been moved in this very frame, so the parts go with it at once.
    at(to) { if (!on) return; cancelAnimationFrame(raf); raf = 0; y = to; draw(); },
    show(want) {
      cancelAnimationFrame(raf); raf = 0;
      for (const s of sections) { for (const el of s.querySelectorAll('[style]')) for (const name of STYLES) el.style[name] = ''; for (const el of s.querySelectorAll('.apart')) el.classList.remove('apart'); }
      parts = []; on = want && !still; fit();
    },
  };
}
