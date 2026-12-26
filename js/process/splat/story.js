// The making of VehicleCamSplat: one photo of a drive becomes a street in the browser. s runs from 0 to 6.
import { language, t } from '../../lang.js';
import { ui } from '../../../data/words.js';
import { opening, steps, credits, tags, proof, kept, CLASS, SCALE } from '../../../data/making-splat.js';
import { clamp, follower, on, page, planter, ramp } from '../page.js';

const M = 'media/process/splat/', rgb = (c) => `rgb(${c})`, METRES = [2, 5, 10, 20, 45], onScale = (m) => Math.log1p(m) / Math.log(46);
const button = (v) => (v.live ? `<a class="solid open" href="${v.at(language())}" target="_blank" rel="noopener">${t(ui.viewer)}</a>` : `<span class="solid open" aria-disabled="true" title="${t(ui.viewerSoon)}">${t(ui.viewer)}</span>`);
const inside = () => `
  <div class="window" aria-hidden="true"><p>siriz.github.io/vehiclecamsplat</p><img src="${M}bare.jpg" alt="" loading="lazy"><div class="drive"><video src="media/splat.mp4" poster="media/splat.jpg" muted loop playsinline preload="none"></video></div><i></i></div>
  <p class="scale" aria-hidden="true"><span style="background:linear-gradient(90deg,${SCALE.map(rgb)})"><b></b>${METRES.map((m) => `<i style="left:${(onScale(m) * 100).toFixed(1)}%">${m}${m === 45 ? ' m' : ''}</i>`).join('')}</span></p>
  <figure class="proof"><div>${proof.map(([id, name]) => `<span><img src="${M}proof-${id}.webp" width="480" height="269" alt="">${t(name)}</span>`).join('')}</div><figcaption>${t(kept)}</figcaption></figure>`;

export const story = {
  steps, page: (work) => page(work.title, { opening, steps, credits, act: button(work.viewer), inside: inside(), stills: ['front.webp', 'row.jpg', 'flow-2.jpg', 'flow-3.jpg', 'flow-4.jpg'].map((n) => M + n).concat('media/splat.jpg'), thumbs: [1, 2, 3, 4, 5].map((n) => `${M}thumb-${n}.jpg`),
    planted: tags.map((g) => `<span style="--c:${g.from ? 'var(--ink)' : rgb(CLASS[g.class])};--up:${g.up}px"><b>${t(g.name)}</b></span>`).join('') }),
  scene: async (canvas) => (await import('./scene.js')).makeScene(canvas, M),
  free: (s) => 1 - clamp((s - 5) / 0.4), // in the window the view stands still

  // Returns update(s, spot, flat): spot(place) says where a place of the scene is on the screen.
  parts(node) {
    const $ = (q) => node.querySelector(q), frame = $('.frame'), clip = $('.drive video'), run = [...node.querySelectorAll('.tally')], box = $('.window'), dial = $('.scale b'), many = run[1].textContent.length > 3;
    const follow = follower(node, steps), plant = planter(node); let loaded = false;
    return { update(s, spot, flat) {
      follow(s, flat);
      run[0].textContent = Math.round(462 * (flat ? 1 : ramp(s, 0.15, 0.96)));
      const points = Math.round(97 * (flat ? 1 : ramp(s, 4.02, 4.66))); run[1].textContent = many ? (points * 10000).toLocaleString('en') : points;
      // The pulse goes from near to far; its distance is read on the scale.
      const p = clamp((s - 2.08) / 0.38) * 1.25; on($('.scale'), s > 1.98 && s < 2.99); dial.style.left = `${clamp(p) * 100}%`; dial.textContent = `${Math.round(Math.expm1(clamp(p) * Math.log(46)))} m`; on(dial, !flat && p > 0.04 && p < 1.05);
      const sweep = flat ? 2 : ramp(s, 3.05, 3.4) * 1.15 - 0.1, drop = flat ? (s > 3.5 ? 1 : 0) : clamp((s - 3.5) / 0.32); plant.begin();
      tags.forEach((g, i) => {
        const el = plant.labels[i], seen = g.from ? !flat && s > g.from && s < g.to : s > 3.02 && s < 3.99 && sweep > g.in[0] && !(g.wide && frame.clientWidth < 600); on(el, seen); if (!seen) return;
        const [x, y] = flat ? [frame.offsetLeft + g.in[0] * frame.clientWidth, frame.offsetTop + g.in[1] * frame.clientHeight] : spot(g.at); plant.put(el, x, y, g.up); el.classList.toggle('gone', drop > (g.gone ?? 9));
      });
      on($('.proof'), s > 4.42 && s < 4.97);
      // The window: the bare points, then a line passes and leaves the finished view; it drives once the line is through.
      const shown = flat ? +(s > 4.98) : ramp(s, 5.4, 5.52), wipe = flat ? 1 : ramp(s, 5.6, 5.92); box.style.opacity = shown; box.style.setProperty('--wipe', wipe.toFixed(4)); on(box, wipe > 0 && wipe < 1);
      if (s > 3.9 && !loaded) { loaded = true; clip.preload = 'auto'; }
      if (wipe > 0.985 && shown > 0.9) { if (clip.paused && !node.dataset.still) clip.play().catch(() => {}); } else if (!clip.paused || clip.currentTime) { clip.pause(); clip.currentTime = 0; }
    } };
  },
};
