// Work inside a design organisation. Internal names, screens and schedules are left out: each case is a figure instead (js/figures).
// line: what was done, with the outcome in bold.
const L = (en, ja, ko) => ({ en, ja, ko });
const STUDY = L('Enterprise case study · 2026', '企業ケーススタディ · 2026', '기업 케이스 스터디 · 2026');

export const enterprise = {
  id: 'enterprise', angle: 300, hue: '#a98bff',
  name: L('Enterprise', '企業での実績', '기업 사례'),
  title: L(['Prototypes that ', 'move decisions.'], ['意思決定を\u200b', '前に進める\u200bプロトタイプ。'], ['의사결정을 ', '앞당기는 프로토타입.']),
  drafts: L(['await decisions.'], ['待つプロトタイプ。'], ['기다리는 프로토타입.']),
  intro: L('Work done inside a design organisation. Internal names, screens and schedules are omitted; roles and structure only.',
    'デザイン組織の中で行った仕事です。社内名称・画面・日程は省き、役割と構造のみを記載しています。',
    '디자인 조직 안에서 한 일입니다. 사내 명칭, 화면, 일정은 빼고 역할과 구조만 적었습니다.'),
  cases: [
    {
      figure: 'decision', kind: STUDY, tags: ['LLM', 'PoC', 'Workflow'],
      title: L(['In-house LLM ', 'decision-\u2060support assistant'], ['社内向けLLM\u200b', '意思決定支援\u200bアシスタント'], ['사내 LLM ', '의사결정 지원 어시스턴트']),
      line: L(['Built a proof of concept of an LLM-based workflow for decision support together with a planning team, and ', 'took it through to a trial with an internal team.'],
        ['企画チームと協働し、LLMによる意思決定支援ワークフローのPoCを構築。', '社内チームでのトライアル段階まで進めました。'],
        ['기획 팀과 함께 LLM 기반 의사결정 지원 워크플로우를 PoC로 구현하고, ', '사내 팀의 트라이얼 단계까지 이어 갔습니다.']),
    },
    {
      figure: 'layers', kind: STUDY, tags: ['Android', 'HMI', 'Architecture'],
      title: L(['Next-generation ', 'automotive HMI architecture'], ['次世代\u200b', '車載HMI\u200bアーキテクチャ'], ['차세대 ', '차량용 HMI 아키텍처']),
      line: L(['Implemented the HMI system structure agreed between planning, engineering and design as a working Android proof of concept, ', 'used for structural validation and management review.'],
        ['企画・開発・デザインの間で合意したHMIシステム構造を、実際に動くAndroid PoCとして実装。', '構造検証とマネジメントレビューに使用されました。'],
        ['기획, 개발, 디자인이 합의한 HMI 시스템 구조를 실제로 동작하는 Android PoC로 구현했고, ', '구조 검증과 경영진 리뷰에 쓰였습니다.']),
    },
    {
      figure: 'nodes', kind: STUDY, tags: ['ComfyUI', 'Local models', 'Tooling'],
      title: L(['Generative AI tool ', 'for a design workflow'], ['デザイン\u200bワークフロー向け\u200b', '生成AIツール'], ['디자인 워크플로우용 ', '생성형 AI 도구']),
      line: L(['Wrapped a local ComfyUI API in an interface that designers can operate directly, so ', 'open-weight image workflows became usable inside the design organisation.'],
        ['ローカルのComfyUI APIをラップし、デザイナーが直接操作できるUIを構築。', 'オープンウェイトの画像生成ワークフローをデザイン組織内で使えるようにしました。'],
        ['로컬 ComfyUI API를 감싸 디자이너가 직접 다룰 수 있는 UI를 만들어, ', '오픈 웨이트 이미지 생성 워크플로우를 디자인 조직 안에서 쓸 수 있게 했습니다.']),
    },
    {
      figure: 'workshop', kind: L('Leadership', 'リーダーシップ', '리더십'), tags: ['Workshops', 'Generative AI', 'Prototyping'],
      title: L(['AI-native ', 'onboarding and prototyping lab'], ['AIネイティブな\u200b', 'オンボーディングと\u200bプロトタイピング\u200bラボ'], ['AI 네이티브 ', '온보딩과 프로토타이핑 랩']),
      line: L(['Lead an internal UX/UI lab and research activity, and ', 'designed and ran onboarding workshops on generative AI and prototyping for new designers.'],
        ['社内のUX/UIラボとリサーチ活動をリード。', '新人デザイナー向けに、生成AIとプロトタイピングのオンボーディングワークショップを設計・実施しました。'],
        ['사내 UX/UI 랩과 리서치 활동을 이끌고, ', '신입 디자이너를 위한 생성형 AI·프로토타이핑 온보딩 워크숍을 설계해 진행했습니다.']),
    },
  ],
};
