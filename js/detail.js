// One work up close: a sheet, or in the corridor the wall piece itself with the text beside it.
import { works } from '../data/works.js';
import { toolbox, tools } from '../data/tools.js';
import { ui } from '../data/words.js';
import { media, voice as button, voiced } from './page.js';
import { t, language } from './lang.js';
import { modes, moments } from './modes.js';
import { songBar, songs } from './songs.js';
import { focus } from './focus.js';

const link = (url, label) => `<a class="solid" href="${url}" target="_blank" rel="noopener">${label}</a>`;
// What can be tried: the making-of and the 3D scene of a work, or a tool itself and its source.
const tries = (w) => (w.tool ? [w.open && link(w.open, t(ui.browser)), w.store && link(w.store, t(ui.install)), link(w.source, t(ui.source))] : [
  w.making && `<button class="solid" type="button" data-act="making">${t(ui.making)}</button>`,
  w.viewer && (w.viewer.live ? link(w.viewer.at(language()), t(ui.viewer)) : `<span class="solid" aria-disabled="true">${t(ui.viewer)}</span>`),
  w.viewer && `<small>${t(w.viewer.live ? ui.viewerNote : ui.viewerSoon)}</small>`]).filter(Boolean).join('');
const story = (w) => (w.tool ? `<div><p>${t(w.text)}</p>${w.drawn ? `<p class="aside">${t(toolbox.drawing)}</p>` : ''}${w.note ? `<p class="aside">${t(w.note)}</p>` : ''}</div>` : ui.parts.map(([key, name]) => `<div><h3>${t(name)}</h3><p>${t(w[key])}</p></div>`).join('') + (w.note ? `<p class="aside">${t(w.note)}</p>` : ''));

