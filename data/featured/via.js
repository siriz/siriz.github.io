// Featured project: VIA. Figures come from the project's own measurement logs.
export default {
  id: 'via',
  kind: { en: 'Personal project · 2026', ja: '個人プロジェクト · 2026', ko: '개인 프로젝트 · 2026' },
  title: 'VIA',
  tagline: {
    en: 'A MetaHuman you can talk to in Korean, English and Japanese, with lip shapes that are correct for the language being spoken.',
    ja: '韓国語・英語・日本語で会話できるMetaHuman。話している言語に合った正しい口の形で発話します。',
    ko: '한국어, 영어, 일본어로 대화할 수 있는 MetaHuman. 말하는 언어에 맞는 정확한 입 모양으로 발화합니다.',
  },
  blocks: [
    {
      key: 'problem',
      text: {
        en: 'Audio-driven lip sync alone was not convincing, especially in Korean: lips did not close on m / b / p sounds, rounded vowels were weak, and every vowel opened the jaw about the same.',
        ja: '音声だけで駆動するリップシンクは説得力に欠けていました。特に韓国語では、m / b / p で唇が閉じず、円唇母音が弱く、どの母音でも顎の開きがほぼ同じでした。',
        ko: '음성만으로 구동하는 립싱크는 설득력이 부족했습니다. 특히 한국어에서 ㅁ / ㅂ / ㅍ에 입술이 닫히지 않고, 원순 모음이 약하고, 어떤 모음이든 턱이 비슷하게 열렸습니다.',
      },
    },
    {
      key: 'approach',
      text: {
        en: 'A text-driven mouth layer on top of the engine\'s audio solver. The TTS service returns the time of every character; language rules turn those characters into mouth cues. One 20 ms clock feeds the same samples to the face and the speaker, so lips and voice cannot drift.',
        ja: 'エンジンの音声ソルバーの上に、テキスト駆動の口形レイヤーを重ねました。TTSが返す文字ごとの時刻を、言語別ルールで口形キューに変換します。20msの単一クロックが同じサンプルを顔とスピーカーに送るため、口と声がずれません。',
        ko: '엔진의 오디오 솔버 위에 텍스트 기반 입 모양 레이어를 얹었습니다. TTS가 돌려주는 글자별 시각을 언어별 규칙으로 입 모양 큐로 바꿉니다. 20ms 단일 클록이 같은 샘플을 얼굴과 스피커에 보내므로 입과 목소리가 어긋나지 않습니다.',
      },
    },
    {
      key: 'outcome',
      text: {
        en: 'Tuned over 13 rounds, each one measured from recorded curve values rather than judged by eye alone. Demo clips are unedited recordings of live turns, captured by the app itself.',
        ja: '13回の調整ラウンドを、目視だけでなく記録したカーブ値の計測で検証しました。デモ映像は、アプリ自身が記録した無編集の会話ターンです。',
        ko: '13회에 걸쳐 튜닝했고, 매번 눈대중이 아니라 기록한 커브 값을 측정해 검증했습니다. 데모 영상은 앱이 직접 녹화한 무편집 대화 턴입니다.',
      },
    },
  ],
  metrics: [
    { value: '~0.4 s', label: { en: 'first sentence to first audio', ja: '最初の文から音声開始まで', ko: '첫 문장에서 첫 음성까지' } },
    { value: '1.2–1.8 s', label: { en: 'request to first streamed text', ja: 'リクエストから最初のテキストまで', ko: '요청에서 첫 스트리밍 텍스트까지' } },
    { value: '97% / 83%', label: { en: 'voiced frames with a text-based vowel shape, JA / EN test sentences', ja: 'テキスト由来の母音形を持つ有声フレーム（日 / 英のテスト文）', ko: '텍스트 기반 모음 형태를 가진 유성 프레임 (일 / 영 테스트 문장)' } },
    { value: '13', label: { en: 'measured tuning rounds', ja: '計測ベースの調整ラウンド', ko: '측정 기반 튜닝 횟수' } },
  ],
  pipeline: [
    { label: { en: 'Voice / text', ja: '音声 / テキスト', ko: '음성 / 텍스트' }, own: false },
    { label: { en: 'Claude API (streaming)', ja: 'Claude API（ストリーミング）', ko: 'Claude API (스트리밍)' }, own: false },
    { label: { en: 'ElevenLabs TTS + character timings', ja: 'ElevenLabs TTS + 文字タイミング', ko: 'ElevenLabs TTS + 글자 타이밍' }, own: false },
    { label: { en: 'Text → mouth cues', ja: 'テキスト → 口形キュー', ko: '텍스트 → 입 모양 큐' }, own: true },
    { label: { en: 'One clock for sound and face', ja: '音と顔の単一クロック', ko: '소리와 얼굴의 단일 클록' }, own: true },
    { label: { en: 'MetaHuman', ja: 'MetaHuman', ko: 'MetaHuman' }, own: false },
  ],
  stack: ['Unreal Engine 5.8', 'MetaHuman', 'C++', 'Claude API', 'ElevenLabs', 'whisper.cpp', 'Live Link'],
  // One unedited demo turn per language; the clip follows the page language.
  media: {
    type: 'video',
    src: { en: 'assets/media/via/demo_en.mp4', ja: 'assets/media/via/demo_ja.mp4', ko: 'assets/media/via/demo_ko.mp4' },
    poster: { en: 'assets/media/via/poster_en.jpg', ja: 'assets/media/via/poster_ja.jpg', ko: 'assets/media/via/poster_ko.jpg' },
    ratio: '16 / 9',
    ready: true,
    extras: [
      { src: 'assets/media/via/lipsync_ko.gif', label: { en: 'Lip sync · Korean', ja: 'リップシンク · 韓国語', ko: '립싱크 · 한국어' } },
      { src: 'assets/media/via/lipsync_en.gif', label: { en: 'Lip sync · English', ja: 'リップシンク · 英語', ko: '립싱크 · 영어' } },
      { src: 'assets/media/via/lipsync_ja.gif', label: { en: 'Lip sync · Japanese', ja: 'リップシンク · 日本語', ko: '립싱크 · 일본어' } },
    ],
  },
};
