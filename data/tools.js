// Public repositories. open: the app itself, where it runs in the browser; store: where it is installed from.
// clip: it is shown at work, not as a still; heard: its clip has sound; songs: which ones, one after the other.
const L = (en, ja, ko) => ({ en, ja, ko });
const repo = (name) => `https://github.com/siriz/${name}`, page = (name) => `https://siriz.github.io/${name}/`;

export const toolbox = {
  id: 'tools', angle: 210, hue: '#37c3ea',
  name: L('Tools', 'ツール', '도구'),
  title: L(['Open source, ', 'small and useful.'], ['小さくて\u200b役に立つ\u200b', 'オープンソース。'], ['작고 쓸모 있는 ', '오픈 소스.']),
  groups: [
    { figure: ['3', '/7'], label: L('run in the browser, with nothing to install', 'インストール不要、\u200bブラウザーで\u200bそのまま動く', '설치 없이 브라우저에서 바로 실행'), ids: ['beatmix', 'film', 'kujikuji'] },
    { figure: ['4', '/7'], label: L('are for Windows and Chrome', 'WindowsとChrome用', 'Windows와 Chrome용'), ids: ['slauncher', 'nstyler', 'iconizer', 'webview'] },
  ],
  drawing: L('A drawing of what it does. The app has no screen of its own.', '動作を示した図です。アプリ固有の画面はありません。', '동작을 나타낸 그림입니다. 이 앱에는 고유한 화면이 없습니다.'),
};
const kinds = { web: L('Runs in the browser', 'ブラウザーで動く', '브라우저에서 실행'), windows: L('Windows app', 'Windowsアプリ', 'Windows 앱'), chrome: L('Chrome extension', 'Chrome拡張機能', 'Chrome 확장 프로그램') };

const list = [
  {
    id: 'beatmix', title: 'BeatMix', kind: kinds.web, clip: true, heard: true, open: page('BeatMix'), source: repo('BeatMix'),
    songs: { list: [['House', 124, 0], ['Boom bap', 90, 17], ['Drum & bass', 172, 39.834]], end: 58.06 }, // name, tempo, and where each begins in the clip
    note: L('Press a song to hear it. All three were made in BeatMix, with nothing but its built-in synthesized sounds.',
      '曲を押すと音が出ます。3曲ともBeatMixで作り、音はすべてアプリ内蔵の合成音です。',
      '곡을 누르면 소리가 납니다. 세 곡 모두 BeatMix로 만들었고, 소리는 모두 앱에 내장된 합성음입니다.'),
    text: L('A browser drum machine and timeline sequencer on the Web Audio API. Arranges a beat to a given length and exports WAV or MP3. No framework, no build step.',
      'Web Audio APIで作ったブラウザー用ドラムマシン兼タイムラインシーケンサー。指定した長さにビートを構成し、WAV / MP3で書き出します。フレームワークもビルドも不要です。',
      'Web Audio API로 만든 브라우저 드럼 머신 겸 타임라인 시퀀서. 지정한 길이에 맞춰 비트를 구성하고 WAV나 MP3로 내보냅니다. 프레임워크도 빌드도 없습니다.'),
  },
  {
    id: 'film', title: 'UX Film Studio', kind: kinds.web, clip: true, open: page('ux-film-studio'), source: repo('ux-film-studio'),
    text: L('A prompt builder for one-minute automotive UX concept films. Six steps from story to finished film, with a prompt tuned to the AI used at each step.',
      '約1分の自動車UXコンセプト映像を作るためのプロンプトビルダー。ストーリーから完成まで6ステップ、各ステップのAIに合わせたプロンプトを生成します。',
      '1분 분량의 자동차 UX 컨셉 영상을 만드는 프롬프트 빌더. 스토리부터 완성까지 6단계로, 단계마다 쓰는 AI에 맞춘 프롬프트를 만들어 줍니다.'),
  },
  {
    id: 'kujikuji', title: 'KUJIKUJI', kind: kinds.web, clip: true, open: page('kujikuji'), source: repo('kujikuji'),
    text: L('An interactive 3D lottery with animated robot characters, particle effects and cinematic camera moves. Three.js and GSAP.',
      'アニメーションするロボットキャラクター、パーティクル、シネマティックなカメラワークを備えたインタラクティブ3Dくじ。Three.jsとGSAPで実装。',
      '움직이는 로봇 캐릭터, 파티클 효과, 시네마틱 카메라 워크를 갖춘 인터랙티브 3D 추첨 앱. Three.js와 GSAP.'),
  },
  {
    id: 'slauncher', title: 'SLauncher', kind: kinds.windows, source: repo('SLauncher'),
    text: L('A multi-language app launcher for Windows with tabs, a global hotkey and drag and drop. .NET 8 and WinUI 3.',
      'タブ、グローバルホットキー、ドラッグ＆ドロップに対応した多言語Windowsアプリランチャー。.NET 8とWinUI 3。',
      '탭, 전역 단축키, 드래그 앤 드롭을 지원하는 다국어 Windows 앱 런처. .NET 8과 WinUI 3.'),
  },
  {
    id: 'nstyler', title: 'N-Styler', kind: kinds.chrome, source: repo('N-styler'), store: 'https://chromewebstore.google.com/detail/n-styler/lahaddcehgljnoofhmiifdkgngkephcf',
    text: L('A Chrome extension that applies custom CSS and JavaScript per domain, with live updates and page resource toggles.',
      'ドメインごとにカスタムCSS / JavaScriptを適用するChrome拡張。即時反映とページリソースの切り替えに対応。',
      '도메인별로 커스텀 CSS와 JavaScript를 적용하는 Chrome 확장. 실시간 반영과 페이지 리소스 토글을 지원합니다.'),
  },
  {
    id: 'iconizer', title: 'Windows Icon Converter', kind: kinds.windows, source: repo('win-icon-converter'),
    text: L('A portable desktop app that converts images to multi-size .ico files, offline. Tauri and Rust.',
      '画像を複数サイズの.icoファイルに変換するポータブルなデスクトップアプリ。オフラインで動作。TauriとRust。',
      '이미지를 여러 크기의 .ico 파일로 변환하는 포터블 데스크톱 앱. 오프라인으로 동작합니다. Tauri와 Rust.'),
  },
  {
    id: 'webview', title: 'TauriWebview', kind: kinds.windows, source: repo('tauri_webview'), clip: true, drawn: true, // no screen of its own: a drawing of what it does
    text: L('A lightweight desktop shell that serves a folder of HTML, CSS and JavaScript as an app through an embedded web server. Tauri and Rust.',
      'HTML / CSS / JavaScriptのフォルダを、内蔵Webサーバー経由でデスクトップアプリとして表示する軽量シェル。TauriとRust。',
      'HTML, CSS, JavaScript 폴더를 내장 웹 서버로 띄워 데스크톱 앱처럼 보여 주는 가벼운 셸. Tauri와 Rust.'),
  },
];
export const tools = list.map((tool) => ({ ...tool, tool: true, media: `tools/${tool.id}`, hue: toolbox.hue, angle: toolbox.angle }));
