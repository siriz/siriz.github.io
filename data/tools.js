// Public repositories. `demo` is set only where a GitHub Pages build exists.
const repo = (name) => `https://github.com/siriz/${name}`;

export const tools = [
  {
    title: 'UX Film Studio',
    thumb: 'assets/tools/ux-film-studio.webp',
    body: {
      en: 'A prompt builder for one-minute automotive UX concept films. Six steps from story to finished film, with a prompt tuned to the AI used at each step.',
      ja: '約1分の自動車UXコンセプト映像を作るためのプロンプトビルダー。ストーリーから完成まで6ステップ、各ステップのAIに合わせたプロンプトを生成します。',
      ko: '1분 분량의 자동차 UX 컨셉 영상을 만드는 프롬프트 빌더. 스토리부터 완성까지 6단계로, 단계마다 쓰는 AI에 맞춘 프롬프트를 만들어 줍니다.',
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
      ko: 'Web Audio API로 만든 브라우저 드럼 머신 겸 타임라인 시퀀서. 지정한 길이에 맞춰 비트를 구성하고 WAV나 MP3로 내보냅니다. 프레임워크도 빌드도 없습니다.',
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
      ko: '움직이는 로봇 캐릭터, 파티클 효과, 시네마틱 카메라 워크를 갖춘 인터랙티브 3D 추첨 앱. Three.js와 GSAP.',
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
      ko: '탭, 전역 단축키, 드래그 앤 드롭을 지원하는 다국어 Windows 앱 런처. .NET 8과 WinUI 3.',
    },
    source: repo('SLauncher'),
  },
  {
    title: 'N-Styler',
    thumb: 'assets/tools/n-styler.webp',
    body: {
      en: 'A Chrome extension that applies custom CSS and JavaScript per domain, with live updates and page resource toggles.',
      ja: 'ドメインごとにカスタムCSS / JavaScriptを適用するChrome拡張。即時反映とページリソースの切り替えに対応。',
      ko: '도메인별로 커스텀 CSS와 JavaScript를 적용하는 Chrome 확장. 실시간 반영과 페이지 리소스 토글을 지원합니다.',
    },
    source: repo('N-styler'),
  },
  {
    title: 'Windows Icon Converter',
    thumb: 'assets/tools/win-icon-converter.webp',
    body: {
      en: 'A portable desktop app that converts images to multi-size .ico files, offline. Tauri and Rust.',
      ja: '画像を複数サイズの.icoファイルに変換するポータブルなデスクトップアプリ。オフラインで動作。TauriとRust。',
      ko: '이미지를 여러 크기의 .ico 파일로 변환하는 포터블 데스크톱 앱. 오프라인으로 동작합니다. Tauri와 Rust.',
    },
    source: repo('win-icon-converter'),
  },
  {
    title: 'TauriWebview',
    thumb: null,
    body: {
      en: 'A lightweight desktop shell that serves a folder of HTML, CSS and JavaScript as an app through an embedded web server. Tauri and Rust.',
      ja: 'HTML / CSS / JavaScriptのフォルダを、内蔵Webサーバー経由でデスクトップアプリとして表示する軽量シェル。TauriとRust。',
      ko: 'HTML, CSS, JavaScript 폴더를 내장 웹 서버로 띄워 데스크톱 앱처럼 보여 주는 가벼운 셸. Tauri와 Rust.',
    },
    source: repo('tauri_webview'),
  },
];
