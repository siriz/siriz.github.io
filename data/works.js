// The four works. Copy and figures come from the site's data files.
// hue lights the 3D hall; angle is the same colour on the wheel, used at one low chroma for emphasis in the text.
const L = (en, ja, ko) => ({ en, ja, ko });
// The driving scenes are reworked from a dataset whose licence asks for its name and a link wherever they are shown.
const out = (label, url) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;
const DATA = out('nuScenes', 'https://www.nuscenes.org/nuscenes'), LICENCE = out('CC BY-NC-SA 4.0', 'https://creativecommons.org/licenses/by-nc-sa/4.0/');

// LiveBridge's clips, real runs of the app: each step with its words as the phone shows them and their language, the second
// from which to play it, and the second at which the words stand on the phone. \u200b: a line may break there.
const TURNS = {
  en: { end: 10.7, steps: [['first', 'I finally managed to pass it.', 'en', 0, 2.47], ['next', '母への\u200b誕生日\u200bプレゼントです。', 'ja', 3.9, 6.1], ['after', 'I finally handed it over.', 'en', 6.6, 7.07]] },
  ja: { end: 11.45, steps: [['first', 'それと、\u200b昨夜は\u200b食べられませんでした。', 'ja', 0, 4.07], ['next', 'The last train home.', 'en', 5.1, 6.83], ['after', 'それと、\u200b昨夜は\u200b逃しました。', 'ja', 7.55, 8.23]] },
};

