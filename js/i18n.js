// Language state. Content objects carry { en, ja, ko }; t() picks the active one.
import { languages } from '../data/ui.js';

const STORAGE_KEY = 'lang';
const codes = languages.map((language) => language.code);
let current = 'en';

function readStored() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function initLanguage() {
  const fromUrl = new URLSearchParams(location.search).get('lang');
  const stored = readStored();
  const fromBrowser = (navigator.language || '').slice(0, 2);
  // Explicit choice wins; the browser language only decides between supported codes.
  current = [fromUrl, stored, fromBrowser].find((code) => codes.includes(code)) || 'en';
  document.documentElement.lang = current;
  return current;
}

export function setLanguage(code) {
  if (!codes.includes(code)) return;
  current = code;
  document.documentElement.lang = code;
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // Storage can be unavailable (private mode); the choice then lasts for this page view.
  }
}

export function getLanguage() {
  return current;
}

export function t(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  return value[current] ?? value.en ?? '';
}
