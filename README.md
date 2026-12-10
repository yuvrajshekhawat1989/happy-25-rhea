# Rheaverse

A pixel-art birthday game: Coimbatore → Bangalore → Arunachal Pradesh, 12 levels plus story scenes, ending with 25 candles.
It's built for phones held upright and also works in a desktop browser (mouse + arrow keys).

## Run it locally

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools/serve.ps1
```

Then open http://localhost:8080/. Phaser and the two fonts load from the internet, so you need to be online.

### Testing shortcuts
- `?debug=1` adds a **LEVELS** list on the title screen, **WIN** / **LOSE** buttons on every level (keys `1` / `2` also work), and a **SKIP** button on story scenes.
- `?debug=1&at=6` jumps straight to that step of the game (the numbers match the LEVELS list, starting at 0).
- Progress is saved in the browser. To start fresh, use **NEW GAME** or clear the site data.

## Change her name
`src/core/base.js` → `RV.NAME = 'Rhea';`. Every `{NAME}` in the text uses this.

## Edit the dialogue
Each level keeps its own dialogue next to its gameplay:

| Where | What |
|---|---|
| `src/scenes/<city>/<Level>.js` → `meta()` | `intro` (before the level), `outro` (after winning), `how` (instructions card) |
| `src/scenes/Prologue.js`, `Graduation.js`, `SobhaID.js`, `Crossroads.js`, `Cake.js` | the `this.say([...])` blocks inside `play()` |
| `src/scenes/arp/Crossroads.js` | **the ending message** (Rhea talking to her younger self) |
| `src/scenes/arp/Cake.js` → `credits()` | the closing credits |

A line looks like `['rhea', 'Text here', 'happy']`. The parts are the speaker, the text and the mood.
- **Speakers** are keys in `src/art/characters.js` (`rhea`, `mom`, `ex`, `shadow`, …). Use `''` for the narrator.
- **Moods**: `neutral`, `happy`, `sad`, `shocked`, `determined`.

## Swap in your own character art
Every character is a placeholder drawn in code. To replace one, open `src/art/characters.js` and set paths on its entry:

```js
rhea: { name: '{NAME}', sheet: 'assets/characters/rhea.png', portraits: 'assets/characters/rhea_portraits.png', look: {...} },
```

| File | Size | Frames (left → right) |
|---|---|---|
| `sheet` | 80×24 px (5 frames of 16×24) | idle, walk 1, walk 2, walk 3, walk 4 (facing right/front) |
| `portraits` | 240×48 px (5 frames of 48×48) | neutral, happy, sad, shocked, determined |

- Use transparent PNGs and draw them at exactly that size. The game scales them up with crisp pixels.
- Rhea has one sprite variant per chapter outfit (`rhea_cbe`, `rhea_grad`, `rhea_blr`, `rhea_office`, `rhea_arp`, `rhea_teacher`, `rhea_young`). Each variant can take its own `sheet`. Her dialogue portraits all come from `rhea` (except `rhea_young`).
- Any character without a PNG keeps its placeholder. If a path is wrong, the console shows a warning and the placeholder is used.

## Put it online (to send her a link)
The game is a static folder, so any static host works. The two easiest are:
- **Netlify Drop**: drag the `Rheaverse` folder onto app.netlify.com/drop and it gives you a link.
- **GitHub Pages**: push the folder to a repo and enable Pages.

You don't need to upload `tools/`, `.claude/` or `README.md`.
Both hosts serve HTTPS, which the microphone candle-blowing needs. Swiping across the flames always works as a fallback.
Anyone with the link can open it.

Test it on your own phone before the big day, especially on an iPhone: check that sound starts after the first tap and that the mic prompt appears at the cake.

## Structure
```
index.html            page + script order
src/core/             engine bits: art, audio (synth), dialogue, level shell, flow/save, UI
src/art/              character registry + shared props
src/scenes/           Title, Prologue, TravelMap, and one file per level/story scene
src/core/flow.js      the order of the whole game
assets/characters/    your replacement sprite sheets
tools/serve.ps1       local test server
```
