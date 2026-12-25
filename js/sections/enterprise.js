import { enterprise } from '../../data/enterprise.js';
import { ui } from '../../data/ui.js';
import { el, chips } from '../dom.js';
import { t } from '../i18n.js';
import { sectionHead } from './shared.js';

export function renderEnterprise() {
  return el(
    'div',
    { class: 'container' },
    sectionHead('enterprise', ui.sections.enterprise),
    el(
      'div',
      { class: 'grid-lines grid-lines--2' },
      enterprise.map((item) =>
        el(
          'article',
          { class: 'case' },
          el('p', { class: 'label', text: t(item.kind) }),
          el('h3', { class: 'case__title', text: t(item.title) }),
          el('p', { class: 'case__body', text: t(item.body) }),
          chips(item.tags),
        ),
      ),
    ),
  );
}
