// Featured project: VIA. Figures come from the project's own measurement logs.
export default {
  id: 'via',
  kind: { en: 'Personal project · 2026', ja: '個人プロジェクト · 2026' },
  title: 'VIA',
  tagline: {
    en: 'A MetaHuman you can talk to in Korean, English and Japanese, with lip shapes that are correct for the language being spoken.',
    ja: '韓国語・英語・日本語で会話できるMetaHuman。話している言語に合った正しい口の形で発話します。',
  },
  blocks: [
    {
      key: 'problem',
      text: {
        en: 'Audio-driven lip sync alone was not convincing, especially in Korean: lips did not close on m / b / p sounds, rounded vowels were weak, and every vowel opened the jaw about the same.',
        ja: '音声だけで駆動するリップシンクは説得力に欠けていました。特に韓国語では、m / b / p で唇が閉じず、円唇母音が弱く、どの母音でも顎の開きがほぼ同じでした。',
      },
    },
    {
      key: 'approach',
      text: {
        en: 'A text-driven mouth layer on top of the engine\'s audio solver. The TTS service returns the time of every character; language rules turn those characters into mouth cues. One 20 ms clock feeds the same samples to the face and the speaker, so lips and voice cannot drift.',
        ja: 'エンジンの音声ソルバーの上に、テキスト駆動の口形レイヤーを重ねました。TTSが返す文字ごとの時刻を、言語別ルールで口形キューに変換します。20msの単一クロックが同じサンプルを顔とスピーカーに送るため、口と声がずれません。',
      },
    },
    {
      key: 'outcome',
      text: {
        en: 'Tuned over 13 rounds, each one measured from recorded curve values rather than judged by eye alone. Demo clips are unedited recordings of live turns, captured by the app itself.',
        ja: '13回の調整ラウンドを、目視だけでなく記録したカーブ値の計測で検証しました。デモ映像は、アプリ自身が記録した無編集の会話ターンです。',
      },
    },
  ],
  metrics: [
    { value: '~0.4 s', label: { en: 'first sentence to first audio', ja: '最初の文から音声開始まで' } },
    { value: '1.2–1.8 s', label: { en: 'request to first streamed text', ja: 'リクエストから最初のテキストまで' } },
    { value: '97% / 83%', label: { en: 'voiced frames with a text-based vowel shape, JA / EN test sentences', ja: 'テキスト由来の母音形を持つ有声フレーム（日 / 英のテスト文）' } },
    { value: '13', label: { en: 'measured tuning rounds', ja: '計測ベースの調整ラウンド' } },
  ],
  pipeline: [
    { label: { en: 'Voice / text', ja: '音声 / テキスト' }, own: false },
    { label: { en: 'Claude API (streaming)', ja: 'Claude API（ストリーミング）' }, own: false },
    { label: { en: 'ElevenLabs TTS + character timings', ja: 'ElevenLabs TTS + 文字タイミング' }, own: false },
    { label: { en: 'Text → mouth cues', ja: 'テキスト → 口形キュー' }, own: true },
    { label: { en: 'One clock for sound and face', ja: '音と顔の単一クロック' }, own: true },
    { label: { en: 'MetaHuman', ja: 'MetaHuman' }, own: false },
  ],
  stack: ['Unreal Engine 5.8', 'MetaHuman', 'C++', 'Claude API', 'ElevenLabs', 'whisper.cpp', 'Live Link'],
  media: { type: 'video', src: 'assets/media/via/demo_en.mp4', poster: 'assets/media/via/poster.jpg', ready: false },
};