// hall() gives the 3D scene while the corridor is shown; device(id) a phone app on its device; goTo(item) brings a work or a tool to the front, making(work) shows how it was made.
export function detail(node, { still, hall, device, voice, goTo, making, onOpen, onClose }) {
  const body = document.body, from = focus(), inHall = () => node.classList.contains('hall');
  const box = (q) => node.querySelector(q)?.getBoundingClientRect(), shot = () => { const r = box('.shot'), b = box('.modes,.songs'); return b ? new DOMRect(r.left, r.top, r.width, held[0].songs ? r.height - b.height - 24 : b.top - 14 - r.top) : r; }; // where the work hangs
  const long = (el) => el.scrollHeight > el.clientHeight + 4 && getComputedStyle(el).overflowY === 'auto'; // more text than fits
  let held = [works[0]], solid = null, grab = null, turned = false, following = works[1], bar = null, shown = ''; // solid: what a drag turns; bar: the moments of its clip, if it has some

  function raise() { // the hall says how large the work will hang there
    const [w, h] = hall()?.lift(...held, shot()) ?? []; node.style.setProperty('--w', `${w}px`); node.style.setProperty('--h', `${h}px`);
  }
  // What belongs to the work that was open: its device goes back to the page, and its clip runs on.
  function away() { bar?.end(); bar = null; if (shown) device(shown)?.leave(); shown = ''; solid = grab = null; }
  function open(w, piece) {
    away(); shown = w.id;
    const all = w.tool ? tools : works, after = all[(all.indexOf(w) + 1) % all.length], scene = hall(), stand = !scene && w.device ? device(w.id) : null, was = voice.on === w.id, line = w.songs ? { html: songBar(w) } : moments(w);
    if (!scene || !was) voice.off();
    node.className = scene ? 'hall' : ''; node.style.setProperty('--angle', w.angle); node.dataset.of = w.id;
    node.innerHTML = `<article><div class="shot${stand ? ' deep' : ''}">${scene || stand ? '' : media(w, !still)}${w.voice || (w.heard && !w.songs) ? button(w) : ''}${line?.html ?? ''}${w.device && (scene || stand) ? `<p class="drag">${t(line?.hint ?? ui.drag)}</p>` : ''}</div>
      <div class="body"><div><p class="kind">${t(w.kind)}</p><h2 id="d-title" tabindex="-1" autofocus>${w.title}</h2></div>
      <div class="words">${story(w)}</div>
      <div>${tries(w) ? `<p class="try">${tries(w)}</p>` : ''}
      <p class="acts"><button class="solid" type="button" data-act="close">${t(ui.close)}</button><button type="button" data-act="next">${t(ui.next)(after.title)}</button></p></div></div></article>`;
    node.querySelectorAll('.body>*>*').forEach((e, k) => e.style.setProperty('--n', k));
    if (!node.open) from.keep(); body.classList.add('opened'); voiced(scene ? voice.on : null); onOpen(); node.showModal(); if (long(node.querySelector('.words'))) node.querySelector('.words').tabIndex = 0;
    held = [w, piece]; following = after; turned = false; stand?.enter(node.querySelector('.shot')); if (scene) raise();
    const own = w.media ?? w.id, player = stand ?? (scene ? { clip: () => scene.clip(own), hold: (yes) => scene.hold(own, yes) } : { clip: () => node.querySelector('video'), hold() {} });
    if (line) bar = w.songs ? songs(node.querySelector('.songs'), w, player, voice) : modes(node.querySelector('.modes'), line, player, still);
    solid = w.device ? stand?.drag ?? scene?.drag : null; if (was && !scene) voice.toggle(w.id);
  }
  async function close() {
    if (!node.open || node.classList.contains('leaving')) return;
    if (!inHall() || held[0].heard) voice.off(); node.classList.add('leaving'); if (inHall()) await hall()?.drop(); node.close();
  }
  async function next() { const w = following; await close(); await goTo(w); open(w); }

  // The event arrives late: by then "Next" may already have opened another work.
  node.addEventListener('close', () => { if (node.open) return; hall()?.drop(); away(); node.textContent = ''; node.classList.remove('leaving'); body.classList.remove('opened'); from.back(); onClose(); });
  node.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  node.addEventListener('click', (e) => {
    if (turned) { turned = false; return; } // the end of a drag, not a click
    const { act } = e.target.dataset; if (e.target.closest('[data-sound]')) bar?.free(); if (e.target.closest('[data-sound],.modes,.songs')) return;
    if (bar && e.target.closest('.shot') && bar.tap((inHall() ? hall() : device(node.dataset.of))?.hit(e.clientX, e.clientY) ?? (e.target.closest('.flat') ? -1 : null))) return;
    if (act === 'next') next(); else if (act === 'making') making(held[0]); else if (act === 'close' || e.target === node || (inHall() && !e.target.closest('.body'))) close();
  });
  // In the corridor, scrolling on puts the work back and walks away.
  node.addEventListener('wheel', (e) => {
    const side = node.querySelector('.body'), words = node.querySelector('.words'), beside = side.contains(e.target);
    if (beside && long(words)) { if (!words.contains(e.target)) words.scrollTop += e.deltaY * (e.deltaMode ? 16 : 1); return; } // over the title or the buttons too
    if (!inHall() || (beside && long(side))) return;
    e.preventDefault(); if (Math.abs(e.deltaY) > 20) close();
  }, { passive: false });
  addEventListener('resize', () => { if (node.open && inHall()) raise(); });

  // A device turns under the pointer and, let go, swings back.
  node.addEventListener('pointerdown', (e) => {
    turned = false; if (!solid || e.button || !e.target.closest('.shot') || e.target.closest('button')) return;
    grab = { x: e.clientX, y: e.clientY, far: 0, time: e.timeStamp }; e.target.setPointerCapture(e.pointerId); Object.assign(solid, { on: true, vx: 0, vy: 0 });
  });
  node.addEventListener('pointermove', (e) => {
    if (!grab || !solid) return; const dx = (e.clientX - grab.x) * 0.0085, dy = (e.clientY - grab.y) * 0.005, dt = Math.max(0.008, (e.timeStamp - grab.time) / 1000);
    solid.x += dx; solid.y = Math.max(-0.5, Math.min(0.5, solid.y + dy)); solid.vx += (dx / dt - solid.vx) * 0.4; solid.vy += (dy / dt - solid.vy) * 0.4;
    grab.far += Math.hypot(e.clientX - grab.x, e.clientY - grab.y); Object.assign(grab, { x: e.clientX, y: e.clientY, time: e.timeStamp });
    if (grab.far > 6) { turned = true; node.querySelector('.drag')?.classList.add('done'); }
  });
  for (const end of ['pointerup', 'pointercancel']) node.addEventListener(end, (e) => { if (grab && solid) { solid.on = false; if (e.timeStamp - grab.time > 80) solid.vx = solid.vy = 0; } grab = null; });

  return { open, get isOpen() { return node.open; } };
}
