// The clips on the page. One runs while it is in view; where nothing moves by itself, only when someone asks to hear it.
export function clips(videos, still, voice) {
  const seen = new IntersectionObserver((list) => list.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting || target.closest('.deep')) { voice.gone(target); target.pause(); } else if (!still) target.play().catch(() => {});
  }), { threshold: 0.3 });
  videos.forEach((v) => seen.observe(v));
}
