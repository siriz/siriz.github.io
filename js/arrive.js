// Simple: how a title and a picture come into place while the page scrolls (see drift.js). A title comes out of the empty space
// before its section, as large as that space allows; a picture opens like a window that one walks up to.
// Each returns draw(t, to). t: how many screens the page is past the place where the part rests, below zero before that; to:
// rounds pixels.
const LARGEST = 4.4, SHUT = 0.15, ZOOM = 0.12; // how large a title gets; the share of its width a frame is shut by on each side; how much nearer the film is then
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };

// What stands above the title rides on top of it; what stands below it stays. head: all of these; room: the pixels it may grow into.
export function title(head, room) {
  const h2 = head.querySelector('h2'), width = head.clientWidth, halves = [...h2.children]; h2.classList.toggle('apart', halves.length > 1);
  if (halves.length > 1 && h2.offsetHeight > 1.6 * halves[0].offsetHeight) h2.classList.remove('apart'); // it needs more than one line
  const high = h2.offsetHeight, kept = [h2, ...[...head.children].filter((e) => e.offsetTop > h2.offsetTop)], raise = (up, to) => { head.style.translate = `0 ${-to(up)}px`; for (const e of kept) e.style.translate = `0 ${to(up)}px`; };

  // Two halves, a light one and a bold one: they come large, one below the other, and end up side by side.
  if (h2.classList.contains('apart')) {
    const [a, b] = halves, wide = [a.offsetWidth, b.offsetWidth], most = Math.min(LARGEST, width / Math.max(...wide), (room + high) / high / 2);
    if (most > 1.2) return (t, to) => {
      const k = clamp(-t), aside = ease((0.74 - k) / 0.36), lift = ease((k - 0.05) / 0.35), size = Math.min(1 + (most - 1) * k ** 1.1, width / (wide[0] * aside + wide[1]));
      raise((size * (1 + lift) - 1) * high, to); if (!k) { a.style.transform = b.style.transform = ''; return; }
      a.style.transform = `translateY(${to(-lift * size * high)}px) scale(${size.toFixed(4)})`; b.style.transform = `translateX(${to((size * aside - 1) * wide[0])}px) scale(${size.toFixed(4)})`;
    };
  }
  const words = document.createRange(); words.selectNodeContents(h2); const text = words.getBoundingClientRect().width * (h2.offsetWidth / h2.getBoundingClientRect().width);
  const most = clamp(Math.min(width / text, 1 + room / high), 1, LARGEST) - 1;
  return (t, to) => { const k = most * clamp(-t) ** 1.2; raise(k * high, to); h2.style.scale = k > 0.0005 ? (1 + k).toFixed(4) : ''; };
}

// A film lies far behind its frame: as the page scrolls it lags, and it has more room for that while the frame is not quite open.
// The devices stand in front of their panel, which opens in the same way.
export function frame(box) {
  const film = box.querySelector(':scope>:is(video,img)'), sign = box.querySelector('.sound'), w = box.clientWidth, h = box.clientHeight, spare = film ? Math.max(0, film.offsetHeight - h) / 2 : 0, low = sign?.offsetTop > h / 2 ? -1 : 1;
  return (t, to) => {
    const k = clamp((Math.abs(t) - 0.01) / 0.8) * (t < 0 ? 1 : 0.6), x = to(k * (film ? w : h) * SHUT), y = to(k * h * SHUT), size = 1 + ZOOM * k; if (sign) sign.style.translate = `${x}px ${low * y}px`;
    if (!film) { box.style.backgroundSize = k ? `calc(100% - ${2 * x}px) calc(100% - ${2 * y}px)` : ''; return; }
    const move = to(Math.sign(t) * (spare * clamp(Math.abs(t)) + y + (h * ZOOM * k) / 2.4)), top = h / 2 + (y - h / 2 - move) / size + spare, foot = h / 2 + (y - h / 2 + move) / size + spare, side = w / 2 + (x - w / 2) / size;
    film.style.translate = `0 ${move}px`; film.style.scale = size; film.style.clipPath = k ? `inset(${top.toFixed(2)}px ${side.toFixed(2)}px ${foot.toFixed(2)}px)` : '';
  };
}
