// The phone apps in the corridor. Their devices float in the hall instead of lying on a wall: from afar they
// stand edge-on, they turn to the visitor who comes near, and swing open like a door for whoever walks on.
import * as T from '../lib/three.module.min.js';
import { path } from './shaders.js';
import { devices, spin } from '../devices/devices.js';
import { SIZE as PHONE } from '../devices/phone.js';
import { BACK } from '../devices/watch.js';
import { apart, SWEEP } from '../devices/apart.js';

const MM = 3.5 / PHONE[1], SIZES = { phone: [...PHONE, 2], watch: [50, 74, BACK + 2] }, NEAR = 3.2; // a phone is 3.5 units tall in a hall of 6; NEAR: how far from the eye a chosen work hangs
// stop: where the visitor stands before them. at: x, y and distance along the hall; rest: the angle seen from there;
// way: how they turn; front: x, y and size in the space beside the text, as parts of its width and height.
const PLACES = {
  bridge: { stop: 38.4, ratio: 0.52, phone: { at: [0.45, 0.1, 43.4], big: 1, rest: -0.3, way: -1, front: [0, 0, 0.96] } },
  tempo: { stop: 52.4, ratio: 0.98, phone: { at: [-1.2, 0.1, 57.5], big: 1, rest: 0.27, way: 1, front: [-0.24, 0, 0.9] },
    watch: { at: [1.2, -0.25, 57.3], big: 1.5, rest: -0.42, way: -1.15, front: [0.25, -0.08, 1.16] } },
};
const ray = new T.Raycaster(), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (t) => t * t * (3 - 2 * t);

export function hallDevices(renderer, scene, hall, bg) {
  const front = new T.Scene(), drag = spin(), a = new T.Vector3(), b = new T.Vector3(), q = new T.Quaternion(), r = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), hand = new T.Euler(), U = hall.U;
  const list = Object.entries(PLACES).map(([name, spot]) => {
    const set = devices(name, renderer), piece = hall.pieces.find((p) => p.name === name), aim = new T.Vector3();
    set.cover.behind.value = bg;
    const parts = ['phone', 'watch'].filter((n) => set[n]).map((n) => {
      const part = { ...spot[n], name: n, group: set[n].group, size: SIZES[n], side: Math.sign(spot[n].at[0]) }, [x, y, s] = part.at;
      path(x, y, -s, a); path(0, 0, -spot.stop, b); aim.add(a); part.face = Math.atan2(b.x - a.x, b.z - a.z); scene.add(part.group); return part;
    });
    aim.divideScalar(parts.length); piece.ratio = spot.ratio; piece.device = { parts, aim, show: set.show };
    return { name, spot, set, piece, parts, up: false };
  });

  // Side by side in front, with room to turn: the x of each and their size, worked out when the space f changes.
  function places(d, f) {
    const key = [f.x, f.z, f.w].join(); if (d.key === key) return d.put; d.key = key;
    const spots = d.parts.map((p) => ({ c: f.x + p.front[0] * f.z, q: (k) => ((k * p.front[2] * f.w) / PHONE[1]) * SWEEP[p.name] })), [one, two] = spots;
    const fit = two ? apart(NEAR, [f.x - f.z / 2, f.x + f.z / 2], one, two, f.w * 0.035) : 1; d.put = { x: spots.map((s) => s.c), fit }; return d.put;
  }

  return {
    drag, scene: front,
    get inFront() { return list.some((d) => d.up); },
    tone(dark) { list.forEach((d) => d.set.tone(dark)); },
    hit(x, y, cam) { ray.setFromCamera(a.set(x, y, 0), cam); return list.find((d) => d.up)?.set.hit(ray) ?? null; }, // on the devices in front
    update(dt, time, cam, px, py, still) {
      const here = -cam.position.z, tight = cam.aspect < 1 ? 0.76 : 1, idle = still ? 0 : 1; drag.step(dt);
      for (const d of list) {
        const { own } = d.piece, k = smooth(clamp(own.lift.value)), held = hall.held === d.piece, ahead = d.spot.phone.at[2] - here, seen = held || (ahead > -2.5 && ahead < 38);
        if (held !== d.up) { d.up = held; drag.rest(); d.parts.forEach((p) => (held ? front : scene).add(p.group)); } // in front it is drawn over the hall
        d.parts.forEach((p) => { p.group.visible = seen; }); if (!seen) continue;
        const edge = U.reveal.value * 46 - 3, out = 1 - smooth(clamp((ahead - edge + 2) / 3)), far = Math.exp(-Math.max(0, ahead - 9) * 0.045) * (0.25 + 0.75 * Math.max(hall.rooms.light(d.spot.phone.at[2]), held ? 1 : 0)) * (held ? 1 : U.dim.value) * U.fade.value * out;
        d.set.cover.seen.value = held ? Math.max(far, k) : far; d.set.power(own.on.value);
        d.parts.forEach((p, n) => {
          const [x, y, s] = p.at, way = s - here - (s - d.spot.stop), come = way > 0 ? smooth(clamp(way / 12)) : 0, go = way < 0 ? smooth(clamp(-way / 4.4)) : 0;
          path((x + p.side * go * 1.2) * tight, y - (1 - tight) * 1.7 + Math.sin(time * 0.9 + n * 2) * 0.03 * idle, -s, p.group.position);
          e.set(0.05 + come * 0.3 - go * 0.12 + py * 0.05, p.face + p.rest * (1 - own.glowUp.value * 0.45) + p.way * (come * 1.75 - go * 1.25) + px * 0.14 + Math.sin(time * 0.55 + n) * 0.04 * idle, 0); q.setFromEuler(e);
          let size = MM * p.big * tight * (1 + own.glowUp.value * 0.03);
          if (k) { // the way to the front: one whole turn on the way, so the back shows too; there it turns first and then tips a little, so it never leans into the other one
            const f = own.front.value, [, w, big] = p.front, put = places(d, f); a.set(put.x[n], f.y + w * f.w, -NEAR).applyMatrix4(cam.matrixWorld); p.group.position.lerp(a, k);
            hand.set(0.05 + py * 0.1 + drag.y * 0.7, p.rest * 0.8 + px * 0.2 + drag.x + Math.sin(time * 0.55 + n) * 0.04 * idle, 0); r.setFromEuler(hand).premultiply(cam.quaternion); q.slerp(r, k);
            size += ((put.fit * big * f.w) / PHONE[1] - size) * k;
          }
          p.group.quaternion.copy(q); if (k) p.group.rotateY((1 - k) * Math.PI * 2 * p.side * -1); p.group.scale.setScalar(size); p.group.updateMatrixWorld();
        });
      }
    },
  };
}
