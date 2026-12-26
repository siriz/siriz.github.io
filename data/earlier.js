// Work before 2017 at a web integration firm, plus writing and talks.
// Clients are named only where the work was publicly released; prototypes stay generic.
const ARCHIVE = 'https://iwparchives.jp/files/pdf/', JA = (text) => `<span lang="ja">${text}</span>`;
export const earlier = {
  work: {
    title: { en: 'Selected client work, 2007 – 2017', ja: '主なクライアントワーク 2007 – 2017', ko: '주요 클라이언트 작업 2007 – 2017' },
    items: [
      {
        kind: { en: 'Prototype', ja: 'プロトタイプ', ko: '프로토타입' },
        text: {
          en: 'Next-generation ATM interface: turned design proposals into an interactive prototype with motion and operation flows, for an electronics manufacturer.',
          ja: '次世代ATMインターフェース：電機メーカーのデザイン案を、動きと操作フローが分かるインタラクティブなプロトタイプにしました。',
          ko: '차세대 ATM 인터페이스: 전기 제조사의 디자인 안을 움직임과 조작 흐름을 확인할 수 있는 인터랙티브 프로토타입으로 만들었습니다.',
        },
      },
      {
        kind: { en: 'Prototype', ja: 'プロトタイプ', ko: '프로토타입' },
        text: {
          en: 'Android messaging app and keyboard built for user testing, with video and heat-map reports of how people typed, for a mobile carrier.',
          ja: '通信キャリア向けに、ユーザーテスト用のAndroidメッセージアプリとキーボードを開発。入力操作を動画とヒートマップのレポートにまとめました。',
          ko: '통신사를 위해 사용자 테스트용 Android 메시지 앱과 키보드를 개발하고, 입력 조작을 영상과 히트맵 리포트로 정리했습니다.',
        },
      },
      {
        kind: { en: 'UX', ja: 'UX', ko: 'UX' },
        text: {
          en: 'Car navigation sound: wired production head units for bench testing, benchmarked their interface sounds and directed new sound design.',
          ja: 'カーナビのサウンド：市販機を単体でテストできるよう配線し、操作音をベンチマークして新しいサウンド制作をディレクションしました。',
          ko: '카 내비게이션 사운드: 시판 기기를 단독으로 테스트할 수 있게 배선하고, 조작음을 벤치마크한 뒤 새 사운드 제작을 디렉션했습니다.',
        },
      },
      {
        kind: { en: 'App', ja: 'アプリ', ko: '앱' },
        text: {
          en: 'Unity interface for a bird\'s-eye video composition system: 2D / 3D views and camera placement, linked to native C++ libraries.',
          ja: '俯瞰映像合成システムのUnity製UI：2D / 3Dビューとカメラ配置を備え、ネイティブのC++ライブラリと連携しました。',
          ko: '조감 영상 합성 시스템의 Unity UI: 2D / 3D 뷰와 카메라 배치 기능을 갖추고 네이티브 C++ 라이브러리와 연동했습니다.',
        },
      },
      {
        kind: { en: 'App', ja: 'アプリ', ko: '앱' },
        text: {
          en: 'Gurunavi for Windows 8: a Windows Store app built on the service\'s API, working with Microsoft Japan on WinJS.',
          ja: 'ぐるなび Windows 8アプリ：サービスのAPIと連携するWindowsストアアプリを、日本マイクロソフトと協力してWinJSで開発しました。',
          ko: '구루나비 Windows 8 앱: 서비스 API와 연동하는 Windows 스토어 앱을 일본 마이크로소프트와 협력해 WinJS로 개발했습니다.',
        },
      },
      {
        kind: { en: 'App', ja: 'アプリ', ko: '앱' },
        text: {
          en: 'AR app tied to printed insurance brochures, with video and a children\'s game, for Medicare Life. iOS and Android.',
          ja: 'メディケア生命向けに、保険パンフレットと連動するARアプリ（動画と子ども向けゲーム）を開発。iOS / Android対応。',
          ko: '메디케어 생명을 위해 보험 팸플릿과 연동하는 AR 앱(영상과 어린이용 게임)을 개발했습니다. iOS / Android.',
        },
      },
      {
        kind: { en: 'Signage', ja: 'サイネージ', ko: '사이니지' },
        text: {
          en: 'Touch-screen signage for retail floors and trade shows, including an offline Electron app that reused an existing website\'s source.',
          ja: '店舗・展示会向けのタッチスクリーンサイネージ。既存Webサイトのソースを流用した、オフライン動作のElectronアプリも含みます。',
          ko: '매장과 전시회용 터치스크린 사이니지. 기존 웹사이트 소스를 재활용해 오프라인으로 동작하는 Electron 앱도 포함합니다.',
        },
      },
      {
        kind: { en: 'Web', ja: 'Web', ko: '웹' },
        text: {
          en: 'Olympus "Kokoro Portrait": web drama content whose story connected to viewers\' social accounts through platform APIs.',
          ja: 'オリンパス「こころポートレート」：APIを通じてドラマの内容と視聴者のSNSが連動するWebコンテンツ。',
          ko: '올림푸스 「코코로 포트레이트」: API를 통해 드라마 내용과 시청자의 SNS가 연동되는 웹 콘텐츠.',
        },
      },
    ],
  },
  notes: {
    title: { en: 'Writing, talks and other', ja: '執筆・登壇・その他', ko: '기고 · 발표 · 기타' },
    items: [
      {
        kind: { en: 'Writing', ja: '執筆', ko: '기고' },
        text: {
          en: 'Two articles on HTML5 for <i>Internet White Paper</i>, the yearbook of the internet in Japan.',
          ja: 'インターネットの年鑑『インターネット白書』に、HTML5の動向に関する記事を2回寄稿しました。',
          ko: '일본의 인터넷 연감 『인터넷 백서』에 HTML5 동향에 관한 글을 두 번 기고했습니다.',
        },
        // The archive asks to name the book, its year, the pages and the publisher.
        links: [
          {
            url: ARCHIVE + 'iwp2014/iwp2014-ch04-02-p187.pdf',
            name: { en: 'Trends in HTML5', ja: 'HTML5の動向', ko: 'HTML5의 동향' },
            from: {
              en: `${JA('HTML5の動向')}, Internet White Paper 2013–2014, pp. 187–190, Impress R&amp;D. PDF in Japanese, by ${JA('黄\u00a0聖實')} (Sungsil Hwang)`,
              ja: 'インターネット白書2013-2014、p.187–190、インプレスR&amp;D。PDF、著者表記は黄\u00a0聖實',
              ko: `${JA('HTML5の動向')}, 인터넷 백서 2013-2014, 187–190쪽, Impress R&amp;D. 일본어 PDF, 저자 표기는 ${JA('黄\u00a0聖實')}(Sungsil Hwang)`,
            },
          },
          {
            url: ARCHIVE + 'iwp2012/iwp2012-ch05-02-p200.pdf',
            name: { en: 'Latest trends in HTML5', ja: 'HTML5の最新動向', ko: 'HTML5의 최신 동향' },
            from: {
              en: `${JA('HTML5の最新動向')}, Internet White Paper 2012, pp. 200–202, Impress R&amp;D. PDF in Japanese, by ${JA('黄\u00a0聖實')} (Sungsil Hwang)`,
              ja: 'インターネット白書2012、p.200–202、インプレスR&amp;D。PDF、著者表記は黄\u00a0聖實',
              ko: `${JA('HTML5の最新動向')}, 인터넷 백서 2012, 200–202쪽, Impress R&amp;D. 일본어 PDF, 저자 표기는 ${JA('黄\u00a0聖實')}(Sungsil Hwang)`,
            },
          },
        ],
      },
      {
        kind: { en: 'Talks', ja: '登壇', ko: '발표' },
        text: {
          en: 'Adobe ADC Meetup Round 07 on designing and building HTML applications; public seminars on IoT / M2M, mobile apps and web video.',
          ja: 'Adobe ADC MEETUP ROUND 07（HTMLアプリケーションの設計と実装）。IoT / M2M、モバイルアプリ、Web動画に関する公開セミナー。',
          ko: 'Adobe ADC Meetup Round 07(HTML 애플리케이션의 설계와 구현). IoT / M2M, 모바일 앱, 웹 영상에 관한 공개 세미나.',
        },
      },
      {
        kind: { en: 'Certified', ja: '資格', ko: '자격' },
        text: {
          en: 'Microsoft Certified Professional (Programming in HTML5 with JavaScript and CSS3); Adobe Certified Expert, Flash.',
          ja: 'Microsoft Certified Professional（Programming in HTML5 with JavaScript and CSS3）、Adobe Certified Expert（Flash）。',
          ko: 'Microsoft Certified Professional(Programming in HTML5 with JavaScript and CSS3), Adobe Certified Expert(Flash).',
        },
      },
      {
        kind: { en: 'Photo', ja: '写真', ko: '사진' },
        text: {
          en: 'Official photographer for FITC Tokyo, 2011–2015.',
          ja: 'FITC Tokyo 公式フォトグラファー（2011–2015）。',
          ko: 'FITC Tokyo 공식 포토그래퍼(2011–2015).',
        },
      },
    ],
  },
};
