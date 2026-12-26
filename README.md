# siriz.github.io

**English** · [日本語](README.ja.md) · [한국어](README.ko.md)

The portfolio site of Sungsil Hwang. It shows the same work in three styles, **Simple, Corridor and Hand**, and in English, Japanese and Korean.

https://siriz.github.io/

The site is plain HTML, CSS and JavaScript (ES modules) with no build step, and GitHub Pages serves the files as they are. The 3D parts are drawn with three.js.

## Running it locally

The page does not work when the file is opened directly, so use a local server.

```bash
npx http-server -p 8000
# http://localhost:8000/          English, or Japanese or Korean if your browser uses it
# http://localhost:8000/?lang=ja  Japanese
# http://localhost:8000/?lang=ko  Korean
```

`python -m http.server` also opens the site, but it cannot jump to the middle of a video, so the mode buttons of Tempo do not work properly.

## Structure

| Path | Contents |
|---|---|
| `index.html` | The skeleton of the page, meta tags, and the list of files to load first |
| `data/works.js` | The four main works (VIA, VehicleCamSplat, LiveBridge, Tempo) |
| `data/cases.js`, `tools.js`, `career.js`, `earlier.js` | Enterprise cases, tools, skills and career, projects from 2007 to 2017 |
| `data/making.js`, `making-splat.js`, `making-via.js` | Texts of the making-of views |
| `data/words.js` | Menu and interface texts, profile, design references |
| `js/app.js` | The starting point, which ties the styles, languages and scrolling together |
| `js/lang.js` | Languages. The site opens in Japanese or Korean if the browser uses it, and in English otherwise. A language chosen with the buttons is remembered |
| `js/page.js`, `chapters.js`, `detail.js` | The page, its later sections, and the detail window |
| `js/letters.js`, `headline.js`, `craft.js` | Films that play inside bold letters: the headline of the first screen, and the skills section, where pressing a skill shows the works made with it |
| `js/hall/` | Corridor: a 3D hall with one room per section. Walls with the name of the next section cut out of them stand between the rooms (`gates.js`), and the career has one turning frame for each year (`years-in-hall.js`) |
| `js/hand/` | Hand: the sheets of paper and the shadow of a hand that turns them |
| `js/glide.js` | Simple: smooth scrolling |
| `js/drift.js`, `arrive.js` | Simple: the depth of parts that move at different speeds, and the entrance of titles and films |
| `js/spot.js` | Keeps your place when the window size, the screen orientation or the language changes |
| `js/devices/` | The 3D phone and watch |
| `js/figures/` | The moving figures of the enterprise cases |
| `js/process/` | The making-of views (VehicleCamSplat, VIA) |
| `css/` | Shared styles (`base.css`) and one or more files for each style |
| `media/`, `fonts/` | Pictures, films, typefaces |
| `vehiclecamsplat/` | The 3D page of VehicleCamSplat. It is built separately, and `loading/` is the loading view placed on top of it |
| `licenses.txt` | Material made by others, and its licences |

## Editing the content

- **Texts**: the files in `data/` hold them in the order `L('English', 'Japanese', 'Korean')`. To change only the wording, edit `data/`.
- **Pictures and films of a work**: `media/<id>.jpg` and `media/<id>.mp4` belong together. The picture is shown until the film starts, so it should match the first frame of the film in size and content. VIA has one pair for each language (`via-en`, `via-ja`, `via-ko`).
- **The film of Tempo**: a single film with the phone screen at the top and the watch screen at the bottom. The times at which the mode changes are in `modes.cues` in `data/works.js`.
- **JavaScript files**: after adding or renaming a file, update the list of files in `index.html`. The page still opens if the list is wrong, only a little later.
- **Preview picture**: `og.jpg` (1200×630) is what people see when the link is shared.

## Licences

Material made by others is listed in [`licenses.txt`](licenses.txt) and [`vehiclecamsplat/licenses.txt`](vehiclecamsplat/licenses.txt). The pictures, films and 3D scenes of VehicleCamSplat are derived from nuScenes data. They are under CC BY-NC-SA 4.0 and may not be used commercially.