export const works = [
  {
    id: 'via', title: 'VIA', hue: '#ff6b4a', angle: 35, clip: true, voice: true, making: true,
    kind: L('Multimodal character', 'マルチモーダルキャラクター', '멀티모달 캐릭터'),
    line: L(['A MetaHuman you can talk to, with lip shapes ', 'correct for each language.'],
      ['会話できるMetaHuman。口の形まで、', '話す言語に合わせます。'],
      ['대화할 수 있는 MetaHuman. 입 모양까지 ', '말하는 언어에 맞춥니다.']),
    figure: ['0.4', 's', L('to first audio', '最初の音声が出るまで', '첫 음성이 나오기까지')],
    problem: L('Audio-driven lip sync alone was not convincing, especially in Korean: lips did not close on m / b / p sounds and rounded vowels were weak.',
      '音声だけで駆動するリップシンクは説得力に欠けていました。特に韓国語では、m / b / p で唇が閉じず、円唇母音も弱くなっていました。',
      '음성만으로 구동하는 립싱크는 설득력이 부족했습니다. 특히 한국어에서 ㅁ / ㅂ / ㅍ에 입술이 닫히지 않고, 원순 모음이 약했습니다.'),
    approach: L('A text-driven mouth layer on top of the engine\'s audio solver. One 20 ms clock feeds the same samples to the face and the speaker.',
      'エンジンの音声ソルバーの上に、テキスト駆動の口形レイヤーを重ねました。20msの単一クロックが、同じサンプルを顔とスピーカーに送ります。',
      '엔진의 오디오 솔버 위에 텍스트 기반 입 모양 레이어를 얹었습니다. 20ms 단일 클록이 같은 샘플을 얼굴과 스피커에 보냅니다.'),
    outcome: L('Tuned over 13 rounds, each measured from recorded curve values.',
      '13回の調整ラウンドを重ね、毎回、記録したカーブ値を計測して検証しました。',
      '13회에 걸쳐 튜닝했고, 매번 기록한 커브 값을 측정해 검증했습니다.'),
  },
  {
    id: 'splat', title: 'VehicleCamSplat', hue: '#5b9dff', angle: 256, clip: true,
    // The private copy, for checking it before publication. On the site: `https://siriz.github.io/vehiclecamsplat/?lang=${lang}`
    viewer: { at: (lang) => `vehiclecamsplat/?lang=${lang}`, live: true },
    making: true, // process.js
    kind: L('Spatial / ADAS study', '空間 / ADASスタディ', '공간 / ADAS 스터디'),
    line: L(['Driving logs rebuilt as a 3D scene ', 'you can move through.'],
      ['走行ログを、', '自由に動き回れる3Dシーンに。'],
      ['주행 로그를 ', '자유롭게 돌아다닐 수 있는 3D 장면으로.']),
    figure: ['4.5–12.6', '%', L('depth error, down from 9.3–22.6%', '深度誤差（補正前は9.3–22.6%）', '깊이 오차 (보정 전 9.3–22.6%)')],
    problem: L('Turn recorded multi-camera driving data into a scene you can move through, presented the way a driver-assistance display would.',
      '記録済みのマルチカメラ走行データを、自由に動き回れるシーンに変換し、運転支援ディスプレイのように見せることが課題でした。',
      '기록된 멀티 카메라 주행 데이터를 자유롭게 돌아다닐 수 있는 장면으로 바꾸고, 운전 지원 디스플레이처럼 보여 주는 것이 과제였습니다.'),
    approach: L('An offline build turns nuScenes scenes into Gaussian splats; a three.js viewer replays them in Photo, Drive and Clay modes.',
      'オフラインビルドでnuScenesのシーンをGaussian Splatに変換し、three.jsビューアーがPhoto・Drive・Clayモードで再生します。',
      '오프라인 빌드가 nuScenes 장면을 가우시안 스플랫으로 변환하고, three.js 뷰어가 Photo, Drive, Clay 모드로 재생합니다.'),
    outcome: L(`LiDAR calibration roughly halved the depth error. Independent, non-commercial study. Imagery reworked from ${DATA} data (${LICENCE}).`,
      `LiDARによる補正で深度誤差をほぼ半減しました。個人による非商用のスタディです。画像は${DATA}のデータを加工したものです（${LICENCE}）。`,
      `LiDAR 보정으로 깊이 오차를 절반 가까이 줄였습니다. 개인 비상업 스터디이며, 이미지는 ${DATA} 데이터를 가공한 것입니다(${LICENCE}).`),
  },
  {
    id: 'bridge', title: 'LiveBridge', hue: '#ffc044', angle: 80, clip: true, device: true, heard: true,
    turns: L(TURNS.en, TURNS.ja, TURNS.en),
    kind: L('On-device interpreter', 'オンデバイス通訳', '온디바이스 통역'),
    line: L(['It translates while people speak, then ', 'rewrites what it got wrong.'],
      ['話している最中に訳し、', '後の文脈で書き直します。'],
      ['말하는 도중에 통역하고, ', '틀린 곳은 뒤 문맥으로 고쳐 씁니다.']),
    slip: L('rights what it caught long.', '跡の文脈で描き直します。', '틀린 꽃은 뒷문 맥으로 고쳐 씁니다.'), // misheard first, then rewritten on screen
    figure: ['657', 'ms', L('median context re-translation', '文脈再翻訳の中央値', '문맥 재번역 중앙값')],
    problem: L('Sentence-by-sentence translation misses meaning that only a later sentence settles, and audio had to stay on the device.',
      '文単位の翻訳では、後の文で確定する意味を拾えません。さらに、音声を端末の外に出さないことが条件でした。',
      '문장 단위 번역은 뒤 문장에서야 확정되는 의미를 놓칩니다. 게다가 음성이 기기 밖으로 나가지 않아야 했습니다.'),
    approach: L('Partial results are translated every 300 ms, and a window of recent sentences is re-translated as one unit.',
      '部分認識結果を300msごとに翻訳し、直近の文をまとめた文脈ウィンドウを一括で再翻訳します。',
      '부분 인식 결과를 300ms마다 번역하고, 최근 문장을 묶은 문맥 윈도우를 한 번에 다시 번역합니다.'),
    outcome: L('A 29-minute continuous session ran with no recogniser restarts and no crashes.',
      '29分の連続セッションを、認識器の再起動もクラッシュもなく完走しました。',
      '29분 연속 세션을 인식기 재시작도 크래시도 없이 마쳤습니다.'),
    note: L('The clip is a real run of the app at its real speed. A synthetic voice reads the sentences.',
      '映像は、アプリを実際に動かして録画したもので、速度も実際のままです。文は合成音声が読み上げています。',
      '영상은 앱을 실제로 실행해 녹화한 것이고, 속도도 실제 그대로입니다. 문장은 합성 음성이 읽었습니다.'),
  },
  {
    id: 'tempo', title: 'Tempo', hue: '#3ecf98', angle: 163, clip: true, device: true,
    // The clip goes through the five modes, in the order of the app's tabs, back to home, and then edits the home screen:
    // the names with the app's own colours, and when each begins, in seconds. The rest after end leads back to the start.
    modes: { names: [['home', '#b8896a'], ['work', '#2f6fd6'], ['move', '#e8642b'], ['sleep', '#8b8b84'], ['travel', '#2a9d8f'], ['edit', 'currentColor']],
      cues: [[0, 'home'], [2.49, 'work'], [5.16, 'move'], [7.81, 'sleep'], [10.44, 'travel'], [13.07, 'home'], [15.36, 'edit']], end: 22.1 },
    kind: L('Launcher and design system', 'ランチャーとデザインシステム', '런처와 디자인 시스템'),
    line: L(['A home screen that changes with the situation, ', 'on one beat.'],
      ['状況に合わせて変わるホーム画面。', 'すべてが一つの拍で動きます。'],
      ['상황에 따라 바뀌는 홈 화면. ', '모두 하나의 박자로 움직입니다.']),
    figure: ['120', 'bpm', L('for every motion in the system', 'すべてのモーションに共通の拍', '모든 모션에 쓰는 하나의 박자')],
    problem: L('A home screen shows the same apps and the same information whatever the situation.',
      'ホーム画面は、状況が変わっても同じアプリと同じ情報を表示します。',
      '홈 화면은 상황이 바뀌어도 같은 앱과 같은 정보를 보여 줍니다.'),
    approach: L('An 8pt grid and a single beat: cells swap 62.5 ms apart when the mode changes. State is shown by density, not colour.',
      '8ptグリッドと単一の拍。モードが切り替わると、セルが62.5ms間隔で入れ替わります。状態は色ではなく濃度で示します。',
      '8pt 그리드와 하나의 박자. 모드가 바뀌면 셀이 62.5ms 간격으로 교체됩니다. 상태는 색이 아니라 농도로 보여 줍니다.'),
    outcome: L('In use on my own phone and watch every day.',
      '自分のスマートフォンとスマートウォッチで毎日使用しています。',
      '제 폰과 워치에서 매일 쓰고 있습니다.'),
  },
];
