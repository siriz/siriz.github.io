// Interface strings that are not tied to one project.
export const languages = [
  { code: 'en', label: 'EN' },
  { code: 'ja', label: 'JA' },
  { code: 'ko', label: 'KO' },
];

export const ui = {
  nav: [
    { href: '#work', label: { en: 'Work', ja: 'プロジェクト', ko: '프로젝트' } },
    { href: '#enterprise', label: { en: 'Enterprise', ja: '企業での実績', ko: '기업 사례' } },
    { href: '#tools', label: { en: 'Tools', ja: 'ツール', ko: '도구' } },
    { href: '#capabilities', label: { en: 'Capabilities', ja: 'スキル', ko: '기술' } },
    { href: '#about', label: { en: 'About', ja: '経歴', ko: '경력' } },
  ],
  blockLabels: {
    problem: { en: 'Problem', ja: '課題', ko: '문제' },
    approach: { en: 'Approach', ja: 'アプローチ', ko: '접근' },
    outcome: { en: 'Outcome', ja: '結果', ko: '결과' },
  },
  pipelineLegend: {
    en: 'Highlighted steps were designed and written for this project.',
    ja: 'ハイライトした部分が、このプロジェクトのために設計・実装したものです。',
    ko: '강조한 단계가 이 프로젝트를 위해 직접 설계하고 구현한 부분입니다.',
  },
  credit: {
    en: 'Design, architecture, rules and verification are mine. Code was written with Claude Code as an AI pair programmer.',
    ja: '設計・アーキテクチャ・ルール定義・検証は本人が担当。コードはClaude CodeをAIペアプログラマーとして実装しました。',
    ko: '설계, 아키텍처, 규칙 정의, 검증은 직접 했습니다. 코드는 Claude Code를 AI 페어 프로그래머로 삼아 작성했습니다.',
  },
  mediaSlot: { en: 'Media slot', ja: 'メディア枠', ko: '미디어 자리' },
  liveDemo: { en: 'Live demo', ja: 'ライブデモ', ko: '라이브 데모' },
  source: { en: 'Source', ja: 'ソース', ko: '소스' },
  sections: {
    work: {
      label: { en: '01 — Featured work', ja: '01 — 主なプロジェクト', ko: '01 — 대표 프로젝트' },
      title: { en: 'Personal projects, built to work', ja: '実際に動く、個人プロジェクト', ko: '실제로 동작하는 개인 프로젝트' },
      intro: {
        en: 'Four projects taken from idea to a running product. Each was specified first, then built with an AI coding agent and checked by measurement.',
        ja: 'アイデアから動作する製品まで作り上げた4つのプロジェクト。いずれも先に仕様を書き、AIコーディングエージェントと実装し、計測で検証しました。',
        ko: '아이디어에서 동작하는 제품까지 만든 네 개의 프로젝트입니다. 모두 사양을 먼저 쓰고, AI 코딩 에이전트와 구현한 뒤, 측정으로 검증했습니다.',
      },
    },
    enterprise: {
      label: { en: '02 — Enterprise case studies', ja: '02 — 企業でのケーススタディ', ko: '02 — 기업 케이스 스터디' },
      title: { en: 'Prototypes that move decisions', ja: '意思決定を前に進めるプロトタイプ', ko: '의사결정을 앞당기는 프로토타입' },
      intro: {
        en: 'Work done inside a design organisation. Internal names, screens and schedules are omitted; roles and structure only.',
        ja: 'デザイン組織の中で行った仕事です。社内名称・画面・日程は省き、役割と構造のみを記載しています。',
        ko: '디자인 조직 안에서 한 일입니다. 사내 명칭, 화면, 일정은 빼고 역할과 구조만 적었습니다.',
      },
    },
    tools: {
      label: { en: '03 — Tools & experiments', ja: '03 — ツールと実験', ko: '03 — 도구와 실험' },
      title: { en: 'Open source, small and useful', ja: '小さくて役に立つオープンソース', ko: '작고 쓸모 있는 오픈 소스' },
      intro: {
        en: 'Public repositories. Three of them run in the browser with nothing to install.',
        ja: '公開リポジトリです。うち3つはインストール不要で、ブラウザでそのまま動きます。',
        ko: '공개 저장소입니다. 그중 세 개는 설치 없이 브라우저에서 바로 실행됩니다.',
      },
    },
    capabilities: {
      label: { en: '04 — Capabilities', ja: '04 — スキル', ko: '04 — 기술' },
      title: { en: 'What I build with', ja: '使用技術', ko: '사용하는 기술' },
    },
    about: {
      label: { en: '05 — About', ja: '05 — 経歴', ko: '05 — 경력' },
      title: { en: 'Between design and engineering', ja: 'デザインとエンジニアリングのあいだで', ko: '디자인과 엔지니어링 사이에서' },
    },
  },
};
