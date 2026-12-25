// Featured project: LiveBridge. Figures are from on-device test logs (Pixel phone).
export default {
  id: 'livebridge',
  kind: { en: 'Personal project · 2026', ja: '個人プロジェクト · 2026', ko: '개인 프로젝트 · 2026' },
  title: 'LiveBridge',
  tagline: {
    en: 'On-device streaming interpretation for meetings. It translates while people are still speaking, then rewrites earlier sentences once later context makes their meaning clear.',
    ja: '会議向けのオンデバイス・ストリーミング通訳。話している最中に訳を出し、後の文脈で意味が確定したら、表示済みの前の文の訳まで書き直します。',
    ko: '회의를 위한 온디바이스 스트리밍 통역. 말하는 도중에 통역을 내보내고, 뒤 문맥으로 의미가 분명해지면 이미 표시한 앞 문장의 통역까지 고쳐 씁니다.',
  },
  blocks: [
    {
      key: 'problem',
      text: {
        en: 'Turn-based translation apps do not fit continuous speech, and sentence-by-sentence translation misses meaning that only a later sentence settles. Audio also had to stay on the device, with no network at all.',
        ja: 'ターン制の翻訳アプリは途切れない会話に向かず、文単位の翻訳では後の文で確定する意味を拾えません。さらに、音声を端末の外に出さず、ネットワークなしで動く必要がありました。',
        ko: '턴 방식 번역 앱은 끊기지 않는 대화에 맞지 않고, 문장 단위 번역은 뒤 문장에서야 확정되는 의미를 놓칩니다. 게다가 음성이 기기 밖으로 나가지 않고 네트워크 없이 동작해야 했습니다.',
      },
    },
    {
      key: 'approach',
      text: {
        en: 'On-device speech recognition never revises confirmed text, so revision happens in the translation layer: partial results are translated every 300 ms, and a context window of recent sentences is re-translated as one unit. Captured audio goes to the recording and the recogniser at once, which ties audio, source text and translation to one timeline.',
        ja: 'オンデバイス音声認識は確定テキストを修正しないため、修正は翻訳層で行います。部分認識結果を300msごとに翻訳し、直近の文をまとめた文脈ウィンドウを一括で再翻訳します。取り込んだ音声を録音と認識器へ同時に流すことで、原音・原文・訳文を同じ時間軸に結び付けました。',
        ko: '온디바이스 음성 인식은 확정된 텍스트를 고치지 않으므로, 수정은 번역 층에서 합니다. 부분 인식 결과를 300ms마다 번역하고, 최근 문장을 묶은 문맥 윈도우를 한 번에 다시 번역합니다. 캡처한 음성을 녹음과 인식기에 동시에 보내 원음, 원문, 번역문을 하나의 타임라인에 묶었습니다.',
      },
    },
    {
      key: 'outcome',
      text: {
        en: 'A 29-minute continuous session ran with no recogniser restarts and no crashes. Measurement-led tuning cut time to first translation 2.4× while lowering model compute by 28%. Timings were measured mostly with synthesised speech; accuracy is not claimed here.',
        ja: '29分の連続セッションを、認識器の再起動もクラッシュもなく完走しました。実測に基づく調整で、最初の訳が出るまでの時間を2.4倍短縮し、モデルの計算量を28%削減しています。計測は主に合成音声で行ったため、精度についてはここでは主張しません。',
        ko: '29분 연속 세션을 인식기 재시작도 크래시도 없이 마쳤습니다. 실측에 기반한 튜닝으로 첫 통역까지의 시간을 2.4배 줄이면서 모델 연산량을 28% 낮췄습니다. 측정은 주로 합성 음성으로 했으므로, 정확도는 여기서 주장하지 않습니다.',
      },
    },
  ],
  metrics: [
    { value: '657 ms', label: { en: 'median context re-translation (n=298)', ja: '文脈再翻訳の中央値（n=298）', ko: '문맥 재번역 중앙값 (n=298)' } },
    { value: '203 ms', label: { en: 'median partial translation (n=79)', ja: '部分翻訳の中央値（n=79）', ko: '부분 번역 중앙값 (n=79)' } },
    { value: '2,753 → 1,152 ms', wide: true, label: { en: 'speech to first translation, after tuning', ja: '発話から最初の訳まで（調整後）', ko: '발화에서 첫 통역까지 (튜닝 후)' } },
    { value: '0 / 0', wide: true, label: { en: 'restarts / crashes in a 29-minute session', ja: '29分セッションでの再起動 / クラッシュ', ko: '29분 세션의 재시작 / 크래시' } },
  ],
  pipeline: [
    { label: { en: 'Microphone', ja: 'マイク', ko: '마이크' }, own: false },
    { label: { en: 'Audio fan-out: file + recogniser', ja: '音声の分岐：ファイル + 認識器', ko: '음성 분기: 파일 + 인식기' }, own: true },
    { label: { en: 'On-device speech recognition', ja: 'オンデバイス音声認識', ko: '온디바이스 음성 인식' }, own: false },
    { label: { en: 'Transcript store', ja: 'トランスクリプトストア', ko: '트랜스크립트 저장소' }, own: true },
    { label: { en: 'Context-window translator', ja: '文脈ウィンドウ翻訳', ko: '문맥 윈도우 번역기' }, own: true },
    { label: { en: 'Gemini Nano', ja: 'Gemini Nano', ko: 'Gemini Nano' }, own: false },
  ],
  stack: ['Kotlin', 'Jetpack Compose', 'Gemini Nano', 'Android SpeechRecognizer', 'Room', 'Media3', 'Hilt'],
  // Session list and a recorded session with source text and translation.
  media: { type: 'image', src: 'assets/media/livebridge/screens.webp', poster: null, ratio: '16 / 10', ready: true },
};
