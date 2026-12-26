// The first touch leaves a mark: a fingerprint under every fingertip, and for a moment the page gives way.
const BOX = [-175, -50, 410, 380]; // hundredths of a hand unit from the middle fingertip, like the frames in hand-shadow.js
const TIPS = [[129, 62, -10, 0.86], [73, 13, -13, 1], [2, -4, -14, 1.04], [-50, 35, -16, 1], [-126, 283, -78, 1.04]]; // little finger to thumb: x, y, angle, size
// Ridges around a core, each ending at a different height.
const RIDGES = [[2.4, 9, 12], [5.8, 15, 9.5], [9.2, 16.5, 15], [12.6, 11.5, 16], [16, 4, 8.5]].map(([r, a, b]) => `M${-r} ${a}V-2a${r} ${r * 1.12} 0 0 1 ${2 * r} 0V${b}`).join('');
const FINGERS = TIPS.map(([x, y, turn, size]) => `<path d="${RIDGES}" transform="translate(${x} ${y}) rotate(${turn}) scale(${size})"/>`).join('');

// The ink has run a little: every ridge is drawn five times, each time narrower and denser, from a faint halo to the core.
// A blur this slight would come out differently in every browser and on every screen.
const INK = [[3.6, 0.12], [2.9, 0.2], [2.2, 0.36], [1.5, 0.58], [0.9, 0.7]].map(([wide, dense]) => `<g stroke-width="${wide}" stroke-opacity="${dense}">${FINGERS}</g>`).join('');

export const wipe = () => document.querySelectorAll('.prints').forEach((p) => p.remove());

export function stamp(section, { x, y }, unit) {
  const box = section.getBoundingClientRect(), k = unit / 100;
  section.insertAdjacentHTML('beforeend', `<svg class="prints" viewBox="${BOX.join(' ')}" aria-hidden="true" style="left:${x - box.left + BOX[0] * k}px;top:${y - box.top + BOX[1] * k}px;width:${BOX[2] * k}px">${INK}</svg>`);
  const prints = section.lastElementChild; prints.addEventListener('animationend', () => prints.remove());
  const transformOrigin = `${x - box.left}px ${y - box.top}px`;
  section.firstElementChild.animate([1, 1.014, 0.997, 1.001, 1].map((s) => ({ transformOrigin, transform: `scale(${s})` })), { duration: 460, easing: 'ease-out' });
}
