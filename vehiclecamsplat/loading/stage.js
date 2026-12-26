// Puts the loading view on a canvas: in a worker if the browser can draw there, else on the page itself.
// The page has asked for the first pictures already (loadingFiles). One that did not arrive is asked for again, twice.
const early = window.loadingFiles ?? {};
async function picture(file) {
  for (let again = 0; ; again++) {
    try {
      const asked = early[file]; delete early[file]; const r = await (asked ?? fetch(new URL(file, import.meta.url))); if (!r.ok) throw new Error(`${file}: ${r.status}`);
      return await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    } catch (e) { if (again === 2) throw e; await new Promise((go) => setTimeout(go, 300 + 900 * again)); }
  }
}

export function stage(place, { scene, onfirst, onfail }) {
  let canvas, send = () => {}, over = false, worker = null; const kept = { want: 0, lean: [0, 0] };
  const fresh = () => { canvas?.remove(); canvas = document.createElement('canvas'); canvas.className = 'load-view'; canvas.setAttribute('aria-hidden', 'true'); place.prepend(canvas); };
  const size = () => [canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight, Math.min(devicePixelRatio || 1, 2)];
  const pictures = Promise.all([`${scene}.webp`, `${scene}-depth.webp`, 'truck.webp'].map(picture)).then(([photo, depth, truck]) => ({ photo, depth, truck }));
  const hello = () => ({ size: size(), ...kept }), hear = (m) => { if (over) return; if (m.first) onfirst(); if (m.failed) retry(m.failed); };

  async function here() {
    fresh();
    try { const { run } = await import('./runner.js'); if (over) return; const tell = run(canvas, hear); send = (m) => { try { tell(m); } catch (e) { fail(e); } }; send(hello()); send({ scene, pictures: await pictures }); } catch (e) { fail(e); }
  }
  function fail(e) { if (!over) { stop(); onfail(e); } }
  function retry(why) { if (worker) { worker.terminate(); worker = null; here(); } else fail(why); }

  fresh();
  if (canvas.transferControlToOffscreen && window.Worker) {
    try {
      worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }); worker.onerror = (e) => { e.preventDefault(); if (!over) retry(e.message); }; worker.onmessage = (e) => hear(e.data);
      const off = canvas.transferControlToOffscreen(); worker.postMessage({ canvas: off, ...hello() }, [off]); send = (m) => worker?.postMessage(m); pictures.then((p) => worker?.postMessage({ scene, pictures: p }), fail);
    } catch { worker?.terminate(); worker = null; here(); }
  } else here();

  const resize = () => send({ size: size() }), move = (e) => { kept.lean = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; send({ lean: kept.lean }); };
  addEventListener('resize', resize); addEventListener('pointermove', move, { passive: true });

  function stop() { if (over) return; over = true; removeEventListener('resize', resize); removeEventListener('pointermove', move); if (worker) { worker.postMessage({ stop: true }); setTimeout(() => worker.terminate(), 200); } else send({ stop: true }); canvas.remove(); }
  return { want(v) { kept.want = v; send({ want: v }); }, leave() { send({ gone: true }); }, stop };
}
