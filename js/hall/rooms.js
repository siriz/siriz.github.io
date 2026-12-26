// The rooms of the hall, one for each section, with a dark gap between two of them. The room the visitor is in is lit: row
// by row from the entrance on, then its works. At its end the light goes on in the next one, behind the wall with its name.
import { Vector4 } from '../lib/three.module.min.js';
import { GAP, ROOMS } from './plan.js';
import { clamp } from './walls.js';

const SPEED = 16, OUT = 0.45; // the light runs one unit in 62.5 ms; seconds until a room is dark again
// A lamp that catches on the second try.
export const lamp = (t) => (t < 0 ? 0 : t < 0.04 ? 0.5 : t < 0.1 ? 0.05 : t < 0.17 ? 0.8 : t < 0.21 ? 0.2 : 1);

export function hallRooms() {
  // now: where the walls stand, how bright they are, and how far the light has come into the room
  const list = ROOMS.map(({ from, to, sight }) => ({ from, to, sight, on: false, since: 9, wave: 0, now: new Vector4(from, to, 0, 0) }));
  const room = (s) => list.find((r) => s < r.to + GAP / 2) ?? list.at(-1);
  return {
    list, uniform: { value: list.map((r) => r.now) }, now: 0,
    // How bright a thing at s is, from 0 to 1. Its lamp goes on when the light has come to it.
    light(s) { const r = room(s); return r.on ? lamp((r.wave - (s - r.from)) / SPEED - 0.12) : clamp(1 - r.since / OUT); },
    update(here, dt, still) {
      this.now = Math.max(0, list.findLastIndex((r) => here >= r.from - GAP));
      list.forEach((r, i) => {
        const last = list[i - 1], on = i === this.now || (i === this.now + 1 && r.from - here < r.sight && last.wave > last.to - Math.max(here, last.from)); r.since += dt;
        if (on !== r.on) { r.on = on; r.since = still ? 9 : 0; if (on) r.wave = still || here > r.from ? 99 : -GAP; } // who comes in backwards finds it lit
        if (on) r.wave = Math.min(99, r.wave + dt * SPEED);
        r.now.z = on ? 1 : clamp(1 - r.since / OUT); r.now.w = r.wave;
      });
    },
  };
}
