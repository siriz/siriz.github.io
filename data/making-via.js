// The making of VIA in words: one opening and six steps along one real exchange, recorded once in each language.
const L = (en, ja, ko) => ({ en, ja, ko });
const out = (label, url) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;
const JALI = out('JALI', 'https://www.dgp.toronto.edu/~elf/jali.html');

export const opening = {
  title: L('From one question to <b>a face that speaks</b>', 'ひとつの質問が、<b>話す顔</b>に\u200bなるまで', '질문 하나가 <b>말하는 얼굴이</b> 되기까지'),
  tell: L('One real exchange with VIA, recorded from the inside. Follow the answer as it becomes a voice, the shape of a mouth and a face.',
    'VIAとの実際のやりとりを1回、内側から記録しました。返ってきた答えが、声になり、口の形になり、顔になるまでをたどります。',
    'VIA와 실제로 주고받은 대화 한 번을 안쪽에서 기록했습니다. 돌아온 답이 목소리가 되고, 입 모양이 되고, 얼굴이 되는 과정을 따라갑니다.'),
  start: { mouse: L('<b>Scroll</b> to ask the question', '<b>スクロール</b>で、質問してみる', '<b>스크롤</b>해서 질문하기'), touch: L('<b>Swipe up</b> to ask the question', '<b>上にスワイプ</b>で、質問してみる', '<b>위로 밀어서</b> 질문하기') },
};

export const credits = L(`The mouth rules build on published research (${JALI}). MetaHuman and Unreal Engine are by Epic Games. Developed with Claude Code.`,
  `口の形のルールは、公開された研究（${JALI}）をもとにしています。MetaHumanとUnreal EngineはEpic Gamesのものです。Claude Codeとともに開発しました。`,
  `입 모양 규칙은 공개된 연구(${JALI})를 바탕으로 만들었습니다. MetaHuman과 Unreal Engine은 Epic Games의 것입니다. Claude Code와 함께 개발했습니다.`);

