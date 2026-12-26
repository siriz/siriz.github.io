// Builds the page once, the same text and media for every style.
// fill() then writes the words of the active language into the existing elements.
import { works } from '../data/works.js';
import { tools } from '../data/tools.js';
import { ui, profile, references } from '../data/words.js';
import { LANGS, file, language, t } from './lang.js';
import { logos, speaker } from './logos.js';
import { sign, touch } from './cue.js';
import { chapterHtml, chapters, fillChapters } from './chapters.js';

// id, label, default tone
export const STYLES = [['plain', 'Simple', 'dark'], ['corridor', 'Corridor', 'dark'], ['hand', 'Hand', 'light']];

const $ = (s, root = document) => root.querySelector(s);
// Hand invites without a word about the hand: a spot to press, and something dark that comes near behind it.
const LURE = `<svg viewBox="-60 -60 120 120" aria-hidden="true"><radialGradient id="near"><stop stop-color="currentColor"/><stop offset=".45" stop-color="currentColor" stop-opacity=".42"/><stop offset=".75" stop-color="currentColor" stop-opacity=".1"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
  <circle class="near" r="44" fill="url(#near)"/><path class="wake" pathLength="1" d="M0 0V-54"/><circle class="ring" r="9"/><circle class="spot" r="9"/></svg>`;
const link = (label, url) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;

// A phone app stands on its device (views.js); until that is drawn, or without 3D, its flat screen does.
const from = (w) => `media/${w.media ?? file(w.id)}`;
const screen = (w, controls) => (w.clip
  ? `<video src="${from(w)}.mp4" poster="${from(w)}.jpg" muted loop playsinline ${controls ? `${w.device || w.songs ? '' : 'controls '}autoplay` : 'preload="none"'} aria-label="${t(ui.demo)(w.title)}"></video>`
  : `<img src="${from(w)}.jpg" alt="${t(ui.screen)(w.title)}"${w.tool ? ' loading="lazy"' : ''}>`);
export const media = (w, controls) => (w.device ? `<span class="flat">${screen(w, controls)}</span>` : screen(w, controls));
export const voice = (w, extra = '') => `<button class="sound${extra}" type="button" data-sound="${w.id}" aria-pressed="false">${speaker}<span></span></button>`;

const work = (w, i) => `
<section id="${w.id}" style="--angle:${w.angle}"><div class="copy">
  <div class="head"><p class="count">${i + 1} / ${works.length}</p><p class="kind"></p><h2>${w.title}</h2></div>
  <figure class="media" data-open="${w.id}">${media(w)}${w.voice ? voice(w) : ''}</figure>
  <div class="more">
    <p class="lead"><span></span><b class="says"></b></p>
    <p class="fig"><strong><b class="counts">${w.figure[0]}</b><i>${w.figure[1]}</i></strong><span class="label"></span></p>
    ${w.voice ? voice(w, ' side') : ''}<button class="solid" type="button" data-open="${w.id}"></button>
  </div>
</div></section>`;

export function build() {
  $('#main').innerHTML = `
<section id="start"><div class="copy"><h1><span></span><b class="says"></b></h1>
  <nav class="bill">${works.map((w) => `<a href="#${w.id}" data-film="${w.id}" style="--angle:${w.angle}"><b>${w.title}</b><span></span></a>`).join('')}</nav><p class="tags"></p><p class="best"></p></div>
  <a class="down${touch ? ' swipe' : ''}" href="#${works[0].id}">${sign.replace('<svg', '<svg aria-hidden="true"')}<span></span></a>
  <p class="lure">${LURE}<span><b></b> <i></i></span><span><b></b> <i></i></span></p></section>
${works.map(work).join('')}${chapterHtml(ui, media, voice)}
<section id="end"><div class="copy">
  <div class="card"><div class="me"><img src="media/me.webp" width="247" height="247"><div><h2>Sungsil Hwang</h2><p class="role"></p></div></div>
  <dl class="credits"></dl>
  <nav class="links">${profile.links.map(([label, url]) => link(`${logos[label]}<span>${label}</span>`, url)).join('')}</nav></div>
  <aside class="refs"></aside>
</div></section>`;
  $('#index').innerHTML = [['start'], ...works.map((w) => [w.id, w.title]), ...chapters.map((c) => [c.id]), ['end']].map(([id, title = '']) => `<a href="#${id}"><span>${title}</span></a>`).join('');
  $('#styles').innerHTML = STYLES.map(([id, label]) => `<button type="button" data-id="${id}">${label}</button>`).join('');
  $('#lang').innerHTML = LANGS.map(([code, name]) => `<button type="button" data-lang="${code}" lang="${code}" aria-label="${name}">${code.toUpperCase()}</button>`).join('');
}

