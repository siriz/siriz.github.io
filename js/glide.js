// Simple: the page glides. A turn of the wheel moves the place the page is heading for, and the page follows softly, so that the
// notches of a wheel become one movement. It ends where the hand ends it: nothing pulls the page on or holds it back afterwards.
// Fingers, arrow keys, the scrollbar and a search keep the browser's own way of scrolling.
import { place, screens } from './drift.js';

const SOFT = 6.4, QUICK = 16; // how fast the page follows a wheel with notches, and a touchpad, per second
const NOTCH = 1.2, LINE = 36; // how far a notch goes, in notches of the browser, and the height of a line for browsers that count in lines
const CREEP = 36; // pixels per second at the end, so that it is an end and no creeping from pixel to pixel
const PAGES = { PageDown: 1, PageUp: -1, ' ': 1 };
const swing = (k) => { const q = 1 - (1 - k) ** 1.6; return q < 0.5 ? 4 * q ** 3 : 1 - 4 * (1 - q) ** 3; }; // off at once, and a long soft end

// ready(): the page may be moved. moved(y): called in the same frame in which the page has moved.
export function glide(sections, { ready, moved }) {
  let at = 0, to = 0, shown = 0, raf = 0, last = 0, beat = 16, pace = SOFT, heard = 0, notches = false, trip = null; // beat: the usual time between two pictures here, in ms
  const clamp = (y) => Math.min(document.documentElement.scrollHeight - innerHeight, Math.max(0, y));

  // The places where a screen of the page fills the window; a longer one has a second place, where its end does.
  function rests() {
    const list = sections.flatMap((s) => { const own = screens(s), tops = own.map((e) => place(e) - parseFloat(getComputedStyle(e).scrollMarginTop)), end = place(s) + s.offsetHeight - innerHeight; return end > tops.at(-1) + 8 ? [...tops, end] : tops; });
    return [...new Set(list.map((y) => Math.round(clamp(y))))].sort((a, b) => a - b);
  }
  function put(y) { at = y; scrollTo({ top: y, behavior: 'instant' }); shown = scrollY; moved(scrollY); }
  function stop() { cancelAnimationFrame(raf); raf = 0; const { done } = trip ?? {}; trip = null; at = to = scrollY; done?.(); }
  function step(now) {
    const gap = Math.max(0, now - last), dt = Math.min(gap, beat * 2.5); last = now; beat += (Math.min(250, gap) - beat) * 0.15; // where one picture is late, the page goes on from the place it had reached
    if (trip) { trip.gone += dt; const k = Math.min(1, trip.gone / trip.ms); put(trip.from + (to - trip.from) * swing(k)); if (k === 1) { stop(); return; } } else {
      const left = to - at, move = Math.max(Math.abs(left) * (1 - Math.exp((-dt * pace) / 1000)), (CREEP * dt) / 1000);
      put(move >= Math.abs(left) ? to : at + Math.sign(left) * move); if (at === to) { stop(); return; }
    }
    raf = requestAnimationFrame(step);
  }
  function run() { if (raf) return; last = performance.now(); raf = requestAnimationFrame(step); }
  // A journey to a place on the page. done() follows at its end, also when the visitor ends it.
  function go(y, done) {
    stop(); to = clamp(y); if (Math.abs(to - at) < 1) { done?.(); return; }
    trip = { from: at, gone: 0, ms: 420 + 330 * Math.sqrt(Math.abs(to - at) / innerHeight), done }; run();
  }

  function turn(e) {
    const px = e.deltaY * [1, LINE, innerHeight * 0.9][e.deltaMode]; if (!px || e.defaultPrevented || !e.cancelable || e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (!ready() || window.visualViewport?.scale > 1.01) return; // a page that is zoomed in moves inside the window first
    e.preventDefault(); if (trip) stop(); if (!raf) at = to = scrollY;
    // A wheel starts with a whole notch, a touchpad with a few pixels.
    const now = performance.now(), way = px * NOTCH; if (now - heard > 160) notches = Math.abs(px) >= 50 || e.deltaMode > 0; heard = now;
    if (!notches) to = clamp(to + px); else { const near = clamp(to + way), rest = rests().find((y) => Math.abs(y - near) <= Math.abs(way) / 2); to = rest ?? near; } // a notch that would end just beside such a place ends there
    pace = notches ? SOFT : QUICK; run();
  }
  // A page further is the next screen, and nothing on the way to it is left out.
  addEventListener('keydown', (e) => {
    const way = PAGES[e.key] * (e.key === ' ' && e.shiftKey ? -1 : 1); if (!way || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || !ready()) return;
    if (e.key === ' ' && e.target.closest('button,input,select,textarea,summary,video,audio')) return;
    const from = trip ? to : scrollY, next = rests().filter((y) => (y - from) * way > 8); e.preventDefault(); if (next.length) go(way > 0 ? next[0] : next.at(-1));
  });
  for (const name of ['touchstart', 'scroll']) addEventListener(name, () => { if (raf && (name === 'touchstart' || Math.abs(scrollY - shown) > 2)) stop(); }, { passive: true }); // something else moves the page
  return {
    go, stop,
    // The other styles never wait for this listener.
    show(want) { stop(); (want ? addEventListener : removeEventListener)('wheel', turn, { passive: false }); },
  };
}
