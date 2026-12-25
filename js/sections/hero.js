import { profile } from '../../data/profile.js';
import { el, link } from '../dom.js';
import { t } from '../i18n.js';

export function renderHero() {
  return el(
    'div',
    { class: 'container' },
    el('p', { class: 'label label--accent', text: `${profile.name} — ${t(profile.role)}` }),
    el('h1', { class: 'hero__title', text: t(profile.headline) }),
    el('p', { class: 'hero__lead', text: t(profile.lead) }),
    el(
      'div',
      { class: 'hero__actions' },
      profile.actions.map((action) =>
        link(action.href, t(action.label), action.primary ? 'btn btn--primary' : 'btn'),
      ),
    ),
    el(
      'dl',
      { class: 'hero__facts' },
      profile.facts.map((fact) =>
        el(
          'div',
          { class: 'hero__fact' },
          el('dt', { class: 'label', text: t(fact.label) }),
          el('dd', { text: t(fact.value) }),
        ),
      ),
    ),
  );
}
