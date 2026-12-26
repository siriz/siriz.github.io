// Career: one frame for every year, each inside the one before and turned a little further. Around the visitor they stand
// straight, so the spiral unwinds as one walks back through the years. Those of the job in front are coloured.
import * as T from '../lib/three.module.min.js';
import { frameShader, numberShader } from './gate-shaders.js';
import { path } from './shaders.js';
import { H, JOBS, W, YEARS } from './plan.js';
import { smooth } from './walls.js';

const TALL = 0.3, TURN = 0.052, CALM = 3.4, GREY = new T.Color('#8d8d92'); // height of a number; turn from year to year; frames up to here stand straight

function number(year, bold) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), font = () => { g.font = `${bold ? 700 : 300} 110px "Hanken Grotesk",system-ui,sans-serif`; g.letterSpacing = '-3px'; }; font();
  c.width = Math.ceil(g.measureText(year).width) + 6; c.height = 128; font(); g.fillStyle = '#fff'; g.fillText(year, 2, 104); const map = new T.CanvasTexture(c); map.anisotropy = 8; return map;
}

export function hallYears(hall) {
  const { U } = hall, sheet = new T.PlaneGeometry(1, 1), hue = new T.Color(YEARS.hue), a = new T.Vector3(), header = document.querySelector('header'); let size = '', top = 1;
  const text = { words: { value: new T.Vector4() }, read: { value: 0 }, wide: { value: 1 } }; // the text in front of the frames, the same for all of them
  const loop = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([x, y]) => [(x * W) / 2, (y * H) / 2, 0]), 3));
  const put = (Kind, shape, shader, own) => { const m = new Kind(shape, new T.ShaderMaterial({ ...shader, transparent: true, depthWrite: false, uniforms: { ...U, ...own } })); m.frustumCulled = m.visible = false; m.own = own; hall.group.add(m); return m; };
  const years = Array.from({ length: YEARS.count }, (_, i) => {
    const year = YEARS.first - i, job = JOBS.findIndex((j) => year >= j.from);
    return { year, job, s: YEARS.from + i, frame: put(T.LineLoop, loop, frameShader, { hue: { value: new T.Color() }, on: { value: 0 }, ...text }), label: put(T.Mesh, sheet, numberShader, { map: { value: null }, on: { value: 0 } }) };
  });
  // The numbers fade before they pass behind the menu, and on upright phones behind the title below it.
  function menu() { const now = innerWidth + 'x' + innerHeight; if (now !== size) { size = now; top = 1 - (2 * (header.getBoundingClientRect().bottom + (innerWidth < innerHeight ? 74 : 0))) / innerHeight; } }
  return {
    ready() { for (const { year, job, label } of years) label.own.map.value ??= number(String(year), year === JOBS[job].from); },
    // now: the job one stands at, read: how clearly its text can be read, box: where that stands; the lines and numbers there step back for it, and the far years a little
    update(cam, now, read, box) {
      const here = -U.camZ.value, slim = cam.aspect < 1 ? 0.56 : 1; menu(); text.read.value = box ? read : 0; text.wide.value = cam.aspect; if (box) text.words.value.set(...box); // on an upright phone the frames are upright too
      for (const { job, s, frame, label } of years) {
        const d = s - here, k = Math.max(0, d - CALM), part = 0.72 + 0.28 * Math.exp(-k / 7), turn = k * TURN, mine = job === now, far = 1 - 0.62 * read * smooth((d - 5.2) / 3);
        frame.visible = d > 0.05 && d < 46 && here > YEARS.from - 24; label.visible = frame.visible && d > 1.2 && !!label.own.map.value; if (!frame.visible) continue;
        frame.rotation.z = turn; frame.scale.set(part * slim, part, 1); frame.position.z = -s; frame.updateMatrixWorld(); frame.own.hue.value.copy(mine ? hue : GREY); frame.own.on.value = (mine ? 1 : 0.42) * smooth((44 - d) / 14) * far;
        if (!label.visible) continue; const { image } = label.own.map.value, wide = (TALL * image.width) / image.height, x = (W / 2) * part * slim - wide / 2 - 0.06, y = (H / 2) * part - TALL / 2 + 0.02;
        label.rotation.z = turn; label.scale.set(wide, TALL, 1); label.position.set(x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn), 0.01 - s); label.updateMatrixWorld(); path(...label.position, a).project(cam);
        const beside = box ? Math.max(box[0] - a.x, a.x - box[1], box[2] - a.y, a.y - box[3]) : 1;
        label.own.on.value = (mine ? 1 : 0.5) * smooth((24 - d) / 10) * far * smooth((top - a.y) / 0.05) * (1 - read * (1 - smooth((beside - 0.02) / 0.05)));
      }
    },
  };
}
