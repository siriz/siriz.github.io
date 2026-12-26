# siriz.github.io

[English](README.md) · **日本語** · [한국어](README.ko.md)

Sungsil Hwangのポートフォリオサイトです。同じ内容を**Simple、Corridor、Hand**の3つのスタイルと、英語・日本語・韓国語で見ることができます。

https://siriz.github.io/

ビルドは不要で、HTML、CSS、JavaScript（ESモジュール）だけで動作し、GitHub Pagesがファイルをそのまま配信します。3Dの描画にはthree.jsを使用しています。

## ローカルで見る

ファイルを直接開いても動作しないため、ローカルサーバーを使います。

```bash
npx http-server -p 8000
# http://localhost:8000/          英語（ブラウザの言語が日本語か韓国語ならその言語）
# http://localhost:8000/?lang=ja  日本語
# http://localhost:8000/?lang=ko  韓国語
```

`python -m http.server`でも開けますが、動画の途中へ移動できないため、Tempoのモードボタンが正しく動作しません。

## 構成

| パス | 内容 |
|---|---|
| `index.html` | ページの骨組み、メタタグ、先に読み込むファイルの一覧 |
| `data/works.js` | 代表作4点（VIA、VehicleCamSplat、LiveBridge、Tempo） |
| `data/cases.js`、`tools.js`、`career.js`、`earlier.js` | 企業での実績、ツール、スキルと経歴、2007〜2017年のプロジェクト |
| `data/making.js`、`making-splat.js`、`making-via.js` | 制作過程の文章 |
| `data/words.js` | メニューと案内の文言、プロフィール、デザインの参考作品 |
| `js/app.js` | スタイル、言語、スクロールをつなぐ起点のファイル |
| `js/lang.js` | 言語。ブラウザの言語が日本語か韓国語ならその言語で、それ以外は英語で開きます。ボタンで選んだ言語は次回も使われます |
| `js/page.js`、`chapters.js`、`detail.js` | ページ、後半のセクション、詳細ウィンドウ |
| `js/letters.js`、`headline.js`、`craft.js` | 太い文字の中で作品の映像を再生する効果。最初の画面の見出しと、スキルを押すとそれを使った作品が表示されるセクションで使います |
| `js/hall/` | Corridor：セクションごとに部屋が分かれた3Dの廊下。部屋の間には次のセクション名をくり抜いた壁（`gates.js`）、経歴には1年に1つずつ回る枠（`years-in-hall.js`）があります |
| `js/hand/` | Hand：めくられる紙と手の影 |
| `js/glide.js` | Simple：なめらかなスクロール |
| `js/drift.js`、`arrive.js` | Simple：要素ごとに速度が異なる奥行きの動きと、見出しや映像の登場 |
| `js/spot.js` | ウィンドウの大きさ、画面の向き、言語が変わっても見ていた位置を保つ処理 |
| `js/devices/` | 3Dのスマートフォンとウォッチ |
| `js/figures/` | 企業での実績に使う動く図 |
| `js/process/` | 制作過程の画面（VehicleCamSplat、VIA） |
| `css/` | 共通のスタイル（`base.css`）と、スタイルごとのファイル |
| `media/`、`fonts/` | 画像、映像、フォント |
| `vehiclecamsplat/` | VehicleCamSplatの3Dページ。別にビルドした成果物で、`loading/`はその上に重ねた読み込み画面です |
| `licenses.txt` | 第三者が制作した素材とそのライセンス |

## 内容を編集する

- **文章**：`data/`のファイルに`L('英語', '日本語', '韓国語')`の順で書かれています。文章だけを直す場合は`data/`だけを編集します。
- **作品の画像と映像**：`media/<id>.jpg`と`media/<id>.mp4`が1組です。画像は映像が始まるまで表示されるため、映像の最初のフレームと大きさや内容を合わせます。VIAは言語ごとに分かれています（`via-en`、`via-ja`、`via-ko`）。
- **Tempoの映像**：上がスマートフォン、下がウォッチの画面になっている1本の映像です。モードが変わる時刻は`data/works.js`の`modes.cues`にあります。
- **JavaScriptファイル**：ファイルを追加したり名前を変えたりしたら、`index.html`のファイル一覧も直します。一覧が合っていなくてもページは開きますが、表示が少し遅くなります。
- **共有用の画像**：リンクを共有したときに表示される画像は`og.jpg`（1200×630）です。

## ライセンス

第三者が制作した素材は[`licenses.txt`](licenses.txt)と[`vehiclecamsplat/licenses.txt`](vehiclecamsplat/licenses.txt)にまとめています。VehicleCamSplatの画像、映像、3DシーンはnuScenesのデータを加工したもので、CC BY-NC-SA 4.0に従います。商用利用はできません。
