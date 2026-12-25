// Entry point: render every section, re-render on language change.
import { languages, ui } from '../data/ui.js';
import { el, link } from './dom.js';
import { initLanguage, setLanguage, getLanguage, t } from './i18n.js';
import { renderHero } from './sections/hero.js';
import { renderWork } from './sections/work.js';
import { renderEnterprise } from './sections/enterprise.js';
import { renderTools } from './sections/tools.js';
import { renderCapabilities } from './sections/capabilities.js';
import { renderAbout, renderContact } from './sections/about.js';

const sections = [
  ['top', renderHero],
  ['work', renderWork],
  ['enterprise', renderEnterprise],
  ['tools', renderTools],
  ['capabilities', renderCapabilities],
  ['about', renderAbout],
  ['contact', renderContact],
];

function renderNav() {
  const nav = document.getElementById('site-nav');
  nav.replaceChildren(...ui.nav.map((item) => link(item.href, t(item.label))));
}

function renderLanguageToggle() {
  const toggle = document.getElementById('lang-toggle');
  toggle.replaceChildren(
    ...languages.map((language) => {
      const button = el('button', {
        type: 'button',
        text: language.label,
        'aria-pressed': String(language.code === getLanguage()),
      });
      button.addEventListener('click', () => {
        setLanguage(language.code);
        renderAll();
      });
      return button;
    }),
  );
}

function renderAll() {
  renderNav();
  renderLanguageToggle();
  for (const [id, render] of sections) {
    document.getElementById(id).replaceChildren(render());
  }
}

initLanguage();
renderAll();
