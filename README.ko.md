# siriz.github.io

[English](README.md) · [日本語](README.ja.md) · **한국어**

Sungsil Hwang의 포트폴리오 사이트입니다. 같은 내용을 **Simple, Corridor, Hand** 세 가지 스타일과 영어, 일본어, 한국어로 볼 수 있습니다.

https://siriz.github.io/

빌드 과정 없이 HTML, CSS, JavaScript(ES 모듈)만으로 동작하고, GitHub Pages가 파일을 그대로 내보냅니다. 3D는 three.js로 그립니다.

## 로컬에서 보기

파일을 직접 열면 동작하지 않으니 로컬 서버로 엽니다.

```bash
npx http-server -p 8000
# http://localhost:8000/          영어 (브라우저 언어가 일본어나 한국어면 그 언어)
# http://localhost:8000/?lang=ja  일본어
# http://localhost:8000/?lang=ko  한국어
```

`python -m http.server`로도 열리지만 영상의 중간으로 건너뛸 수 없어서, Tempo의 모드 버튼이 제대로 동작하지 않습니다.

## 구조

| 경로 | 내용 |
|---|---|
| `index.html` | 페이지 뼈대, 메타 태그, 먼저 받을 파일 목록 |
| `data/works.js` | 대표 작품 4개 (VIA, VehicleCamSplat, LiveBridge, Tempo) |
| `data/cases.js`, `tools.js`, `career.js`, `earlier.js` | 기업 사례, 도구, 기술과 경력, 2007~2017년 프로젝트 |
| `data/making.js`, `making-splat.js`, `making-via.js` | 제작 과정 보기의 문구 |
| `data/words.js` | 메뉴와 안내 문구, 프로필, 디자인 레퍼런스 |
| `js/app.js` | 스타일, 언어, 스크롤을 잇는 시작 파일 |
| `js/lang.js` | 언어. 브라우저 언어가 일본어나 한국어면 그 언어로, 아니면 영어로 열립니다. 버튼으로 고른 언어는 기억합니다 |
| `js/page.js`, `chapters.js`, `detail.js` | 페이지, 뒤쪽 섹션, 상세 창 |
| `js/letters.js`, `headline.js`, `craft.js` | 굵은 글자 안에서 작품 영상이 재생되는 효과. 첫 화면의 제목과, 기술을 누르면 그 기술을 쓴 작품이 나오는 섹션 |
| `js/hall/` | Corridor: 섹션마다 방이 나뉜 3D 복도. 방 사이에는 다음 섹션의 이름을 뚫은 벽(`gates.js`), 경력에는 한 해에 하나씩 도는 틀(`years-in-hall.js`)이 있습니다 |
| `js/hand/` | Hand: 넘어가는 종이와 손 그림자 |
| `js/glide.js` | Simple: 부드럽게 이어지는 스크롤 |
| `js/drift.js`, `arrive.js` | Simple: 부분마다 다른 속도로 움직이는 깊이감, 제목과 영상 틀의 등장 |
| `js/spot.js` | 창 크기, 화면 방향, 언어가 바뀌어도 보던 자리를 지키는 부분 |
| `js/devices/` | 3D 휴대폰과 워치 |
| `js/figures/` | 기업 사례의 움직이는 그림 |
| `js/process/` | 제작 과정 보기 (VehicleCamSplat, VIA) |
| `css/` | 공통 스타일(`base.css`)과 스타일별 파일 |
| `media/`, `fonts/` | 그림, 영상, 서체 |
| `vehiclecamsplat/` | VehicleCamSplat 3D 페이지. 따로 빌드한 결과물이고, `loading/`은 그 위에 얹은 로딩 화면 |
| `licenses.txt` | 다른 사람이 만든 자료와 라이선스 |

## 내용 고치기

- **문구**: `data/`의 파일에 `L('영어', '일본어', '한국어')` 순서로 적혀 있습니다. 문구만 고칠 때는 `data/`만 수정하면 됩니다.
- **작품의 그림과 영상**: `media/<id>.jpg`와 `media/<id>.mp4`가 한 쌍입니다. 그림은 영상이 시작되기 전에 보이므로 영상의 첫 화면과 크기, 내용을 맞춥니다. VIA는 언어마다 따로 있습니다(`via-en`, `via-ja`, `via-ko`).
- **Tempo 영상**: 위쪽이 휴대폰 화면, 아래쪽이 워치 화면인 영상 하나입니다. 모드가 바뀌는 시각은 `data/works.js`의 `modes.cues`에 있습니다.
- **JavaScript 파일**: 파일을 추가하거나 이름을 바꾸면 `index.html`의 파일 목록도 함께 고칩니다. 목록이 맞지 않아도 페이지는 열리고, 조금 늦게 뜰 뿐입니다.
- **공유용 그림**: 링크를 보낼 때 보이는 그림은 `og.jpg`(1200×630)입니다.

## 라이선스

다른 사람이 만든 자료는 [`licenses.txt`](licenses.txt)와 [`vehiclecamsplat/licenses.txt`](vehiclecamsplat/licenses.txt)에 정리했습니다. VehicleCamSplat의 그림, 영상, 3D 장면은 nuScenes 데이터를 가공한 것이라 CC BY-NC-SA 4.0을 따르며, 상업적으로 쓸 수 없습니다.
