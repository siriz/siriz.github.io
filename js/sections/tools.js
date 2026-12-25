import { tools } from '../../data/tools.js';
import { ui } from '../../data/ui.js';
import { el, link } from '../dom.js';
import { t } from '../i18n.js';
import { sectionHead } from './shared.js';

function thumb(item) {
  if (!item.thumb) {
    return el('div', { class: 'tool__thumb tool__thumb--empty' }, el('span', { class: 'label', text: item.title }));
  }
  return el('img', { class: 'tool__thumb', src: item.thumb, alt: '', loading: 'lazy', width: 960, height: 600 });
}

export function renderTools() {
  return el(
    'div',
    { class: 'container' },
    sectionHead('tools', ui.sections.tools),
    el(
      'div',
      { class: 'tools' },
      tools.map((item) =>
        el(
          'article',
          { class: 'tool' },
          thumb(item),
          el('h3', { class: 'tool__title', text: item.title }),
          el('p', { class: 'tool__body', text: t(item.body) }),
          el(
            'p',
            { class: 'tool__links' },
            item.demo ? link(item.demo, `${t(ui.liveDemo)} ↗`) : null,
            link(item.source, `${t(ui.source)} ↗`),
          ),
        ),
      ),
    ),
  );
}
