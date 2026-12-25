// Section heading used by every numbered section.
import { el } from '../dom.js';
import { t } from '../i18n.js';

export function sectionHead(id, copy) {
  return el(
    'div',
    { class: 'section__head' },
    el('p', { class: 'label section__label', text: t(copy.label) }),
    el('h2', { class: 'section__title', id: `${id}-title`, text: t(copy.title) }),
    copy.intro ? el('p', { class: 'section__intro', text: t(copy.intro) }) : null,
  );
}
