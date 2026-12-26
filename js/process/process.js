// How a work was made, full screen: scrolling carries one example through its steps.
// With a graphics card the steps are one continuous 3D scene; without one, or with less motion wished for, they are pictures.
import { clamp } from './page.js';

// A story has steps, page(work), parts(node, work) with what follows the scroll, scene(canvas), and free(s): how far the view may be turned.
const STORIES = { splat: () => import('./splat/story.js'), via: () => import('./via/story.js') };
const ease = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2);

export function making(node, { still, onOpen, onClose }) {
  let story = null, steps = [], LAST = 1, parts = null, scene = null, flat = still, raf = 0, last = 0, eased = -1, drawn = '', trip = null, grab = null, pace = 16, count = 0, most = 2;
  const look = { x: 0, y: 0, tx: 0, ty: 0, mx: 0, my: 0 }, point = { x: 0, y: 0, on: false }, $ = (q) => node.querySelector(q);
  const roll = () => $('.reel'), range = () => roll().scrollHeight - roll().clientHeight, want = () => clamp(roll().scrollTop / range()) * LAST;

  function size() {
    const stage = $('.stage'), f = $('.frame'); if (!stage) return; drawn = '';
    scene?.size(stage.clientWidth, stage.clientHeight, { x: f.offsetLeft, y: f.offsetTop, w: f.clientWidth, h: f.clientHeight }, most);
  }
  function pictures(why) { // no 3D here: the same steps as pictures
    if (flat) return; console.warn('The steps are shown as pictures:', why); flat = true; scene?.end(); scene = null; node.classList.add('pictures'); drawn = '';
  }
  function frame(now) {
    raf = requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000), gap = now - last; last = now;
    if (trip) { const q = (now - trip.from) / trip.time; roll().scrollTop = trip.a + (trip.b - trip.a) * ease(clamp(q)); if (q >= 1) trip = null; }
    const goal = want(); eased = still || eased < 0 ? goal : eased + (goal - eased) * (1 - Math.exp(-dt * (trip ? 30 : 9))); if (Math.abs(goal - eased) < 0.0006) eased = goal;
    // The view leans a little with the mouse, follows a drag, and swings back when let go.
    const k = 1 - Math.exp(-dt * (grab ? 16 : 5)), calm = story.free(eased); $('.stage').classList.toggle('free', !flat && calm > 0.2); if (!grab) look.tx = look.ty = 0;
    look.x += ((look.tx + look.mx * 0.07) * calm - look.x) * k; look.y += ((look.ty + look.my * 0.04) * calm - look.y) * k;
    const more = parts.live?.(eased, point, scene, dt), state = [eased.toFixed(4), look.x.toFixed(4), look.y.toFixed(4), more?.key].join(); if (state === drawn) return; drawn = state; // more: what else moves in this story
    scene?.draw(eased, look.x, look.y, more); parts.update(eased, scene?.spot, flat);
    if (!node.contains(document.activeElement)) roll().focus({ preventScroll: true }); // a button that went away takes no keys with it
    if (!scene || document.hidden) return;
    pace += (Math.min(250, gap) - pace) * 0.08; count++;
    if (count > 30 && pace > 28) { count = 0; if (most > 1) { most = Math.max(1, most - 0.5); pace = 16; scene.sharpness(most); drawn = ''; } else if (pace > 90) pictures('drawing is too slow'); }
  }
  // To a step by button or key: the way there is played, not skipped.
  function go(n) {
    const to = n < 1 ? 0 : steps[Math.min(n, steps.length) - 1].rest, a = roll().scrollTop, b = (to / LAST) * range(), far = Math.abs(to - eased);
    if (flat) { roll().scrollTop = b; return; } trip = { a, b, from: performance.now(), time: clamp(1500 * far, 700, 4600) };
  }
  // The next resting place ahead of (or behind) where the view is, or is already going
  const next = (by) => {
    const from = trip ? (trip.b / range()) * LAST : eased, rests = [0, ...steps.map((s) => s.rest)];
    go(by > 0 ? clamp(rests.findIndex((r) => r > from + 0.12), 0, steps.length) || steps.length : Math.max(0, rests.findLastIndex((r) => r < from - 0.12)));
  };

  async function open(work) {
    ({ story } = await STORIES[work.id]()); steps = story.steps; LAST = steps.at(-1).rest;
    flat = still; node.className = flat ? 'pictures' : ''; node.dataset.still = still ? '1' : ''; if (!still) delete node.dataset.still;
    node.dataset.of = work.id; node.style.setProperty('--angle', work.angle); node.style.setProperty('--way', LAST); node.innerHTML = story.page(work);
    Object.assign(look, { x: 0, y: 0, tx: 0, ty: 0, mx: 0, my: 0 }); eased = -1; drawn = ''; trip = grab = null; count = 0; pace = 16; point.on = false; parts = story.parts(node, work);
    onOpen(); node.showModal(); last = performance.now(); raf = requestAnimationFrame(frame);
    if (still) return;
    try {
      const made = await story.scene($('canvas')); if (!node.open) { made.end(); return; }
      scene = made; size(); await made.ready; if (scene !== made) return; const css = getComputedStyle(node); made.ground(css.backgroundColor, css.color, css.getPropertyValue('--accent')); drawn = ''; node.classList.add('lit'); await made.rest; drawn = '';
    } catch (e) { pictures(e); }
  }
  function close() { if (!node.open || node.classList.contains('leaving')) return; node.classList.add('leaving'); setTimeout(() => node.close(), still ? 0 : 220); }

  node.addEventListener('close', () => { cancelAnimationFrame(raf); parts?.end?.(); scene?.end(); scene = null; node.textContent = ''; node.className = ''; onClose(); });
  node.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  node.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.act === 'close') close(); else if (b.dataset.act) parts.act(b.dataset.act); else if (b.dataset.to === 'next') next(1); else if (b.dataset.to) go(+b.dataset.to);
  });
  node.addEventListener('keydown', (e) => {
    if (e.target.closest('a,button') && [' ', 'Enter'].includes(e.key)) return;
    const by = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ' ': 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (by) { e.preventDefault(); next(by); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); go(e.key === 'Home' ? 0 : steps.length); }
  });
  node.addEventListener('touchstart', () => { trip = null; }, { passive: true }); // the visitor takes over
  node.addEventListener('wheel', (e) => { trip = null; if (e.target.closest('.reel')) return; e.preventDefault(); roll().scrollTop += e.deltaY * (e.deltaMode ? 24 : 1); }, { passive: false }); // also above the rail
  node.addEventListener('pointerdown', (e) => {
    if (e.button || flat || e.target.closest('a,button,.rail,.top') || !e.target.closest('.stage')) return;
    grab = { x: e.clientX, y: e.clientY, id: e.pointerId }; if (e.pointerType === 'mouse') { e.preventDefault(); roll().focus({ preventScroll: true }); } $('.stage').setPointerCapture(e.pointerId);
  });
  node.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' || grab) Object.assign(point, { x: e.clientX, y: e.clientY, on: true });
    if (e.pointerType === 'mouse') { look.mx = still ? 0 : (e.clientX / innerWidth) * 2 - 1; look.my = still ? 0 : (e.clientY / innerHeight) * 2 - 1; }
    if (!grab || e.pointerId !== grab.id) return; const w = Math.min(innerWidth, 900);
    look.tx = clamp(((grab.x - e.clientX) / w) * -1.9, -1.1, 1.1); look.ty = clamp(((e.clientY - grab.y) / w) * 1.1, -0.35, 0.3); if (Math.abs(e.clientX - grab.x) > 12) $('.look')?.classList.add('done');
  });
  for (const end of ['pointerup', 'pointercancel', 'lostpointercapture']) node.addEventListener(end, () => { grab = null; });
  addEventListener('resize', () => { if (node.open) size(); });
  return { open, get isOpen() { return node.open; } };
}
