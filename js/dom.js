// Tiny DOM builder: el('div', { class: 'x' }, child, child...)
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (value === true) node.setAttribute(key, '');
    else node.setAttribute(key, value);
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child);
  }
  return node;
}

// External links open in a new tab; in-page anchors do not.
export function link(href, text, className) {
  const external = /^https?:/.test(href);
  return el('a', {
    href,
    class: className,
    text,
    target: external ? '_blank' : null,
    rel: external ? 'noopener' : null,
  });
}

export function chips(items) {
  return el('ul', { class: 'chips' }, items.map((item) => el('li', { class: 'chip', text: item })));
}
