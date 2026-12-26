// Mouse and fingers, as the hand needs them: where they are, how fast they go, and what they have hold of.
// The mouse holds the paper, and so does a finger while `catches` says so. Any other finger scrolls the page by itself:
// it only tells where it is, and how far it went without the page. That happens past the first and the last page.
const STALE = 90, blend = (v, next) => v + (next - v) * 0.5; // after so many ms without a move there is no speed left

export function pointers(awake, catches, { over, down, up, touch, lift }) {
  let held = null, pressed = null, finger = null;
  const live = (e) => awake() && (e.pointerType === 'mouse' || catches() || held?.id === e.pointerId);

  addEventListener('pointermove', (e) => {
    if (!live(e)) return;
    const { clientX: x, clientY: y } = e, at = performance.now(), out = x < 0 || y < 0 || x >= innerWidth || y >= innerHeight;
    if (e.pointerType === 'mouse') over(out ? null : { x, y, quiet: 0, hot: !!e.target.closest?.('a,button,[data-open],.glazed') });
    if (held?.id !== e.pointerId) return; // once let go, moving the mouse no longer moves the paper
    held.v = blend(held.v, ((held.y - y) / Math.max(4, at - held.at)) * 1000); Object.assign(held, { at, x, y });
    if (held.paper && Math.hypot(x - held.x0, y - held.y0) > 5) held.moved = true;
    if (out) leave(); else if (!e.buttons) release();
  });
  addEventListener('pointerdown', (e) => {
    pressed = null; if (!live(e) || e.button) return;
    const { clientX: x, clientY: y } = e, paper = !e.target.closest('a,button,header');
    const grip = { id: e.pointerId, t: 0, lag: 0, x, y, x0: x, y0: y, v: 0, at: performance.now(), paper };
    if (down(grip, e)) held = pressed = grip;
  });
  function release() {
    const grip = held; held = null; if (!grip) return;
    if (performance.now() - grip.at > STALE) grip.v = 0; up(grip);
  }
  // Leaving the window lets go, even with the button still down. Coming back, the hand only follows until the next press.
  function leave() { if (held) { held.left = true; release(); } }
  addEventListener('pointerup', release); addEventListener('pointercancel', release); addEventListener('blur', leave);
  addEventListener('mousedown', (e) => { if (held?.paper) e.preventDefault(); }); // no text selection or picture dragging
  addEventListener('click', (e) => { if (pressed?.left || pressed?.base !== undefined) { pressed = null; e.preventDefault(); e.stopPropagation(); } }, true); // the end of a drag is no click
  document.documentElement.addEventListener('pointerleave', () => { over(null); leave(); });

  function read(e) {
    if (!awake() || held || e.touches.length > 1) return;
    const { clientX: x, clientY: y } = e.touches[0], t = e.timeStamp; finger ??= { from: y + scrollY, y, t, v: 0 };
    let far = y + scrollY - finger.from; // what the finger did and the page did not: it counts only where there is nothing left to scroll
    if (far > 0 ? scrollY > 0 : scrollY < document.documentElement.scrollHeight - innerHeight - 1) { finger.from += far; far = 0; }
    if (t > finger.t) finger.v = blend(finger.v, ((y - finger.y) / Math.max(4, t - finger.t)) * 1000);
    touch(Object.assign(finger, { x, y, t, far }), e);
  }
  addEventListener('touchstart', read, { passive: true }); addEventListener('touchmove', read, { passive: true });
  for (const end of ['touchend', 'touchcancel']) addEventListener(end, (e) => {
    const last = finger; finger = null; if (last) { if (e.timeStamp - last.t > STALE) last.v = 0; lift(last); }
  }, { passive: true });
}
