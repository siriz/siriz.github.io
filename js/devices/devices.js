// The devices of one work: a phone, and for Tempo the watch that follows it. Both share one set of materials.
import { phone } from './phone.js';
import { watch } from './watch.js';
import { dress, materials, room, veil } from './studio.js';

// Which part of a work's picture is on which device: x, y, width and height, from the lower left corner. Tempo's picture
// (810 x 2320) holds the phone's screen above the watch's, so that both always show the same moment.
const PARTS = { bridge: { phone: [0, 0, 1, 1] }, tempo: { phone: [0, 512 / 2320, 1, 1808 / 2320], watch: [165 / 810, 0, 480 / 810, 480 / 2320] } };
const rooms = new WeakMap(); // one dark and one light studio per renderer
function light(renderer, dark) {
  if (!rooms.has(renderer)) rooms.set(renderer, {});
  return rooms.get(renderer)[dark] ??= room(renderer, dark);
}

// What a drag does to a device: it turns with the pointer, keeps some speed when let go, and swings back the short way.
export const spin = () => ({
  x: 0, y: 0, vx: 0, vy: 0, on: false,
  step(dt) {
    if (this.on) return; const slow = Math.exp(-dt * 3), back = Math.exp(-dt * 0.9), turn = Math.PI * 2;
    this.x -= turn * Math.round(this.x / turn); this.vx *= slow; this.vy *= slow; this.x = (this.x + this.vx * dt) * back; this.y = (this.y + this.vy * dt) * back;
  },
  rest() { Object.assign(this, { x: 0, y: 0, vx: 0, vy: 0, on: false }); },
});

export function devices(id, renderer) {
  const cover = veil(), mat = materials(cover), list = {}, made = { phone, watch };
  for (const [name, part] of Object.entries(PARTS[id])) list[name] = made[name](mat, part);
  return {
    ...list, cover,
    show(map, isVideo) { for (const d of Object.values(list)) d.show(map, isVideo); },
    power(v) { for (const d of Object.values(list)) d.power(v); },
    // What a ray meets first: a tab at the lower edge of the phone's screen, 0 to 4; -1 elsewhere on a device; null beside them.
    hit(ray) {
      const [first] = ray.intersectObjects(Object.values(list).map((d) => d.group)); if (!first) return null;
      return first.object === list.phone.screen && first.uv.y < 0.1 ? Math.min(4, Math.floor(first.uv.x * 5)) : -1;
    },
    tone(dark) { dress(mat, dark); mat.light(light(renderer, dark), 1, dark ? 1.7 : 2.2); },
  };
}
