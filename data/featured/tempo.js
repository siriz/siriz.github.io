// Featured project: Tempo. Commute-specific details are intentionally generalised.
export default {
  id: 'tempo',
  kind: { en: 'Personal project · 2026 – ongoing · In daily use', ja: '個人プロジェクト · 2026 – 進行中 · 毎日使用中', ko: '개인 프로젝트 · 2026 – 진행 중 · 매일 사용 중' },
  title: 'Tempo',
  tagline: {
    en: 'A phone and watch launcher that reads the situation and switches modes by itself, built on a design language where spacing and repetition set the rhythm.',
    ja: '状況を読み取って自らモードを切り替える、スマートフォンとウォッチ向けのランチャー。間隔と反復がリズムを作るデザイン言語の上に構築しました。',
    ko: '상황을 읽고 스스로 모드를 바꾸는 폰·워치용 런처. 간격과 반복이 리듬을 만드는 디자인 언어 위에 만들었습니다.',
  },
  blocks: [
    {
      key: 'problem',
      text: {
        en: 'A home screen shows the same apps and the same information whatever the situation. Status indicators sit at one size all day, so they do not stand out when they finally matter. Phone and watch rarely feel like one product.',
        ja: 'ホーム画面は状況が変わっても同じアプリと同じ情報を表示します。ステータス表示は一日中同じ大きさで、本当に必要なときに目立ちません。スマートフォンとウォッチが一つの製品に感じられることも稀です。',
        ko: '홈 화면은 상황이 바뀌어도 같은 앱과 같은 정보를 보여 줍니다. 상태 표시는 하루 종일 같은 크기라 정작 필요할 때 눈에 띄지 않습니다. 폰과 워치가 하나의 제품처럼 느껴지는 일도 드뭅니다.',
      },
    },
    {
      key: 'approach',
      text: {
        en: 'A design language fixed in numbers: five principles, an 8pt grid and a single 120 bpm beat for all motion, so cells swap 62.5 ms apart on a mode change. State is shown by density, not colour: a full battery fades into the background and darkens as it drains. A rule engine picks one of five modes from location, connectivity, activity and time signals.',
        ja: '数値で固定したデザイン言語です。5つの原則、8ptグリッド、そしてすべてのモーションを120bpmの単一の拍に揃え、モード切替時はセルが62.5ms間隔で入れ替わります。状態は色ではなく濃度で示し、満充電のバッテリーは背景に溶け、減るほど濃くなります。位置・接続・行動・時刻のシグナルから、ルールエンジンが5つのモードを選びます。',
        ko: '수치로 고정한 디자인 언어입니다. 다섯 가지 원칙, 8pt 그리드, 그리고 모든 모션을 120bpm 단일 박자에 맞춰 모드가 바뀔 때 셀이 62.5ms 간격으로 교체됩니다. 상태는 색이 아니라 농도로 보여 줍니다. 가득 찬 배터리는 배경에 녹아들고 줄어들수록 진해집니다. 위치, 연결, 활동, 시각 신호를 바탕으로 룰 엔진이 다섯 모드 중 하나를 고릅니다.',
      },
    },
    {
      key: 'outcome',
      text: {
        en: 'Running as the launcher on my own phone every day. The style guide, feature specification and implementation guide were written first and handed to an AI coding agent as the source of truth.',
        ja: '自分のスマートフォンのランチャーとして毎日使用しています。スタイルガイド・機能定義書・実装ガイドを先に書き、それを唯一の基準としてAIコーディングエージェントに引き渡しました。',
        ko: '제 폰의 런처로 매일 쓰고 있습니다. 스타일 가이드, 기능 정의서, 구현 가이드를 먼저 쓰고, 그것을 유일한 기준으로 AI 코딩 에이전트에 넘겼습니다.',
      },
    },
  ],
  metrics: [
    { value: '5', label: { en: 'context modes with priority and debounce rules', ja: '優先順位とデバウンス規則を持つコンテキストモード', ko: '우선순위와 디바운스 규칙을 가진 컨텍스트 모드' } },
    { value: '6', label: { en: 'original components shared by phone and watch', ja: 'スマートフォンとウォッチで共有する独自コンポーネント', ko: '폰과 워치가 공유하는 독자 컴포넌트' } },
    { value: '120 bpm', label: { en: 'one beat for all motion, no easing curves', ja: 'すべてのモーションを一つの拍で、イージングなし', ko: '모든 모션을 하나의 박자로, 이징 없이' } },
    { value: '11', label: { en: 'screen designs plus an interactive prototype', ja: '画面デザイン + インタラクティブプロトタイプ', ko: '화면 디자인 + 인터랙티브 프로토타입' } },
  ],
  pipeline: [
    { label: { en: 'Location, connectivity, activity, time', ja: '位置・接続・行動・時刻', ko: '위치 · 연결 · 활동 · 시각' }, own: false },
    { label: { en: 'Mode engine', ja: 'モードエンジン', ko: '모드 엔진' }, own: true },
    { label: { en: 'Design tokens + components', ja: 'デザイントークン + コンポーネント', ko: '디자인 토큰 + 컴포넌트' }, own: true },
    { label: { en: 'Phone launcher', ja: 'スマートフォンランチャー', ko: '폰 런처' }, own: true },
    { label: { en: 'Wearable Data Layer', ja: 'Wearable Data Layer', ko: 'Wearable Data Layer' }, own: false },
    { label: { en: 'Watch face + tiles', ja: 'ウォッチフェイス + タイル', ko: '워치 페이스 + 타일' }, own: true },
  ],
  stack: ['Kotlin', 'Jetpack Compose', 'Compose for Wear OS', 'Tiles', 'Watch Face Format', 'Open-Meteo'],
  // Screen recording of switching modes on the author's phone; personal cells are masked.
  media: {
    type: 'video',
    src: 'assets/media/tempo/modes.mp4',
    poster: 'assets/media/tempo/poster.jpg',
    ratio: '4 / 5',
    loop: true,
    ready: true,
    extras: [
      { src: 'assets/media/tempo/modes.webp', label: { en: 'Home, work, move and travel modes', ja: 'home・work・move・travel モード', ko: 'home · work · move · travel 모드' } },
    ],
  },
};
