// The first screen of Simple: the works play inside the bold words of the headline, one after the other. Their names stand
// below, each under a line that fills while its film runs. A name under the pointer shows its film; a press goes to the work.
import { letters } from './letters.js';

const STAY = 4500, HOLD = 9000; // ms for each film, and how long one stays that was chosen with a finger

export function headline(section, { still, go, over }) {
  const text = section.querySelector('h1 b'), links = [...section.querySelectorAll('.bill a')], films = links.map((a) => `reel/${a.dataset.film}`);
  let now = -1, held = -1, since = 0, stay = STAY, on = false;
  const glass = letters(text, { still, tick(time) {
    if (now < 0) return; const p = still || held >= 0 ? 1 : (time - since) / stay;
    links[now].style.setProperty('--p', Math.min(1, p).toFixed(3)); if (p >= 1 && held < 0 && !still) show((now + 1) % films.length);
  } });
  function show(i, long) {
    since = performance.now(); stay = long ? HOLD : STAY; if (i === now) return; now = i;
    links.forEach((a, n) => { a.classList.toggle('now', n === i); a.style.setProperty('--p', 0); });
    glass.open ? glass.show(films[i]) : glass.start(films[i]); if (!still) glass.films.ready(films[(i + 1) % films.length]); // the next one is on its way
  }
  // The films wait until the words have arrived.
  function begin() { if (on && !glass.open && !text.matches('.wait,.under')) { now = -1; show(Math.max(0, held)); } }
  text.addEventListener('landed', begin);
  new IntersectionObserver(([e]) => { if (e.isIntersecting) begin(); }, { threshold: 0.5 }).observe(text);
  links.forEach((a, i) => {
    const hold = (yes) => { if (yes ? held === i : held !== i) return; held = yes ? i : -1; if (!glass.open) return; yes ? show(i) : (since = performance.now()); };
    a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hold(true); }); a.addEventListener('pointerleave', () => hold(false));
    a.addEventListener('focus', () => { if (a.matches(':focus-visible')) hold(true); }); a.addEventListener('blur', () => hold(false));
  });
  // The letters lead to the work that is seen in them.
  const seen = (e) => (glass.open ? glass.film(e.clientX, e.clientY) : null)?.split('/')[1];
  text.addEventListener('click', (e) => { const id = seen(e); if (id) { over(null); go(id); } });
  text.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') over(seen(e)); }); text.addEventListener('pointerleave', () => over(null));
  return {
    show(yes) { on = yes; this.shut(); }, // begin() follows once the typeface is there
    shut() { glass.shut(); now = -1; links.forEach((a) => { a.classList.remove('now'); a.style.setProperty('--p', 0); }); },
    begin, tone: glass.tone,
  };
}