// What the recordings say (media/process/via/flow-*.json). run and count: see making-splat.js.
export const steps = [
  {
    from: 0.14, rest: 1, look: null, name: L('Answer', '答え', '답'), tool: 'Claude',
    title: L('An answer <b>in pieces</b>', '<b>少しずつ</b>届く答え', '<b>조각조각</b> 도착하는 답'),
    tell: L('Claude is still writing while VIA already reads. The first finished sentence goes straight on to the voice. The mark at the front is never spoken: it sets the expression.',
      'Claudeが書いているそばから、VIAが読み取ります。最初の文がそろうと、すぐ声の工程へ進みます。先頭の印は読み上げず、表情を決めます。《》の中は漢字の読みで、口の形だけに使います。',
      'Claude가 쓰는 동안 VIA는 이미 읽고 있습니다. 첫 문장이 완성되면 곧바로 목소리로 넘어갑니다. 맨 앞의 표시는 소리 내지 않고 표정을 정합니다.'),
    run: L([0, 1.26, 2, 's'], [0, 1.4, 2, '秒'], [0, 1.34, 2, '초']), count: [0.55, 0.9], label: L('from the question to the finished sentence', '質問してから、文がそろうまで', '질문한 뒤 문장이 완성되기까지'),
    theirs: L('Claude API', 'Claude API', 'Claude API'), mine: L('Prompt design, stream reader', 'プロンプトの設計、ストリームの解析', '프롬프트 설계, 스트림 해석'),
  },
  {
    from: 1.16, rest: 2, name: L('Voice', '声', '목소리'), tool: 'ElevenLabs',
    title: L('A voice, and <b>the time of every letter</b>', '声と、<b>一文字ごとの時刻</b>', '목소리와 <b>글자마다의 시각</b>'),
    tell: L('ElevenLabs sends the voice together with the moment of each letter. Here, a word is as large as it sounds long. The mouth will follow these times.',
      'ElevenLabsは、声といっしょに一文字ごとの時刻を返します。ここでは、長く発音する言葉ほど大きく見えます。口は、この時刻に合わせて動きます。',
      'ElevenLabs는 목소리와 함께 글자마다 소리 나는 시각을 보내 줍니다. 여기서는 길게 발음하는 말일수록 크게 보입니다. 입은 이 시각에 맞춰 움직입니다.'),
    run: L([0, 0.44, 2, 's'], [0, 0.49, 2, '秒'], [0, 0.47, 2, '초']), count: [1.45, 1.8], label: L('from the finished sentence to the first sound', '文がそろってから、最初の音まで', '문장이 완성된 뒤 첫 소리까지'),
    theirs: L('ElevenLabs API', 'ElevenLabs API', 'ElevenLabs API'), mine: L('Sentence queue, language detection', '文の待ち行列、言語の判別', '문장 대기열, 언어 판별'),
  },
  {
    from: 2.16, rest: 3, name: L('Lips', '口の形', '입 모양'), tool: 'MetaHuman',
    title: L('Lips that <b>really close</b>', '<b>きちんと閉じる</b>唇', '<b>제대로 닫히는</b> 입술'),
    tell: L('The engine moves the face from the sound alone, and its lips hardly meet on m, b and p. VIA reads the letters too and corrects the shape, with rules for each language.',
      'エンジンは音だけで顔を動かすため、マ行・バ行・パ行でも唇がほとんど閉じません。VIAは文字も読み、言語ごとのルールで口の形を直します。',
      '엔진은 소리만으로 얼굴을 움직여서 ㅁ, ㅂ, ㅍ에서도 입술이 거의 닫히지 않습니다. VIA는 글자도 함께 읽고, 언어마다 다른 규칙으로 입 모양을 바로잡습니다.'),
    run: L([9, 100, 0, '%'], [10, 100, 0, '%'], [15, 100, 0, '%']), count: [2.6, 2.95], label: L('closed on every m, b and p of this sentence. Engine alone: 9% at most', 'この文のマ・バ・パ行すべてで、唇が閉じた度合い。エンジンだけでは最大10%', '이 문장의 모든 ㅁ, ㅂ, ㅍ에서 입술이 닫힌 정도. 엔진만으로는 최대 15%'),
    theirs: L('MetaHuman audio-driven animation', 'MetaHumanの音声駆動アニメーション', 'MetaHuman 음성 기반 애니메이션'), mine: L('Mouth rules for three languages', '3言語分の口の形のルール', '세 언어의 입 모양 규칙'),
  },
  {
    from: 3.14, rest: 4, name: L('Face', '顔', '얼굴'), tool: 'MetaHuman<i> Creator</i>',
    look: { mouse: L('<b>Move</b> across the face to see the mesh', '顔の上で<b>マウスを動かす</b>とメッシュが見えます', '얼굴 위에서 <b>마우스를 움직여</b> 메시 보기'), touch: L('<b>Swipe sideways</b> to see the mesh', '<b>横にスワイプ</b>でメッシュを見る', '<b>옆으로 밀어서</b> 메시 보기') },
    title: L('From a preset <b>to a character</b>', 'プリセットから\u200b<b>キャラクター</b>へ', '프리셋에서 <b>캐릭터로</b>'),
    tell: L('VIA is not modelled on a real person. The face starts from a MetaHuman preset, gets its own hair and clothes, and is put together by a script, so it can be built again at any time.',
      'VIAに実在のモデルはいません。MetaHumanのプリセットから始め、髪と服を新しくしました。組み立てはスクリプトで行うので、いつでも作り直せます。',
      'VIA는 실제 인물을 본뜬 얼굴이 아닙니다. MetaHuman 프리셋에서 시작해 머리와 옷을 새로 입혔습니다. 조립은 스크립트가 하므로 언제든 다시 만들 수 있습니다.'),
    theirs: L('MetaHuman Creator', 'MetaHuman Creator', 'MetaHuman Creator'), mine: L('Styling, build script', 'スタイリング、構築スクリプト', '스타일링, 구축 스크립트'),
  },
  {
    from: 4.14, rest: 5, name: L('Stage', '舞台', '무대'), tool: 'Unreal Engine',
    title: L('Lit, filmed and <b>connected</b>', '照らして、撮って、<b>つなぐ</b>', '비추고, 찍고, <b>연결하기</b>'),
    tell: L('Six lights and one portrait camera make the studio. Live Link carries the movements from the voice into the face, and VIA works out a pose for every frame on the screen.',
      'ライト6つとポートレート用のカメラ1台で、スタジオを組みました。声から生まれた動きはLive Linkを通って顔に届き、VIAが画面の1コマごとに姿勢を計算します。',
      '조명 여섯 개와 인물용 카메라 한 대로 스튜디오를 꾸몄습니다. 목소리에서 나온 움직임은 Live Link를 거쳐 얼굴에 닿고, VIA가 화면의 프레임마다 자세를 계산합니다.'),
    run: [66, 2, 0, '%'], count: [4.55, 4.95], label: L('of the frames still wait for new movement, down from 66%', '新しい動きを待つコマの割合。改善前は66%', '새 움직임을 기다리는 프레임의 비율. 고치기 전 66%'),
    theirs: L('Unreal Engine 5.8, Live Link', 'Unreal Engine 5.8、Live Link', 'Unreal Engine 5.8, Live Link'), mine: L('Stage, timing, gaze, blinks, head', '舞台、タイミング、視線、まばたき、頭の動き', '무대, 타이밍, 시선, 깜빡임, 고갯짓'),
  },
  {
    from: 5.3, rest: 6.1, look: null, name: L('Result', '結果', '결과'), tool: 'VIA', own: true,
    title: L('Sound and face on <b>one clock</b>', '声と顔を、<b>ひとつの時計</b>で', '소리와 얼굴을 <b>하나의 시계로</b>'),
    tell: L('One set of samples moves the face and feeds the speaker, so the two cannot drift apart. This is the exchange you just followed, unedited.',
      '同じ音声データが顔を動かし、スピーカーにも届くので、ずれることがありません。ここまでたどってきたやりとりの、無編集の録画です。',
      '같은 음성 데이터가 얼굴을 움직이고 스피커로도 나가므로 둘이 어긋나지 않습니다. 지금까지 따라온 바로 그 대화를 편집 없이 녹화한 영상입니다.'),
    theirs: L('Unreal Engine, MetaHuman, both APIs', 'Unreal Engine、MetaHuman、2つのAPI', 'Unreal Engine, MetaHuman, 두 API'), mine: L('The app, about 4,700 lines of <span>C++</span>', 'アプリ本体、<span>C++</span>で約4,700行', '앱 전체, <span>C++</span> 약 4,700줄'),
  },
];

// Labels in the scene, by the step they belong to; their places are in js/process/via/rooms.js.
export const labels = [
  ['engine', 3, L('Engine <i>only</i>', 'エンジン<i>のみ</i>', '엔진<i>만</i>')], ['via', 3, L('VIA', 'VIA', 'VIA')],
  ['preset', 4, L('Preset', 'プリセット', '프리셋')], ['mesh', 4, L('Mesh', 'メッシュ', '메시')], ['skin', 4, L('VIA', 'VIA', 'VIA')],
  ['lights', 5, L('Lights', 'ライト', '조명')], ['camera', 5, L('Camera', 'カメラ', '카메라')], ['link', 5, L('Movement from the voice', '声から生まれた動き', '목소리에서 나온 움직임')], ['shot', 5, L('What it sees', '<i>カメラに</i>映る姿', '<i>카메라에</i> 비친 모습')],
];
export const words = {
  hear: L('Hear the voice', '声を聞く', '목소리 듣기'), stop: L('Stop', '止める', '멈추기'), watch: L('Watch with sound', '音声つきで見る', '소리와 함께 보기'),
  filmed: L('Filmed with a Korean test sentence', '韓国語のテスト文で撮影', '시험용 문장으로 촬영'),
};
