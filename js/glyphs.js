// Every visible character of el, and where it stands inside box. The box may be drawn smaller on its way in.
export function glyphs(el, box) {
  const range = document.createRange(), node = el.firstChild, from = box.getBoundingClientRect(), list = [];
  const size = from.width / parseFloat(getComputedStyle(box).width) || 1;
  for (let i = 0; i < (node?.length ?? 0); i++) {
    range.setStart(node, i); range.setEnd(node, i + 1); const r = range.getBoundingClientRect();
    if (!node.data[i].trim() || !r.width) continue;
    const y = (r.top - from.top) / size, before = list.at(-1)?.y; // some browsers place the characters of a line a hair apart
    list.push({ g: node.data[i], x: (r.left - from.left) / size, y: Math.abs(before - y) < 1 ? before : y, w: r.width / size, h: r.height / size });
  }
  return list;
}
