// The two apps on the page, on their devices. Each has a canvas of its own, drawn only while it can be seen.
// The devices turn with the scroll position; in the detail window they turn under the pointer.
import * as T from '../lib/three.module.min.js';
import { devices, spin } from './devices.js';
import { SIZE as PHONE } from './phone.js';
import { BACK } from './watch.js';
import { apart, SWEEP } from './apart.js';
import { backdrop } from './backdrop.js';
import { library } from '../media.js';

const FOV = 24, HALF = Math.tan((FOV * Math.PI) / 360), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const POSE = { bridge: { phone: [-0.24, -1], motif: 1 }, tempo: { phone: [0.24, 1], watch: [-0.42, -1.25], motif: 2 } }; // angle at rest, and which way it turns
const ease = (p) => Math.sign(p) * Math.abs(p) ** 1.25, ray = new T.Raycaster(), wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
let mx = 0, my = 0; addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; } });

async function view(figure, id, still, onSlow) {
  const canvas = Object.assign(document.createElement('canvas'), { className: 'device' }), renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = T.ACESFilmicToneMapping; canvas.setAttribute('aria-hidden', 'true');
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, 10, 4000), set = devices(id, renderer), back = backdrop(), U = back.uniforms, own = POSE[id];
  scene.add(back.mesh, set.phone.group); if (set.watch) scene.add(set.watch.group);
  let dark = true, seen = false, close = false, wanted = true, raf = 0, last = 0, time = 0, pace = 16, spent = 0, most = 2;
  let place = null, turn = 0, pitch = 0, tx = 0, ty = 0; const drag = spin();
  const lib = await library([id], (_, map, ratio, isVideo) => { set.show(map, isVideo); again(); }, still);

  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio, most, Math.sqrt(3.4e6 / (w * h))), css = getComputedStyle(canvas), read = (name) => css.getPropertyValue(name).trim().split(/\s+/).map(Number);
    renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); cam.aspect = w / h;
    // The stylesheet says where they stand: x and y of the centre and the height, as parts of the canvas. F: the distance of the eye, in pixels.
    const [x, y, tall] = read('--phone'), [a, b, d] = set.watch ? read('--watch') : [], F = h / 2 / HALF, deep = (k) => (F * 45) / (k * d * h) + BACK;
    const one = { c: x * w, q: (k) => ((k * tall * h) / PHONE[1]) * SWEEP.phone }, two = { c: a * w, q: (k) => (F / deep(k)) * SWEEP.watch };
    const edge = w / 2 - Math.max(6, (w - 420) * 0.08); // room at the sides
    const fit = set.watch ? apart(F, [-edge, edge], one, two, Math.max(8, h * 0.015)) : 1, unit = PHONE[1] / (fit * tall * h), far = F * unit;
    cam.position.z = far; cam.updateProjectionMatrix(); place = { unit, phone: new T.Vector3(one.c * unit, y * h * unit, 0) }; U.size.value.set(w, h); U.scale.value = 1 / ratio; U.line.value = w < 600 ? 1.2 : 1.6; U.cut.value = +css.getPropertyValue('--cut') * h || 9999; U.spread.value = +css.getPropertyValue('--spread') || 1; U.level.value = (+css.getPropertyValue('--level') || 0) * h; U.motif.value = css.getPropertyValue('--motif').trim() === '0' ? 0 : own.motif;
    if (set.watch) { const away = deep(fit); place.watch = new T.Vector3((two.c * away) / F, (b * h * away) / F, far - away); }
    again();
  }
  function pose(dt) {
    const r = canvas.getBoundingClientRect(), p = close || still ? 0 : ease(clamp((r.top + r.height / 2 - innerHeight / 2) / innerHeight, -1, 1)), k = still ? 1 : 1 - Math.exp(-dt * 9);
    turn += (p - turn) * k; pitch += (p * 0.3 - pitch) * k; if (!still) { tx += (mx - tx) * k * 0.5; ty += (my - ty) * k * 0.5; }
    drag.step(dt);
    const float = still ? 0 : 1, put = (d, name, n) => {
      const [rest, way] = own[name], g = d.group; g.position.copy(place[name]); g.position.y += Math.sin(time * 0.9 + n * 2) * 0.9 * float;
      g.rotation.set(0.05 + pitch + ty * 0.07 + drag.y, rest + way * turn * 0.95 + tx * 0.13 + drag.x + Math.sin(time * 0.55 + n) * 0.035 * float, turn * -0.05 * way);
    };
    put(set.phone, 'phone', 0); if (set.watch) put(set.watch, 'watch', 1);
    const on = (g, out) => { const s = cam.position.z / (cam.position.z - g.position.z) / place.unit; out.set(g.position.x * s, g.position.y * s); return s; };
    const s = on(set.phone.group, U.phone.value); U.round.value = 13 * s; U.body.value.set(Math.max(6, 36 * Math.abs(Math.cos(set.phone.group.rotation.y))) * s, 76.4 * s, 1, 0);
    if (set.watch) { U.body.value.w = 22 * on(set.watch.group, U.watch.value); U.body.value.z = Math.max(0.35, Math.abs(Math.cos(set.watch.group.rotation.y))); }
  }
  function draw(dt) {
    if (!place) return; pose(dt); U.time.value = still ? 2.1 : time; renderer.render(scene, cam);
  }
  function tick(now) {
    raf = requestAnimationFrame(tick); const gap = now - last, dt = Math.min(0.05, gap / 1000); last = now; time += dt; spent += Math.min(250, gap);
    pace += (Math.min(250, gap) - pace) * 0.06;
    if (spent > 1500 && pace > 26) { // too slow here: fewer pixels, and where even that is far too slow (no graphics card), the flat screen
      const ratio = Math.min(devicePixelRatio, most); if (ratio > 1) { most = Math.max(1, ratio - 0.25); pace = 16; spent = 0; size(); } else if (pace > 70 && spent > 2500 && !close) { onSlow(); return; }
    }
    draw(dt);
  }
  function again() { if ((close || (seen && wanted)) && (still || !raf)) requestAnimationFrame(() => draw(1)); }
  function run() {
    const on = close || (seen && wanted); lib.run(on ? [id] : []);
    if (still) { again(); return; }
    if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } else if (!on) { cancelAnimationFrame(raf); raf = 0; }
  }
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { rootMargin: '-1px' }).observe(canvas); // not for the page next door

  return {
    canvas,
    // The shaders are built in the background, and the first picture is drawn before anybody looks.
    async ready() { await Promise.race([renderer.compileAsync(scene, cam), wait(3000)]); figure.append(canvas); figure.classList.add('deep'); figure.querySelector('video')?.pause(); size(); draw(1); },
    tone(isDark, ink, hue) { dark = isDark; set.tone(dark); U.dark.value = dark ? 1 : 0; U.ink.value.set(ink); U.hue.value.set(hue); again(); },
    wanted(yes) { wanted = yes; run(); },
    enter(node) { close = true; node.prepend(canvas); size(); run(); },
    leave() { if (!close) return; close = false; drag.rest(); figure.append(canvas); size(); run(); },
    drag, clip: () => lib.clip(id), hold: (yes) => lib.hold(id, yes), draw: again, speak: lib.speak,
    hit(x, y) { const r = canvas.getBoundingClientRect(); ray.setFromCamera(new T.Vector2(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2), cam); return set.hit(ray); },
    end() { wanted = close = false; run(); canvas.remove(); renderer.dispose(); renderer.forceContextLoss(); },
  };
}

