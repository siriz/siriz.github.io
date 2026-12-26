// Safari may run the scripts of a page before its stylesheets have arrived, and every place on it would be measured wrong:
// the page opened part of the way down. This module ends when they are there, and app.js starts after it.
const missing = [...document.querySelectorAll('link[rel=stylesheet]')].filter((link) => !link.sheet);
const arrived = missing.map((link) => new Promise((ok) => { link.addEventListener('load', ok); link.addEventListener('error', ok); }));
await Promise.race([Promise.all(arrived), new Promise((ok) => setTimeout(ok, 6000))]);
