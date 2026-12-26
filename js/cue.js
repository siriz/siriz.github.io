// The opening's invitation to move: a mouse wheel, or a finger on touch screens.
// One cycle lasts four beats at 120 bpm, and the hall leans forward in time with it.
import { ui } from '../data/words.js';
import { t as words } from './lang.js';

export const touch = matchMedia('(hover: none) and (pointer: coarse)').matches;
const CYCLE = 2, smooth = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

const WHEEL = `<svg viewBox="0 0 44 94" fill="none" stroke="currentColor" stroke-width="2.8">
  <path d="M14 60A18 18 0 0 1 4 44V20a18 18 0 0 1 36 0v24a18 18 0 0 1-10 16"/>
  <rect class="roll" x="20" y="12" width="4" height="11" rx="2" fill="currentColor" stroke="none"/>
  <g class="run" fill="currentColor" stroke="none"><rect x="15" y="50" width="14" height="3"/><rect x="15" y="56" width="14" height="3"/><rect x="15" y="62" width="14" height="3"/><path d="M15 68h14v6h8L22 91 7 74h8z"/></g></svg>`;
const FINGER = `<svg viewBox="0 0 96 200" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
  <path class="trail" pathLength="1" d="M36 134V34" stroke-width="15"/>
  <g class="finger"><path d="M31 164V131a5 5 0 0 1 10 0v22-3a5 5 0 0 1 10 0v4-2a5 5 0 0 1 10 0v4-1a5 5 0 0 1 10 0v13c0 13-8 21-20 21h-3c-8 0-13-4-17-10l-13-19a5 5 0 0 1 8-6z"/></g></svg>`;

export const sign = touch ? FINGER : WHEEL; // the other styles show it at the foot of their first screen

export function cue(node) {
  node.className = touch ? 'swipe' : 'wheel';
  node.innerHTML = `${sign}<p></p>`;
  const [a, b, c, d] = touch ? [0.1, 0.42, 0.5, 0.92] : [0, 0.2, 0.32, 0.8];
  let t = 0, k = 0, on = false;
  return {
    say() { node.querySelector('p').innerHTML = words(touch ? ui.swipe : ui.scroll); },
    // How strongly the cue shows, how far the hall leans forward and where the ring of light is (all 0..1).
    update(want, dt) {
      if (want !== on) { on = want; if (want) t = 0; node.classList.toggle('on', want); }
      t += dt; k += ((want ? 1 : 0) - k) * (1 - Math.exp(-dt * 8));
      const p = (t % CYCLE) / CYCLE;
      return { k, push: k * (smooth((p - a) / (b - a)) - smooth((p - c) / (d - c))), ring: (p - a) / 0.62 };
    },
    // The wheel stands on the wall at the end of the first room, below the name.
    place(x, y) { if (!touch) node.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-34%)`; },
  };
}
