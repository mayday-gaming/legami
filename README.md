<div align="center">

<a href="https://mayday-gaming.github.io/legami/"><img src="docs/cover.jpg" alt="A puzzle of coloured dots to connect with threads, over a calm starry background" width="860"></a>

# Legàmi

**A slow, relaxing puzzle game for your phone, to unwind at the end of the day.**

[![Play in your browser](https://img.shields.io/badge/▶_play-in_your_browser-7d6bb3?style=for-the-badge)](https://mayday-gaming.github.io/legami/)

![version: 0.1.0](https://img.shields.io/badge/version-0.1.0-3f8f88) ![platform: phone](https://img.shields.io/badge/platform-phone-555) ![language: Italian](https://img.shields.io/badge/language-Italian-555)

</div>

Every level is randomly generated and picks one of thirteen small puzzles, so you never know what comes next. There are no scores and no timers. If you run out of light, the same puzzle simply restarts.

## Features

- Thirteen minigames with random variants: Legàmi, Lanterne, Sentieri, Ombre, Melodia, Intruso, Memoria, Specchio, Bolle, Vasetti, Labirinto, Tessere and Conta
- A stress check from 1 to 10 that tunes the puzzles to how you feel, with a stress diary and a chart
- Guided breathing between levels and a mindful body release for twenty areas where tension builds up
- 116 original calming phrases in eleven themes
- Six chapters with animated backgrounds and their own musical key
- Generative ambient music, pentatonic sound effects and nature soundscapes, all synthesised
- Zen mode, unlimited hints, skip level, gentle vibration on Android
- Infinite, always solvable levels, with progress saved in the browser

## Architecture

- **Strategy and Registry**: every minigame exports the same interface (`gen`, `down`, `draw`, `won`, `hint`, `status`…) and declares the stress bands it suits.
- **Observer**: games emit semantic events (`tick`, `done`, `soft`…); audio and haptics subscribe to them.
- **Template Method**: `quiz.js` holds the logic shared by Intruso, Ombre and Conta.
- **Pure game logic**: level generation and rules never touch the DOM and are tested in Node; every level comes from a seed.

## Run it locally

Plain ES modules with no build and no runtime dependencies; they need a static server.

```sh
npx serve .                                    # or any static server
npm install && npx playwright install chromium
npm test                                       # logic tests and a browser smoke test
```

## Built with

- Plain ES modules, Canvas and Web Audio
- Node test runner and Playwright

## Changelog and authors

- What changed in each version: [CHANGELOG.md](CHANGELOG.md)
- Who made what, and the work by others it uses: [AUTHORS.md](AUTHORS.md)

---

<div align="center">

<sub>Part of <a href="https://mayday-gaming.github.io/"><b>Mayday Gaming</b></a>, hand-made games that run in the browser · made by <a href="https://github.com/its-me-mayday">Luca Maggio</a></sub>

</div>
