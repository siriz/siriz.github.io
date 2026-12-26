// Interface words, the closing profile and the design references.
const L = (en, ja, ko) => ({ en, ja, ko });
export const ui = {
  role: L('AI prototyping lead & UX engineer, Tokyo', 'AIプロトタイピング\u200bリード / UXエンジニア、東京', 'AI 프로토타이핑 리드\u00a0· UX 엔지니어, 도쿄'),
  headline: L(['I turn UX ideas into ', 'working prototypes.'], ['UXの\u200bアイデアを、', '動く\u200bプロトタイプに。'], ['UX 아이디어를 ', '동작하는 프로토타입으로.']),
  slim: L(['I turn UX ideas into ', 'working proto-\u200btypes.'], ['UXの\u200bアイデアを、', '動く\u200bプロト\u200bタイプに。'], ['UX 아이디어를 ', '동작하는 프로토\u200b타입으로.']), // for upright phones
  works: L('Works', '作品', '작품'),
  drafts: L(['sketches.', 'mock-ups.'], ['スケッチに。', 'モックアップに。'], ['스케치로.', '목업으로.']), // what an idea is before it works
  tags: L(['UX, HMI, motion', 'AI, real-time 3D, mobile', 'Tokyo'], ['UX・HMI・モーション', 'AI・リアルタイム3D・モバイル', '東京'], ['UX, HMI, 모션', 'AI, 실시간 3D, 모바일', '도쿄']),
  style: L('Design style', 'デザインスタイル', '디자인 스타일'),
  language: L('Language', '言語', '언어'),
  sections: L('Sections', '目次', '목차'),
  start: L('Intro', 'はじめに', '시작'),
  toLight: L('Switch to light', '明るい画面にする', '밝은 화면으로 바꾸기'),
  toDark: L('Switch to dark', '暗い画面にする', '어두운 화면으로 바꾸기'),
  flat: L('3D is not available in this browser', 'このブラウザーでは3Dを表示できません', '이 브라우저에서는 3D를 볼 수 없습니다'),
  hint: {
    corridor: L('Click a work to take it off the wall', '作品をクリックすると、壁から外れます', '작품을 누르면 벽에서 떨어져 나옵니다'),
  },
  scroll: L('<b>Scroll</b> to walk', '<b>スクロール</b>で進む', '<b>스크롤</b>하면 걸어갑니다'),
  swipe: L('<b>Swipe up</b> to walk', '<b>上にスワイプ</b>で進む', '<b>위로 밀면</b> 걸어갑니다'),
  down: {
    scroll: L('<b>Scroll</b> to see the work', '<b>スクロール</b>で作品へ', '<b>스크롤</b>해서 작품 보기'),
    swipe: L('<b>Swipe up</b> to see the work', '<b>上にスワイプ</b>で作品へ', '<b>위로 밀어서</b> 작품 보기'),
  },
  // Hand: before the first touch, and after it.
  lure: {
    mouse: L([['Press the page', 'and see what happens'], ['Hold it and pull up', 'Scrolling works too']],
      [['画面を押してみてください', 'おもしろいことが起こります'], ['押したまま引き上げてください', 'スクロールでもめくれます']],
      [['화면을 눌러 보세요', '재미있는 일이 생깁니다'], ['누른 채 끌어 올려 보세요', '스크롤해도 넘어갑니다']]),
    touch: L([['Touch the page', 'and see what happens'], ['Now swipe up', 'The paper follows']],
      [['画面に触れてみてください', 'おもしろいことが起こります'], ['上にスワイプしてください', '紙がついてきます']],
      [['화면을 터치해 보세요', '재미있는 일이 생깁니다'], ['위로 밀어 보세요', '종이가 따라 올라갑니다']]),
  },
  // Where the page is at its best: label, browser, window, graphics. Touch screens are pointed to a computer.
  best: {
    mouse: L(['Best viewed in', 'the latest <b>Chrome or Edge</b>', '1280 px or wider', 'hardware acceleration on'],
      ['推奨環境', '<b>Chrome・Edge</b> 最新版', 'ウィンドウ幅1280px以上', 'ハードウェアアクセラレーション有効'],
      ['최적 환경', '<b>Chrome · Edge</b> 최신 버전', '창 너비 1280px 이상', '하드웨어 가속 사용']),
    touch: L(['Best on a PC in', '<b>Chrome or Edge</b>'], ['推奨環境', 'PCの<b>Chrome・Edge</b>'], ['최적 환경', 'PC의 <b>Chrome · Edge</b>']),
  },
  open: L((w) => `Open <b>${w}</b>`, (w) => `<b>${w}</b><i>を</i>見る`, (w) => `<b>${w}</b> 보기`),
  next: L((w) => `Next: ${w}`, (w) => `次へ：${w}`, (w) => `다음: ${w}`),
  close: L('Close', '閉じる', '닫기'),
  making: L('See how it was made', '制作過程を見る', '제작 과정 보기'),
  viewer: L('Open the 3D scene', '3Dシーンを開く', '3D 장면 직접 열기'),
  viewerNote: L('The 3D scene runs in your browser. About 20 MB to start.', '3Dシーンはブラウザーで動きます。最初に約20MBを読み込みます。', '3D 장면은 브라우저에서 바로 움직입니다. 처음에 약 20 MB를 받습니다.'),
  viewerSoon: L('The 3D scene opens here once its page is public.', '3Dシーンは、ページの公開後に開けます。', '3D 장면은 페이지가 공개되면 열립니다.'),
  demo: L((w) => `${w} demo`, (w) => `${w}のデモ`, (w) => `${w} 데모`),
  screen: L((w) => `${w} screen`, (w) => `${w}の画面`, (w) => `${w} 화면`),
  soundOn: L('Sound on', '音声を出す', '소리 켜기'),
  soundOff: L('Sound off', '音声を止める', '소리 끄기'),
  browser: L('Open in the browser', 'ブラウザーで開く', '브라우저에서 열기'),
  store: L('Chrome Web Store', 'Chromeウェブストア', 'Chrome 웹 스토어'),
  install: L('Install from Chrome Web Store', 'Chromeウェブストアで入手', 'Chrome 웹 스토어에서 설치'),
  source: L('Source on GitHub', 'GitHubのソース', 'GitHub 소스'),
  drag: L('<b>Drag</b> to turn', '<b>ドラッグ</b>で回す', '<b>끌어서</b> 돌리기'),
  dragTap: L('<b>Drag</b> to turn, <b>tap</b> to change the mode', '<b>ドラッグ</b>で回す、<b>タップ</b>でモードを変える', '<b>끌어서</b> 돌리고, <b>눌러서</b> 모드 바꾸기'),
  dragNext: L('<b>Drag</b> to turn, <b>tap</b> for the next moment', '<b>ドラッグ</b>で回す、<b>タップ</b>で次の場面へ', '<b>끌어서</b> 돌리고, <b>눌러서</b> 다음 장면으로'),
  modes: L('Modes', 'モード', '모드'),
  // One sentence of LiveBridge in three moments
  songs: L('Songs made in BeatMix', 'BeatMixで作った曲', 'BeatMix로 만든 곡'),
  turns: { label: L('How a translation is put right', '訳が書き直されるまで', '통역이 고쳐지는 과정'), first: L('First translation', '最初の訳', '처음 통역'), next: L('Then it hears', '次に聞こえた文', '이어서 들은 말'), after: L('Rewritten', '書き直した訳', '고쳐 쓴 통역') },
  parts: [['problem', L('Problem', '課題', '문제')], ['approach', L('Approach', 'アプローチ', '접근')], ['outcome', L('Outcome', '結果', '결과')]],
};

