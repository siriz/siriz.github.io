import { earlier } from '../../data/earlier.js';
import { el } from '../dom.js';
import { t } from '../i18n.js';

function list(group) {
  return el(
    'div',
    { class: 'notes' },
    el('h3', { class: 'notes__title', text: t(group.title) }),
    el(
      'ul',
      {},
      group.items.map((item) =>
        el(
          'li',
          { class: 'notes__row' },
          el('span', { class: 'label', text: t(item.kind) }),
          el('span', { class: 'notes__text', text: t(item.text) }),
        ),
      ),
    ),
  );
}

export function renderEarlier() {
  return el('div', { class: 'notes-grid' }, list(earlier.work), list(earlier.notes));
}
