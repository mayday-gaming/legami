# Legàmi

A slow, relaxing 2D puzzle game made for phones. Its purpose is to help you unwind at the end of the day.

Every level is randomly generated and picks one of thirteen small puzzles at random, so you never know what's coming next. There are no scores or timers. If you run out of light, the same puzzle simply restarts.

## Minigames

Thirteen games, each with several variants picked at random:

| | Name | Goal | Variants |
|---|---|---|---|
| 🧵 | Legàmi | Connect pairs without crossing threads | associations (🐝 → 🌸), twins, colours |
| 🏮 | Lanterne | Light every lantern | cross, diagonals, row, column neighbourhoods |
| 🌿 | Sentieri | Rotate tiles until no path is left open | garden, spring (bring water everywhere), fixed stones |
| 🔦 | Ombre | Recognise things from their shadow | whose shadow is it, find the shadow |
| ✨ | Melodia | Listen to the stars, then repeat the melody | classic, echo (grows one note at a time), backwards |
| 🔍 | Intruso | Find the odd one out (every item is labelled) | by family, by colour |
| 🃏 | Memoria | Memory card pairs | identical, associated, colours |
| 🪞 | Specchio | Complete the symmetric drawing | vertical, horizontal, rotated, four mirrors |
| 🎈 | Bolle | Pop floating bubbles in order | numbers, letters, rainbow |
| 🏺 | Vasetti | Sort stones so each jar has one colour | stones, fruit |
| 🧭 | Labirinto | Guide the light through a maze to the lantern | garden, in the dark, fireflies to collect |
| 🧩 | Tessere | 3×3 sliding puzzle | numbers, moon phases, gradient |
| 🧮 | Conta | Count calmly and pick the right number | one kind, everything |

## Features

- Stress check from 1 to 10 when you start, and again every ten levels. Low stress brings livelier puzzles. Medium stress mixes calm games with small puzzles. High stress keeps to simple, slow games with infinite light, easier levels, two breaths between levels and an optional body scan first
- Stress diary: every 1–10 answer is saved per session, and a chart shows how stress changed from the start to the end of recent sessions, with the average change
- Gender-neutral wording throughout
- Guided breathing between levels: an orb expands as you inhale and shrinks as you exhale. The exhale gets slightly longer as you keep playing, to help slow you down, and every fourth level adds a three-breath pause. The background also glows gently in the same rhythm. Breathing techniques to choose from: natural (lengthening exhale), box 4-4-4-4, 4-7-8, coherence 5-5, or a different one at each pause
- Gentle difficulty curve in every mode
- Mindful body release covering 20 areas where tension builds up (upper trapezius, scalenes, SCM, suboccipitals, jaw, diaphragm, intercostals, pectorals, rhomboids, latissimus dorsi, lumbar muscles, quadratus lumborum, psoas, glutes and more). Instead of exercises, each area is a short guided practice paced by the breath: notice the area, soften it, and let it fall and grow heavy on each exhale. Includes a guided body scan of about 4 minutes, from head to feet, and one area every third level. These are mindfulness cues, not therapy
- 116 original calming phrases across eleven themes (breath, body, present moment, self-kindness, letting go, nature, simplicity, gratitude, evening, visualisations, small practices). They are drawn from a shuffled deck so none repeats until all have been shown, and inhale/exhale cues vary too
- Infinite, procedurally generated levels that are always solvable
- Six atmospheric chapters (starry night, lantern lake, dawn garden, autumn forest, seabed, aurora), each with its own animated background and musical key
- Generative ambient music and soft pentatonic sound effects (Web Audio API, no audio files)
- Synthesized nature soundscapes that follow the scenery (wind and crickets, lake water, birds, rain, waves), with their own volume
- Gentle vibration feedback on Android (can be turned off)
- Zen mode (infinite light, no way to lose), unlimited hints, skip level
- Toggle which minigames can appear
- Progress saved locally in the browser

## Architecture

Plain ES modules with no build step and no runtime dependencies. The browser loads `src/main.js` directly.

```
index.html, styles.css   markup and styles
src/main.js              composition root: wires modules, level flow, input, render loop
src/core/                engine: util (RNG, colours), store, bus, game state, view (canvas and geometry), audio, haptics
src/data/content.js      content only: themes, emoji sets, phrases, body zones
src/games/               one file per minigame, plus kit.js (shared imports), quiz.js (template) and index.js (registry)
src/wellbeing/           breathing, body release, stress check, diary, phrases
src/ui/                  DOM helpers and the settings sheet
test/                    node:test suites and a Playwright smoke test
```

- **Strategy and Registry:** every minigame exports the same interface (`gen`, `down`, `draw`, `won`, `hint`, `status`…) and declares which stress `bands` it suits. Adding a game means one new file and one line in `src/games/index.js`.
- **Observer:** games emit semantic events through `fx` (`tick`, `done`, `soft`…). Audio and haptics subscribe to them, so games know nothing about either.
- **Template Method:** `quiz.js` holds the round, answer, hint and progress logic shared by Intruso, Ombre and Conta. Each of those games only supplies content, layout and how an option looks.
- **Pure game logic:** level generation and rules never touch the DOM, so they are tested in Node. Each level is generated from a seed, so restarting gives the same puzzle.
- **Declarative settings:** switches are a data table, and preferences save themselves through a `persisted()` proxy.

## Run and test

```
npx serve .          # or any static server; ES modules don't load from file://
npm install && npx playwright install chromium
npm test             # logic tests (every game, many seeds: solvable, deterministic) + browser smoke test
```

GitHub Actions runs the same tests on every push and pull request. Headphones recommended.
