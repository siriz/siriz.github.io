// Featured project: LiveBridge. Figures are from on-device test logs (Pixel phone).
export default {
  id: 'livebridge',
  kind: { en: 'Personal project · 2026', ja: '個人プロジェクト · 2026' },
  title: 'LiveBridge',
  tagline: {
    en: 'On-device streaming interpretation for meetings. It translates while people are still speaking, then rewrites earlier sentences once later context makes their meaning clear.',
    ja: '会議向けのオンデバイス・ストリーミング通訳。話している最中に訳を出し、後の文脈で意味が確定したら、表示済みの前の文の訳まで書き直します。',
  },
  blocks: [
    {
      key: 'problem',
      text: {
        en: 'Turn-based translation apps do not fit continuous speech, and sentence-by-sentence translation misses meaning that only a later sentence settles. Audio also had to stay on the device, with no network at all.',
        ja: 'ターン制の翻訳アプリは途切れない会話に向かず、文単位の翻訳では後の文で確定する意味を拾えません。さらに、音声を端末の外に出さず、ネットワークなしで動く必要がありました。',
      },
    },
    {
      key: 'approach',
      text: {
        en: 'On-device speech recognition never revises confirmed text, so revision happens in the translation layer: partial results are translated every 300 ms, and a context window of recent sentences is re-translated as one unit. Captured audio goes to the recording and the recogniser at once, which ties audio, source text and translation to one timeline.',
        ja: 'オンデバイス音声認識は確定テキストを修正しないため、修正は翻訳層で行います。部分認識結果を300msごとに翻訳し、直近の文をまとめた文脈ウィンドウを一括で再翻訳します。取り込んだ音声を録音と認識器へ同時に流すことで、原音・原文・訳文を同じ時間軸に結び付けました。',
      },
    },
    {
      key: 'outcome',
      text: {
        en: 'A 29-minute continuous session ran with no recogniser restarts and no crashes. Measurement-led tuning cut time to first translation 2.4× while lowering model compute by 28%. Timings were measured mostly with synthesised speech; accuracy is not claimed here.',
        ja: '29分の連続セッションを、認識器の再起動もクラッシュもなく完走しました。実測に基づく調整で、最初の訳が出るまでの時間を2.4倍短縮し、モデルの計算量を28%削減しています。計測は主に合成音声で行ったため、精度についてはここでは主張しません。',
      },
    },
  ],
  metrics: [
    { value: '657 ms', label: { en: 'median context re-translation (n=298)', ja: '文脈再翻訳の中央値（n=298）' } },
    { value: '203 ms', label: { en: 'median partial translation (n=79)', ja: '部分翻訳の中央値（n=79）' } },
    { value: '2,753 → 1,152 ms', wide: true, label: { en: 'speech to first translation, after tuning', ja: '発話から最初の訳まで（調整後）' } },
    { value: '0 / 0', wide: true, label: { en: 'restarts / crashes in a 29-minute session', ja: '29分セッションでの再起動 / クラッシュ' } },
  ],
  pipeline: [
    { label: { en: 'Microphone', ja: 'マイク' }, own: false },
    { label: { en: 'Audio fan-out: file + recogniser', ja: '音声の分岐：ファイル + 認識器' }, own: true },
    { label: { en: 'On-device speech recognition', ja: 'オンデバイス音声認識' }, own: false },
    { label: { en: 'Transcript store', ja: 'トランスクリプトストア' }, own: true },
    { label: { en: 'Context-window translator', ja: '文脈ウィンドウ翻訳' }, own: true },
    { label: { en: 'Gemini Nano', ja: 'Gemini Nano' }, own: false },
  ],
  stack: ['Kotlin', 'Jetpack Compose', 'Gemini Nano', 'Android SpeechRecognizer', 'Room', 'Media3', 'Hilt'],
  media: { type: 'video', src: 'assets/media/livebridge/revision.mp4', poster: 'assets/media/livebridge/poster.jpg', ready: false },
};
