// A clip is heard when asked for: browsers only allow sound after a click, so every clip starts silent. With sound it
// plays once from the beginning, then it is silent again. One at a time; on is the id of the work it belongs to.
export function sound(find, say) {
  let on = null, clip = null, fading = null, ramp = 0;
  function hush() { clearInterval(ramp); if (fading) Object.assign(fading, { muted: true, volume: 1 }); fading = null; }
  function hear(id, v) { hush(); on = id; clip = v; v.loop = false; v.addEventListener('ended', over); say(id); }
  function off(soft) {
    if (!on) return; const v = clip;
    hush(); on = clip = null; v.loop = true; v.removeEventListener('ended', over); say(null); fading = v; if (!soft) { hush(); return; }
    const from = performance.now(); ramp = setInterval(() => { const left = 1 - (performance.now() - from) / 200; v.volume = Math.max(0, left); if (left <= 0) hush(); }, 25); // walking away: it fades. By the clock, because iPhones keep the volume at 1.
  }
  function over() { const v = clip; off(); v.play().catch(() => {}); }
  function start(id, from = 0) {
    const v = find(id); if (!v) return;
    off(); hear(id, v); v.volume = 1; v.muted = false; v.currentTime = from; v.play().catch(() => { if (clip === v) off(); });
  }
  // The player's own mute button in the detail window counts too.
  document.addEventListener('volumechange', ({ target: v }) => {
    const id = v.closest('#detail')?.dataset.of; if (on && v === clip && v.muted) off(); else if (!on && !v.muted && v !== fading && id) hear(id, v);
  }, true);
  return { get on() { return on; }, play: start, toggle(id) { if (on === id) off(); else start(id); }, off() { off(true); }, gone(v) { if (v === clip) off(true); } };
}
