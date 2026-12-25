// Public repositories. `demo` is set only where a GitHub Pages build exists.
const repo = (name) => `https://github.com/siriz/${name}`;

export const tools = [
  {
    title: 'UX Film Studio',
    thumb: 'assets/tools/ux-film-studio.webp',
    body: {
      en: 'A prompt builder for one-minute automotive UX concept films. Six steps from story to finished film, with a prompt tuned to the AI used at each step.',
      ja: '約1分の自動車UXコンセプト映像を作るためのプロンプトビルダー。ストーリーから完成まで6ステップ、各ステップのAIに合わせたプロンプトを生成します。',
    },
    demo: 'https://siriz.github.io/ux-film-studio/',
    source: repo('ux-film-studio'),
  },
  {
    title: 'BeatMix',
    thumb: 'assets/tools/beatmix.webp',
    body: {
      en: 'A browser drum machine and timeline sequencer on the Web Audio API. Arranges a beat to a given length and exports WAV or MP3. No framework, no build step.',
      ja: 'Web Audio APIで作ったブラウザ用ドラムマシン兼タイムラインシーケンサー。指定した長さにビートを構成し、WAV / MP3で書き出します。フレームワークもビルドも不要です。',
    },
    demo: 'https://siriz.github.io/BeatMix/',
    source: repo('BeatMix'),
  },
  {
    title: 'KUJIKUJI',
    thumb: 'assets/tools/kujikuji.webp',
    body: {
      en: 'An interactive 3D lottery with animated robot characters, particle effects and cinematic camera moves. Three.js and GSAP.',
      ja: 'アニメーションするロボットキャラクター、パーティクル、シネマティックなカメラワークを備えたインタラクティブ3Dくじ。Three.jsとGSAPで実装。',
    },
    demo: 'https://siriz.github.io/kujikuji/',
    source: repo('kujikuji'),
  },
  {
    title: 'SLauncher',
    thumb: 'assets/tools/slauncher.webp',
    body: {
      en: 'A multi-language app launcher for Windows with tabs, a global hotkey and drag and drop. .NET 8 and WinUI 3.',
      ja: 'タブ、グローバルホットキー、ドラッグ＆ドロップに対応した多言語Windowsアプリランチャー。.NET 8とWinUI 3。',
    },
    source: repo('SLauncher'),
  },
  {
    title: 'N-Styler',
    thumb: 'assets/tools/n-styler.webp',
    body: {
      en: 'A Chrome extension that applies custom CSS and JavaScript per domain, with live updates and page resource toggles.',
      ja: 'ドメインごとにカスタムCSS / JavaScriptを適用するChrome拡張。即時反映とページリソースの切り替えに対応。',
    },
    source: repo('N-styler'),
  },
  {
    title: 'Windows Icon Converter',
    thumb: 'assets/tools/win-icon-converter.webp',
    body: {
      en: 'A portable desktop app that converts images to multi-size .ico files, offline. Tauri and Rust.',
      ja: '画像を複数サイズの.icoファイルに変換するポータブルなデスクトップアプリ。オフラインで動作。TauriとRust。',
    },
    source: repo('win-icon-converter'),
  },
  {
    title: 'TauriWebview',
    thumb: null,
    body: {
      en: 'A lightweight desktop shell that serves a folder of HTML, CSS and JavaScript as an app through an embedded web server. Tauri and Rust.',
      ja: 'HTML / CSS / JavaScriptのフォルダを、内蔵Webサーバー経由でデスクトップアプリとして表示する軽量シェル。TauriとRust。',
    },
    source: repo('tauri_webview'),
  },
];
