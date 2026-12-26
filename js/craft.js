// The skills. A bold name was used in a work on this site. The chosen one is written large, and films of those works play
// inside its letters, each in its own part of the word, with the name of the work below that part.
import { works } from '../data/works.js';
import { tools } from '../data/tools.js';
import { skills } from '../data/career.js';
import { t } from './lang.js';
import { letters } from './letters.js';
import { fly } from './flight.js';

const STAY = 4500, PAUSE = 70, LINE = 0.9, SPACE = -0.045; // ms a skill stays until the visitor chooses, and ms the pointer rests on one before it is chosen; height of a line and space between letters, in the size of the letters
const MADE = new Map(skills.groups.flatMap((g) => g.items.filter((item) => item.length > 1).map(([name, ...made]) => [name, made])));
const WORKS = Object.fromEntries([...works, ...tools, skills.case].map((w) => [w.id, w]));

// open(id): shows a work. over(id): the pointer is on letters that show it. resting(): something lies in front of the page.
// hall(): the corridor, while the visitor is in it.
export function craft(section, { still, resting, open, over, hall }) {
  const $ = (s) => section.querySelector(s), box = $('.big'), word = $('.big b'), bill = $('.worded .bill'), buttons = [...section.querySelectorAll('[data-skill]')], pen = document.createElement('canvas').getContext('2d');
  let now = skills.tour[0], since = 0, tour = !still, on = false, wait = 0, home = null, from = 0, written = ''; // home: where the word in front of the corridor came from
  const films = () => MADE.get(now).map((id) => `reel/${id}`), button = (name = now) => buttons.find((b) => b.dataset.skill === name);
  const glass = letters(word, { still, roomy: true, resting, resized: () => put(now, true), tick(time) {
    const p = tour ? (time - since) / STAY : 1; button().style.setProperty('--p', Math.min(1, p).toFixed(3));
    if (tour && p >= 1) put(skills.tour[(skills.tour.indexOf(now) + 1) % skills.tour.length]);
  } });

  // The largest size at which a name fits: in one line or, where that gains much, in two.
  function fit(name) {
    const w = box.clientWidth, h = box.clientHeight, parts = name.split(' '); pen.font = `800 100px ${getComputedStyle(word).fontFamily}`;
    const wide = (line) => pen.measureText(line).width / 100 + line.length * SPACE, size = (lines) => Math.min(w / Math.max(...lines.map(wide)), h / lines.length / LINE);
    const two = parts.slice(1).map((_, i) => [parts.slice(0, i + 1).join(' '), parts.slice(i + 1).join(' ')]).filter(([, next]) => next[0] !== '/').sort((a, b) => size(b) - size(a))[0];
    const best = two && size(two) > size([name]) * 1.4 ? two : [name]; return [best.join('\n'), Math.floor(size(best) * 10) / 10];
  }
  // quiet: without the change from letter to letter
  function put(name, quiet) {
    buttons.forEach((b) => { const yes = b.dataset.skill === name; b.setAttribute('aria-pressed', yes); b.style.setProperty('--p', 0); });
    now = name; if (!quiet) since = performance.now(); const [text, size] = fit(name); glass.write(text, size, films(), quiet); if (!glass.open) glass.start(films()); credit();
    if (tour) glass.films.ready(`reel/${MADE.get(skills.tour[(skills.tour.indexOf(now) + 1) % skills.tour.length])[0]}`); // the next one is on its way
  }
  // The works, each below its part of the word. Where the word has two lines, or a name is longer than its part, they stand in a row.
  function credit() {
    const { flat, list } = glass.parts(), names = MADE.get(now).map((id) => `<button type="button" data-work="${id}"><b>${t(WORKS[id].title)}</b><span>${t(WORKS[id].kind)}</span></button>`).join(''); bill.classList.remove('row');
    if (names !== written) { bill.innerHTML = written = names; [...bill.children].forEach((b) => b.style.setProperty('--angle', WORKS[b.dataset.work].angle)); } // else a name keeps the focus it has
    [...bill.children].forEach((b, i) => b.style.setProperty('--w', `${Math.round(list[i]?.w ?? 0)}px`));
    bill.style.gridTemplateColumns = flat ? list.map(({ x }, i) => (list[i + 1] ? `${Math.round(list[i + 1].x - (i ? x : 0))}px` : 'minmax(0,1fr)')).join(' ') : '';
    if (!flat || [...bill.children].some((e) => e.firstChild.offsetWidth > e.clientWidth - 22 || e.scrollWidth > e.clientWidth + 1)) bill.classList.add('row');
  }
  // Simple and Hand: it starts when its place is in view and the title has arrived.
  function begin() { if (on && !glass.open && !section.querySelector('h2 :is(.wait,.under)')) put(now); }
  section.querySelector('h2 .says').addEventListener('landed', begin); new IntersectionObserver(([e]) => { if (e.isIntersecting) begin(); }, { threshold: 0.4 }).observe(box);

  // Corridor: a word leaves its wall, or the list, and stands in front of the hall until something else is pressed.
  const capitals = () => { // where they stand in the box, in pixels
    pen.font = `800 100px ${getComputedStyle(word).fontFamily}`; const m = pen.measureText('H'), size = parseFloat(word.style.fontSize), lines = word.textContent.split('\n').length, up = m.actualBoundingBoxAscent / 100;
    const base = (LINE - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent) / 100) / 2 + m.fontBoundingBoxAscent / 100, high = (lines - 1) * LINE + up; return { x: word.offsetLeft, y: word.offsetTop + (base - up) * size, w: word.offsetWidth, h: high * size };
  };
  const listed = (name) => { const r = button(name).getBoundingClientRect(), y = r.top + r.height * 0.28, b = r.bottom - r.height * 0.28; return r.width ? [{ x: r.left, y }, { x: r.right, y }, { x: r.right, y: b }, { x: r.left, y: b }] : null; };
  function take(name, corners) {
    stop(); glass.shut(); home = corners; from = scrollY; section.classList.remove('there'); section.classList.add('out'); put(name, true); hall().take(name);
    if (still) section.classList.add('there'); else fly(box, capitals(), corners).then(() => section.classList.add('there'));
  }
  // quick: the visitor walks on, so the word does not fly back
  async function drop(quick) {
    if (!home) return; const back = home; home = null; section.classList.remove('there'); hall()?.take(null, true);
    if (!still && !quick) await fly(box, capitals(), back, true); if (home) return;
    section.classList.remove('out'); glass.shut(); buttons.forEach((b) => b.setAttribute('aria-pressed', false)); hall()?.take(null);
  }
  addEventListener('scroll', () => { if (home && Math.abs(scrollY - from) > 40) drop(true); }, { passive: true });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && home && !resting()) drop(); });

  const stop = () => { tour = false; bill.setAttribute('aria-live', 'polite'); };
  function choose(name, pressed) {
    clearTimeout(wait);
    if (hall()) { if (pressed) name === now && home ? drop() : take(name, () => listed(name)); return; }
    stop(); if (name !== now || !glass.open) put(name); if (pressed && box.getBoundingClientRect().bottom < 120) section.scrollIntoView({ behavior: still ? 'instant' : 'smooth' });
  }
  for (const b of buttons) {
    const name = b.dataset.skill; b.addEventListener('click', () => choose(name, true)); b.addEventListener('focus', () => { if (b.matches(':focus-visible')) choose(name); });
    b.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(wait); wait = setTimeout(() => choose(name), PAUSE); }); b.addEventListener('pointerleave', () => clearTimeout(wait));
  }
  // A work under the pointer fills the whole word; a press opens it.
  const mine = (e) => e.target.closest('[data-work]')?.dataset.work, only = (id) => { stop(); if (glass.open) glass.show(id ? `reel/${id}` : films()); };
  bill.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse' && mine(e)) only(mine(e)); }); bill.addEventListener('pointerleave', () => only()); bill.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) only(mine(e)); }); bill.addEventListener('focusout', (e) => { if (!bill.contains(e.relatedTarget)) only(); });
  bill.addEventListener('click', (e) => { if (mine(e)) open(mine(e)); });
  const seen = (e) => (glass.open ? glass.film(e.clientX, e.clientY) : null)?.split('/')[1];
  word.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') only(); }); word.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') over(WORKS[seen(e)]); }); word.addEventListener('pointerleave', () => over(null));
  word.addEventListener('click', (e) => { const id = seen(e); if (id) { stop(); over(null); open(id); } });

  return {
    show(yes) { drop(true); on = yes; this.shut(); }, // begin() follows once the typeface is there
    shut() { drop(true); glass.shut(); buttons.forEach((b) => b.setAttribute('aria-pressed', false)); },
    // A word on a wall was pressed (its name), or something beside it.
    press(name) { if (name) take(name, () => hall()?.corners(name)); else drop(); },
    begin, tone: glass.tone,
  };
}
