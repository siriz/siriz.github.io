// Ties the styles, the languages and the scroll position together.
import './sheets.js';
import { works } from '../data/works.js';
import { tools } from '../data/tools.js';
import { skills } from '../data/career.js';
import { ui } from '../data/words.js';
import { build, fill, fillHeadline, slim, STYLES, voiced } from './page.js';
import { firstLanguage, setLanguage, t, typeface } from './lang.js';
import { accents } from './accent.js';
import { headline } from './headline.js';
import { craft } from './craft.js';
import { detail } from './detail.js';
import { hand } from './hand/hand.js';
import { drift } from './drift.js';
import { glide } from './glide.js';
import { spot } from './spot.js';
import { sound } from './sound.js';
import { clips } from './clips.js';
import { stops } from './stops.js';
import { flatFigures, rgb } from './figures/flat.js';
import { more } from './more.js';

const $ = (s) => document.querySelector(s), body = document.body, tones = {};
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
setLanguage(firstLanguage()); build(); fill();
// A tab that is loaded again comes back in the style, the light and the place it had; a new visit starts with the first style.
let last = null; const again = document.wasDiscarded || performance.getEntriesByType('navigation')[0]?.type !== 'navigate';
if (again) try { last = JSON.parse(sessionStorage.getItem('view')); } catch { /* storage can be blocked */ }
for (const e of ['pagehide', 'visibilitychange']) addEventListener(e, () => { try { sessionStorage.setItem('view', JSON.stringify([style, tones, standing()])); } catch { /* as above */ } });

// step: where the visitor walks, in stops; now: the section in front, near: the stop in front, told: its text is shown
let scene = null, hall = null, apps = null, style = STYLES[0][0], step = 0, now = 0, near = 0, told = true, front = -1, telling = 0;
const sections = [...document.querySelectorAll('section')], links = [...$('#index').children], places = stops(sections), items = Object.fromEntries([...works, ...tools].map((w) => [w.id, w]));
const marks = accents(places.list, still), figures = flatFigures([...document.querySelectorAll('.drawing canvas')], still);
// The clip of a work that can be heard: in the open window, on the wall, on its device or on the page
const heard = (id) => $('#detail video') ?? (style === 'corridor' ? scene?.clip(items[id].media ?? id) : items[id].device && apps?.get(id)?.clip()) ?? $(`#${id} .media video,.tool[data-of=${id}] video`);
const voice = sound(heard, voiced);
const sheet = detail($('#detail'), { still, voice, hall: () => (style === 'corridor' ? scene : null), device: (id) => apps?.get(id), goTo, making, onOpen() { tip(null); apps?.show(false); }, onClose: () => apps?.show(style !== 'corridor') });
// How a work was made: a view of its own, loaded when it is first asked for. What lies behind it rests meanwhile.
let film = null;
async function making(work) {
  let clip = null; film ??= import('./process/process.js').then((m) => m.making($('#process'), {
    still, onOpen() { voice.off(); scene?.rest(true); clip = $('#detail video'); if (clip?.paused) clip = null; clip?.pause(); }, onClose() { scene?.rest(false); clip?.play().catch(() => {}); },
  }));
  (await film).open(work);
}
const past = more($('#more'), { onOpen() { tip(null); scene?.rest(true); }, onClose() { scene?.rest(false); } });
const paper = hand($('#hand'), sections, { still, blocked: () => sheet.isOpen || past.isOpen });
const depth = drift(sections, still);
const roll = still ? null : glide(sections, { ready: () => style === 'plain' && !$('dialog[open]'), moved: depth.at });
const place = spot(sections, () => { depth.at(scrollY); onScroll(); });
const title = headline(sections[0], { still, go: (id) => travel(sections.indexOf($(`#${id}`))), over: (id) => tip(items[id]) });
const proof = craft($('#skills'), { still, resting: () => !!$('dialog[open]'), over: tip, hall: () => (style === 'corridor' ? scene : null), open: (id) => (items[id] ? sheet.open(items[id]) : visit(places.first[sections.indexOf($('#enterprise'))] + skills.case.step)) });
slim.addEventListener('change', () => { title.shut(); fillHeadline(style); emphasise(); });

