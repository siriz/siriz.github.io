// Letters as windows. A canvas over a text draws its characters once more, filled with films of the works. Every character has
// a film of its own: a change runs from one to the next, one cell (62.5 ms) apart, and a word can show several works at once.
// Under the pointer a character is a lens; the films lag behind the pointer and the page, as things behind a window do.
import { glyphs } from './glyphs.js';
import { reel } from './reel.js';

const CELL = 62.5, TURN = 4 * CELL, SWEEP = 8 * CELL, WEIGHTS = [200, 400, 600, 800], SPARE = 1.2, LENS = 0.5; // SPARE: how much larger than its place a film is
const FLOOR = { dark: ['screen', '#2b2b2e'], light: ['multiply', '#d2d2d2'] }; // the darkest or lightest a film gets, so that the word stays readable
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), out = (k) => 1 - (1 - clamp(k, 0, 1)) ** 3;
let mx = 0, my = 0, px = -1e4, py = -1e4;
addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; px = e.clientX; py = e.clientY; mx = px / innerWidth - 0.5; my = py / innerHeight - 0.5; }, { passive: true });

// el: the text. roomy: words of different sizes follow each other, so the canvas has the size of their place. resting(): something
// lies in front of the page. tick(now): called before each picture. resized(): the place has another size.
export function letters(el, { still, roomy, resting = () => false, tick, resized } = {}) {
  const box = el.parentElement, films = reel(still), layer = () => { const c = document.createElement('canvas'); return [c, c.getContext('2d')]; };
  const [canvas, pen] = layer(), [mask, cut] = layer(), [rim, line] = layer(); canvas.className = 'glass'; canvas.setAttribute('aria-hidden', 'true');
  // marks: the characters, old: those of the word before, while they are being replaced. pane: a film and the part of the word it fills.
  let marks = [], old = [], shown = [], area = null, dot = 1, face = '', raf = 0, last = 0, stamped = 0, seen = false, open = false, dark = true, ink = '#fff', tx = 0, ty = 0;

  // Where the characters stand
  function measure() {
    const css = getComputedStyle(el), size = parseFloat(css.fontSize), list = glyphs(el, box); marks = []; if (!list.length) { area = null; return; }
    const gap = Math.ceil(size * 0.06), was = area && [area.x, area.y, area.w, area.h].join(); dot = Math.min(devicePixelRatio, 2); face = css.fontFamily;
    if (roomy) { const { clientWidth: w, clientHeight: h } = box, over = Math.ceil(h * 0.22); area = { x: -14, y: -over, w: w + 28, h: h + 2 * over }; } else {
      const x = Math.floor(Math.min(...list.map((m) => m.x)) - gap), y = Math.floor(Math.min(...list.map((m) => m.y))); area = { x, y, w: Math.ceil(Math.max(...list.map((m) => m.x + m.w)) + gap - x), h: Math.ceil(Math.max(...list.map((m) => m.y + m.h)) - y) };
    }
    if (was !== [area.x, area.y, area.w, area.h].join() || canvas.width !== Math.round(area.w * dot)) for (const c of [canvas, mask, rim]) { c.width = Math.round(area.w * dot); c.height = Math.round(area.h * dot); }
    canvas.style.cssText = `left:${area.x}px;top:${area.y}px;width:${area.w}px;height:${area.h}px`;
    cut.font = `800 ${size * dot}px ${face}`; const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = cut.measureText('x');
    marks = list.map((m) => { const y = (m.y - area.y) * dot, h = m.h * dot; return { g: m.g, x: (m.x - area.x) * dot, y, w: m.w * dot, h, size: size * dot, base: y + (h - up - down) / 2 + up, born: -1, gone: Infinity, pane: null, was: null, turn: -1, zoom: 1 }; });
    marks.forEach((m, i) => { const next = marks[i + 1]; m.end = next && next.y === m.y ? next.x : m.x + m.w + gap * dot; }); marks.forEach((m, i) => { m.from = i && marks[i - 1].y === m.y ? marks[i - 1].end : m.x - gap * dot; });
    stamped = -1;
  }
  // The shapes of the characters as they are now: a new one grows from light to bold, one weight per cell.
  function stamp(now) {
    for (const c of [cut, line]) { c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, mask.width, mask.height); c.lineJoin = 'round'; c.lineWidth = 2.2 * dot; c.fillStyle = c.strokeStyle = ink; }
    const list = [...old, ...marks].filter((m) => now >= m.born && now < m.gone), each = (c, draw) => { for (const m of list) { const weight = WEIGHTS[Math.min(3, Math.floor((now - m.born) / CELL))]; c.font = `${weight} ${m.size}px ${face}`; c[draw](m.g, weight < 800 ? m.x + (m.w - c.measureText(m.g).width) / 2 : m.x, m.base); } };
    each(cut, 'fillText'); if (!dark) { each(line, 'strokeText'); line.globalCompositeOperation = 'destination-out'; each(line, 'fillText'); } // the rim stands outside the letter only
  }
  // The part of a film, or of the ink, that belongs into a rectangle
  function pour(pane, x, y, w, h, zoom) {
    const picture = pane && films.picture(pane.film); if (w <= 0 || h <= 0) return;
    if (!picture) { pen.fillStyle = ink; pen.fillRect(x, y, w, h); return; }
    const [source, fw, fh] = picture, k = Math.max(pane.w / fw, pane.h / fh) * SPARE * zoom, room = (SPARE - 1) / 2;
    const at = (size, middle, shift, length) => size / 2 + (middle + shift * room) * zoom / k - length / 2 / k; // a lens keeps the middle of its letter in place
    const u = at(fw, x + w / 2 - pane.x - pane.w / 2, tx * pane.w, w), v = at(fh, y + h / 2 - pane.y - pane.h / 2, ty * pane.h, h);
    pen.drawImage(source, clamp(u, 0, fw - w / k), clamp(v, 0, fh - h / k), w / k, h / k, x, y, w, h);
  }
  function draw(now, dt) {
    if (!area || !marks.length) return;
    const ease = still ? 1 : 1 - Math.exp(-dt * 7), r = canvas.getBoundingClientRect(), at = [((px - r.left) * canvas.width) / r.width, ((py - r.top) * canvas.height) / r.height], grown = Math.max(marks.at(-1).born + 4 * CELL, ...old.map((m) => m.gone)); // the last change of a shape
    tx += (clamp(mx * 1.6, -1, 1) - tx) * ease; ty += (clamp(my + 2 * ((r.top + r.height / 2) / innerHeight - 0.5), -1, 1) - ty) * ease;
    if (stamped < grown) { stamp(now); stamped = now; if (now > grown) old = []; }
    // A film that was not there yet starts to fill its letters, one by one, when it arrives.
    marks.forEach((m, i) => { if (m.turn === Infinity && films.picture(m.pane.film)) m.turn = now + i * Math.min(CELL, 1000 / marks.length); });
    pen.globalCompositeOperation = 'source-over'; pen.clearRect(0, 0, canvas.width, canvas.height); let same = old.length ? undefined : marks[0].pane;
    for (const m of marks) {
      const over = !still && at[0] > m.from && at[0] < m.end && at[1] > m.y + m.h * 0.1 && at[1] < m.y + m.h * 0.9; m.zoom += ((over ? 1 + LENS : 1) - m.zoom) * ease;
      if (m.pane !== same || m.zoom > 1.004 || now < m.turn + TURN) same = undefined;
    }
    if (same) pour(same, same.x, same.y, same.w, same.h, 1);
    else for (const m of [...old, ...marks]) { // the new film rises in its letter
      if (now < m.born || now >= m.gone) continue;
      const x = Math.round(m.from), w = Math.round(m.end) - x, y = Math.round(m.y), h = Math.round(m.h), k = still ? 1 : out((now - m.turn) / TURN), rise = Math.round(h * k);
      if (k < 1) pour(m.was, x, y, w, h - rise, m.zoom); pour(m.pane, x, y + h - rise, w, rise, m.zoom);
    }
    const [mode, floor] = FLOOR[dark ? 'dark' : 'light']; pen.globalCompositeOperation = mode; pen.fillStyle = floor; pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.globalCompositeOperation = 'destination-in'; pen.drawImage(mask, 0, 0);
    if (!dark) { pen.globalCompositeOperation = 'source-over'; pen.globalAlpha = 0.6; pen.drawImage(rim, 0, 0); pen.globalAlpha = 1; } // white screens on a white page need an edge
  }
  const used = () => [...new Set(marks.map((m) => m.pane?.film).filter(Boolean))];
  function loop(now) {
    raf = requestAnimationFrame(loop); if (resting()) { films.run([]); return; }
    tick?.(now); films.run(used()); draw(now, Math.min(0.05, (now - last) / 1000)); last = now;
  }
  const once = () => { const names = used(); draw(performance.now(), 1); Promise.all(names.map(films.ready)).then(() => { if (open) { tick?.(performance.now()); draw(performance.now(), 1); } }); }; // where nothing moves
  function run() {
    const on = seen && open && !document.hidden; if (on && !raf) { last = performance.now(); if (still) once(); else raf = requestAnimationFrame(loop); }
    if (!on) { cancelAnimationFrame(raf); raf = 0; films.run([]); }
  }
  // Shares the word out among the films of `shown`, a part of about the same width for each. how: 'turn' lets the new films rise, 'fill' has them there at once.
  function share(how) {
    const now = performance.now(), n = shown.length, step = Math.min(CELL, 1000 / marks.length), all = marks.reduce((sum, m) => sum + m.w, 0); let run = 0;
    const parts = shown.map((film) => ({ film, own: [] })); for (const m of marks) { parts[Math.min(n - 1, Math.floor(((run + m.w / 2) / all) * n))].own.push(m); run += m.w; }
    parts.forEach(({ film, own }) => {
      if (!own.length) return; const x = Math.min(...own.map((m) => m.from)), y = Math.min(...own.map((m) => m.y)), pane = { film, x, y, w: Math.max(...own.map((m) => m.end)) - x, h: Math.max(...own.map((m) => m.y + m.h)) - y }, there = films.picture(film);
      for (const m of own) { const p = m.pane; if (p && p.film === film && p.x === x && p.w === pane.w && p.y === y) continue; m.was = p; m.pane = pane; m.turn = !there ? Infinity : how === 'turn' ? now + marks.indexOf(m) * step : -1e4; }
    });
  }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(box); document.addEventListener('visibilitychange', run);
  const again = () => { measure(); share('fill'); if (still) once(); }; new ResizeObserver(() => { if (open) resized ? resized() : again(); }).observe(box);

  return {
    canvas, films,
    get open() { return open; },
    // The characters change from ink to films. names: one film, or several that share the characters.
    start(names) { if (open) return; open = true; old = []; measure(); draw(performance.now(), 1); box.append(canvas); el.classList.add('glazed'); this.show(names); run(); },
    show(names) { shown = [].concat(names); share('turn'); if (still) once(); },
    // Another word: it takes the place of the one before from left to right.
    write(text, size, names, quiet) {
      const now = performance.now(), before = open && !still && !quiet ? [...old, ...marks].filter((m) => now >= m.born && now < m.gone) : []; shown = [].concat(names);
      el.textContent = text; el.style.fontSize = `${size}px`; if (!open) return; measure(); const wide = canvas.width; old = before;
      if (!still && !quiet) { marks.forEach((m) => { m.born = now + (m.x / wide) * SWEEP; }); old.forEach((m) => { m.gone = Math.min(m.gone, now + (m.x / wide) * SWEEP); m.turn = -1e4; }); }
      share('fill'); if (still) once();
    },
    // Where each film stands in the word, in pixels of the page, and whether the word has one line
    parts: () => { const list = [...new Set(marks.map((m) => m.pane))].filter(Boolean); return { flat: new Set(marks.map((m) => m.y)).size === 1, list: list.map((p) => ({ film: p.film, x: p.x / dot + (area?.x ?? 0), w: p.w / dot })) }; },
    shut() { if (!open) return; open = false; run(); canvas.remove(); el.classList.remove('glazed'); marks = []; old = []; },
    tone(isDark, colour) { dark = isDark; ink = colour; if (open) again(); },
    film(x, y) { const r = canvas.getBoundingClientRect(), a = ((x - r.left) * canvas.width) / r.width, b = ((y - r.top) * canvas.height) / r.height; return marks.find((m) => a > m.from && a < m.end && b > m.y + m.h * 0.1 && b < m.y + m.h * 0.9)?.pane?.film; },
  };
}
