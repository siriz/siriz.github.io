// The page's language. Content objects carry { en, ja, ko }; t() picks the active one.
export const LANGS = [['en', 'English'], ['ja', '日本語'], ['ko', '한국어']];
const KEY = 'lang', known = (code) => LANGS.some(([id]) => id === code);
// Japanese and Korean bring their own thin and bold weights, fetched only when they are needed.
const FONTS = { ja: 'Noto Sans JP', ko: 'Noto Sans KR' }, sheets = {};
let active = 'en';

export const language = () => active;
export const t = (value) => value?.[active] ?? value?.en ?? value;
// Two clips follow the language of the page. VIA speaks it. LiveBridge translates into it, except on Korean pages: in the
// Korean recording only the wording changes, never the meaning, so the English one is shown there.
const SPOKEN = { via: ['en', 'ja', 'ko'], bridge: ['en', 'ja'] };
export const file = (name) => (SPOKEN[name] ? `${name}-${SPOKEN[name].includes(active) ? active : 'en'}` : name);

// ?lang= wins, then a choice made here before, then the browser's language; English is the default.
export function firstLanguage() {
  let stored = null; try { stored = localStorage.getItem(KEY); } catch { /* storage can be blocked */ }
  return [new URLSearchParams(location.search).get('lang'), stored, navigator.language?.slice(0, 2)].find(known) ?? 'en';
}

export function setLanguage(code, remember) {
  active = document.documentElement.lang = code;
  if (FONTS[code]) sheets[code] ??= new Promise((done) => {
    const href = `https://fonts.googleapis.com/css2?family=${FONTS[code].replaceAll(' ', '+')}:wght@200..800&display=swap`;
    document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href, onload: done, onerror: done }));
  });
  if (remember) try {
    localStorage.setItem(KEY, code);
    const at = new URL(location); if (at.searchParams.has(KEY)) { at.searchParams.set(KEY, code); history.replaceState(history.state, '', at); } // an address with ?lang= follows the choice
  } catch { /* the choice then lasts for this visit */ }
}

// Resolves once the typeface of the active language can draw the sample, or after a moment without it (0: however long it takes).
export function typeface(sample, patience = 900) {
  const family = FONTS[active], load = (name) => Promise.all([200, 800].map((weight) => document.fonts.load(`${weight} 20px "${name}"`, sample)));
  const ready = Promise.all([load('Hanken Grotesk'), family && sheets[active].then(() => load(family))]).catch(() => {});
  return patience ? Promise.race([ready, new Promise((ok) => setTimeout(ok, patience))]) : ready;
}