function setTone(tone) {
  body.dataset.tone = tones[style] = tone; scene?.tone(tone === 'dark'); paper.tone(tone === 'dark'); figures.tone(); const css = getComputedStyle(body), ink = css.getPropertyValue('--ink');
  apps?.tone(tone === 'dark', ink); title.tone(tone === 'dark', ink); proof.tone(tone === 'dark', ink); $('meta[name=theme-color]')?.setAttribute('content', css.getPropertyValue('--bg'));
  $('#tone').title = t(tone === 'dark' ? ui.toLight : ui.toDark); $('#tone').setAttribute('aria-label', $('#tone').title);
}
// The stop a reader is at. In a section with several, it is the one nearest to the middle of the window.
function standing() {
  if (style === 'corridor') return near; const from = places.first[now], own = places.list.slice(from, from + places.list[from].of); if (style === 'hand' || own.length < 2) return from;
  const away = own.map(({ el }) => { const { top, bottom } = el.getBoundingClientRect(); return Math.abs(top + bottom - innerHeight); }); return from + away.indexOf(Math.min(...away));
}
function stand(stop, behavior = 'instant') {
  const { section, el, k } = places.list[stop];
  if (style === 'corridor') scrollTo({ top: places.top(places.list[stop]), behavior }); else if (style === 'plain' && k && section.offsetHeight > innerHeight * 1.04) el.scrollIntoView({ block: el.offsetHeight > innerHeight * 0.8 ? 'start' : 'center', behavior }); else section.scrollIntoView({ behavior });
}
// Another style starts at its beginning, because each one has an opening of its own.
function setStyle(id, stop = 0) {
  voice.off(); body.classList.add('fresh'); // no text of the old style fades out over the new one
  style = body.dataset.style = id; $('#hint').textContent = t(ui.hint[id] ?? '');
  document.querySelectorAll('#styles button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === id));
  // Only in the corridor does every step of a section travel by itself; elsewhere it takes the distance of its section.
  if (id === 'corridor') enter(); else for (const { el, of } of places.list) if (of > 1) { el.style.removeProperty('--d'); el.classList.remove('here', 'gone'); }
  fillHeadline(id); stand(stop); step = stop; place.note(); // the hall opens at this step, without a walk from the old one
  setTone(tones[id] ?? STYLES.find(([name]) => name === id)[2]); paper.show(id === 'hand'); depth.show(id === 'plain'); roll?.show(id === 'plain'); scene?.show(id); apps?.show(id !== 'corridor'); figures.show(id !== 'corridor', id === 'plain'); title.show(id === 'plain'); proof.show(id !== 'corridor');
  onScroll(); void body.offsetWidth; body.classList.remove('fresh'); emphasise();
}
function speak(code) {
  voice.off(); title.shut(); proof.shut(); setLanguage(code, true); marks.rest(); fill(); onScroll(); emphasise();
  $('#hint').textContent = t(ui.hint[style] ?? ''); setTone(body.dataset.tone); scene?.speak(); apps?.speak();
}
// Emphasised words are measured, so their entrance waits a moment for the typeface.
function emphasise() {
  marks.open(style === 'plain'); typeface($('#main').textContent).then(() => { depth.fit(); marks.go(); onScroll(); title.begin(); proof.begin(); });
}
function onScroll() {
  const plain = style === 'plain', walk = style === 'corridor';
  told = true;
  if (walk) { step = places.walk(scrollY + 1); [near, told] = places.at(step); now = places.list[near].n; }
  else { // one section, then the next
    const mid = scrollY + innerHeight * (plain ? 0.42 : 0.5); now = sections.findIndex((s) => mid < s.offsetTop + s.offsetHeight);
    if (now < 0 || (plain && scrollY + innerHeight > document.documentElement.scrollHeight - 2)) now = sections.length - 1; near = step = places.first[now];
  }
  // How many stops or screens a section is past its resting place: emphasised parts travel at their own speed.
  const gone = (n) => { if (walk) return places.past(step, n); const { offsetTop: top, offsetHeight } = sections[n], rest = Math.min(Math.max(scrollY, top), Math.max(top, top + offsetHeight - innerHeight)); return (scrollY - rest) / innerHeight; };
  const travel = (el, d) => { if (!still && !plain && Math.abs(d) < 1.6) el.style.setProperty('--d', d.toFixed(3)); };
  sections.forEach((e, n) => { e.classList.toggle('on', n === now && told); e.classList.toggle('past', n < now || (n === now && !told)); travel(e, gone(n)); });
  if (walk) places.list.forEach(({ el, of }, i) => { if (of > 1) { el.classList.toggle('here', i === near); el.classList.toggle('gone', i < near); travel(el, step - i); } });
  links.forEach((e, n) => e.setAttribute('aria-current', n === now));
  if (now !== front) { // where only ticks are shown, the name of the section appears for a moment
    front = now; if (!sheet.isOpen) voice.off(); $('#index').classList.add('tell'); clearTimeout(telling); telling = setTimeout(() => $('#index').classList.remove('tell'), 1400);
  }
  body.classList.toggle('moved', style === 'hand' ? scrollY > 8 : step > 0.5);
  // In the corridor the year on a board, or in the profile, waits until it can be seen.
  const clear = (from, to) => from < to || !places.list[from].el.matches('.job,#end') || Math.abs(step - from) < (places.list[from].el.id ? 0.24 : 0.4);
  marks.at(({ from, to }) => (walk ? near >= from && near <= to && clear(from, to) : places.list[from].n === now), ({ from, to }) => (walk ? Math.max(from - step, step - to) : Math.abs(gone(places.list[from].n))));
}
// Simple: a jump scrolls there, and the works it passes keep their entrance for later.
function travel(i) { if (!roll) { stand(places.first[i]); return; } marks.hold(); roll.go(sections[i].offsetTop, marks.go); }
function visit(stop) { const { n } = places.list[stop]; if (style === 'hand') paper.go(n, true); else if (style === 'plain') travel(n); else stand(stop, still ? 'instant' : 'smooth'); }
async function goTo(item) {
  const stop = places.of(item.id); if (stop !== standing() || !item.tool) stand(stop); onScroll();
  if (style === 'corridor' && scene) for (let n = 0; n < 40 && !scene.settled(); n++) await new Promise((ok) => setTimeout(ok, 50));
}
function tip(w) { $('#tip').classList.toggle('on', !!w); if (w) { $('#tip').style.setProperty('--angle', w.angle); $('#tip span').innerHTML = t(ui.open)(t(w.title)); } }

$('#styles').addEventListener('click', (e) => { const { id } = e.target.dataset; if (id && id !== style) setStyle(id); });
$('#lang').addEventListener('click', (e) => { if (e.target.dataset.lang) speak(e.target.dataset.lang); });
$('#tone').addEventListener('click', () => setTone(body.dataset.tone === 'dark' ? 'light' : 'dark'));
$('#main').addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b && !e.target.closest('[data-sound]')) sheet.open(items[b.dataset.open]); else if (e.target.closest('[data-more]')) past.open(); });
document.addEventListener('click', (e) => { const b = e.target.closest('[data-sound]'); if (b) voice.toggle(b.dataset.sound); });
document.addEventListener('visibilitychange', () => { if (document.hidden) voice.off(); });
document.addEventListener('click', (e) => {
  const to = e.target.closest('a[href^="#"]'); if (!to || style === 'corridor') return;
  e.preventDefault(); (style === 'hand' ? paper.go : travel)(sections.indexOf($(to.getAttribute('href'))), true);
});
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
addEventListener('pointermove', (e) => { $('#tip').style.transform = `translate(${Math.min(e.clientX + 16, innerWidth - 190)}px,${e.clientY + 18}px)`; });
clips(document.querySelectorAll('.media video'), still, voice);

