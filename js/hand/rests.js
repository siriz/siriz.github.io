// Where the pages of Hand come to rest. A page longer than the window has several places: its top, and then always the first
// block that could not yet be seen whole. Wheel and keys ask here; fingers scroll natively, so marks to snap to stand there.
const BLOCKS = '.case,.tool,.group,.job', AIR = 12;
const SPARE = 8; // px: no turn of its own for less than that

export function rests(pages) {
  const header = document.querySelector('header'), room = () => header.offsetHeight + AIR; let on = false;

  function of(page) { // from the top of the document, in px
    const h = innerHeight, top = page.offsetTop, shift = top - page.getBoundingClientRect().top, clear = room(), list = [top];
    // The first tool of a group is seen together with the caption of the group.
    const blocks = [...page.querySelectorAll(BLOCKS)].map((el) => {
      const r = el.getBoundingClientRect(), group = !el.previousElementSibling && el.closest('.desk');
      return { top: (group ? group.getBoundingClientRect().top : r.top) + shift, bottom: r.bottom + shift, height: r.height };
    }).filter((r) => r.height);
    const copy = page.querySelector('.copy'), low = copy.getBoundingClientRect().bottom + shift - parseFloat(getComputedStyle(copy).paddingBottom);
    const need = (blocks.length ? Math.max(...blocks.map((r) => r.bottom)) : low) + 4 - h; // from here on the last line is in the window
    if (need - top < SPARE) return list;
    // The last place, too, begins with a whole block, unless that would leave most of the paper empty.
    const begin = blocks.map((r) => r.top - clear).find((y) => y >= need), foot = begin - need < h * 0.25 ? begin : top + page.offsetHeight - h;
    if (!blocks.length) { const parts = Math.ceil((foot - top) / (h * 0.9)); return Array.from({ length: parts + 1 }, (_, n) => top + ((foot - top) * n) / parts); }
    const whole = (r, y) => r.bottom <= y + h - AIR + 1 && (y === top || r.top >= y + clear - 8);
    for (let y = top; y < foot;) {
      const next = blocks.find((r) => r.bottom > y + h - AIR + 1); if (!next) { if (list.length < 2) list.push(foot); break; }
      const at = next.top - clear; // a block taller than the window is read in more than one go
      y = Math.min(foot, at > y + 8 ? at : y + (h - clear) * 0.85); list.push(y);
    }
    // No short last turn, as long as nothing is missed without the place before it.
    const [a, b, c] = list.slice(-3); if (c - b < h * 0.2 && c + clear <= a + h && blocks.every((r) => !whole(r, b) || whole(r, a) || whole(r, c))) list.splice(-2, 1);
    return list;
  }
  function mark() {
    if (on) document.documentElement.style.setProperty('--clear', `${room()}px`); // what the header covers
    for (const page of pages) {
      const first = page.querySelector('.step'); // what stands above the first block, for the parts that fill the rest of the window
      if (first) page.style.setProperty('--head', `${Math.round(first.getBoundingClientRect().top - page.getBoundingClientRect().top)}px`);
      page.style.minHeight = ''; page.querySelectorAll(':scope > .rest').forEach((el) => el.remove()); if (!on) continue;
      const list = of(page), high = list.at(-1) - page.offsetTop + innerHeight;
      if (list.length > 1 && high > page.offsetHeight) page.style.minHeight = `${Math.ceil(high)}px`; // blank paper below the last block
      for (const y of list.slice(1)) { const el = document.createElement('i'); el.className = 'rest'; el.style.top = `${y - page.offsetTop}px`; page.append(el); }
    }
  }
  // Inside a long page its words pass below the header, which then needs paper of its own.
  function under() {
    const y = scrollY, below = y + header.offsetHeight;
    document.body.classList.toggle('within', on && pages.some((p) => p.offsetHeight > innerHeight + SPARE && y > p.offsetTop + 8 && below < p.offsetTop + p.offsetHeight));
  }
  const watch = new ResizeObserver(() => requestAnimationFrame(mark)); // another language, another window: the blocks stand elsewhere
  addEventListener('scroll', () => { if (on) under(); }, { passive: true });
  return { of, show(want) { on = want; under(); watch.disconnect(); if (on) pages.forEach((page) => watch.observe(page)); else mark(); } };
}
