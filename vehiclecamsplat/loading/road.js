// The bar at the bottom: the speed of the recorded drive, drawn as far as the download has come. At the end it moves into the timeline of the 3D view, which shows the same curve.
const S = 'http://www.w3.org/2000/svg', make = (tag, at) => { const e = document.createElementNS(S, tag); for (const k in at) e.setAttribute(k, at[k]); return e; };

export function road(place, { speed, seconds }) {
  const box = document.createElement('div'), svg = make('svg', { viewBox: '0 0 960 100', preserveAspectRatio: 'none' }), top = Math.max(1, ...speed), tag = document.createElement('span'), dot = document.createElement('i');
  const y = (v) => 100 - v / top * 84.2, points = speed.map((v, i) => `${i * 960 / (speed.length - 1)} ${y(v).toFixed(1)}`), curve = 'M' + points.join('L'), area = `${curve}L960 100L0 100Z`;
  box.className = 'load-road'; box.setAttribute('aria-hidden', 'true');
  const back = make('g', { class: 'back' }), front = make('g', { class: 'front' }); for (const g of [back, front]) g.append(make('path', { d: area, class: 'area' }), make('path', { d: curve, class: 'line' }));
  svg.append(back, front); box.append(svg, dot, tag); place.append(box);
  return {
    at(x) {
      const i = x * (speed.length - 1), a = Math.floor(i), v = speed[a] + ((speed[a + 1] ?? speed[a]) - speed[a]) * (i - a); front.style.clipPath = `inset(-20% ${(100 - x * 100).toFixed(2)}% -20% 0)`;
      dot.style.left = `${x * 100}%`; dot.style.top = `${y(v)}%`; tag.style.left = `${x * 100}%`; tag.style.top = `${y(v)}%`; tag.classList.toggle('left', x > 0.8); const now = `${Math.round(v)} km/h`; if (tag.textContent !== now) tag.textContent = now;
    },
    dock(to) {
      const a = box.getBoundingClientRect(), b = to?.getBoundingClientRect(); if (!b?.width) return;
      box.animate([{ transform: 'none' }, { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.width / a.width}, ${b.height / a.height})` }], { duration: 560, easing: 'cubic-bezier(.5, 0, .1, 1)', fill: 'forwards' });
    },
    remove: () => box.remove(), seconds,
  };
}
