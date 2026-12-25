import { featured } from '../../data/featured.js';
import { ui } from '../../data/ui.js';
import { el, chips } from '../dom.js';
import { t } from '../i18n.js';
import { sectionHead } from './shared.js';

// Shows the real file when `ready`; otherwise a labelled slot naming the expected path.
function media(project) {
  const { type, src, poster, ready } = project.media;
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
  const node =
    type === 'video' && /\.(mp4|webm)$/.test(src)
      ? el('video', { src, poster, controls: true, preload: 'none', playsinline: true })
      : el('img', { src, alt: `${project.title}: ${t(project.tagline)}`, loading: 'lazy' });
  return el('div', { class: 'media' }, node);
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
    el('div', { class: 'project__media' }, media(item), metrics(item)),
  );
}

export function renderWork() {
  return el('div', { class: 'container' }, sectionHead('work', ui.sections.work), featured.map(project));
}
