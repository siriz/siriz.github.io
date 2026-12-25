import { featured } from '../../data/featured.js';
import { ui } from '../../data/ui.js';
import { el, chips, link } from '../dom.js';
import { getLanguage, t } from '../i18n.js';
import { sectionHead } from './shared.js';

// Smaller supporting clips shown under the main media.
function extras(project) {
  const items = project.media.extras;
  if (!items) return null;
  return el(
    'div',
    { class: `media-extras media-extras--${items.length}` },
    items.map((item) =>
      el(
        'figure',
        { class: 'media-extras__item' },
        el('img', { src: item.src, alt: `${project.title}: ${t(item.label)}`, loading: 'lazy' }),
        el('figcaption', { class: 'label', text: t(item.label) }),
      ),
    ),
  );
}

// Shows the real file when `ready`; otherwise a labelled slot naming the expected path.
// `src` and `poster` may be per-language objects.
function media(project) {
  const { type, ready, ratio } = project.media;
  const src = t(project.media.src);
  const poster = t(project.media.poster) || null;
  if (!ready) {
    return el(
      'div',
      { class: 'media' },
      el(
        'div',
        { class: 'media__slot' },
        el('span', { class: 'label', text: `${t(ui.mediaSlot)} · ${project.title}` }),
        el('span', { class: 'media__slot-file', text: src }),
      ),
    );
  }
  const isVideo = type === 'video' && /\.(mp4|webm)$/.test(src);
  // Silent UI captures loop on their own unless the visitor prefers reduced motion.
  const autoLoop = project.media.loop && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const node = !isVideo
    ? el('img', { src, alt: `${project.title}: ${t(project.tagline)}`, loading: 'lazy' })
    : autoLoop
      ? el('video', { src, poster, autoplay: true, loop: true, muted: true, playsinline: true, preload: 'metadata' })
      : el('video', { src, poster, controls: true, preload: 'none', playsinline: true });
  if (autoLoop && isVideo) node.muted = true;
  const frame = el('div', { class: project.media.loop ? 'media media--plain' : 'media' }, node);
  if (ratio) frame.style.aspectRatio = ratio;
  return frame;
}

function metrics(project) {
  return el(
    'dl',
    { class: 'metrics' },
    project.metrics.map((metric) =>
      el(
        'div',
        { class: metric.wide ? 'metric metric--wide' : 'metric' },
        el('dt', { class: 'metric__label', text: t(metric.label) }),
        el('dd', { class: 'metric__value', text: metric.value }),
      ),
    ),
  );
}

function pipeline(project) {
  // The arrow lives inside the following item so a line never ends with a dangling arrow.
  const steps = project.pipeline.map((step, index) =>
    el(
      'li',
      { class: 'pipeline__item' },
      index > 0 ? el('span', { class: 'pipeline__arrow', 'aria-hidden': 'true', text: '→' }) : null,
      el('span', { class: step.own ? 'pipeline__step pipeline__step--own' : 'pipeline__step', text: t(step.label) }),
    ),
  );
  return [
    el('ol', { class: 'pipeline' }, steps),
    el('p', { class: 'pipeline__legend', text: t(ui.pipelineLegend) }),
  ];
}

// Opens a project that runs in the browser, in the language this page is in.
function demo(project) {
  if (!project.demo) return null;
  return el(
    'div',
    { class: 'project__actions' },
    link(`${project.demo}?lang=${getLanguage()}`, `${t(ui.liveDemo)} →`, 'btn btn--primary'),
  );
}

function project(item, index) {
  const number = String(index + 1).padStart(2, '0');
  return el(
    'article',
    { class: 'project', id: item.id },
    el(
      'div',
      { class: 'project__text' },
      el('p', { class: 'label', text: `${number} · ${t(item.kind)}` }),
      el('h3', { class: 'project__title', text: item.title }),
      el('p', { class: 'project__tagline', text: t(item.tagline) }),
      demo(item),
      el(
        'dl',
        { class: 'project__blocks' },
        item.blocks.map((block) =>
          el(
            'div',
            { class: 'project__block' },
            el('dt', { class: 'label', text: t(ui.blockLabels[block.key]) }),
            el('dd', { text: t(block.text) }),
          ),
        ),
      ),
      pipeline(item),
      chips(item.stack),
      el('p', { class: 'project__credit', text: t(ui.credit) }),
    ),
    el('div', { class: item.media.extras ? 'project__media project__media--static' : 'project__media' }, media(item), extras(item), metrics(item)),
  );
}

export function renderWork() {
  return el('div', { class: 'container' }, sectionHead('work', ui.sections.work), featured.map(project));
}
