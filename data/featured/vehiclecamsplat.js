// Featured project: VehicleCamSplat. Independent, non-commercial technical study.
export default {
  id: 'vehiclecamsplat',
  kind: { en: 'Personal project · 2026 · Independent technical study', ja: '個人プロジェクト · 2026 · 独立した技術スタディ' },
  title: 'VehicleCamSplat',
  tagline: {
    en: 'An FSD-inspired real-time spatial / ADAS visualization study: multi-camera driving logs rebuilt as a 3D scene and replayed in the browser.',
    ja: 'FSDに着想を得たリアルタイム空間 / ADAS可視化スタディ。マルチカメラの走行ログを3Dシーンとして再構成し、ブラウザで再生します。',
  },
  blocks: [
    {
      key: 'problem',
      text: {
        en: 'Turn recorded multi-camera driving data into a scene you can move through, and present it the way a driver-assistance display would: the road, the surroundings and the ego vehicle in one real-time view.',
        ja: '記録済みのマルチカメラ走行データを、自由に動き回れるシーンに変換すること。そして道路・周囲・自車を一つのリアルタイムビューにまとめ、運転支援ディスプレイのように見せることが課題でした。',
      },
    },
    {
      key: 'approach',
      text: {
        en: 'An offline build turns nuScenes scenes into Gaussian-splat scene files, calling external models in only three places (depth, segmentation, splat rasterizer). A local server feeds a three.js viewer with Photo, Drive and Clay modes, depth and semantic camera walls, and a top view.',
        ja: 'オフラインビルドでnuScenesのシーンをGaussian Splatのシーンファイルに変換します。外部モデルの呼び出しは3か所（深度・セグメンテーション・スプラットラスタライザ）だけです。ローカルサーバーがthree.jsビューアにデータを渡し、Photo / Drive / Clayモード、深度・セマンティックのカメラウォール、トップビューを備えます。',
      },
    },
    {
      key: 'outcome',
      text: {
        en: 'LiDAR calibration roughly halved the depth error. Seven design decisions are documented as problem, decision and evidence. Scene imagery derives from nuScenes and is shown under its non-commercial licence.',
        ja: 'LiDARによる補正で深度誤差をほぼ半減しました。7つの設計判断を「問題・判断・根拠」の形で文書化しています。シーン画像はnuScenes由来で、非商用ライセンスのもとで掲載しています。',
      },
    },
  ],
  metrics: [
    { value: '9.3–22.6% → 4.5–12.6%', wide: true, label: { en: 'depth error after LiDAR calibration', ja: 'LiDAR補正後の深度誤差' } },
    { value: '3', label: { en: 'view modes: Photo, Drive, Clay', ja: '表示モード：Photo・Drive・Clay' } },
    { value: '7', label: { en: 'design decisions documented with evidence', ja: '根拠とともに文書化した設計判断' } },
  ],
  pipeline: [
    { label: { en: 'nuScenes camera logs', ja: 'nuScenes カメラログ' }, own: false },
    { label: { en: 'Depth + segmentation models', ja: '深度 + セグメンテーションモデル' }, own: false },
    { label: { en: 'Offline scene build', ja: 'オフラインシーンビルド' }, own: true },
    { label: { en: 'gsplat', ja: 'gsplat' }, own: false },
    { label: { en: 'Local scene server', ja: 'ローカルシーンサーバー' }, own: true },
    { label: { en: 'Browser viewer layers', ja: 'ブラウザビューアのレイヤー' }, own: true },
  ],
  stack: ['Gaussian Splatting', 'gsplat', 'three.js', 'Spark', 'TypeScript', 'nuScenes'],
  media: { type: 'video', src: 'assets/media/vehiclecamsplat/drive.webp', poster: null, ready: false },
};
