# siriz.github.io

Sungsil Hwang의 포트폴리오 사이트입니다. 빌드 과정 없이 HTML, CSS, JavaScript(ES 모듈)만으로 동작하며 GitHub Pages가 `index.html`을 그대로 서비스합니다.

## 로컬에서 보기

ES 모듈을 쓰므로 파일을 직접 열지 말고 로컬 서버로 엽니다.

```bash
python -m http.server 8000
# http://localhost:8000/  (일본어: ?lang=ja, 한국어: ?lang=ko)
```

## 구조

| 경로 | 내용 |
|---|---|
| `index.html` | 페이지 뼈대와 메타 태그 |
| `css/tokens.css` | 색, 간격(8pt 그리드), 서체 토큰 |
| `css/base.css`, `layout.css`, `components.css`, `work.css` | 기본 스타일, 페이지 틀, 카드류, 대표 프로젝트 |
| `data/featured/*.js` | 대표 프로젝트 4개 (VIA, VehicleCamSplat, LiveBridge, Tempo) |
| `data/enterprise.js`, `tools.js`, `capabilities.js`, `profile.js` | 나머지 섹션의 내용 |
| `data/earlier.js` | 2007~2017 수탁 프로젝트, 기고·세미나·자격 |
| `data/ui.js` | 메뉴, 섹션 제목 등 공통 문구 |
| `js/main.js`, `js/sections/*.js` | 데이터를 읽어 화면을 그리는 코드 |
| `js/i18n.js` | 언어 전환 (EN 기본, JA, KO) |
| `assets/` | 이미지와 영상 |

모든 문구는 `{ en: '...', ja: '...', ko: '...' }` 형태로 데이터 파일에 있습니다. 내용을 고칠 때는 `data/`만 수정하면 됩니다.

## 미디어 넣는 법

대표 프로젝트의 영상 자리는 파일이 준비되기 전까지 경로가 적힌 빈 틀로 표시됩니다.

1. 파일을 아래 경로에 넣습니다.
2. 해당 `data/featured/<이름>.js`의 `media.ready`를 `true`로 바꿉니다.

| 프로젝트 | 파일 경로 | 내용 |
|---|---|---|
| VIA | `assets/media/via/demo_en.mp4`, `poster.jpg` | 대화 한 턴 데모 영상 |
| VehicleCamSplat | `assets/media/vehiclecamsplat/drive.webp` | 주행 장면 (움직이는 WebP) |
| LiveBridge | `assets/media/livebridge/revision.mp4`, `poster.jpg` | 앞 문장 통역이 고쳐지는 순간 10~20초 |
| Tempo | `assets/media/tempo/modes.webp` (추가됨) | 모드 4개 화면. 모드 전환 영상을 넣으면 교체 |

`.mp4`/`.webm`은 영상 플레이어로, 그 밖의 확장자는 이미지로 표시됩니다.

## 공개 전 확인할 것

- [ ] 대표 프로젝트 미디어 파일 추가 (VIA, VehicleCamSplat, LiveBridge 남음)
- [ ] Enterprise 카드 4개의 문장이 대외 공개 가능한 수준인지 확인
- [ ] 2007~2017 수탁 프로젝트 목록에서 고객사 이름을 밝힌 항목(ぐるなび, メディケア生命, オリンパス)을 그대로 둘지 확인
- [ ] LiveBridge 화면에 보이는 녹취 내용(2026-12-18 세션)이 공개해도 되는 자료인지 확인
- [ ] 일본어 문구 검수
- [x] VehicleCamSplat 화면의 자차 모델: 3D 소스 사이트에서 무료(가격 0)로 제공된 데이터를 포트폴리오용으로 사용
- [ ] Tempo 카드: 실제 구현된 범위(워치 연동 등)와 문구가 맞는지 확인
- [ ] 화면 캡처에 역 이름, 일정, 알림 등 개인정보가 보이지 않는지 확인
- [ ] 공유용 대표 이미지(`og:image`) 추가