export const profile = {
  label: L('Profile', 'プロフィール', '프로필'),
  portrait: L('Portrait of Sungsil Hwang', 'Sungsil Hwangの写真', 'Sungsil Hwang 사진'),
  role: L('Senior AI Prototyping Lead & UX Engineer', 'シニア\u200bAIプロトタイピング\u200bリード / UXエンジニア', '시니어 AI 프로토타이핑 리드\u00a0· UX 엔지니어'),
  facts: [
    [L('design', 'デザイン', '디자인'), L('UX, HMI, motion', 'UX・HMI・モーション', 'UX, HMI, 모션')],
    [L('build', '開発', '개발'), L('AI, real-time 3D, mobile', 'AI・リアルタイム3D・モバイル', 'AI, 실시간 3D, 모바일')],
    [L('since', '経験', '경력'), L('<b class="counts">2003</b>', '<b class="counts">2003</b>年から', '<b class="counts">2003</b>년부터')],
    [L('based in', '拠点', '거점'), L('Tokyo', '東京', '도쿄')],
  ],
  contact: L('Contact', '連絡先', '연락처'),
  links: [['GitHub', 'https://github.com/siriz'], ['LinkedIn', 'https://www.linkedin.com/in/sungsil-hwang-29aa4943']],
};

// What each style took its idea from. Styles without an entry had no reference.
export const references = {
  title: L('Design references', 'デザインの参考', '디자인 레퍼런스'),
  note: L('Works that inspired the look of each style.', '各スタイルの着想元となった作品です。', '각 스타일에 영감을 준 작품입니다.'),
  licences: L('Licences', 'ライセンス', '라이선스'), // what the site uses from others: licenses.txt
  list: [
    ['corridor', 'Corridor', [['Immersive 3D Corridor Portfolio', 'https://www.pinterest.com/pin/926052742156325247/', 'Oversight']]],
    ['hand', 'Hand', [['Move by Hand / 曇りガラスの手', 'https://x.com/nagasawa_item/status/2129172036773900725', 'nagasawa_item'],
      [L('Hand model', '手の3Dモデル', '손 3D 모델'), 'https://github.com/immersive-web/webxr-input-profiles', 'WebXR Input Profiles, MIT']]],
  ],
};
