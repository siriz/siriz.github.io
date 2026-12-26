// The making of VehicleCamSplat in words: one opening and five steps, each with what was taken from others and what was built here.
const L = (en, ja, ko) => ({ en, ja, ko });
const out = (label, url) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;
const DATA = out('nuScenes', 'https://www.nuscenes.org/nuscenes'), LICENCE = out('CC BY-NC-SA 4.0', 'https://creativecommons.org/licenses/by-nc-sa/4.0/'), IDEA = out('dashsplat', 'https://github.com/R44VC0RP/dashsplat');

export const opening = {
  start: { mouse: L('<b>Scroll</b> to follow one photo', '<b>スクロール</b>で、1枚の写真を追う', '<b>스크롤</b>해서 사진 한 장을 따라가기'), touch: L('<b>Swipe up</b> to follow one photo', '<b>上にスワイプ</b>で、1枚の写真を追う', '<b>위로 밀어서</b> 사진 한 장을 따라가기') },
  title: L('From camera photos to <b>a street you can drive</b>', 'カメラ写真が、<b>走れる街</b>に\u200bなるまで', '카메라 사진이 <b>달릴 수 있는 거리가</b> 되기까지'),
  tell: L('Six cameras recorded a 20-second drive in Boston. In five steps, their photos become a 3D scene in the browser.',
    'ボストンでの20秒の走行を、6台のカメラが記録しました。その写真が、5つの工程でブラウザーの3Dシーンになります。',
    '카메라 여섯 대가 보스턴에서 20초의 주행을 기록했습니다. 그 사진이 다섯 단계를 거쳐 브라우저 속 3D 장면이 됩니다.'),
  small: L(`Photos: ${DATA} (${LICENCE})`, `写真：${DATA}（${LICENCE}）`, `사진: ${DATA} (${LICENCE})`),
};

export const credits = L(`Photos and scene: reworked from ${DATA} (${LICENCE}). Starting idea: ${IDEA}, none of its code is used. An independent, non-commercial study, developed with Claude Code.`,
    `写真とシーン：${DATA}のデータを加工（${LICENCE}）。出発点は${IDEA}のアイデアで、コードは使っていません。Claude Codeとともに開発した、個人の非商用スタディです。`,
    `사진과 장면: ${DATA} 데이터를 가공(${LICENCE}). 출발점은 ${IDEA}의 아이디어이고, 그 코드는 쓰지 않았습니다. Claude Code와 함께 만든 개인 비상업 스터디입니다.`);

// from, rest: where a step's words begin and where it comes to rest. run: a number that moves with the scroll position,
// [from, to, digits after the point, unit], and count: between which places it moves.
export const steps = [
  {
    from: 0.14, rest: 1.2, name: L('Photos', '写真', '사진'), tool: 'nuScenes',
    title: L('<b><i class="tally">462</i> photos</b> of one drive', '写真<b><i class="tally">462</i>枚</b>', '사진 <b><i class="tally">462</i>장</b>'),
    tell: L('Four times a second, in six directions. The log also says where each camera stood and which way it faced, so every photo has its place.',
      '1秒に4回、6方向。どこで、どちらを向いて撮ったかも記録されているので、どの写真にも決まった位置があります。',
      '1초에 네 번, 여섯 방향. 어디서 어느 쪽을 보고 찍었는지도 기록되어 있어 사진마다 제자리가 있습니다.'),
    theirs: L('nuScenes driving data', 'nuScenesの走行データ', 'nuScenes 주행 데이터'), mine: L('Data loader', 'データローダー', '데이터 로더'),
  },
  {
    from: 1.62, rest: 2.93, name: L('Distance', '距離', '거리'), tool: 'Depth Anything<i> V2</i>',
    title: L('A <b>distance</b> for every pixel', 'ピクセルごとに\u200b<b>距離</b>を', '픽셀마다 <b>거리</b>'),
    tell: L('From a single photo, an AI model can tell what is nearer, but not by how many metres. Distances measured by LiDAR correct it, area by area.',
      'AIは1枚の写真から遠近を推定しますが、何メートルかまでは分かりません。そこで、LiDARで測った距離に合わせて部分ごとに補正しました。',
      'AI는 사진 한 장에서 멀고 가까움을 추정하지만, 몇 미터인지는 모릅니다. 그래서 LiDAR가 잰 거리에 맞춰 부분마다 보정했습니다.'),
    run: [9.3, 4.5, 1, '%'], count: [2.45, 2.85], label: L('distance error, down from 9.3% with a single correction for the whole picture', '距離の誤差。画面全体を一度に補正すると9.3%', '거리 오차. 화면 전체를 한 번에 보정하면 9.3%'),
    theirs: L('Depth Anything V2', 'Depth Anything V2', 'Depth Anything V2'), mine: L('LiDAR correction', 'LiDARによる補正', 'LiDAR 보정'),
  },
  {
    from: 2.99, rest: 3.9, name: L('Sorting', '分類', '분류'), tool: 'SegFormer',
    title: L('What stays, <b>what goes</b>', '残すものと、<b>外すもの</b>', '남길 것과 <b>뺄 것</b>'),
    tell: L('An AI model names every pixel. Sky, people and moving cars go. A car that other moments show in the same place is parked, and stays.',
      'AIがピクセルごとに何が写っているかを分けます。空、人、走る車は外します。別の瞬間にも同じ場所に見える車は、駐車中と判定して残します。',
      'AI가 픽셀마다 무엇인지 나눕니다. 하늘, 사람, 달리는 차는 뺍니다. 다른 순간에도 같은 자리에 보이는 차는 주차된 차로 보고 남깁니다.'),
    theirs: L('SegFormer-B5', 'SegFormer-B5', 'SegFormer-B5'), mine: L('Parked-car test, multi-view check', '駐車車両の判定、多視点チェック', '주차 차량 판별, 여러 시점 검사'),
  },
  {
    from: 4, rest: 4.86, name: L('Training', '学習', '학습'), tool: 'gsplat',
    title: L('A street of <b><i class="tally">970,000</i> points</b>', '<b>点<i class="tally">97</i>万個</b>の街', '<b>점 <i class="tally">97</i>만 개의</b> 거리'),
    tell: L('The pixels that stay are gathered in one space as points. Training then shifts the colour, size and direction of each until the scene looks like the photos.',
      '残ったピクセルを一つの空間に集めて点にします。そして、点ごとの色、大きさ、向きを、写真に近づくように学習させます。',
      '남은 픽셀을 한 공간에 모아 점으로 만듭니다. 그리고 점마다 색과 크기, 방향을 사진에 가까워지도록 학습시킵니다.'),
    run: [16.4, 20.9, 1, 'dB'], count: [4.4, 4.8], label: L('likeness to 58 photos kept out of training (PSNR), up from 16.4', '学習に使わなかった\u200b写真58枚との近さ（PSNR）。\u200b学習前は16.4', '학습에 쓰지 않은 사진 58장과 닮은 정도(PSNR). 학습 전 16.4'),
    theirs: L('gsplat', 'gsplat', 'gsplat'), mine: L('Point fusion, training setup', '点の統合、学習の設計', '점 합치기, 학습 설계'),
  },
  {
    from: 4.98, rest: 6, name: L('Browser', 'ブラウザー', '브라우저'), tool: 'three.js',
    title: L('Driving it again, <b>in the browser</b>', 'ブラウザーで\u200b<b>もう一度走る</b>', '브라우저에서 <b>다시 달리기</b>'),
    tell: L('The points end 4.5 m up and 45 m out. The viewer adds a road surface, the city beyond and light, and puts cars and people back as simple 3D models.',
      '点があるのは高さ4.5m、距離45mまでです。ビューアーが路面、その先の街並み、光を加え、車と人を簡単な3Dモデルとして元の位置に戻します。',
      '점은 높이 4.5 m, 거리 45 m까지만 있습니다. 뷰어가 도로 표면과 그 너머의 도시, 빛을 더하고, 차와 사람을 간단한 3D 모델로 제자리에 돌려놓습니다.'),
    theirs: L('three.js, Spark', 'three.js、Spark', 'three.js, Spark'), mine: L('Road, backdrop, lighting, camera', '路面、背景、照明、カメラ', '도로, 배경, 조명, 카메라'), look: null,
  },
];

