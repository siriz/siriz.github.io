// Emphasis. The key words and the key figure of a section change while they arrive, growing from light to bold.
// Everything steps at 62.5 ms, the distance between two cell swaps in Tempo's design system.
import { works } from '../data/works.js';
import { enterprise } from '../data/cases.js';
import { career } from '../data/career.js';
import { ui } from '../data/words.js';
import { LANGS, language, t } from './lang.js';
import { glyphs } from './glyphs.js';

const CELL = 62.5, WEIGHTS = [200, 400, 600, 800], GROW = 3 * CELL;
const mix = (a, b, k) => a + (b - a) * k, out = (k) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;
const work = (id) => works.find((w) => w.id === id);
const log = () => Array.from({ length: 9 }, () => (Math.random() * 90 - 20).toFixed(2)).join(' ');

// What the words were before: an idea on its way, other languages, raw driving data, a misheard sentence.
// gap: cells between one version and the next.
const WORDS = {
  start: () => ({ drafts: t(ui.drafts), gap: 6 }),
  via: () => ({ drafts: LANGS.filter(([code]) => code !== language()).map(([code]) => work('via').line[code][1]), gap: 4 }),
  splat: () => ({ drafts: [log()], gap: 5 }),
  bridge: () => ({ drafts: [t(work('bridge').slip)], gap: 11 }),
  tempo: () => ({ drafts: [], beat: true }), // one letter per cell
  enterprise: (el) => (el.closest('h2') ? { drafts: t(enterprise.drafts), gap: 9 } : { drafts: [] }), // a sentence only gains weight
  tools: () => ({ drafts: [], beat: true }),
  skills: () => ({ drafts: [], beat: true }),
  career: () => ({ drafts: t(career.drafts), gap: 6 }),
};
// What the figure does on its way tells what it means. last: running time in ms.
const FIGURES = {
  via: { last: 400, at: (ms) => (ms / 1000).toFixed(1) }, // runs in real time
  splat: { last: 1000, at: (ms) => { const k = out((ms - 375) / 625); return `${mix(9.3, 4.5, k).toFixed(1)}–${mix(22.6, 12.6, k).toFixed(1)}`; } }, // before and after calibration
  bridge: { last: 657, at: (ms) => String(Math.round(ms)).padStart(3, '0') }, // runs in real time
  tempo: { last: 7 * CELL, at: (ms) => [...'120'].map((d, i) => (ms >= (3 + i * 2) * CELL ? d : (ms / CELL * 3 + i * 4) % 10)).join(''), beats: 4 },
  tools: (el) => ({ last: 3 * (el.textContent - 1) * CELL, at: (ms) => String(1 + Math.floor(ms / (3 * CELL))) }), // counted one by one
  career: (el) => ({ last: (el.dataset.from - el.textContent) * CELL, at: (ms) => String(el.dataset.from - Math.floor(ms / CELL)) }), // one year per cell, back to where the job began
  end: { last: 900, at: (ms) => String(Math.round(mix(new Date().getFullYear(), 2003, out(ms / 900)))) }, // back through the years
};

// Loose characters stand in for the real ones, which stay in the page, unseen, until the end.
function cover(el, box, marks) {
  const layer = document.createElement('span'); layer.className = 'swap'; layer.setAttribute('aria-hidden', 'true'); layer.style.fontSize = getComputedStyle(el).fontSize;
  for (const m of marks) {
    m.node = document.createElement('em'); m.node.textContent = m.g; m.node.className = m.draft ? 'draft' : '';
    m.node.style.cssText = `left:${m.x}px;top:${m.y}px;width:${m.w}px;height:${m.h}px;line-height:${m.h}px;font-weight:${m.weight ?? 200}`;
    layer.append(m.node);
  }
  box.append(layer); el.classList.add('under'); el.classList.remove('wait');
  return () => { layer.remove(); el.classList.remove('under'); };
}
// draw(ms) once per cell; done(true) at the end, done(false) when stopped early.
function run(length, draw, done) {
  const from = performance.now(); let frame = 0, last = -1, over = false;
  const tick = (now) => {
    const n = Math.max(0, Math.floor((now - from) / CELL)); if (n > last) { last = n; draw(n * CELL); }
    if (n * CELL < length) frame = requestAnimationFrame(tick); else { over = true; done(true); }
  };
  tick(from); return () => { if (over) return; over = true; cancelAnimationFrame(frame); done(false); };
}

