import { capabilities } from '../../data/capabilities.js';
import { ui } from '../../data/ui.js';
import { el } from '../dom.js';
import { t } from '../i18n.js';
import { sectionHead } from './shared.js';

export function renderCapabilities() {
  return el(
    'div',
    { class: 'container' },
    sectionHead('capabilities', ui.sections.capabilities),
    el(
      'div',
      { class: 'grid-lines grid-lines--4' },
      capabilities.map((group) =>
        el(
          'div',
          { class: 'cap' },
          el('h3', { class: 'cap__title', text: t(group.title) }),
          el('ul', { class: 'cap__list' }, group.items.map((item) => el('li', { text: item }))),
        ),
      ),
    ),
  );
}