// Labels standing in the scene: place in metres, place in the photo (parts of it), class colour, height of the pole in pixels,
// when it is taken out (gone), and whether it needs a wide screen (wide).
export const tags = [
  { at: [43.2, -32.19, 3.01], from: 1.1, to: 1.5, up: 30, name: L('this photo', 'この1枚', '이 사진') }, // the one to follow
  { at: [70.1, -36, 5.88], in: [0.062, 0.278], class: 2, up: 30, name: L('building', '建物', '건물') },
  { at: [48.9, -36.41, -0.08], in: [0.49, 0.778], class: 0, up: 26, wide: true, name: L('road', '道路', '도로') },
  { at: [52.63, -50.48, 0.7], in: [0.84, 0.556], class: 6, up: 58, gone: 0.24, name: L('person', '人', '사람') },
  { at: [59.74, -37.03, 1.27], in: [0.208, 0.541], class: 7, up: 34, gone: 0.48, name: L('moving car', '走る車', '달리는 차') },
  { at: [50.67, -44.03, 0.94], in: [0.76, 0.556], class: 8, up: 40, name: L('parked car', '駐車中の車', '주차된 차') },
  { at: [49.32, -46.17, 4.97], in: [0.888, 0.207], class: 3, up: 26, wide: true, name: L('street lamp', '街灯', '가로등') },
  { at: [77.6, -59.32, 14.42], in: [0.5, 0.111], class: 5, up: 12, gone: 0.72, name: L('sky', '空', '하늘') }, // last: it makes way for the others
];

export const proof = [['photo', L('Photo', '実際の写真', '실제 사진')], ['before', L('Before training', '学習前', '학습 전')], ['after', L('After training', '学習後', '학습 후')]];
export const kept = L('Seen from a place kept out of training', '学習に使わなかった位置から見た様子', '학습에 쓰지 않은 위치에서 본 모습');

// The project's own colours: its distance scale (0 to 45 m, logarithmic), and Cityscapes' class colours made a little lighter:
// road, pavement, building, poles and signs, trees, sky, people, moving cars, parked cars.
export const SCALE = [[48, 18, 59], [65, 125, 245], [40, 210, 190], [160, 250, 80], [250, 190, 50], [230, 80, 20], [122, 4, 3]];
export const CLASS = [[146, 92, 146], [244, 80, 220], [128, 128, 138], [250, 180, 60], [118, 164, 48], [84, 156, 214], [230, 40, 70], [66, 96, 240], [110, 205, 255]];
