// The making of VIA: one question becomes a face that speaks. s runs from 0 to 6.1.
import { language, t } from '../../lang.js';
import { ui } from '../../../data/words.js';
import { opening, steps, credits, labels, words } from '../../../data/making-via.js';
import { clamp, follower, on, page, planter } from '../page.js';
import { FACE, PLACES, isSmall } from './places.js';

const M = 'media/process/via/', turns = {}, turn = (lang) => (turns[lang] ??= fetch(`${M}flow-${lang}.json`).then((r) => r.json()));
const still = (kind, n) => `${M}${kind}-${n}${n < 4 ? `-${language()}` : ''}.jpg`, icon = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.5v11l9-5.5z"/><path d="M3 3h10v10H3z"/></svg>'; // play, stop

export const story = {
  steps, page: (work) => page(work.title, { opening, credits, stills: [0, 1, 2, 3, 4, 5].map((n) => still('step', n)).concat(`${M}flow-${language()}.jpg`), thumbs: [1, 2, 3, 4, 5, 6].map((n) => still('thumb', n)),
    steps: steps.map((s, i) => (i === 1 ? { ...s, act: `<button class="hear" type="button" data-act="hear">${icon}<span>${t(words.hear)}</span></button>` } : s)),
    behind: `<video class="film" src="${M}flow-${language()}.mp4" poster="${M}flow-${language()}.jpg" muted loop playsinline preload="none"></video>`,
    inside: `<p class="ask"></p><p class="filmed">${t(words.filmed)}</p>`, act: `<button class="solid open" type="button" data-act="watch">${t(words.watch)}</button>`,
    planted: labels.map(([id, , name]) => `<span data-id="${id}" style="--c:var(${['via', 'skin', 'shot'].includes(id) ? '--accent' : '--ink'})"><b><em>${t(name)}</em></b></span>`).join('') }),
  scene: async (canvas) => (await import('./scene.js')).makeScene(canvas, M, language(), turn(language())),
  // Over the face a sideways drag moves the edge of the mesh, so the view gives way only a little; the running app stands still.
  free: (s) => (1 - 0.7 * clamp((s - 3.55) / 0.2) * (1 - clamp((s - 4.15) / 0.2))) * (1 - clamp((s - 5.08) / 0.3)),

  parts(node) {
    const $ = (q) => node.querySelector(q), frame = $('.frame'), film = $('.film'), ask = $('.ask'), hear = $('.hear span'), watch = $('.rail [data-act=watch]'), follow = follower(node, steps), plant = planter(node), quiet = !!node.dataset.still;
    let mode = '', said = null, voice = 0, k = 0, wipe = 0.5, step = 0; // mode of the film: '' rests, voice: heard only, run: silent, loud: with sound
    turn(language()).then((d) => { said = d; ask.textContent = d.question; });
    function play(next) {
      mode = next; const sound = next === 'voice' || next === 'loud'; hear.textContent = t(next === 'voice' ? words.stop : words.hear); hear.parentNode.classList.toggle('playing', next === 'voice'); watch.textContent = t(next === 'loud' ? ui.soundOff : words.watch);
      film.muted = !sound; film.loop = next === 'run'; if (!next) { film.pause(); film.currentTime = 0; return; }
      film.currentTime = next === 'voice' ? Math.max(0, (said?.from ?? 1.6) - 0.35) : 0; film.play().catch(() => { if (mode === next) play(''); });
    }
    film.addEventListener('ended', () => play(mode === 'loud' && !quiet ? 'run' : ''));
    return {
      act(name) { if (name === 'hear') play(mode === 'voice' ? '' : 'voice'); else if (name === 'watch') play(mode === 'loud' ? (quiet ? '' : 'run') : 'loud'); },
      // What moves besides the scroll: the voice, the film and the edge of the mesh
      live(s, point, scene, dt) {
        const there = s > 5.86; if (mode === 'voice' && step !== 2) play(''); if (there && !mode && !quiet) play('run'); else if (!there && (mode === 'run' || mode === 'loud')) play('');
        const talks = mode === 'voice' && !film.paused; if (talks) voice = film.currentTime; k += ((talks ? 1 : 0) - k) * (1 - Math.exp(-dt * 5)); if (k < 0.002) k = 0;
        let goal = 0.5; if (scene && point.on && s > 3.7 && s < 4.3) { const [x0, , w0] = scene.spot(FACE[0]), [x1, , w1] = scene.spot(FACE[1]), a = w0 * (point.x - x0), b = w1 * (x1 - point.x); goal = a <= 0 ? 0.04 : b <= 0 ? 0.96 : clamp(a / (a + b), 0.04, 0.96); }
        wipe += (goal - wipe) * (1 - Math.exp(-dt * 14)); const heard = there ? film.currentTime : 0;
        return { wipe, heard, voice, k, film: s > 5.8, clip: s > 2.5 && s < 3.3, key: [wipe.toFixed(3), heard.toFixed(3), k ? voice.toFixed(3) + k.toFixed(3) : 0, scene?.beat ?? 0].join() };
      },
      update(s, spot, flat) {
        step = follow(s, flat); node.classList.toggle('shown', s > (flat ? 5.3 : 5.8)); if (s > 1.4 && film.preload === 'none') film.preload = 'auto';
        on(ask, step === 6 && said && film.currentTime < said.from - 0.1); on($('.filmed'), !flat && s > 2.75 && s < 3.08);
        plant.begin(); labels.forEach(([id, at], i) => {
          const el = plant.labels[i], [place, pole, from, to, [fx, fy]] = PLACES[id], small = isSmall(frame.clientWidth), seen = s > from && s < to && !(small && id === 'lights'); on(el, seen); if (!seen) return;
          const [x, y] = flat ? [frame.offsetLeft + fx * frame.clientWidth, frame.offsetTop + fy * frame.clientHeight] : spot(typeof place === 'function' ? place(small) : place); plant.put(el, x, y, small ? pole * 0.4 : pole);
        });
      },
      end() { film.pause(); film.removeAttribute('src'); film.load(); },
    };
  },
};