// A front runs along the lines of the phrase; behind it stands the next version.
function rewrite(el, { drafts, gap = 0, beat }) {
  // Half a title is a box of its own only where the halves move apart (arrive.js).
  const own = el.parentElement, box = own.clientWidth ? own : own.parentElement, wide = box.matches('.key') ? box.parentElement.clientWidth - box.offsetLeft : box.clientWidth, final = glyphs(el, box), rows = []; if (!final.length) return null;
  final.forEach((m, i) => {
    if (!i || m.x < final[i - 1].x) rows.push({ x: m.x, y: m.y, h: m.h, before: rows.reduce((sum, r) => sum + r.w, 0), w: 0 });
    m.row = rows.length - 1; rows[m.row].w = m.x + m.w - rows[m.row].x;
  });
  const { fontSize, fontFamily, letterSpacing } = getComputedStyle(el), pen = document.createElement('canvas').getContext('2d');
  const flow = (text, k) => {
    const weight = WEIGHTS[k], list = []; let row = 0, x = rows[0].x; pen.font = `${weight} ${fontSize} ${fontFamily}`;
    for (const g of text) {
      const w = pen.measureText(g).width + (parseFloat(letterSpacing) || 0);
      if (x + w > wide + 1) { if (!rows[++row]) break; x = rows[row].x; }
      if (g.trim()) list.push({ g, x, y: rows[row].y, w, h: rows[row].h, row, weight, draft: true }); x += w;
    }
    return list;
  };
  const length = rows.at(-1).before + rows.at(-1).w, sweep = (beat ? final.length : 8) * CELL;
  const layers = [...drafts.map(flow), final], time = (m, k) => k * gap * CELL + ((rows[m.row].before + Math.min(m.x - rows[m.row].x, rows[m.row].w)) / length) * sweep;
  layers.forEach((list, k) => list.forEach((m) => { m.from = time(m, k); m.to = k < drafts.length ? time(m, k + 1) : Infinity; }));
  const marks = layers.flat(), lift = cover(el, box, marks);
  return run(drafts.length * gap * CELL + sweep + GROW, (ms) => marks.forEach((m) => {
    m.node.style.visibility = ms >= m.from && ms < m.to ? '' : 'hidden';
    if (!m.draft) m.node.style.fontWeight = WEIGHTS[Math.min(3, Math.max(0, Math.floor((ms - m.from) / CELL)))];
  }), (landed) => { lift(); if (landed) el.dispatchEvent(new Event('landed')); });
}
// The figure runs in light digits and lands in bold.
function count(el, { last, at, beats }) {
  const box = el.parentElement, marks = glyphs(el, box), lift = cover(el, box, marks);
  return run(last + GROW, (ms) => {
    const text = [...at(Math.min(ms, last))], weight = WEIGHTS[3 - Math.min(3, Math.ceil((last + GROW - ms) / CELL))];
    marks.forEach(({ node }, i) => {
      node.style.fontWeight = weight; if (node.textContent === text[i]) return; node.textContent = text[i] ?? '';
      node.animate([{ transform: 'translateY(.16em)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: CELL });
    });
  }, (landed) => { lift(); if (landed && beats) box.animate([{ transform: 'none' }, { transform: 'scale(1.05)', offset: 0.14 }, { transform: 'none' }], { duration: 500, iterations: beats }); });
}

export function accents(stops, still) {
  // Groups of emphasised parts: those of one stop, and what stands above all steps of a section. from, to: the stops where a group can be read.
  // A change of language writes some of the parts anew, so they are looked up whenever a style or a language opens.
  const running = new Map(); let groups = [];
  const collect = () => stops.flatMap(({ section, el, k, of }, i) => {
    const all = [...section.querySelectorAll('.says,.counts')]; if (of === 1) return [{ from: i, to: i, own: all }];
    const step = { from: i, to: i, own: all.filter((e) => e.closest('.step') === el) }; return k ? [step] : [{ from: i, to: i + of - 1, own: all.filter((e) => !e.closest('.step')) }, step];
  });
  const parts = () => groups.flatMap((g) => g.own);
  const stop = (el) => { running.get(el)?.(); running.delete(el); };
  const play = (el) => {
    const { id } = el.closest('section'); stop(el); el.classList.remove('wait');
    const figure = FIGURES[id]; running.set(el, el.classList.contains('says') ? rewrite(el, WORDS[id](el)) : count(el, figure.at ? figure : figure(el)));
  };
  const eye = new IntersectionObserver((list) => list.forEach(({ target, isIntersecting }) => { if (isIntersecting) { eye.unobserve(target); play(target); } }), { rootMargin: '0px 0px -12% 0px', threshold: 0.9 });
  // In a list, an emphasis plays once: when it is well in view, or as soon as the page rests with it in view. In a scene, it plays when its section comes to the front.
  let list = false, ready = false, idle = 0; const fronts = new Set();
  const rested = () => { if (list && ready) for (const el of parts()) { if (!el.classList.contains('wait')) continue; const r = el.getBoundingClientRect(); if (r.top >= 0 && r.bottom <= innerHeight) { eye.unobserve(el); play(el); } } };
  const soon = () => { clearTimeout(idle); idle = setTimeout(rested, 140); };
  if (!still) addEventListener('scroll', soon, { passive: true });
  return {
    rest() { ready = false; eye.disconnect(); for (const el of parts()) { stop(el); el.classList.remove('wait'); } },
    // A style or a language opens: what lies ahead waits. go() lets it start.
    open(asList) {
      this.rest(); groups = collect(); list = asList; fronts.clear(); if (still) return;
      for (const el of parts()) if (!list || el.getBoundingClientRect().bottom > 0) el.classList.add('wait');
    },
    hold() { eye.disconnect(); }, // until go(), nothing new starts in a list
    go() { ready = true; if (!list) return; for (const el of parts()) if (el.classList.contains('wait')) eye.observe(el); soon(); },
    // inFront(group): it can be read now; away(group): how many stops or screens away it is. The parts of a group start one after the other.
    at(inFront, away) {
      if (list || still || !ready) return; let turn = 0;
      groups.forEach((group, i) => {
        const { own } = group; if (!inFront(group)) { fronts.delete(i); if (away(group) >= 0.95) for (const el of own) if (!el.classList.contains('wait')) { stop(el); el.classList.add('wait'); } return; }
        if (fronts.has(i)) return; fronts.add(i);
        for (const el of own) { if (!el.classList.contains('wait')) continue; const n = turn++; if (n) running.set(el, run((1 + 2 * n) * CELL, () => {}, (go) => go && play(el))); else play(el); }
      });
    },
  };
}
