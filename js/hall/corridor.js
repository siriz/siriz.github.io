// A bent wireframe hall. Works lie flush on its walls, floor and ceiling and light them; a chosen work peels off its wall
// and comes to the front. Phone apps float on their devices (devices-in-hall.js), cases stand as figures of light
// (figures-in-hall.js), skills are written on the walls (words-in-hall.js). Between the rooms stand walls with the name of
// the next one cut out (gates.js).
import * as T from '../lib/three.module.min.js';
import { bend, path, workShader, holeShader } from './shaders.js';
import { clamp, extent, hang, light, smooth, walls } from './walls.js';
import { hallRooms, lamp } from './rooms.js';
import { clear, covers } from './aim.js';
import { JOBS, LIGHTS, PICTURES, ROOMS, STOPS, VIEWS } from './plan.js';

const BEAT = 0.0625; // 62.5 ms, the step between cells in Tempo
const LAST = STOPS.length - 1, BOARDS = LAST - JOBS.length; // the last stop, and the first one with a board in front

export function corridor(bg) {
  const group = new T.Group(), v = (value) => ({ value }), a = new T.Vector3(), b = new T.Vector3();
  const U = { bg: v(bg), ink: v(new T.Color()), dark: v(1), camZ: v(0), dim: v(1), fade: v(1), reveal: v(0), ring: v(new T.Vector2()), time: v(0), tilt: v(new T.Vector2()), flex: v(0) };
  const beam = { word: v(null), shape: v(new T.Vector3()), zoom: v(new T.Vector3(0, 0, 1)), shine: v(new T.Color()), on: v(0) }; // the light that falls through the next wall
  const pieces = PICTURES.map(([name, item, place]) => {
    const shine = light(item.hue, place), [w, h] = extent(place);
    const own = { map: v(null), video: v(0), mode: v(name === 'wave' ? 1 : name === 'beat' ? 2 : 0), crop: v(new T.Vector2(1, 1)), whole: v(new T.Vector2(1, 1)), hue: v(shine.hue), on: v(0), lift: v(0), glowUp: v(0), front: v(new T.Vector4(0, 0, 3, 2)), grip: v(new T.Vector2(1, 0)) };
    const put = (shader, gap) => { const m = hang(new T.Mesh(new T.PlaneGeometry(w, h, 28, 20), new T.ShaderMaterial({ ...shader, side: T.DoubleSide, uniforms: { ...U, ...own } })), place, gap); group.add(m); return m; };
    const mesh = put(workShader, 0.03), hole = put(holeShader, 0.014); hole.visible = false;
    if (item.device && name === item.id) mesh.visible = false; // only its light stays on the wall
    return { name, item, s: shine.s, w, h, mesh, hole, own, shine, ratio: w / h, start: 0, blank: !own.mode.value };
  });
  const others = LIGHTS.map(([hue, place, power]) => ({ ...light(hue, place), power, start: 0 })), lights = [...pieces.map((p) => p.shine), ...others];
  const rooms = hallRooms(), wall = walls(U, rooms.uniform, beam); group.add(wall.mesh);
  const spot = (place) => { const { x, y } = hang(new T.Object3D(), place, 0).position; return path(x, y, -(place[1] * 0.66 + place[2] * 0.34)); }; // near the first letters, which look largest
  const views = VIEWS.map((view, i) => (!i ? { words: path(0, 0.6, -ROOMS[1].from) } : typeof view === 'string' ? pieces.find((p) => p.name === view) : Array.isArray(view) ? { words: spot(view) } : view)); // a number waits for its figure

  // A point of a work in the hall, from -.5 to .5; a device has several parts.
  const bent = (p, u, w, out, part = 0) => {
    const d = p.device?.parts[part]; if (d) return out.set(u * d.size[0], w * d.size[1], d.size[2]).applyMatrix4(d.group.matrixWorld);
    out.set(u * p.w, w * p.h, 0).applyMatrix4(p.mesh.matrixWorld); return path(out.x, out.y, out.z, out);
  };
  let clock = 9, hover = null, held = null, shade = 1, shadeTo = 1, hush = 0, hushTo = 0;

  return {
    group, pieces, views, rooms, U, beam,
    lens: { rest: 0, end: 0 }, // how much higher than the middle of the window the hall sits, in pixels: on the way, and at its end
    get held() { return held?.piece ?? null; },
    main: (item) => pieces.find((p) => p.item === item),
    setMedia(name, map, ratio, isVideo) {
      for (const p of pieces) if (p.name === name) {
        if (p.blank) { p.blank = false; if (clock > 1) p.start = clock; } // it came late: its lamp goes on now
        if (p.device) { p.device.show(map, isVideo); continue; }
        p.own.map.value = map; p.own.video.value = isVideo ? 1 : 0; p.ratio = name === 'via' ? Math.min(ratio, 1.35) : ratio; p.own.whole.value.x = p.ratio / ratio; // the face stays large
        const own = p.w / p.h; p.own.crop.value.set(Math.min(1, own / ratio), Math.min(1, ratio / own));
      }
    },
    tone(dark) { shadeTo = dark ? 1 : 0; },
    hush(yes) { hushTo = yes ? 1 : 0; }, get quiet() { return hush; }, // a word has come off its wall and is read in front
    // Draws the hall and lights the works one beat apart, nearest first.
    intro(still) {
      clock = still ? 9 : 0; const from = -U.camZ.value, near = (p) => Math.abs((p.shine ?? p).s - from);
      [...pieces, ...others].sort((p, q) => near(p) - near(q)).forEach((p, i) => { p.start = 0.42 + i * BEAT; });
    },
    get lit() { return clock > 1.3; }, // the opening has finished
    camera(cam, step, px, py, cue) {
      const i = Math.min(LAST - 1, Math.floor(step)), s = STOPS[i] + (STOPS[i + 1] - STOPS[i]) * (step - i) + (cue?.push ?? 0) * 0.6;
      U.ring.value.set((cue?.ring ?? -1) * 34, (cue?.k ?? 0) * 0.5);
      const narrow = cam.aspect < 1, near = Math.round(step), view = views[near];
      path(px * 0.7, -py * 0.4, -s, cam.position); path(px, -py * 0.5, -s - 7, a);
      // On an upright phone the visitor turns to it; on a wide screen a glance is enough, and words can be read from the middle.
      if (view) a.lerp(view.isVector3 ? view : view.words ?? view.device?.aim ?? bent(view, 0, 0, b), Math.max(0, 1 - Math.abs(step - near) * 2.2) * (narrow ? 0.86 : view.words ? 0 : 0.2));
      // On a phone the text stands below, so the visitor looks down a little; but straight ahead at a board.
      if (narrow) a.y -= (1.5 - 1.3 * clamp(step - BOARDS + 1)) * clamp(LAST - step); else a.y -= 0.55 * Math.max(0, 1 - step * 2); // at the opening the first entrance stands clear above the headline
      cam.up.set(-0.075 * bend(s) * Math.cos(0.20944 * (s - 10.5)), 1, 0); // lean into the bend
      cam.lookAt(a); cam.updateMatrixWorld(); U.camZ.value = cam.position.z;
      const up = mixed(this.lens.rest, this.lens.end, smooth((step - LAST + 0.7) / 0.6)); if (cam.view && cam.view.offsetY !== up) { cam.view.offsetY = up; cam.updateProjectionMatrix(); }
      U.fade.value = 1 - 0.45 * smooth((step - LAST + 0.55) / 0.42);
    },
    hover(p, cam, x, y) {
      hover = p; if (!p || held) return;
      let best = 9; for (const u of [0, 1]) for (const w of [0, 1]) { bent(p, u - 0.5, w - 0.5, a).project(cam); const d = Math.hypot(a.x - x, a.y - y); if (d < best) { best = d; p.own.grip.value.set(u, w); } }
      p.own.front.value.set(0, 0, 2.6 * Math.min(1, p.ratio), 2.6 / Math.max(1, p.ratio));
    },
    // Which work is at x, y (-1..1), in front of the wall at limit? Uses the bent outline and checks that nothing is in the way.
    pick(cam, x, y, limit) {
      let best = null;
      for (const p of pieces) for (let part = 0; part < (p.device?.parts.length ?? 1); part++) {
        const d = p.s + cam.position.z; if (d < -3 || d > 26 || p.s > limit || p.blank || (best && d > best.d)) continue;
        if (covers(cam, (u, w, out) => bent(p, u, w, out, part), x, y) && clear(cam, bent(p, 0, 0, a, part))) best = { p, d };
      }
      return best?.p ?? null;
    },
    lift(p, rect, cam) {
      const unit = (6.4 * Math.tan((cam.fov * Math.PI) / 360)) / innerHeight, up = cam.view?.offsetY ?? 0, w = 0.94 * Math.min(rect.width, rect.height * p.ratio);
      p.own.front.value.set((rect.left + rect.width / 2 - innerWidth / 2) * unit, (innerHeight / 2 - up - rect.top - rect.height / 2) * unit, w * unit, (w / p.ratio) * unit);
      held = { piece: p, t: held?.piece === p ? held.t : smooth(p.own.lift.value) * 0.5, to: 1 }; Object.assign(p.mesh.material, { depthTest: false, transparent: true }); p.mesh.renderOrder = 5; p.hole.visible = !p.device; return [w, w / p.ratio]; // drawn last, over the names and figures
    },
    drop() { if (!held) return Promise.resolve(); held.to = 0; return new Promise((done) => { held.done = done; }); },
    update(dt, time, tx, ty, flex, still) {
      clock += dt; U.time.value = still ? 3 : time; U.tilt.value.set(tx, ty); U.flex.value = flex;
      shade += clamp(shadeTo - shade, -dt * 3.5, dt * 3.5); if (still) shade = shadeTo;
      U.dark.value = shade; bg.set('#efefee').lerp(c1.set('#060607'), shade); U.ink.value.set('#111114').lerp(c1.set('#ffffff'), shade);
      U.reveal.value = clamp(clock / 0.75);
      if (held) {
        held.t = still ? held.to : clamp(held.t + (held.to ? dt / 0.8 : -dt / 0.6));
        if (!held.to && held.t === 0) { const { piece, done } = held; held = null; piece.mesh.renderOrder = 0; Object.assign(piece.mesh.material, { depthTest: true, transparent: false }); piece.hole.visible = false; piece.own.lift.value = 0; done?.(); }
      }
      hush = still ? hushTo : hush + (hushTo - hush) * (1 - Math.exp(-dt * 7)); U.dim.value = (1 - 0.82 * smooth((held?.t ?? 0) * 1.7)) * (1 - 0.62 * hush);
      rooms.update(-U.camZ.value, dt, still); const rest = mixed(0.3, 0.15, shade); // what is left of a work in a dark room
      for (const p of pieces) {
        const glow = rooms.light(p.s), on = p.blank ? 0 : lamp(clock - p.start) * mixed(rest, 1, glow), up = p === hover && !held ? 1 : 0, k = 1 - Math.exp(-dt * 12);
        p.own.glowUp.value += (up - p.own.glowUp.value) * k;
        p.own.lift.value = held?.piece === p ? Math.max(held.t, held.to ? p.own.glowUp.value * 0.12 : 0) : still ? 0 : p.own.glowUp.value * 0.12;
        p.own.on.value = held?.piece === p ? Math.max(on, held.t) : on; p.shine.lit = (p.blank ? 0 : lamp(clock - p.start) * glow) * (1 - smooth(held?.piece === p ? held.t * 1.5 : 0)) * (1 + p.own.glowUp.value * 0.5);
      }
      for (const l of others) l.lit = l.power * lamp(clock - l.start) * rooms.light(l.s);
      wall.update(lights);
    },
  };
}
const c1 = new T.Color(), mixed = (a, b, k) => a + (b - a) * k;