// The colour of a work in the pictures behind its device: the light of the hall on dark pages, an ink on light ones
const hues = Object.fromEntries(works.map((w) => [w.id, (dark) => (dark ? w.hue : `rgb(${rgb(`oklch(.56 .13 ${w.angle})`)})`)]));

// The hall is a world of its own: it is fetched when someone points at it, and built when they walk in.
const world = () => import('./hall/stage.js');
function enter() {
  hall ??= world().then(({ stage }) => stage($('#gl'), { still, stepNow: () => step, onHover: tip, onOpen: sheet.open, onWord: proof.press, onWalk: travel }))
    .then((s) => { scene = s; setTone(body.dataset.tone); s.speak(); s.show(style); body.classList.add('hall'); })
    .catch((e) => { console.warn('3D unavailable', e); Object.assign($('[data-id=corridor]'), { disabled: true, title: t(ui.flat) }); if (style === 'corridor') setStyle('plain', standing()); });
}
for (const e of ['pointerenter', 'focus']) $('[data-id=corridor]').addEventListener(e, () => world().catch(() => {}), { once: true });
// The devices come after everything the first screen needs.
const idle = window.requestIdleCallback ?? ((f) => setTimeout(f, 400));
const devices = () => idle(() => import('./devices/views.js').then(({ views }) => {
  body.classList.add('solids'); apps = views([...document.querySelectorAll('.media:has(.flat)')], hues, still, depth.fit); setTone(body.dataset.tone); apps.show(style !== 'corridor');
}).catch((e) => console.warn('3D unavailable', e)));

Object.assign(tones, last?.[1]); setStyle(STYLES.find(([id]) => id === last?.[0])?.[0] ?? style); if (places.list[last?.[2]]) stand(last[2]); body.classList.add('ready');
if (document.readyState === 'complete') devices(); else addEventListener('load', devices, { once: true });
