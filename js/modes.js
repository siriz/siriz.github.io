// The moments of an app's clip, in a bar below its device. Tempo's modes stand there as its own tab bar; LiveBridge's three
// moments tell how one sentence is put right. A press takes the clip to that moment, and the clip waits at its end.
// A tap on the device does the same: on one of the phone's own tabs, elsewhere for the next moment.
import { t } from './lang.js';
import { ui } from '../data/words.js';

const TABS = 5; // so many modes are tabs in the app; what follows them is shown only here
const bar = (kind, label, buttons) => `<div class="modes${kind}" role="group" aria-label="${t(label)}">${buttons.join('')}</div>`;
const button = (name, style, inside) => `<button type="button" data-mode="${name}"${style} aria-pressed="false">${inside}</button>`;

// What a work has to show there: its markup, its hint, and when each moment begins. ring: the moments a tap goes through;
// tabs: they are also tabs on the phone; seen: when each one stands on the phone; again: a second press plays it again.
export function moments(w) {
  if (w.modes) {
    const { names, cues, end } = w.modes, ring = names.slice(0, TABS).map(([name]) => name);
    return { html: bar('', ui.modes, names.map(([name, hue]) => button(name, ` style="--c:${hue}"`, name))), hint: ui.dragTap, cues, end, ring, tabs: true, again: (name) => name === 'edit' };
  }
  if (!w.turns) return null;
  const { steps, end } = t(w.turns);
  return {
    html: bar(' turns', ui.turns.label, steps.map(([name, text, lang]) => button(name, '', `<small>${t(ui.turns[name])}</small><span lang="${lang}"><i>${text}</i></span>`))),
    hint: ui.dragNext, cues: steps.map(([name, , , from]) => [from, name]), end, ring: steps.map(([name]) => name), seen: steps.map((step) => step[4]), again: () => true,
  };
}

// player: clip() gives the video, hold(yes) keeps everyone else from starting or stopping it, draw() shows it where nothing moves by itself.
export function modes(node, { cues, end, ring, tabs, seen, again }, player, still) {
  const buttons = [...node.children], last = cues.length - 1;
  const at = (time) => Math.max(0, cues.findLastIndex(([from]) => time >= from - 0.004)), rest = (i) => (cues[i + 1]?.[0] ?? end) - 0.12;
  let until = Infinity, now = '', frame = 0, calm = 0;
  if (still && seen) { const v = player.clip(); if (v) v.currentTime = rest(last) - 0.05; } // where nothing moves, the outcome is what stands on the phone

  function tick() {
    frame = requestAnimationFrame(tick); const v = player.clip(); if (!v) return;
    const late = v.currentTime - until; if (late >= 0 && !v.seeking && (!v.paused || late > 0.05)) { v.pause(); if (late > 0.05) v.currentTime = until; } // after a slow frame it goes back
    calm = v.paused ? calm + 1 : 0; if (still && calm < 5) player.draw?.();
    const time = v.currentTime, name = cues[at(time)][1];
    seen?.forEach((from, i) => { // each moment fills like a stretch of the clip, and its words count once the phone shows them
      const [start] = cues[i]; buttons[i].style.setProperty('--p', Math.min(1, Math.max(0, (time - start) / (rest(i) - start))).toFixed(3)); buttons[i].classList.toggle('seen', time >= from);
    });
    if (name === now) return;
    now = node.dataset.now = name; buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === name));
  }
  function go(name) {
    const v = player.clip(); if (!v) return;
    const i = name === now && !seen ? at(v.currentTime) : cues.findLastIndex(([, n]) => n === name); player.hold(true); until = rest(i); v.loop = false; // or a slow frame could miss the end
    if (still) v.currentTime = until - 0.05; else if (name !== now || again(name)) v.currentTime = cues[i][0];
    v.play().catch(() => {});
  }
  node.addEventListener('click', (e) => { const mode = e.target.closest('button')?.dataset.mode; if (mode) go(mode); });
  tick();
  return {
    // tab: the number of the phone's own tab, -1 for any other place on a device, null beside them
    tap(tab) { if (tab === null) return false; go((tabs && ring[tab]) || ring[(ring.indexOf(now) + 1) % ring.length]); return true; },
    free() { until = Infinity; }, // the clip runs through, for whoever wants to hear all of it
    end() { cancelAnimationFrame(frame); const v = player.clip(); if (v) v.loop = true; player.hold(false); },
  };
}
