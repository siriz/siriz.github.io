// The page keeps its place when its layout changes: a window of another size, a phone that is turned, another language, a
// typeface that has just arrived. A place is a section and the share of the way through it. moved(): the page was put there.
export function spot(sections, moved) {
  let k = 0, top = 0, high = 0, share = 0;
  const note = () => {
    k = Math.max(0, sections.findLastIndex((s) => s.offsetTop <= scrollY + 1)); top = sections[k].offsetTop; high = (sections[k + 1]?.offsetTop ?? top + sections[k].offsetHeight) - top; share = (scrollY - top) / high;
  };
  // Nothing happens when only the bars of a phone's browser come and go: the sections keep their size then.
  const keep = () => {
    const from = sections[k].offsetTop, way = (sections[k + 1]?.offsetTop ?? from + sections[k].offsetHeight) - from; if (!high || (from === top && way === high)) return;
    const y = from + share * way; if (Math.abs(y - scrollY) > 1) scrollTo({ top: y, behavior: 'instant' }); top = from; high = way; moved();
  };
  addEventListener('scroll', note, { passive: true }); addEventListener('resize', keep); new ResizeObserver(keep).observe(sections[0].parentElement);
  return { note };
}
