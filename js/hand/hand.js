// A hand behind the paper. Nothing shows it until the page is touched or turned for the first time: then it comes from
// far behind and strikes the paper. From there on it follows the cursor as a pale shadow and is dark only where it touches:
// pressing puts the fingers under the cursor, and dragging pulls the paper along with them.
// One wheel or key gesture is one pull. On touch screens scrolling stays native and the hand follows the finger.
import { shadow } from './hand-shadow.js';
import { edge } from './edge.js';
import { gestures } from './gestures.js';
import { pointers } from './pointers.js';
import { stamp, wipe } from './prints.js';
import { rests } from './rests.js';

const DRAG = 0.68, STRIKE = 0.36, FAR = 4.6; // seconds for one pull and for the first arrival, and how far away that starts
// Distance from the paper and strength of the shadow.
const REST = [1.7, 0.6], FOLLOW = [1.45, 0.3], NEAR = [0.75, 0.42], QUIET = [2.5, 0.17];
const io = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2), mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const OTHER = 'a,button,header,[data-open]'; // a press here means something else, so the hand keeps its secret
const jump = (top) => scrollTo({ top, behavior: 'instant' });

export function hand(canvas, pages, { still, blocked }) {
  const root = document.documentElement, ink = shadow(canvas), ends = edge(pages), places = rests(pages), pose = { x: 0, y: 0, gap: FAR, turn: 0, tone: 0 };
  let met = false, shy = false, strike = 0, greet = null; // the first touch; shy: the next touch on the first page will be it
  let on = false, dark = false, raf = 0, last = 0, w = 1, h = 1, unit = 80, seen = 0, aim = innerWidth < 760 ? 0.76 : 0.6; // where the hand rests, beside the words
  let cursor = null, grip = null, glide = null; // the mouse: where it is, what it holds, a page let go
  let pull = null, after = 0, wait = 0, slide = 0; // one gesture, one page; slide: the hand runs on when the paper slips away
  let touch = null, hold = 0, dy = 0; // dy: from the finger or the cursor up to the middle fingertip

  const size = () => { w = innerWidth; h = innerHeight; unit = ink.size(w, h); };
  const end = () => root.scrollHeight - h, top = (i) => Math.min(pages[i].offsetTop, end());
  const foot = (i) => Math.min(pages[i].offsetTop + Math.max(0, pages[i].offsetHeight - h), end()); // a page can be longer than the window
  const reads = (i) => places.of(pages[i]).map((y) => Math.min(y, end())); // then it is read from one rest to the next
  const page = () => { if (glide) return glide.page; let best = 0; pages.forEach((p, i) => { if (p.offsetTop <= scrollY + h / 2) best = i; }); return best; };
  const snap = (yes) => root.classList.toggle('paged', yes), awake = () => on && !still && !blocked(), busy = () => pull && !pull.tug && !pull.end;
  const column = () => clamp(cursor ? cursor.x / w : aim, 0.24, 0.76) * w; // where the hand reaches for a page

  function meet(x, y) {
    if (met || !ink.ready()) return false;
    met = true; hush(false); strike = STRIKE; Object.assign(pose, { x, y: Math.min(y, h - 3.4 * unit), gap: FAR, turn: 0, tone: 0 }); return true; // high enough to see the whole hand
  }
  function stepStrike(dt) { // slow and pale at first, then all at once; while the page slides it waits, and lands as the page stops
    strike -= dt; if (!pull && Math.abs(scrollY - seen) > 300 * dt) strike = Math.max(strike, STRIKE * 0.45);
    const k = 1 - Math.max(0, strike) / STRIKE; pose.gap = FAR * (1 - k ** 2.2); pose.tone = Math.min(1, 1.6 * k);
    if (strike <= 0) { root.classList.add('met'); stamp(pages[page()], pose, unit); hold = 0.3; }
  }
  // From where it lies the hand pulls the page to another place. A tug lets go again: that is what the hand does after
  // a first touch that asked for nothing else, to show what it is for.
  function take(to, press, tug) { snap(false); pull = { t: 0, press, from: scrollY, to, ...pose, x1: pose.x, y1: pose.y, way: Math.sign(to - scrollY), reach: 0, tug }; }
  const tug = () => (scrollY > end() - 4 ? resist(-1, true) : take(Math.min(scrollY + h * 0.13, end()), 0.01, true));
  // Past the first and the last page there is nothing to turn. The hand pulls all the same: the paper gives a little,
  // holds, and slips out of its fingers. way: 1 down at the first page, -1 up at the last; there: the hand is on the paper.
  function resist(way, there) {
    const x1 = there ? pose.x : column(), y = there ? pose.y : clamp(pose.y, 0.34 * h, 0.7 * h), first = meet(x1, y);
    pull = { t: 0, press: first ? STRIKE : there ? Math.max(0.01, strike) : 0.15, ...pose, x1, y1: first ? pose.y : y, way, reach: 0, end: true };
  }
  function slip(way, speed) { ends.free(speed); pull = grip = touch = null; hold = 0; slide = way * 0.6 * h; wait = 0.34; root.classList.remove('grip'); snap(true); }
  // Before the first touch on the first page a finger does not scroll: the hand answers it, like the mouse.
  const hush = (yes) => { shy = yes && on && !still && !met && ink.ready() && page() === 0; root.classList.toggle('shy', shy); };

  function stepPull(dt) {
    pull.t += dt; const { press, from, to } = pull;
    if (pull.t < press) { const k = io(pull.t / press); pose.x = mix(pull.x, pull.x1, k); pose.y = mix(pull.y, pull.y1, k); pose.gap = mix(pull.gap, 0, k ** 0.7) + Math.sin(Math.PI * k) * pull.reach; pose.turn = mix(pull.turn, -0.03, k); return; }
    if (pull.end) { const { x, y, gone } = ends.strain(pull.t - press, pull.way); pose.x = pull.x1 + x; pose.y = pull.y1 + y; if (gone) slip(pull.way); return; }
    const k = Math.min(1, (pull.t - press) / DRAG), way = pull.tug ? Math.sin(Math.PI * k) ** 1.4 : io(k);
    jump(mix(from, to, way));
    const gone = scrollY - from; pose.y = pull.y1 - gone; pose.turn = -0.03 + 0.06 * way;
    if (Math.abs(gone) > h) pose.gap = Math.min(3, (Math.abs(gone) / h - 1) * 4); // a long jump: the hand flicks and lets go
    if (k < 1) return;
    pull = null; wait = 0.12; pose.y = clamp(pose.y, -0.3 * h, 1.1 * h); snap(true);
    if (after) { const more = after; after = 0; go(more.index ?? page() + more); }
  }
  function stepGrip(dt, to) {
    grip.t += dt; const { x } = grip, y = grip.y + dy, rate = 30 + grip.t * 500;
    pose.y += grip.lag; to('gap', 0, 24); to('tone', 1, 20); to('turn', -0.02, 10); to('x', x, rate); to('y', y, rate);
    if (grip.moved && grip.base === undefined && strike <= 0 && (grip.t > 0.08 || Math.hypot(pose.x - x, pose.y - y) < 9)) { grip.base = pose.y; grip.from = scrollY; snap(false); root.classList.add('grip'); }
    if (grip.base !== undefined) { // the paper goes exactly as far as the hand; past the ends it holds the hand back
      const want = grip.from - (pose.y - grip.base), got = clamp(want, 0, end()), far = got - want;
      jump(got); grip.lag = far - ends.hold(far); pose.y -= grip.lag;
    }
    else if (grip.up && grip.t > (grip.first ? STRIKE + 0.25 : 0.24)) { const { first } = grip; grip = null; if (first) tug(); }
  }
  function stepGlide(dt) {
    glide.v += ((glide.to - glide.at) * 170 - glide.v * 26) * dt; glide.at += glide.v * dt;
    const done = Math.abs(glide.to - glide.at) < 0.6 && Math.abs(glide.v) < 14;
    jump(done ? glide.to : glide.at); if (done) { glide = null; snap(true); }
  }
  function hover(dt, t, to) {
    wait -= dt; if (cursor) cursor.quiet += dt;
    const [gap, tone] = !cursor ? REST : cursor.hot ? NEAR : cursor.quiet > 1.4 ? QUIET : FOLLOW;
    to('gap', gap + Math.sin(t * 1.3) * 0.25, 4.2); to('tone', tone, 4); to('turn', Math.sin(t * 0.7) * 0.02, 2);
    if (wait >= 0) { pose.y += slide * dt; slide *= Math.exp(-9 * dt); }
    else { slide = 0; to('x', cursor ? cursor.x : aim * w, cursor ? 6 : 2.2); to('y', cursor ? cursor.y + 0.3 * unit : h * 0.93 + Math.sin(t * 0.9) * 5, cursor ? 6 : 2.6); }
  }
  function tick(now) {
    raf = requestAnimationFrame(tick); const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const to = (key, value, rate) => { pose[key] += (value - pose[key]) * (1 - Math.exp(-dt * rate)); };
    if (pull) { to('tone', 1, 14); stepPull(dt); }
    else if (grip) stepGrip(dt, to);
    else if (touch) { to('x', touch.x, 20); to('y', touch.y + dy - touch.lag, 20); to('gap', 0, 16); to('tone', 1, 14); }
    else if (strike > 0) { /* let go before the hand was there: it comes all the same */ }
    else if (hold > 0) { // the page still glides under the finger's hand
      hold -= dt; pose.y -= scrollY - seen; to('gap', 0.2, 6);
      if (hold <= 0 && greet !== null) { if (Math.abs(scrollY - greet) < 4) tug(); greet = null; }
    }
    else hover(dt, now / 1000, to);
    if (glide && !grip) stepGlide(dt);
    if (strike > 0) stepStrike(dt);
    ends.step(dt); seen = scrollY; if (met) ink.draw(pose, dark);
  }
  function go(index, link) { // link: a certain page was asked for, not just the next one
    const here = page(), way = link ? 0 : Math.sign(index - here);
    const more = Math.abs(index - here) === 1 ? reads(here).filter((y) => (y - scrollY) * way > 4) : []; // of a long page, still to be read
    const to = more.length ? here : clamp(index, 0, pages.length - 1), beyond = more.length ? 0 : Math.sign(to - index); // beyond: 1 before the first page, -1 after the last
    const goal = more.length ? more.at(way > 0 ? 0 : -1) : beyond < 0 ? end() : way < 0 ? reads(to).at(-1) : top(to);
    if (still) { pages[to].scrollIntoView({ behavior: 'instant' }); return; }
    if (grip && !grip.up) return; grip = null; // a click on a link has let go already
    if (busy()) { if (link) after = { index }; else if (pull.t > pull.press + DRAG * 0.35) after = Math.sign(index - here) || pull.way; return; } // one more pull may wait its turn
    if (pull?.end) { if (beyond) return; ends.free(); }
    if (!glide && to === here && Math.abs(scrollY - goal) < 4) { if (beyond) resist(beyond); return; }
    const down = goal > scrollY, x1 = column(), first = meet(x1, h * 0.74), y1 = first ? pose.y : h * (down ? 0.74 : 0.2); glide = null; snap(false);
    pull = { t: 0, press: first ? STRIKE : down ? 0.2 : 0.3, from: scrollY, to: goal, ...pose, x1, y1, way: down ? 1 : -1, reach: Math.min(1.8, Math.max(0, Math.abs(y1 - pose.y) / h - 0.3) * 3) };
  }

  addEventListener('resize', () => { if (on) { size(); if (met) ink.draw(pose, dark); } });
  function letGo() {
    const { page: from, first, base, v } = grip, far = grip.y0 - grip.y, turn = clamp(from + Math.sign(far), 0, pages.length - 1), lies = clamp(scrollY, top(from), foot(from));
    if (first && base === undefined && Math.abs(far) > 24) { // a first swipe, over before the hand was there: it does what was asked
      grip = null; if (turn === from) resist(-Math.sign(far), true); else take(top(turn), Math.max(0.01, strike)); return;
    }
    if (base === undefined && !(grip.moved && Math.abs(v) > 600)) { grip.up = true; grip.moved = false; return; } // a click: the touch stays visible for a moment
    if (ends.held) { slip(ends.held, clamp(v, -1500, 1500) * -0.3); return; }
    const gone = scrollY - lies, reach = gone + v * 0.25; // how far the page has been pulled out of the window
    const want = from + (Math.abs(reach) > h * 0.16 && reach * gone >= 0 && (gone || foot(from) - top(from) < 8) ? Math.sign(reach) : 0), next = clamp(want, 0, pages.length - 1);
    grip = null; if (next !== want) { resist(next - want, true); return; }
    glide = { page: next, to: next === from ? clamp(lies + v * 0.25, top(from), foot(from)) : next < from ? reads(next).at(-1) : top(next), at: scrollY, v }; wait = 0.1; root.classList.remove('grip');
  }
  gestures(awake, { here: page, last: pages.length - 1, go });
  pointers(awake, () => shy, {
    over(place) { cursor = place; },
    down(held, e) {
      if (busy() || (!met && e.target.closest(OTHER))) return false;
      if (pull?.end) ends.free(); else if (pull) glide = { page: page(), to: pull.from, at: scrollY, v: 0 }; pull = null;
      dy = -0.3 * unit; const first = meet(held.x, held.y + dy); if (first) dy = pose.y - held.y; // the pads of the fingers lie under the cursor
      if (e.pointerType !== 'mouse') aim = clamp(held.x / w, 0.22, 0.78);
      grip = Object.assign(held, { page: page(), first }); return true;
    },
    up(held) { if (held === grip) letGo(); },
    touch(finger, e) {
      if (grip || (!met && e.type === 'touchstart' && e.target.closest(OTHER))) return;
      if (pull) { if (pull.end) ends.free(); pull = null; snap(true); }
      if (!touch) dy = -0.35 * unit; touch = finger; aim = clamp(finger.x / w, 0.22, 0.78); finger.lag = finger.far - ends.hold(finger.far);
      if (meet(finger.x, finger.y + dy)) { greet = scrollY; dy = pose.y - finger.y; }
    },
    lift(finger) { if (touch && ends.held) slip(ends.held, clamp(finger.v, -1500, 1500) * 0.3); else if (touch) { touch = null; hold = 0.35; } },
  });

  return {
    go,
    tone(isDark) { dark = isDark; },
    show(want) {
      on = want; snap(want); places.show(want); root.classList.remove('grip'); cancelAnimationFrame(raf); pull = grip = glide = touch = greet = null; ends.reset(); wipe();
      if (strike > 0) met = false; strike = 0; // an arrival cut short did not happen
      if (!want || still) { hush(false); ink.clear(); return; }
      size(); ink.load().then(() => hush(true)); hush(true); Object.assign(pose, { x: aim * w, y: h * 1.25, gap: FAR }); seen = scrollY; last = performance.now(); raf = requestAnimationFrame(tick);
    },
  };
}
