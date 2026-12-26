// A sheet with the client work before 2017, and with writing and talks.
import { earlier } from '../data/earlier.js';
import { career } from '../data/career.js';
import { ui } from '../data/words.js';
import { t } from './lang.js';
import { focus } from './focus.js';

// What can be read elsewhere, under the entry it belongs to.
const reads = (links) => (links ? `<p class="reads">${links.map(({ url, name, from }) => `<a href="${url}" target="_blank" rel="noopener">${t(name)}</a><small>${t(from)}</small>`).join('')}</p>` : '');
const entry = ({ kind, text, links }) => `<li><b>${t(kind)}</b><div><p>${t(text)}</p>${reads(links)}</div></li>`;

export function more(node, { onOpen, onClose }) {
  const from = focus(), close = () => node.close();
  node.addEventListener('close', () => { document.body.classList.remove('opened'); from.back(); onClose(); });
  node.addEventListener('click', (e) => { if (e.target === node || e.target.dataset.act === 'close') close(); });
  return {
    get isOpen() { return node.open; },
    open() {
      node.style.setProperty('--angle', career.angle);
      node.innerHTML = `<div class="sheet"><h2 id="m-title" tabindex="-1" autofocus>${t(career.more)}</h2>
        ${Object.values(earlier).map((part) => `<h3>${t(part.title)}</h3><ul>${part.items.map(entry).join('')}</ul>`).join('')}
        <p class="acts"><button class="solid" type="button" data-act="close">${t(ui.close)}</button></p></div>`;
      from.keep(); document.body.classList.add('opened'); onOpen(); node.showModal(); node.scrollTop = 0;
    },
  };
}
