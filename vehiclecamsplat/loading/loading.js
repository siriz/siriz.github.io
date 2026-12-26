// The cover while the 3D view is on its way. The page's own cover keeps doing the work; this only watches it (its bar, its button, whether it has gone)
// and shows the same thing as a picture: how much has arrived is how far the photos have unfolded.
import { stage } from './stage.js';
import { road } from './road.js';
import { words } from './words.js';
import { scenes } from './scenes.js';

const get = (id) => document.getElementById(id), make = (tag, name, ...inside) => { const e = document.createElement(tag); e.className = name; e.append(...inside); return e; };
const page = document.documentElement.classList, cover = get('cover'), text = get('cover-text'), bar = get('cover-bar'), go = get('cover-go'), poster = get('poster');
const lines = [0, 1, 2].map(() => make('span', '')), sentence = make('p', 'load-words', ...lines), digits = make('b', ''), number = make('p', 'load-number', digits, make('i', '', '%'));
let show = null, line = null, name = '', want = 0, seen = 0, last = 0, leaving = false;

number.setAttribute('aria-hidden', 'true');

// The sentence in the page's language, its present part in bold.
function say() {
  const part = words[document.documentElement.lang.slice(0, 2)] ?? words.en, now = seen < 0.04 ? 0 : seen < 0.97 ? 1 : 2;
  lines.forEach((l, i) => { if (l.textContent !== part[i]) l.textContent = part[i]; l.classList.toggle('on', i === now); l.classList.toggle('past', i < now); });
}

function count(time) {
  if (!show) return;
  const dt = Math.max(0, time - last) / 1000; last = time;
  seen += Math.min(Math.max(0, want - seen) * (1 - Math.exp(-dt * 3.4)), dt / 1.5); if (want >= 1 && seen > 0.994) seen = 1;
  const shown = String(Math.round(seen * 100)); if (digits.textContent !== shown) digits.textContent = shown;
  line.at(seen); say(); requestAnimationFrame(count);
}

function begin(scene) {
  end(); name = scene; want = seen = 0; leaving = false; page.add('load'); if (!sentence.isConnected) text.querySelector('h1').after(sentence, number);
  line = road(cover, scenes[scene]); show = stage(cover, { scene, onfirst: () => cover.classList.add('load-on'), onfail: give });
  last = performance.now(); say(); requestAnimationFrame(count);
}

function end() { show?.stop(); line?.remove(); show = line = null; cover.classList.remove('load-on', 'ask'); }

// Back to the plain cover with its picture: no WebGL, or a scene without a loading view.
function give() { end(); page.remove('load'); sentence.remove(); number.remove(); }

function leave() {
  leaving = true; const s = show; s.leave(); line.dock(get('scrub'));
  setTimeout(() => { if (show === s) { end(); name = ''; } }, 700);
}

function look() {
  const scene = /scene-\d+/.exec(poster.getAttribute('src') ?? '')?.[0] ?? '';
  if (cover.classList.contains('gone')) { if (show && !leaving) leave(); return; }
  if (!scenes[scene]) return give();
  if (scene !== name || leaving) begin(scene);
  if (!show) return;
  cover.classList.toggle('ask', !go.hidden && !cover.classList.contains('failed'));
  want = bar.hidden ? 0 : Number(bar.getAttribute('aria-valuenow')) / 100; show.want(want);
}

if (matchMedia('(prefers-reduced-motion: reduce)').matches) give();
else {
  const watch = new MutationObserver(look), on = (e, ...attributeFilter) => watch.observe(e, { attributes: true, attributeFilter });
  on(cover, 'class'); on(bar, 'aria-valuenow', 'hidden'); on(go, 'hidden'); on(poster, 'src'); look();
}
