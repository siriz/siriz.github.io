// The making of VehicleCamSplat as one continuous scene. s runs from 0 (the wall of photos) to 6 (the finished view in its window).
import * as T from '../../lib/three.module.min.js';
import { cards, eyeOf } from './cards.js';
import { dots } from './dots.js';
import { street } from './street.js';
import { sheet, street as ROAD } from './poses.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ramp = (s, a, b) => { const x = clamp((s - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
const texture = (url) => new Promise((ok, no) => new T.TextureLoader().load(url, (t) => { t.colorSpace = T.NoColorSpace; t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = T.LinearFilter; ok(t); }, undefined, no));
const exact = (t) => { t.minFilter = t.magFilter = T.NearestFilter; return t; };

// Views in the car's own frame at the chosen moment: x ahead, y left, z up. [eye, looking at, lens]
const YAW = -0.69254, CAR = new T.Vector3(41.012, -30.378, 0);
const world = ([x, y, z]) => new T.Vector3(x * Math.cos(YAW) - y * Math.sin(YAW), x * Math.sin(YAW) + y * Math.cos(YAW), z).add(CAR);
function view(eye, target, fov) {
  const a = world(eye), b = world(target), m = new T.Matrix4().lookAt(a, b, new T.Vector3(0, 0, 1));
  return { fov, target: b, far: a.distanceTo(b), turn: new T.Quaternion().setFromRotationMatrix(m) };
}
const PHOTO = eyeOf(sheet.moment * 6), photoTurn = new T.Quaternion().setFromRotationMatrix(PHOTO.matrix), ahead = new T.Vector3(0, 0, -1).applyQuaternion(photoTurn);
const VIEWS = {
  wall: view([-20, -9, 9], [8, 1, 1], 40), route: view([-1.2, -2.8, 3.5], [6.5, 1.4, 0.9], 42),
  photo: { fov: 2 * Math.atan(450 / 1252.8131) * 180 / Math.PI, target: PHOTO.at.clone().addScaledVector(ahead, 12), far: 12, turn: photoTurn, x: 826.5881 / 1600 - 0.5, y: 469.9847 / 900 - 0.5 }, // this lens is not quite in the middle of its picture
  depth: view([-5.2, -6, 12.6], [19, -0.8, 0.4], 42), sort: view([-2.92, 10.93, 9.31], [23.17, 0.38, 0.7], 42),
  whole: view([-40, -14, 22], [10, 5, -9], 42), chase: { fov: 50, target: null, far: 16, turn: new T.Quaternion(-0.30261, 0.55596, 0.67997, -0.37011).normalize() },
};
VIEWS.chase.target = new T.Vector3(8.813, -5.34, 4.179).addScaledVector(new T.Vector3(0, 0, -1).applyQuaternion(VIEWS.chase.turn), 16);
const PATH = [['wall', 0], ['route', 0.25, 1], ['photo', 1.45, 2], ['depth', 2.42, 2.88], ['sort', 3.02, 3.5], ['whole', 4.02, 4.7], ['chase', 5, 5.5]];

