// Draws the shadow of a hand behind the paper: sharp where it touches, wide and pale when it is further away.
// The frames were rendered from the hand model in WebXR Input Profiles (MIT, (c) 2019 Amazon), smoothed by subdivision.
const GAPS = [0, 0.12, 0.3, 0.55, 0.85, 1.2, 1.6, 2.05, 2.55, 3.1, 3.8, 4.6]; // distance from the paper, per frame
const BOX = [-5, -4, 18, 21]; // frame area in hand units, measured from the middle fingertip

export function shadow(canvas) {
  const ctx = canvas.getContext('2d');
  let frames = null, dpr = 1, unit = 80;
  return {
    load() { frames ??= GAPS.map((_, i) => Object.assign(new Image(), { src: `media/hand-${i}.webp`, decoding: 'async' })); return Promise.allSettled(frames.map((f) => f.decode())); },
    ready: () => !!frames?.every((f) => f.naturalWidth),
    size(w, h) {
      dpr = Math.min(devicePixelRatio, 1.5); unit = Math.min(h / 9, w / 6.2);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      return unit;
    },
    clear() { canvas.width = canvas.width; },
    draw({ x, y, gap, turn, tone }, dark) {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingQuality = 'high'; ctx.clearRect(0, 0, canvas.width, canvas.height);
      let i = GAPS.findIndex((g) => g > gap) - 1; if (i < 0) i = gap <= 0 ? 0 : GAPS.length - 2;
      const k = Math.min(1, Math.max(0, (gap - GAPS[i]) / (GAPS[i + 1] - GAPS[i]))), u = unit * dpr;
      ctx.translate(x * dpr, y * dpr); ctx.rotate(turn);
      for (const [f, a] of [[i, 1 - k], [i + 1, k]]) {
        if (a < 0.004 || !frames[f].naturalWidth) continue;
        ctx.globalAlpha = a * tone; ctx.drawImage(frames[f], BOX[0] * u, BOX[1] * u, BOX[2] * u, BOX[3] * u); ctx.globalCompositeOperation = 'lighter';
      }
      ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (dark) { ctx.globalCompositeOperation = 'source-in'; ctx.fillStyle = '#d9d3ce'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      ctx.globalCompositeOperation = 'source-over';
    },
  };
}
