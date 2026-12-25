// Interface strings that are not tied to one project.
export const languages = [
  { code: 'en', label: 'EN' },
  { code: 'ja', label: 'JA' },
];

export const ui = {
  nav: [
    { href: '#work', label: { en: 'Work', ja: 'プロジェクト' } },
    { href: '#enterprise', label: { en: 'Enterprise', ja: '企業での実績' } },
    { href: '#tools', label: { en: 'Tools', ja: 'ツール' } },
    { href: '#capabilities', label: { en: 'Capabilities', ja: 'スキル' } },
    { href: '#about', label: { en: 'About', ja: '経歴' } },
  ],
  blockLabels: {
    problem: { en: 'Problem', ja: '課題' },
    approach: { en: 'Approach', ja: 'アプローチ' },
    outcome: { en: 'Outcome', ja: '結果' },
  },
  pipelineLegend: {
    en: 'Highlighted steps were designed and written for this project.',
    ja: 'ハイライトした部分が、このプロジェクトのために設計・実装したものです。',
  },
  credit: {
    en: 'Design, architecture, rules and verification are mine. Code was written with Claude Code as an AI pair programmer.',
    ja: '設計・アーキテクチャ・ルール定義・検証は本人が担当。コードはClaude CodeをAIペアプログラマーとして実装しました。',
  },
  mediaSlot: { en: 'Media slot', ja: 'メディア枠' },
  liveDemo: { en: 'Live demo', ja: 'ライブデモ' },
  source: { en: 'Source', ja: 'ソース' },
  sections: {
    work: {
      label: { en: '01 — Featured work', ja: '01 — 主なプロジェクト' },
      title: { en: 'Personal projects, built to work', ja: '実際に動く、個人プロジェクト' },
      intro: {
        en: 'Four projects taken from idea to a running product. Each was specified first, then built with an AI coding agent and checked by measurement.',
        ja: 'アイデアから動作する製品まで作り上げた4つのプロジェクト。いずれも先に仕様を書き、AIコーディングエージェントと実装し、計測で検証しました。',
      },
    },
    enterprise: {
      label: { en: '02 — Enterprise case studies', ja: '02 — 企業でのケーススタディ' },
      title: { en: 'Prototypes that move decisions', ja: '意思決定を前に進めるプロトタイプ' },
      intro: {
        en: 'Work done inside a design organisation. Internal names, screens and schedules are omitted; roles and structure only.',
        ja: 'デザイン組織の中で行った仕事です。社内名称・画面・日程は省き、役割と構造のみを記載しています。',
      },
    },
    tools: {
      label: { en: '03 — Tools & experiments', ja: '03 — ツールと実験' },
      title: { en: 'Open source, small and useful', ja: '小さくて役に立つオープンソース' },
      intro: {
        en: 'Public repositories. Three of them run in the browser with nothing to install.',
        ja: '公開リポジトリです。うち3つはインストール不要で、ブラウザでそのまま動きます。',
      },
    },
    capabilities: {
      label: { en: '04 — Capabilities', ja: '04 — スキル' },
      title: { en: 'What I build with', ja: '使用技術' },
    },
    about: {
      label: { en: '05 — About', ja: '05 — 経歴' },
      title: { en: 'Engineer first, in a design organisation', ja: 'デザイン組織の中のエンジニア' },
    },
  },
};
