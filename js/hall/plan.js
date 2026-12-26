// The plan of the hall: where the visitor stops, and what hangs, stands or is written where. Distances count along the
// hall. It bends every 15 units, to the right at 14.5, to the left at 29.5 and so on: large works hang at a bend.
import { works } from '../../data/works.js';
import { enterprise } from '../../data/cases.js';
import { toolbox, tools } from '../../data/tools.js';
import { career, skills } from '../../data/career.js';
import { profile } from '../../data/words.js';

export const W = 8, H = 6, GAP = 3, AHEAD = 4.6; // the hall, the dark between two of its rooms, and how far in front of a board one stops
const [via, splat, bridge, tempo] = works, tool = (id) => tools.find((t) => t.id === id);

// Cases: a figure made of light stands in the hall, a little to one side.
export const FIGURES = enterprise.cases.map((c, i) => ({ name: c.figure, hue: enterprise.hue, stop: 70.4 + i * 10, s: 76.8 + i * 10, x: i % 2 ? -1.2 : 1.2, y: 0.3 }));

// Career: one year is one unit of the way, counted back from this one.
const YEAR = new Date().getFullYear(), FROM = 165, row = (year) => FROM + YEAR - year;
export const YEARS = { hue: career.hue, from: FROM, first: YEAR, count: YEAR + 1 - career.jobs.at(-1).from };
export const JOBS = career.jobs.map(({ from, to = YEAR + 1 }) => ({ from, near: row(to) + 1, far: row(from) + 1, stop: row(to) + 1 - AHEAD }));

const DESK = [112.4, 126], SKILLS = 139.4, LAST = Math.ceil(JOBS.at(-1).stop + 12.5), END = LAST + GAP + 8;
export const STOPS = [-4.7, 7.6, 21.2, 38.4, 52.4, ...FIGURES.map((f) => f.stop), ...DESK, SKILLS, ...JOBS.map((j) => j.stop), END];

// A room for each section: from where to where its walls stand, its name, and the colour of the light that comes through
// the letters of that name (gates.js) from `sight` units away: the last figure of the cases is passed first. Its stops lie
// just behind the entrance. Around the years there are no walls (bare).
export const ROOMS = [
  [-24, 3], [6, 18, via.title, via.hue], [21, 35, splat.title, splat.hue], [38, 49, bridge.title, bridge.hue], [52, 67, tempo.title, tempo.hue], [70, 109, enterprise.name, enterprise.hue],
  [112, 136, toolbox.name, toolbox.hue, false, 6.5], [139, 157, skills.name, skills.groups[1].hue], [160, LAST, career.name, career.hue, true], [LAST + GAP, END + 60, profile.label, '#ffffff'],
].map(([from, to, name, hue, bare = false, sight = 22]) => ({ from, to, name, hue, bare, sight }));
export const CARD = END + 8, LENGTH = END + 44; // where the profile stands, and where the hall ends, too far away to be seen behind it
export const BEND = [LAST - 3, END]; // from here to there the hall bends less and less, then it runs straight

// name of the picture, what it belongs to, place: face (Right, Left, Floor, Ceiling), from and to along the hall, from and to across it.
// The first of an item is its main one.
export const PICTURES = [
  ['via', via, ['R', 11, 17.6, -2.45, 2.45]], ['lips-ko', via, ['L', 14, 17, -1, 2]], ['lips-en', via, ['C', 14.4, 17.4, -3, 0]], ['lips-ja', via, ['F', 14.7, 17.7, 0, 3]],
  ['splat', splat, ['L', 26, 33, -2, 2]], ['night', splat, ['R', 23, 27, -1, 1]], ['looks', splat, ['F', 31.4, 34.4, -2, 3]], ['sunny', splat, ['C', 31.7, 34.7, -3, 2]],
  ['bridge', bridge, ['R', 43, 45, -2, 2]], ['wave', bridge, ['R', 45, 48.7, -2, 2]],
  ['tempo', tempo, ['F', 56, 59, -2.4, 2.4]], ['beat', tempo, ['C', 60, 64, -2, 2]], ['modes', tempo, ['L', 60.7, 66.7, -2, 2]],
  ['tools/beatmix', tool('beatmix'), ['L', 116.2, 122.6, -2, 2]], ['tools/kujikuji', tool('kujikuji'), ['F', 118.4, 123, -2.7, 2.7]], ['tools/film', tool('film'), ['R', 117, 122.8, -1.2, 2.05]],
  ['tools/slauncher', tool('slauncher'), ['R', 130, 135.8, -2, 2.1]], ['tools/nstyler', tool('nstyler'), ['L', 131, 135.8, -1.25, 1.77]],
  ['tools/iconizer', tool('iconizer'), ['C', 130.2, 135.7, -1.8, 0.9]], ['tools/webview', tool('webview'), ['F', 131.3, 135.7, -2.8, 2.8]],
];
export const DRAWN = ['wave', 'beat']; // these two are drawn by the shader, not taken from a file
export const SOON = 60; // pictures up to here are loaded before the hall opens, the others after it

// Skills: one wall for each group, its words in rows as long as the wall. The right wall turns away behind 147.8: from
// the stop, everything beyond that would be a thin line.
export const POSTERS = [['L', 143.2, 155.4, -2.6, 1.65], ['C', 146, 157, -3.3, 3.3], ['R', 144.3, 147.8, -2.35, 2.5], ['F', 145.2, 156, -3.3, 3.3]].map((place, i) => ({ ...skills.groups[i], place, rows: [3, 5, 7, 5][i] }));

// Light without a picture: below the figures, and behind the words. The last number is its strength.
export const LIGHTS = [
  ...FIGURES.map((f) => [f.hue, ['F', f.s - 0.9, f.s + 0.9, f.x - 1.9, f.x + 1.9], 1]),
  ...POSTERS.map((p) => [p.hue, p.place, 0.5]),
];
// What the visitor looks at from each stop: a picture by its name, a figure by its number, or a place on the wall.
export const VIEWS = [null, 'via', 'splat', 'bridge', 'tempo', ...FIGURES.keys(), 'tools/beatmix', 'tools/slauncher', POSTERS[0].place, ...JOBS.map(() => null), null];
export const TOOL_LIGHT = toolbox.hue;
