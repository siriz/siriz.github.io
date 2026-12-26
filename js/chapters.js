// The sections after the works: cases, tools, skills and career. The same text for every style, arranged by css/chapters.css.
// A .step is a stop of its own in the corridor.
import { enterprise } from '../data/cases.js';
import { toolbox, tools } from '../data/tools.js';
import { career, skills } from '../data/career.js';
import { t } from './lang.js';

const YEAR = new Date().getFullYear(), texts = [];
// Marks an element for a text; i picks the light or the bold half of a phrase. fillChapters() writes the active language into it.
const say = (value, i) => `data-t="${texts.push([value, i]) - 1}"`;
const phrase = (value, strong = 'says') => `<span ${say(value, 0)}></span><b class="${strong}" ${say(value, 1)}></b>`;
const title = (c, extra = '') => `<div class="title"><p class="kind" ${say(c.name)}></p><h2><span ${say(c.title, 0)}></span><span class="key"><b class="says" ${say(c.title, 1)}></b></span></h2>${extra}</div>`;
// The pads are where a swipe comes to rest in the corridor, one for each step.
const section = (c, inside, steps = 1) => `<section id="${c.id}" class="chapter" style="--angle:${c.angle};--steps:${steps}"><div class="copy">${inside}</div>${steps > 1 ? Array.from({ length: steps }, (_, i) => `<i class="pad" style="--k:${i}"></i>`).join('') : ''}</section>`;
const figure = ([number, unit]) => `<strong><b class="counts">${number}</b><i>${unit}</i></strong>`;

const cases = () => section(enterprise, `${title(enterprise, `<p class="note" ${say(enterprise.intro)}></p>`)}
  <ol class="steps">${enterprise.cases.map((c, i, all) => `<li class="step case">
    <div class="drawing" aria-hidden="true"><canvas data-figure="${c.figure}"></canvas></div>
    <div class="head"><p class="count">${i + 1} / ${all.length}</p><p class="kind" ${say(c.kind)}></p><h3>${phrase(c.title, '')}</h3></div>
    <div class="more"><p class="lead">${phrase(c.line)}</p><p class="uses">${c.tags.map((x) => `<span>${x}</span>`).join('')}</p></div></li>`).join('')}</ol>`, enterprise.cases.length);

const link = (url, value) => `<a href="${url}" target="_blank" rel="noopener" ${say(value)}></a>`;
const desk = (ui, media, voice) => section(toolbox, `${title(toolbox)}
  <ol class="steps">${toolbox.groups.map((group) => `<li class="step desk" style="--of:${group.ids.length}">
    <div class="head"><p class="fig">${figure(group.figure)}<span class="label" ${say(group.label)}></span></p></div>
    <ul class="more">${group.ids.map((id) => tools.find((x) => x.id === id)).map((x) => `<li class="tool" data-of="${x.id}">
      <figure class="media" data-open="${x.id}">${media(x)}${x.heard ? voice(x) : ''}</figure>
      <h3><button type="button" data-open="${x.id}">${x.title}</button></h3><p class="kind" ${say(x.kind)}></p><p class="text" ${say(x.text)}></p>
      <p class="visit">${x.open ? link(x.open, ui.browser) : ''}${x.store ? link(x.store, ui.store) : ''}${link(x.source, ui.source)}</p></li>`).join('')}</ul></li>`).join('')}</ol>`, toolbox.groups.length);

// craft.js writes the chosen skill large, with the works it was used in below.
const craft = () => section(skills, `${title(skills, `<p class="legend"><b ${say(skills.legend, 0)}></b><span ${say(skills.legend, 1)}></span></p>`)}
  <div class="worded"><p class="big" aria-hidden="true"><b></b></p><div class="bill"></div></div>
  <div class="groups">${skills.groups.map((g) => `<div class="group" style="--angle:${g.angle}"><h3 ${say(g.title)}></h3><ul>${g.items.map(([name, ...made]) => `<li>${made.length ? `<button type="button" data-skill="${name}">${name}</button>` : name}</li>`).join('')}</ul></div>`).join('')}</div>`);

const years = ({ from, to = YEAR + 1 }) => to - from;
const past = () => section(career, `${title(career, `<p class="legend"><span data-in="page" ${say(career.scale)}></span><span data-in="hall" ${say(career.frames)}></span></p>`)}
  <ol class="steps" style="--all:${YEAR + 1 - career.jobs.at(-1).from}">${career.jobs.map((job) => `<li class="step job" style="--years:${years(job)}">
    <div class="head"><p class="fig"><strong><b class="counts" data-from="${job.to ?? YEAR}">${job.from}</b></strong><span class="till">– <span ${job.to ? '' : say(career.now)}>${job.to ?? ''}</span></span></p>
      <p class="squares" aria-hidden="true">${'<i></i>'.repeat(years(job))}</p></div>
    <div class="more"><h3 ${say(job.role)}></h3><p class="org">${job.org}</p><p class="text" ${say(job.text)}></p>${job.more ? `<button class="solid" type="button" data-more ${say(career.more)}></button>` : ''}</div></li>`).join('')}</ol>`, career.jobs.length);

export const chapters = [enterprise, toolbox, skills, career];
export const chapterHtml = (ui, media, voice) => cases() + desk(ui, media, voice) + craft() + past();
export function fillChapters() {
  for (const el of document.querySelectorAll('[data-t]')) { const [value, i] = texts[el.dataset.t], text = t(value); el.textContent = i === undefined ? text : text[i]; }
}
