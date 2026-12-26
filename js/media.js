// Stills first; a clip takes its still's place once it plays. Only the clips near the visitor run.
import * as T from './lib/three.module.min.js';
import { file } from './lang.js';

const CLIPS = new Set(['via', 'bridge', 'splat', 'night', 'looks', 'sunny', 'tempo', 'lips-en', 'lips-ja', 'lips-ko', 'tools/beatmix', 'tools/film', 'tools/kujikuji', 'tools/webview']);
const phone = innerWidth < 760, MOST = phone ? 2 : 5;
const image = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

export async function library(names, onChange, still) {
  const items = new Map();
  const add = (list) => Promise.all(list.map(async (name) => {
    const img = await image(`media/${file(name)}.jpg`), map = new T.Texture(img);
    map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8; map.needsUpdate = true;
    items.set(name, { video: null, file: file(name) }); onChange(name, map, img.naturalWidth / img.naturalHeight, false);
  }));
  await add(names);
  const start = (name, it) => {
    const v = it.video = Object.assign(document.createElement('video'), { src: `media/${file(name)}.mp4`, muted: true, loop: true, playsInline: true, preload: 'auto' });
    v.addEventListener('playing', () => {
      const map = new T.VideoTexture(v); map.colorSpace = T.SRGBColorSpace;
      if (!phone) { map.generateMipmaps = true; map.minFilter = T.LinearMipmapLinearFilter; map.anisotropy = 8; }
      onChange(name, map, v.videoWidth / v.videoHeight, true);
    }, { once: true });
    return v;
  };
  return {
    add: (list) => add(list).catch((e) => console.warn('a picture is missing', e)), // later, without holding anything up
    clip: (name) => items.get(name)?.video ?? (CLIPS.has(name) ? start(name, items.get(name)) : null),
    hold(name, yes) { const it = items.get(name); if (it) it.held = yes; }, // someone else runs it for a while
    // Another language: some clips and their stills are other files now.
    speak() {
      for (const [name, it] of items) {
        if (it.file === file(name)) continue;
        if (it.video) { const run = !it.video.paused; it.video.src = `media/${it.file = file(name)}.mp4`; if (run) it.video.play().catch(() => {}); } else add([name]).catch(() => {});
      }
    },
    run(wanted, kept) { // nearest first; kept: who speaks is not stopped
      const live = still ? [] : wanted.filter((n) => CLIPS.has(n)).slice(0, MOST);
      for (const [name, it] of items) {
        if (it.held) continue;
        if (!live.includes(name)) { if (name !== kept) it.video?.pause(); continue; }
        if (!it.video) start(name, it);
        if (it.video.paused) it.video.play().catch(() => {});
      }
    },
  };
}