export async function makeScene(canvas, base) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' }); renderer.setClearColor(0, 0);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 16 / 9, 0.05, 600), box = { x: 0, y: 0, w: 1, h: 1 }, hit = new T.Vector3(), at = { target: new T.Vector3(), turn: new T.Quaternion(), far: 1, fov: 40 };
  let W = 1, H = 1, ratio = 1; const ground = new T.Color(); let wall = null, photo = null, road = null;
  const add = (part) => { scene.add(part.mesh); part.uniforms.ground.value = ground; return part; };
  const ready = texture(`${base}cards.webp`).then((t) => { t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; wall = add(cards(t)); });
  const rest = Promise.all([Promise.all([texture(`${base}front.webp`), texture(`${base}layers.webp`)]).then(([a, b]) => { photo = add(dots(a, exact(b), PHOTO.matrix, innerWidth < 760 ? 640 : 960)); }), texture(`${base}street.webp`).then((t) => { road = add(street(exact(t), CAR.clone().sub(new T.Vector3(...ROAD.from, 0)).dot(new T.Vector3(...ROAD.dir, 0)) / ROAD.len)); })]);

  function place(s, lookX, lookY) {
    let a = VIEWS.wall; Object.assign(at, { far: a.far, fov: a.fov, x: 0, y: 0 }); at.target.copy(a.target); at.turn.copy(a.turn);
    for (const [name, from, to] of PATH) { const v = VIEWS[name], q = to ? ramp(s, from, to) : 0; if (!q) continue; at.target.lerp(v.target, q); at.turn.slerp(v.turn, q); at.far *= (v.far / at.far) ** q; at.fov += (v.fov - at.fov) * q; at.x += ((v.x ?? 0) - at.x) * q; at.y += ((v.y ?? 0) - at.y) * q; }
    const turn = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -lookX).multiply(at.turn).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -lookY));
    cam.quaternion.copy(turn); cam.position.set(0, 0, at.far).applyQuaternion(turn).add(at.target); cam.fov = at.fov; cam.aspect = box.w / box.h;
    cam.setViewOffset(box.w, box.h, -box.x - at.x * box.w, -box.y - at.y * box.h, W, H); // a 16:9 picture stands in the box, and the scene goes on around it
  }
  return {
    ready, rest,
    // box: where the 16:9 picture belongs, in CSS pixels
    size(w, h, b, most = 2) { W = w; H = h; Object.assign(box, b); ratio = Math.min(devicePixelRatio, most); renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); },
    ground(css, ink) { ground.set(css).convertLinearToSRGB(); if (wall) wall.uniforms.ink.value.set(ink).convertLinearToSRGB(); },
    draw(s, lookX = 0, lookY = 0) {
      place(s, lookX, lookY); const held = ramp(s, 1, 1.18) * (1 - ramp(s, 1.5, 1.82)), px = (box.h / 2 / Math.tan((cam.fov * Math.PI) / 360)) * ratio;
      if (wall) {
        const u = wall.uniforms, v = VIEWS.wall, d = 7, unit = (2 * d * Math.tan((v.fov * Math.PI) / 360)) / box.h, wide = Math.max(W, H * (sheet.cols * 16) / (sheet.rows * 9)) * unit * 1.02;
        u.wall.value.compose(v.target.clone().add(new T.Vector3(0, 0, v.far - d).applyQuaternion(v.turn)), v.turn, new T.Vector3(1, 1, 1)); u.wallAt.value.set((W / 2 - box.x - box.w / 2) * unit, -(H / 2 - box.y - box.h / 2) * unit);
        u.wallSize.value.set(wide, (wide * sheet.rows * 9) / (sheet.cols * 16)); u.out_.value = clamp((s - 0.12) / 0.86); u.gone.value = s > 1.98 && s < 4 ? 1 : 0; u.hold.value = held; u.fade.value = Math.max(1 - ramp(s, 1.62, 1.92), ramp(s, 4, 4.2) * (1 - ramp(s, 4.8, 5.15))); wall.mesh.visible = u.fade.value > 0 || s < 2;
      }
      if (photo) {
        const u = photo.uniforms; photo.mesh.visible = s > 0.985; u.hold.value = held; u.px.value = px; u.lift.value = ramp(s, 2.1, 2.42); u.far.value = clamp((s - 2.08) / 0.38); u.apart.value = ramp(s, 2.45, 2.85); u.sort.value = ramp(s, 3.05, 3.4); u.back.value = ramp(s, 3.98, 4.12);
        u.drop.value = clamp((s - 3.5) / 0.32); u.trim.value = ramp(s, 4, 4.2); u.dim.value = 0; u.grow.value = 1.5 - 0.5 * ramp(s, 4.2, 4.8); if (s > 4.6) photo.mesh.visible = false;
      }
      if (road) { const u = road.uniforms; u.px.value = px; u.rise.value = clamp((s - 4.02) / 0.62); u.dim.value = ramp(s, 5.45, 5.8) * 0.88; road.mesh.visible = s > 4; }
      renderer.render(scene, cam);
    },
    // Where a place of the world is on the canvas, in CSS pixels
    spot([x, y, z]) { hit.set(x, y, z).project(cam); return [(hit.x + 1) / 2 * W, (1 - hit.y) / 2 * H]; },
    sharpness(most) { ratio = Math.min(devicePixelRatio, most); renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); return ratio; },
    end() { renderer.dispose(); renderer.forceContextLoss(); },
  };
}
