// Skills, and the way back through the years. In the corridor one square of the grid is one year.
import { enterprise } from './cases.js';
const L = (en, ja, ko) => ({ en, ja, ko });

// items: a product, whose name stays as it is, and the works on this site that it was used in (ids of works.js, tools.js and
// the case below). hue and angle: the light of the wall the words run along, and their ink.
export const skills = {
  id: 'skills', angle: 256,
  name: L('Skills', 'スキル', '기술'),
  title: L(['What I ', 'build with.'], ['使用する\u200b', '技術。'], ['사용하는 ', '기술.']),
  legend: L(['Bold', ': used in a work shown here. Press one to see which.'], ['太字', '：掲載作品で使った技術。\u200b押すと、\u200bどの作品かが\u200b分かります。'], ['굵은 글자', ': 이 사이트의 작품에 쓴 기술. 누르면 어떤 작품인지 나옵니다.']),
  tour: ['Unreal Engine 5', 'Gaussian Splatting', 'Gemini Nano', 'Jetpack Compose', 'ComfyUI', 'Three.js / WebGL', 'ElevenLabs', 'Claude Code'], // shown one after the other until the visitor chooses
  case: { id: 'case', step: 2, angle: enterprise.angle, title: L('Generative AI tool', '生成AIツール', '생성형 AI 도구'), kind: enterprise.cases[2].kind },
  groups: [
    { hue: '#ff6b4a', angle: 35, title: L('AI\u00a0/ Multimodal', 'AI\u00a0/ マルチモーダル', 'AI\u00a0/ 멀티모달'),
      items: [['Claude API', 'via'], ['Claude Code', 'via', 'splat', 'bridge', 'tempo'], ['Gemini API'], ['Gemini Nano', 'bridge'], ['ElevenLabs', 'via'], ['Ollama'], ['ComfyUI', 'case'], ['OpenCV'], ['MediaPipe']] },
    { hue: '#5b9dff', angle: 256, title: L('3D\u00a0/ Interactive', '3D\u00a0/ インタラクティブ', '3D\u00a0/ 인터랙티브'),
      items: [['Unreal Engine 5', 'via'], ['MetaHuman', 'via'], ['Unity (C#)'], ['Three.js / WebGL', 'splat', 'kujikuji'], ['Gaussian Splatting', 'splat']] },
    { hue: '#3ecf98', angle: 163, title: L('Software\u00a0/ Mobile', 'ソフトウェア\u00a0/ モバイル', '소프트웨어\u00a0/ 모바일'),
      items: [['JavaScript / TypeScript', 'splat', 'beatmix', 'kujikuji', 'film', 'nstyler'], ['Node.js / Electron'], ['Kotlin', 'bridge', 'tempo'], ['Jetpack Compose', 'bridge', 'tempo'], ['Wear OS', 'tempo'], ['Flutter'], ['C# / C++', 'slauncher', 'via'], ['Python', 'splat'], ['Tauri', 'iconizer', 'webview'], ['WebSocket, TCP / UDP']] },
    { hue: '#ffc044', angle: 80, title: L('Hardware\u00a0/ Physical', 'ハードウェア\u00a0/ フィジカル', '하드웨어\u00a0/ 피지컬'),
      items: [['Arduino'], ['ESP32'], ['Raspberry Pi'], ['Sensors and LED control'], ['3D printing']] },
  ],
};

const NISSAN = 'Nissan Motor Corporation';
export const career = {
  id: 'career', angle: 28, hue: '#ff8a6b',
  name: L('Career', '経歴', '경력'),
  title: L(['Between ', 'design and engineering.'], ['デザインと\u200b', 'エンジニアリングの\u200bあいだで。'], ['디자인과 ', '엔지니어링 사이에서.']),
  drafts: L(['design.', 'engineering.'], ['デザインで。', 'エンジニアリングで。'], ['디자인에서.', '엔지니어링에서.']), // one side, then the other
  now: L('Present', '現在', '현재'),
  scale: L('One square, one year', '1マスが1年', '한 칸이 1년'), frames: L('One frame, one year', '枠1つが1年', '틀 하나가 1년'), // on the page, in the corridor
  more: L('Client work, writing and talks', 'クライアントワーク・執筆・登壇', '클라이언트 작업\u00a0· 기고\u00a0· 발표'),
  jobs: [
    { from: 2023, role: L('Assistant Manager, UX/UI Design', 'UX/UIデザイン アシスタント\u200bマネージャー', 'UX/UI 디자인 어시스턴트 매니저'), org: NISSAN,
      text: L('AI prototyping lead and UX engineer. AI-native rapid prototyping and advanced UX/UI proof-of-concept development.',
        'AIプロトタイピングリード兼UXエンジニア。AIネイティブな高速プロトタイピングと先行UX/UIのPoC開発。',
        'AI 프로토타이핑 리드 겸 UX 엔지니어. AI 네이티브 고속 프로토타이핑과 선행 UX/UI PoC 개발.') },
    { from: 2017, to: 2023, role: L('GUI Designer, Prototyping Engineer', 'GUIデザイナー / プロトタイピング\u200bエンジニア', 'GUI 디자이너\u00a0· 프로토타이핑 엔지니어'), org: NISSAN,
      text: L('Interactive UX/UI prototyping with web technologies (Node.js, WebGL / Three.js).',
        'Web技術（Node.js、WebGL / Three.js）によるインタラクティブUX/UIプロトタイピング。',
        '웹 기술(Node.js, WebGL / Three.js)을 이용한 인터랙티브 UX/UI 프로토타이핑.') },
    { from: 2007, to: 2017, more: true, role: L('Chief Engineer', 'チーフエンジニア', '치프 엔지니어'), org: 'Mitsue-Links Co., Ltd.',
      text: L('From Flash developer to chief interaction architect to chief engineer. System architecture, app and full-stack development, prototypes for user testing, R&D and technical training for production staff.',
        'Flashデベロッパーからチーフ・インタラクション・アーキテクト、チーフエンジニアへ。システム設計、アプリ・フルスタック開発、ユーザーテスト用プロトタイプ、研究開発、制作スタッフへの技術教育。',
        'Flash 개발자에서 치프 인터랙션 아키텍트, 치프 엔지니어로. 시스템 설계, 앱·풀스택 개발, 사용자 테스트용 프로토타입, 연구 개발, 제작 스태프 기술 교육.') },
    { from: 2003, to: 2007, role: L('Designer and Web Engineer', 'デザイナー / Webエンジニア', '디자이너\u00a0· 웹 엔지니어'), org: 'H2GSoft (Korea) · Relax (Japan)',
      text: L('UI design, Flash game development, and design plus front-end and back-end development of e-commerce sites.',
        'UIデザイン、Flashゲーム開発、ECサイトのデザインとフロントエンド・バックエンド開発。',
        'UI 디자인, Flash 게임 개발, 이커머스 사이트의 디자인과 프론트엔드·백엔드 개발.') },
  ],
};
