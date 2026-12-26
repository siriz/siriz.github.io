// The songs in a tool's clip, in a bar below it: a press plays one with its sound, a second press stops it.
import { t } from './lang.js';
import { ui } from '../data/words.js';

const SIGN = '<svg viewBox="0 0 20 20" aria-hidden="true"><path class="go" d="M5 2.8v14.4L17.4 10z"/><path class="end" d="M4 4h12v12H4z"/></svg>';
export const songBar = (w) => `<div class="songs" role="group" aria-label="${t(ui.songs)}">${w.songs.list.map(([name, bpm]) => `<button type="button" aria-pressed="false">${SIGN}<span><b>${name}</b> <small>${bpm} BPM</small></span></button>`).join('')}</div>`;

// player: clip() gives the video, hold(yes) keeps everyone else from starting or stopping it
export function songs(node, w, player, voice) {
  const buttons = [...node.children], from = w.songs.list.map((song) => song[2]), to = (i) => (from[i + 1] ?? w.songs.end) - 0.2;
  const at = (time) => Math.max(0, from.findLastIndex((x) => time >= x - 0.004)), stop = (v) => { voice.off(); v.pause(); };
  let until = Infinity, frame = 0;
  function tick() { // which song is on the screen, how far it is, and whether it can be heard
    frame = requestAnimationFrame(tick); const v = player.clip(); if (!v) return;
    if (!v.paused && !v.seeking && v.currentTime >= until) stop(v);
    const now = at(v.currentTime), loud = voice.on === w.id;
    buttons.forEach((b, i) => { b.setAttribute('aria-pressed', loud && i === now); b.style.setProperty('--p', i === now ? Math.min(1, (v.currentTime - from[i]) / (to(i) - from[i])).toFixed(3) : 0); });
  }
  node.addEventListener('click', (e) => {
    const i = buttons.indexOf(e.target.closest('button')), v = player.clip(); if (i < 0 || !v) return;
    player.hold(true); if (voice.on === w.id && at(v.currentTime) === i) { stop(v); return; }
    until = to(i); voice.play(w.id, from[i]);
  });
  tick();
  return { tap: () => false, free() { until = Infinity; }, end() { cancelAnimationFrame(frame); player.hold(false); } };
}
