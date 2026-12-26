// The words of every job stand in the middle of the hall, where the frames of its years begin, and the profile stands at its
// end. They are the text of the page itself, so they stay sharp and can be pressed; each frame sets them into the perspective
// of the hall.
import { Matrix3, Matrix4, PerspectiveCamera, Vector3 } from '../lib/three.module.min.js';
import { CARD, JOBS, ROOMS, STOPS } from './plan.js';
import { path } from './shaders.js';
import { smooth } from './walls.js';

const LAST = STOPS.length - 1, FIRST = LAST - JOBS.length, DEEP = CARD - ROOMS.at(-1).from, TURN = 0.4, FRONT = 0.4; // the last stop, and the first one with a board; how far behind its entrance the profile stands; how much a board turns with the hall; how far its year, or the portrait, stands in front of it
// How clearly a board can be read: past: how far one is past its stop; d: how far away it is. One walks up to a job and through it,
// and only then sees the next; the profile is there as soon as one is through the wall before it.
const job = (past, d) => smooth((past + 0.42) / 0.18) * smooth((0.42 - past) / 0.2) * smooth((8.4 - d) / 1.4) * smooth(d - 1.7), end = (past, d) => smooth((DEEP - d) / 1.2);
const side = ({ x, z }) => Math.atan2(-x, -z); // where a direction points, seen from above
// What a matrix does to the plane that lies z pixels in front of a board, and the same as a style.
const plane = ({ elements: m }, z, out) => out.set(m[0], m[4], m[8] * z + m[12], m[1], m[5], m[9] * z + m[13], m[3], m[7], m[11] * z + m[15]);
const css = ({ elements: k }) => `matrix3d(${[k[0], k[1], 0, k[2], k[3], k[4], 0, k[5], 0, 0, 1, 0, k[6], k[7], 0, k[8]].join()})`;

// Where the words of a board are laid out on the screen: left, right, bottom, top, from -1 to 1
function words(el, head, x, y) {
  el.style.transform = head.style.transform = 'none'; const own = el.getBoundingClientRect(), range = document.createRange(), w = innerWidth / 2, h = innerHeight / 2;
  const all = [...el.querySelectorAll('.fig,h3,.org,.text,button')].map((e) => { range.selectNodeContents(e); const { left, right } = range.getBoundingClientRect(), { top, bottom } = e.getBoundingClientRect(); return [left, right, bottom, top]; }).filter(([left, right]) => right > left), edge = (i, pick) => pick(...all.map((r) => r[i]));
  return [(x + edge(0, Math.min) - own.left) / w - 1, (x + edge(1, Math.max) - own.left) / w - 1, 1 - (y + edge(2, Math.max) - own.top) / h, 1 - (y + edge(3, Math.min) - own.top) / h];
}

export function hallBoards(hall) {
  const board = (el, head, i, s, seen) => ({ el, head: el.querySelector(head), stop: i, s, seen, at: new Matrix4(), screen: new Matrix4(), shown: null });
  const list = [...[...document.querySelectorAll('.job')].map((el, i) => board(el, '.head', FIRST + i, JOBS[i].near, job)), board(document.querySelector('.card'), 'img', LAST, CARD, end)];
  const eye = new PerspectiveCamera(), look = new Matrix4(), m = new Matrix4(), near = new Matrix3(), back = new Matrix3(), to = new Matrix3(), a = new Vector3(), b = new Vector3(); let fits = false;
  const loose = () => { fits = false; }, sizes = new ResizeObserver(loose); list.forEach(({ el }) => sizes.observe(el)); addEventListener('resize', loose);

  return {
    front: 0, // how clearly a board can be read, from 0 to 1: the frames behind it give way
    box: (i) => list[i]?.box, // where the words of job i stand, seen from its stop
    // Seen from its stop a board stands where the page lays it out, as large as there, and turns a little with the hall.
    // The end of the hall is moved instead, so that all its lines lead to the profile.
    // To be called before the visitor is placed: it looks at the hall from every stop.
    fit(cam) {
      if (fits) return; fits = true; eye.fov = cam.fov; eye.aspect = cam.aspect;
      const w = innerWidth / 2, h = innerHeight / 2;
      for (const board of list) {
        const { el, head, stop, s, at, screen } = board, { offsetLeft: x, offsetTop: y, offsetWidth: wide, offsetHeight: high } = el, ahead = s - STOPS[stop], { lens } = hall; hall.camera(eye, stop, 0, 0);
        const unit = (ahead * Math.tan((cam.fov * Math.PI) / 360)) / h; let up = lens.rest; // unit: one pixel in the hall
        if (stop === LAST) lens.end = up = h - y - high / 2; else board.box = words(el, head, x, y);
        board.corner = [head.offsetLeft, head.offsetTop]; board.lift = FRONT / unit;
        const turn = side(path(0, 0, -s - 1, a).sub(path(0, 0, -s + 1, b))) - side(eye.getWorldDirection(b));
        at.copy(eye.matrixWorld).multiply(m.makeTranslation((x + wide / 2 - w) * unit, (h - y - high / 2 - up) * unit, -ahead)).multiply(m.makeRotationY(turn * TURN)).scale(a.set(unit, -unit, unit)).multiply(m.makeTranslation(-wide / 2, -high / 2, 0));
        screen.set(w, 0, 0, w - x, 0, -h, 0, h - y, 0, 0, 1, 0, 0, 0, 0, 1); // from the picture of the camera to pixels, counted from the corner of the board
      }
    },
    // step: where the visitor walks, in stops
    update(cam, step) {
      look.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this.front = 0;
      for (const board of list) {
        const { el, head, stop, s, at, screen, lift, corner: [x, y] } = board, on = board.seen(step - stop, s + cam.position.z) * hall.rooms.light(s), shown = on > 0.01;
        if (shown || board.shown !== shown) { el.style.visibility = shown ? 'visible' : 'hidden'; el.style.setProperty('--on', on.toFixed(3)); board.shown = shown; }
        if (!shown) continue; this.front = Math.max(this.front, on);
        m.multiplyMatrices(screen, look).multiply(at); el.style.transform = css(plane(m, 0, back));
        // The year, or the portrait, is drawn at the place where it is seen in front of the words.
        near.set(1, 0, -x, 0, 1, -y, 0, 0, 1).multiply(back.invert()).multiply(plane(m, lift, to)).multiply(to.set(1, 0, x, 0, 1, y, 0, 0, 1)); head.style.transform = css(near);
      }
    },
    // In the other styles the page lays out all of this by itself.
    leave() { fits = false; for (const board of list) { board.shown = null; board.head.style.transform = ''; for (const name of ['visibility', 'transform', '--on']) board.el.style.removeProperty(name); } },
  };
}
