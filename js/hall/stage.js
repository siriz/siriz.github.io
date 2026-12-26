// The WebGL side of the corridor: renderer, camera, pointer and loop.
import * as T from '../lib/three.module.min.js';
import { corridor } from './corridor.js';
import { hallDevices } from './devices-in-hall.js';
import { hallFigures } from './figures-in-hall.js';
import { hallWords } from './words-in-hall.js';
import { hallGates } from './gates.js';
import { hallYears } from './years-in-hall.js';
import { hallBoards } from './boards-in-hall.js';
import { DRAWN, JOBS, PICTURES, SOON, STOPS } from './plan.js';
import { library } from '../media.js';
import { typeface } from '../lang.js';
import { cue, touch } from '../cue.js';

const names = (soon) => PICTURES.filter(([name, , place]) => !DRAWN.includes(name) && place[1] < SOON === soon).map(([name]) => name);

const FIRST = STOPS.length - 1 - JOBS.length; // the first stop with a job in front

// What was pressed: a work (onOpen), a wall between two rooms (onWalk, with the section behind it), a bold word on a wall or
// something beside it (onWord, null)
export async function stage(canvas, { still, stepNow, onHover, onOpen, onWord, onWalk }) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true }), scene = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, 0.1, 140);
  const bg = new T.Color('#060607'), hall = corridor(bg), gadgets = hallDevices(renderer, scene, hall, bg), figures = hallFigures(hall), words = hallWords(hall, renderer), gates = hallGates(hall, cam.position), years = hallYears(hall), boards = hallBoards(hall), lib = await library(names(true), hall.setMedia, still);
  const invite = cue(document.querySelector('#cue'));
  scene.background = bg; scene.add(hall.group); renderer.toneMapping = T.ACESFilmicToneMapping; // for the devices; the hall has its own colours
  lib.add(names(false)); typeface('2003').then(() => { words.ready(); years.ready(); }); // what lies far ahead does not hold up the opening
  let style = '', resting = false, eased = stepNow(), last = performance.now(), frame = 0;
  let ratio = Math.min(devicePixelRatio, innerWidth < innerHeight ? 1.5 : 2), pace = 16;
  let px = 0, py = 0, tx = 0, ty = 0, flex = 0, mouse = null, over = null;

  const size = () => {
    const narrow = innerWidth < innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false);
    cam.fov = narrow ? 74 : 62;
    // The hall sits a little higher than the middle, which leaves the lower edge to the text. At its end the profile is its middle.
    hall.lens.rest = style === 'corridor' && !narrow ? Math.round(innerHeight * 0.07) : 0; cam.setViewOffset(innerWidth, innerHeight, 0, hall.lens.rest, innerWidth, innerHeight);
  };
  addEventListener('resize', size); size();
  const at = (e) => [(e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2];
  const point = (p, word, room) => {
    if (p && mouse) hall.hover(p, cam, ...mouse); else hall.hover(null); words.hover(word ?? null); gates.hover(!!room);
    const now = p ?? word ?? (room || null); if (now !== over) { over = now; canvas.style.cursor = now ? 'pointer' : ''; onHover(p ? p.item : null); }
  };
  addEventListener('pointermove', (e) => { [tx, ty] = at(e); ty = -ty; });
  canvas.addEventListener('pointermove', (e) => { mouse = e.pointerType === 'mouse' ? at(e) : null; });
  canvas.addEventListener('pointerleave', () => { mouse = null; point(null); });
  canvas.addEventListener('click', (e) => { if (style !== 'corridor') return; const p = hall.pick(cam, ...at(e), gates.limit), room = p ? 0 : gates.pick(cam, ...at(e)); point(null); if (p) onOpen(p.item, p); else if (room) onWalk(room); else onWord(words.pick(cam, ...at(e))); });

  renderer.setAnimationLoop((now) => {
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); frame++;
    pace += (Math.min(100, now - last) - pace) * 0.04; last = now;
    if (pace > 26 && ratio > 1 && frame > 90) { ratio = Math.max(1, ratio - 0.25); pace = 16; size(); } // too slow here: draw fewer pixels
    if (style !== 'corridor' || resting) { lib.run([]); return; }
    const step = stepNow(), k = still ? 1 : 1 - Math.exp(-dt * 5), was = px;
    eased += (step - eased) * (still ? 1 : 1 - Math.exp(-dt * (touch ? 18 : 7))); // under a finger the hall must not lag
    if (!still) { px += (tx - px) * k; py += (ty - py) * k; flex += (Math.min(0.5, (Math.abs(px - was) / dt) * 0.35) - flex) * k; }
    const call = invite.update(step < 0.03 && hall.lit && !hall.held, dt);
    const calm = 1 - 0.6 * boards.front; // text that is being read should hardly move under the pointer
    boards.fit(cam); hall.camera(cam, eased, px * calm, py * calm, still ? null : call); hall.update(dt, now / 1000, px, py, flex, still);
    if (call.k > 0.01) invite.place(...gates.foot(cam));
    if (mouse && !hall.held && frame % 3 === 0) { const p = hall.pick(cam, ...mouse, gates.limit), room = p ? 0 : gates.pick(cam, ...mouse); point(p, p || room ? null : words.pick(cam, ...mouse), room); }
    const here = 6 - cam.position.z, near = hall.pieces.filter((p) => p.s > here - 9 && p.s < here + 18).sort((a, b) => Math.abs(a.s - here) - Math.abs(b.s - here));
    if (hall.held) near.unshift(hall.held);
    lib.run([...new Set(near.map((p) => p.name))]);
    gadgets.update(dt, now / 1000, cam, px, py, still); figures.update(now / 1000, cam, px, py, still); words.update(dt, still); gates.update(dt, Math.max(boards.front, hall.quiet * 0.9), still); years.update(cam, Math.round(eased) - FIRST, boards.front, boards.box(Math.round(eased) - FIRST)); boards.update(cam, eased);
    renderer.render(scene, cam);
    if (gadgets.inFront) { renderer.autoClear = false; renderer.clearDepth(); renderer.render(gadgets.scene, cam); renderer.autoClear = true; }
  });
  return {
    show(id) {
      const enter = id === 'corridor' && style !== id; style = id; size(); point(null); if (id !== 'corridor') { invite.update(false, 0); boards.leave(); }
      if (enter) { eased = stepNow(); hall.camera(cam, eased, 0, 0); hall.intro(still); }
    },
    rest(yes) { resting = yes; }, // while something else covers the whole screen
    tone(dark) { hall.tone(dark); gadgets.tone(dark); },
    speak() { invite.say(); lib.speak(); gates.speak(); },
    drag: gadgets.drag, clip: lib.clip, hold: lib.hold,
    hit: (x, y) => gadgets.hit((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2, cam), // which tab of a phone in front is at x, y
    lift: (item, piece, rect) => hall.lift(piece ?? hall.main(item), rect, cam), // the size it will have, in pixels
    drop: () => hall.drop(),
    take(name, back) { if (!back) words.take(name); hall.hush(!!name); }, corners: (name) => words.corners(name, cam), // a word that comes off its wall; back: it is on its way there
    settled: () => Math.abs(eased - stepNow()) < 0.04,
  };
}
