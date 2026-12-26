// The frame of a making-of view: its markup, and the parts that follow the scroll position in the same way for every work.
import { t } from '../lang.js';
import { ui } from '../../data/words.js';
import { sign, touch } from '../cue.js';
import { words } from '../../data/making.js';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ramp = (s, a, b) => { const x = clamp((s - a) / (b - a)); return x * x * (3 - 2 * x); };
export const stepOf = (steps, s) => steps.findLastIndex((step) => s >= step.from) + 1; // 0 is the opening
export const on = (el, yes) => el.classList.toggle('on', !!yes);

const made = (s) => `<dl class="made"><div><dt>${t(words.theirs)}</dt><dd>${t(s.theirs)}</dd></div><div class="mine"><dt>${t(words.mine)}</dt><dd>${t(s.mine)}</dd></div></dl>`;
const figure = (s, run = t(s.run)) => (run ? `<p class="fig"><strong><b class="to">${run[1].toFixed(run[2])}</b><i>${run[3]}</i></strong><span class="label">${t(s.label)}</span></p>` : '');
const say = (s, n, small) => `<div class="say" data-n="${n}"><h2>${t(s.title)}</h2><p>${t(s.tell)}</p>${figure(s)}${s.act ?? ''}${made(s)}${small ? `<p class="small">${t(small)}</p>` : ''}</div>`;

// stills: one picture for the opening and each step, where there is no 3D; thumbs: one for each step on the rail.
// behind: what lies under the drawing; inside: what belongs to the 16:9 frame; planted: labels; act: a button for the end.
export const page = (title, { opening, steps, credits, stills, thumbs = stills.slice(1), behind = '', inside = '', planted = '', act = '' }) => `
<div class="reel" tabindex="0" autofocus aria-label="${title}, ${t(words.name)}"><div class="track"><div class="stage">
  ${behind}<canvas aria-hidden="true"></canvas>
  <div class="frame"><div class="stills" aria-hidden="true">${stills.map((src) => `<img src="${src}" alt="" loading="lazy">`).join('')}</div>${inside}<p class="look"></p></div>
  <div class="marks">${planted}</div>
  <div class="tell">
    <div class="say" data-n="0"><h2 id="p-title">${t(opening.title)}</h2><p>${t(opening.tell)}</p>${opening.small ? `<p class="small">${t(opening.small)}</p>` : ''}</div>
    ${steps.map((s, i) => say(s, i + 1, i === steps.length - 1 && credits)).join('')}
  </div>
  <p class="go on">${sign.replace('<svg', '<svg aria-hidden="true"')}<span>${t(touch ? opening.start.touch : opening.start.mouse)}</span></p>
</div></div></div>
<p class="top"><b>${title}</b><span>${t(words.name)}</span><button class="solid" type="button" data-act="close">${t(ui.close)}</button></p>
<nav class="rail" aria-label="${t(words.name)}"><ol>${steps.map((s, i) => `<li><button type="button" data-to="${i + 1}"><img src="${thumbs[i]}" alt=""><b${s.own ? ' class="own"' : ''}>${s.tool}</b><span>${t(s.name)}</span></button></li>`).join('')}</ol><p>${act}<button class="solid" type="button" data-to="next">${t(words.next)}</button></p></nav>`;

// Returns follow(s, flat), which says at which step s is.
export function follower(node, steps) {
  const $ = (q) => node.querySelector(q), all = (q) => [...node.querySelectorAll(q)], stage = $('.stage'), look = $('.look');
  const says = all('.say'), rail = all('.rail li'), stills = all('.stills img'), runs = steps.map((s, i) => [says[i + 1].querySelector('.to'), t(s.run), s.count]).filter(([el]) => el);
  let step = -1;
  return (s, flat) => {
    const now = stepOf(steps, s);
    if (now !== step) {
      step = now; stage.dataset.step = now; says.forEach((el, i) => on(el, i === now)); stills.forEach((el, i) => on(el, i === now));
      rail.forEach((el, i) => { el.firstElementChild.setAttribute('aria-current', i + 1 === now ? 'step' : 'false'); el.classList.toggle('done', i + 1 <= now); }); $('.rail').classList.toggle('end', now === steps.length); $('.rail').classList.toggle('start', !now); // at the opening all products are named
      const hint = !flat && now && steps[now - 1].look !== null && (steps[now - 1].look ?? words.look); on(look, hint); if (hint) { const text = t(touch ? hint.touch : hint.mouse); if (look.innerHTML !== text) { look.innerHTML = text; look.classList.remove('done'); } }
    }
    rail.forEach((el, i) => { const a = i ? steps[i - 1].rest : 0; el.style.setProperty('--p', clamp((s - a) / (steps[i].rest - a) / 0.8).toFixed(3)); });
    for (const [el, [x, y, digits], [a, b]] of runs) el.textContent = (x + (y - x) * (flat ? 1 : ramp(s, a, b))).toFixed(digits); // numbers count while the picture does what they say
    on($('.go'), s < 0.06); return now;
  };
}

// Labels planted in the scene, each on a pole. Call begin(), then put() for each label that is seen: place on the screen and height of its pole.
export function planter(node) {
  const labels = [...node.querySelectorAll('.marks span')], stage = node.querySelector('.stage'), frame = node.querySelector('.frame'); let stood = [], W = 0;
  return {
    labels, begin() { stood = []; W = stage.clientWidth; },
    put(el, x, y, pole) {
      const b = el.firstElementChild, w = b.offsetWidth, h = b.offsetHeight, foot = Math.max(y, frame.offsetTop + pole + 24), l = clamp(x, 8, W - 8) - (x - 10 + w > W - 6 ? w - 10 : 10); let up = pole;
      for (const o of stood) if (l < o.r && l + w > o.l && foot - up > o.t && foot - up - h < o.b) up = foot - o.t + 3; // where two would cover each other, the later one stands higher
      stood.push({ l, r: l + w, t: foot - up - h, b: foot - up }); el.style.setProperty('--up', `${up.toFixed(1)}px`);
      el.style.transform = `translate(${clamp(x, 8, W - 8).toFixed(1)}px,${foot.toFixed(1)}px)`; el.classList.toggle('left', x - 10 + w > W - 6);
    },
  };
}
