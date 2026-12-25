import { profile } from '../../data/profile.js';
import { ui } from '../../data/ui.js';
import { el, link } from '../dom.js';
import { t } from '../i18n.js';
import { sectionHead } from './shared.js';
import { renderEarlier } from './earlier.js';

export function renderAbout() {
  return el(
    'div',
    { class: 'container' },
    sectionHead('about', ui.sections.about),
    el('p', { class: 'about__text', text: t(profile.about) }),
    el(
      'ol',
      { class: 'timeline' },
      profile.timeline.map((row) =>
        el(
          'li',
          { class: 'timeline__row' },
          el('p', { class: 'label timeline__period', text: row.period + t(row.periodNow) }),
          el(
            'div',
            { class: 'timeline__main' },
            el('h3', { class: 'cap__title', text: t(row.role) }),
            el('p', { class: 'timeline__org', text: row.org }),
          ),
          el('p', { class: 'timeline__body', text: t(row.body) }),
        ),
      ),
    ),
    renderEarlier(),
  );
}

export function renderContact() {
  const { contact } = profile;
  return el(
    'div',
    { class: 'container' },
    el('h2', { class: 'site-footer__title', text: t(contact.title) }),
    el(
      'div',
      { class: 'site-footer__links' },
      contact.links.map((item) => link(item.href, t(item.label), item.primary ? 'btn btn--primary' : 'btn')),
    ),
    el('p', { class: 'site-footer__note', text: t(contact.note) }),
  );
}
