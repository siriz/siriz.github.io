// The films that play inside letters: media/reel. A still first; its clip is fetched when it is needed and takes the still's place.
export function reel(still) {
  const films = new Map(), calm = still || navigator.connection?.saveData;
  function get(name) {
    let it = films.get(name); if (it) return it;
    it = { image: Object.assign(new Image(), { src: `media/${name}.jpg` }), video: null }; films.set(name, it); return it;
  }
  function start(name) {
    const it = get(name); if (calm) return;
    it.video ??= Object.assign(document.createElement('video'), { src: `media/${name}.mp4`, muted: true, loop: true, playsInline: true, preload: 'auto' });
    if (it.video.paused) it.video.play().catch(() => {});
  }
  return {
    // What can be drawn of a film now, and its size
    picture(name) {
      const { image, video } = get(name);
      if (video?.readyState > 1) return [video, video.videoWidth, video.videoHeight];
      return image.complete && image.naturalWidth ? [image, image.naturalWidth, image.naturalHeight] : null;
    },
    ready: (name) => get(name).image.decode().catch(() => {}),
    run(names) { names.forEach(start); for (const [name, { video }] of films) if (video && !names.includes(name)) video.pause(); },
  };
}