// The buttons for sound, wherever they stand, say what a press would do. id: the work that is heard now, if one is
export function voiced(id) {
  document.querySelectorAll('[data-sound]').forEach((b) => { const on = b.dataset.sound === id; b.setAttribute('aria-pressed', on); b.lastElementChild.textContent = t(on ? ui.soundOff : ui.soundOn); });
}

const say = (el, [light, bold]) => { el.children[0].textContent = light; el.children[1].textContent = bold; };
// On an upright phone Simple breaks the long word of the headline, so that its letters can be large.
export const slim = matchMedia('(max-width:760px) and (max-aspect-ratio:1/1)');
export const fillHeadline = (style) => say($('#start h1'), t(style === 'plain' && slim.matches ? ui.slim : ui.headline));

export function fill() {
  $('.name small').textContent = t(ui.role); document.title = `Sungsil Hwang — ${t(profile.role).replaceAll('\u200b', '')}`;
  for (const [id, label] of [['styles', ui.style], ['lang', ui.language], ['index', ui.sections]]) $(`#${id}`).setAttribute('aria-label', t(label));
  document.querySelectorAll('#lang button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === language()));

  $('#index [href="#start"] span').textContent = t(ui.start); $('#index [href="#end"] span').textContent = t(profile.label);
  for (const c of chapters) $(`#index [href="#${c.id}"] span`).textContent = t(c.name);

  fillHeadline(document.body.dataset.style); $('.bill').setAttribute('aria-label', t(ui.works)); works.forEach((w, i) => { $('.bill').children[i].lastElementChild.textContent = t(w.kind); });
  $('.tags').innerHTML = t(ui.tags).map((x) => `<span>${x}</span>`).join('');
  $('.best').innerHTML = t(touch ? ui.best.touch : ui.best.mouse).map((x) => `<span>${x}</span>`).join(' ');
  $('.down span').innerHTML = t(touch ? ui.down.swipe : ui.down.scroll);
  document.querySelectorAll('.lure span').forEach((el, i) => say(el, t(touch ? ui.lure.touch : ui.lure.mouse)[i]));

  fillChapters();
  for (const w of tools) { const el = $(`[data-of="${w.id}"] .media`).firstElementChild; el.setAttribute(w.clip ? 'aria-label' : 'alt', t(w.clip ? ui.demo : ui.screen)(w.title)); }
  for (const w of works) {
    const s = $(`#${w.id}`), clip = $('video', s), src = `media/${file(w.id)}`;
    $('.kind', s).textContent = t(w.kind); say($('.lead', s), t(w.line)); $('.label', s).textContent = t(w.figure[2]);
    $('.solid', s).innerHTML = t(ui.open)(w.title);
    if (!clip) { $('img', s).alt = t(ui.screen)(w.title); continue; }
    clip.setAttribute('aria-label', t(ui.demo)(w.title));
    if (clip.getAttribute('src') !== `${src}.mp4`) { const on = !clip.paused; clip.poster = `${src}.jpg`; clip.src = `${src}.mp4`; if (on) clip.play().catch(() => {}); }
  }

  voiced(null);
  const end = $('#end');
  $('.me img', end).alt = t(profile.portrait); $('.role', end).textContent = t(profile.role);
  $('.credits', end).innerHTML = profile.facts.map(([name, value]) => `<div><dt>${t(name)}</dt><dd>${t(value)}</dd></div>`).join('');
  $('.links', end).setAttribute('aria-label', t(profile.contact));
  $('.refs', end).innerHTML = `<h3>${t(references.title)}</h3><p>${t(references.note)} ${link(t(references.licences), 'licenses.txt')}</p><dl>${references.list.map(([id, name, items]) => `
    <div data-of="${id}"><dt>${name}</dt><dd>${items.map(([title, url, by]) => `<span>${link(t(title), url)}, ${by}</span>`).join('')}</dd></div>`).join('')}</dl>`;
}