// Until the page has stood still for a moment, or for two seconds
const rest = () => new Promise((ok) => {
  let quiet = 0; const end = () => { clearTimeout(quiet); clearTimeout(most); removeEventListener('scroll', moved); ok(); }, moved = () => { clearTimeout(quiet); quiet = setTimeout(end, 160); }, most = setTimeout(end, 2000);
  addEventListener('scroll', moved, { passive: true }); moved();
});

// hues: the colour of each work, for its motif. Nothing is loaded before one of the figures comes near.
export function views(figures, hues, still, onMade) {
  const made = new Map(); let tone = [true, '#f4f4f2'], wanted = false, over = false, line = Promise.resolve();
  const flat = (figure) => { figure.classList.remove('deep'); figure.classList.add('only'); };
  function giveUp() {
    over = true; near.disconnect();
    for (const figure of figures) {
      const id = figure.closest('section').id, { top, bottom } = figure.getBoundingClientRect(); made.get(id)?.end(); made.set(id, null); flat(figure);
      if (top < innerHeight && bottom > 0) figure.querySelector('video')?.play().catch(() => {});
    }
    onMade(); console.warn('No graphics card at work here: the devices are shown flat.');
  }
  const make = async (figure) => {
    const id = figure.closest('section').id; if (made.has(id)) return; made.set(id, null);
    try {
      const v = await view(figure, id, still, giveUp), dress = () => v.tone(...tone, hues[id](tone[0])); dress(); await v.ready(); if (over) { v.end(); flat(figure); return; }
      dress(); v.wanted(wanted); made.set(id, v); onMade();
    } catch (e) { flat(figure); console.warn('Flat screen for', id, e); }
  };
  // Two screens ahead, one after the other, and while the page stands still: the first picture of a device takes a moment, which would show in a page that moves.
  const near = new IntersectionObserver((list) => list.forEach(async ({ target, isIntersecting }) => {
    if (!isIntersecting) return; near.unobserve(target); await rest(); if (over) return; const { top, bottom } = target.getBoundingClientRect();
    if (bottom > -2 * innerHeight && top < 3 * innerHeight) line = line.then(() => make(target)); else near.observe(target); // only passed on a journey
  }), { rootMargin: '200% 0px' });
  figures.forEach((f) => near.observe(f));
  const all = () => [...made.values()].filter(Boolean);
  return {
    tone(dark, ink) { tone = [dark, ink]; for (const [id, v] of made) v?.tone(dark, ink, hues[id](dark)); },
    show(yes) { wanted = yes; all().forEach((v) => v.wanted(yes)); },
    speak() { all().forEach((v) => v.speak()); },
    get: (id) => made.get(id),
  };
}
