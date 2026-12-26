// Words that every making-of view shares. The steps themselves are in making-splat.js and making-via.js.
const L = (en, ja, ko) => ({ en, ja, ko });

export const words = {
  name: L('How it was made', '制作過程', '제작 과정'),
  theirs: L('Existing', '既存のもの', '가져다 쓴 것'),
  mine: L('Built for this', '作ったもの', '직접 만든 것'),
  next: L('Next', '次へ', '다음'),
  look: { mouse: L('<b>Drag</b> to look around', '<b>ドラッグ</b>で見回す', '<b>끌어서</b> 둘러보기'), touch: L('<b>Swipe sideways</b> to look around', '<b>横にスワイプ</b>で見回す', '<b>옆으로 밀어서</b> 둘러보기') },
};
