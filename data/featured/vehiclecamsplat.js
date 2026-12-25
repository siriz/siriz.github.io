// Featured project: VehicleCamSplat. Independent, non-commercial technical study.
export default {
  id: 'vehiclecamsplat',
  kind: { en: 'Personal project · 2026 · Independent technical study', ja: '個人プロジェクト · 2026 · 独立した技術スタディ', ko: '개인 프로젝트 · 2026 · 독립 기술 스터디' },
  title: 'VehicleCamSplat',
  tagline: {
    en: 'An FSD-inspired real-time spatial / ADAS visualization study: multi-camera driving logs rebuilt as a 3D scene and replayed in the browser.',
    ja: 'FSDに着想を得たリアルタイム空間 / ADAS可視化スタディ。マルチカメラの走行ログを3Dシーンとして再構成し、ブラウザで再生します。',
    ko: 'FSD에서 영감을 받은 실시간 공간 / ADAS 시각화 스터디. 멀티 카메라 주행 로그를 3D 장면으로 재구성해 브라우저에서 재생합니다.',
  },
  blocks: [
    {
      key: 'problem',
      text: {
        en: 'Turn recorded multi-camera driving data into a scene you can move through, and present it the way a driver-assistance display would: the road, the surroundings and the ego vehicle in one real-time view.',
        ja: '記録済みのマルチカメラ走行データを、自由に動き回れるシーンに変換すること。そして道路・周囲・自車を一つのリアルタイムビューにまとめ、運転支援ディスプレイのように見せることが課題でした。',
        ko: '기록된 멀티 카메라 주행 데이터를 자유롭게 돌아다닐 수 있는 장면으로 바꾸고, 도로와 주변, 자차를 하나의 실시간 뷰에 담아 운전 지원 디스플레이처럼 보여 주는 것이 과제였습니다.',
      },
    },
    {
      key: 'approach',
      text: {
        en: 'An offline build turns nuScenes scenes into Gaussian-splat scene files, calling external models in only three places (depth, segmentation, splat rasterizer). A local server feeds a three.js viewer with Photo, Drive and Clay modes, depth and semantic camera walls, and a top view.',
        ja: 'オフラインビルドでnuScenesのシーンをGaussian Splatのシーンファイルに変換します。外部モデルの呼び出しは3か所（深度・セグメンテーション・スプラットラスタライザ）だけです。ローカルサーバーがthree.jsビューアにデータを渡し、Photo / Drive / Clayモード、深度・セマンティックのカメラウォール、トップビューを備えます。',
        ko: '오프라인 빌드가 nuScenes 장면을 가우시안 스플랫 장면 파일로 변환합니다. 외부 모델 호출은 세 곳(깊이, 분할, 스플랫 래스터라이저)뿐입니다. 로컬 서버가 three.js 뷰어에 데이터를 보내고, 뷰어는 Photo / Drive / Clay 모드, 깊이·시맨틱 카메라 월, 탑 뷰를 갖췄습니다.',
      },
    },
    {
      key: 'outcome',
      text: {
        en: 'LiDAR calibration roughly halved the depth error. Seven design decisions are documented as problem, decision and evidence. Scene imagery derives from nuScenes and is shown under its non-commercial licence.',
        ja: 'LiDARによる補正で深度誤差をほぼ半減しました。7つの設計判断を「問題・判断・根拠」の形で文書化しています。シーン画像はnuScenes由来で、非商用ライセンスのもとで掲載しています。',
        ko: 'LiDAR 보정으로 깊이 오차를 절반 가까이 줄였습니다. 일곱 가지 설계 결정을 문제, 결정, 근거의 형식으로 문서화했습니다. 장면 이미지는 nuScenes에서 유래했으며 비상업 라이선스에 따라 게재합니다.',
      },
    },
  ],
  metrics: [
    { value: '9.3–22.6% → 4.5–12.6%', wide: true, label: { en: 'depth error after LiDAR calibration', ja: 'LiDAR補正後の深度誤差', ko: 'LiDAR 보정 후 깊이 오차' } },
    { value: '3', label: { en: 'view modes: Photo, Drive, Clay', ja: '表示モード：Photo・Drive・Clay', ko: '보기 모드: Photo · Drive · Clay' } },
    { value: '7', label: { en: 'design decisions documented with evidence', ja: '根拠とともに文書化した設計判断', ko: '근거와 함께 문서화한 설계 결정' } },
  ],
  pipeline: [
    { label: { en: 'nuScenes camera logs', ja: 'nuScenes カメラログ', ko: 'nuScenes 카메라 로그' }, own: false },
    { label: { en: 'Depth + segmentation models', ja: '深度 + セグメンテーションモデル', ko: '깊이 + 분할 모델' }, own: false },
    { label: { en: 'Offline scene build', ja: 'オフラインシーンビルド', ko: '오프라인 장면 빌드' }, own: true },
    { label: { en: 'gsplat', ja: 'gsplat', ko: 'gsplat' }, own: false },
    { label: { en: 'Local scene server', ja: 'ローカルシーンサーバー', ko: '로컬 장면 서버' }, own: true },
    { label: { en: 'Browser viewer layers', ja: 'ブラウザビューアのレイヤー', ko: '브라우저 뷰어 레이어' }, own: true },
  ],
  // The viewer itself, published as a folder of this site.
  demo: 'vehiclecamsplat/',
  stack: ['Gaussian Splatting', 'gsplat', 'three.js', 'Spark', 'TypeScript', 'nuScenes'],
  // Animated captures from the viewer. Scene imagery derives from nuScenes.
  media: {
    type: 'image',
    src: 'assets/media/vehiclecamsplat/drive_0103.webp',
    poster: null,
    ratio: '16 / 9',
    ready: true,
    extras: [
      { src: 'assets/media/vehiclecamsplat/live_0103.webp', label: { en: 'Viewer worked with the mouse, recorded live', ja: 'マウスで操作するビューア（リアルタイム録画）', ko: '마우스로 조작하는 뷰어 (실시간 녹화)' } },
      { src: 'assets/media/vehiclecamsplat/tour_0103.webp', label: { en: 'Whole scene to detail, day', ja: '全体からディテールまで・日中', ko: '전체에서 디테일까지 · 주간' } },
      { src: 'assets/media/vehiclecamsplat/tour_1094.webp', label: { en: 'Whole scene to detail, night', ja: '全体からディテールまで・夜間', ko: '전체에서 디테일까지 · 야간' } },
      { src: 'assets/media/vehiclecamsplat/looks_0103.webp', label: { en: 'Photo, Drive and Clay looks', ja: 'Photo・Drive・Clay の表示', ko: 'Photo · Drive · Clay 룩' } },
      { src: 'assets/media/vehiclecamsplat/night_1094.webp', label: { en: 'Night scene', ja: '夜間のシーン', ko: '야간 장면' } },
      { src: 'assets/media/vehiclecamsplat/sunny_0655.webp', label: { en: 'Daytime scene', ja: '日中のシーン', ko: '주간 장면' } },
      { src: 'assets/media/vehiclecamsplat/viewer.webp', label: { en: 'Viewer with camera wall', ja: 'カメラウォール付きビューア', ko: '카메라 월이 있는 뷰어' } },
    ],
  },
};
