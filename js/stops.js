// Where one can stand. A section is one stop, or one for each of its steps.
import { GAP, ROOMS, STOPS } from './hall/plan.js';

// How much of the way from stop i to the next one is over when the visitor leaves the room of section n - 1.
const toGap = (i, n) => (ROOMS[n].from - GAP - STOPS[i]) / (STOPS[i + 1] - STOPS[i]);
export function stops(sections) {
  const list = sections.flatMap((section, n) => { const steps = [...section.querySelectorAll('.step')]; return (steps.length ? steps : [section]).map((el, k, all) => ({ n, k, of: all.length, section, el })); });
  const first = sections.map((_, n) => list.findIndex((s) => s.n === n)), last = list.length - 1;
  return {
    list, first,
    // Corridor: every bit of scrolling moves the visitor, more slowly near a stop. Returns 2.3 for a place between the stops 2 and 3.
    walk(y) {
      const n = sections.findIndex((s) => y < s.offsetTop + s.offsetHeight); if (n < 0) return last;
      const { offsetTop, offsetHeight } = sections[n], { of } = list[first[n]], at = ((y - offsetTop) / offsetHeight) * of, k = Math.min(of - 1, Math.floor(at)), f = at - k;
      return Math.max(0, Math.min(last, first[n] + k + f - 0.45 * Math.sin(2 * Math.PI * f) / (2 * Math.PI)));
    },
    // Corridor: the stop whose text belongs to a place on the walk. While the visitor walks up to the next room no text is
    // shown, and the name over its entrance has the stage; in the gap before it, the text of the new section comes.
    at(step) {
      const i = Math.min(last, Math.floor(step)), next = list[i + 1]; if (!next || next.n === list[i].n) return [Math.min(last, Math.round(step)), true];
      const part = toGap(i, next.n), f = step - i; return f < part ? [i, f < 0.5] : [i + 1, true];
    },
    // Where the page is scrolled to when a stop is in front.
    top: ({ section, k, of }) => section.offsetTop + (section.offsetHeight * k) / of,
    // How far a place on the walk is from section n: 0 inside it, less before it, more after it.
    // A section comes into being in the gap before its room: half a stop before its text rests.
    past(at, n) { const a = first[n], b = a + list[a].of - 1; return at < a ? (n ? (at - a) * 0.5 / (1 - toGap(a - 1, n)) : at - a) : at > b ? at - b : 0; },
    // The stop that shows a work or a tool.
    of: (id) => list.findIndex(({ el }) => el.querySelector(`[data-open="${id}"]`)),
  };
}
