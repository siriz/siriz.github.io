// Featured project: Tempo. Commute-specific details are intentionally generalised.
export default {
  id: 'tempo',
  kind: { en: 'Personal project · 2026 – ongoing · In daily use', ja: '個人プロジェクト · 2026 – 進行中 · 毎日使用中' },
  title: 'Tempo',
  tagline: {
    en: 'A phone and watch launcher that reads the situation and switches modes by itself, built on a design language where spacing and repetition set the rhythm.',
    ja: '状況を読み取って自らモードを切り替える、スマートフォンとウォッチ向けのランチャー。間隔と反復がリズムを作るデザイン言語の上に構築しました。',
  },
  blocks: [
    {
      key: 'problem',
      text: {
        en: 'A home screen shows the same apps and the same information whatever the situation. Status indicators sit at one size all day, so they do not stand out when they finally matter. Phone and watch rarely feel like one product.',
        ja: 'ホーム画面は状況が変わっても同じアプリと同じ情報を表示します。ステータス表示は一日中同じ大きさで、本当に必要なときに目立ちません。スマートフォンとウォッチが一つの製品に感じられることも稀です。',
      },
    },
    {
      key: 'approach',
      text: {
        en: 'A design language fixed in numbers: five principles, an 8pt grid and a single 120 bpm beat for all motion, so cells swap 62.5 ms apart on a mode change. State is shown by density, not colour: a full battery fades into the background and darkens as it drains. A rule engine picks one of five modes from location, connectivity, activity and time signals.',
        ja: '数値で固定したデザイン言語です。5つの原則、8ptグリッド、そしてすべてのモーションを120bpmの単一の拍に揃え、モード切替時はセルが62.5ms間隔で入れ替わります。状態は色ではなく濃度で示し、満充電のバッテリーは背景に溶け、減るほど濃くなります。位置・接続・行動・時刻のシグナルから、ルールエンジンが5つのモードを選びます。',
      },
    },
    {
      key: 'outcome',
      text: {
        en: 'Running as the launcher on my own phone every day. The style guide, feature specification and implementation guide were written first and handed to an AI coding agent as the source of truth.',
        ja: '自分のスマートフォンのランチャーとして毎日使用しています。スタイルガイド・機能定義書・実装ガイドを先に書き、それを唯一の基準としてAIコーディングエージェントに引き渡しました。',
      },
    },
  ],
  metrics: [
    { value: '5', label: { en: 'context modes with priority and debounce rules', ja: '優先順位とデバウンス規則を持つコンテキストモード' } },
    { value: '6', label: { en: 'original components shared by phone and watch', ja: 'スマートフォンとウォッチで共有する独自コンポーネント' } },
    { value: '120 bpm', label: { en: 'one beat for all motion, no easing curves', ja: 'すべてのモーションを一つの拍で、イージングなし' } },
    { value: '11', label: { en: 'screen designs plus an interactive prototype', ja: '画面デザイン + インタラクティブプロトタイプ' } },
  ],
  pipeline: [
    { label: { en: 'Location, connectivity, activity, time', ja: '位置・接続・行動・時刻' }, own: false },
    { label: { en: 'Mode engine', ja: 'モードエンジン' }, own: true },
    { label: { en: 'Design tokens + components', ja: 'デザイントークン + コンポーネント' }, own: true },
    { label: { en: 'Phone launcher', ja: 'スマートフォンランチャー' }, own: true },
    { label: { en: 'Wearable Data Layer', ja: 'Wearable Data Layer' }, own: false },
    { label: { en: 'Watch face + tiles', ja: 'ウォッチフェイス + タイル' }, own: true },
  ],
  stack: ['Kotlin', 'Jetpack Compose', 'Compose for Wear OS', 'Tiles', 'Watch Face Format', 'Open-Meteo'],
  // Four of the five modes on the author's phone; personal cells are masked in the image.
  media: { type: 'image', src: 'assets/media/tempo/modes.webp', poster: null, ready: true },
};
