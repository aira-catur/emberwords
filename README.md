# Emberwords — The Letter Forge

[![Competition](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/aira-catur/emberwords/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/aira-catur/emberwords/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Entry for the [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) bounty on make.fun: an original word game that runs in a desktop browser from plain static files — no build step, no network requests, no libraries, no image or audio assets (the forge, the flames and every tile are drawn with canvas vector shapes, and every sound is synthesized live with WebAudio).

## The game

You are the lettersmith. Eight letter tiles sit on your rack; the forge fire in front of you is always cooling. Build a word of three or more letters from your tiles and strike it on the anvil: real dictionary words (a hand-picked list of common English words, about five thousand with their regular plurals, ships inside the game) score points **and stoke the fire**. When the fire dies, the run ends — the fire is your clock, and every word you forge feeds it.

- **A rack that is never dead** — every rack dealt or refilled is guaranteed to spell at least one real word; the game checks before it deals, and re-deals letters until the promise holds.
- **Golden tiles ★** are worth double face value and throw extra coal on the fire; **ember tiles ✦** become any letter you type.
- **Customer orders** — the board on the right always holds two commissions ("Forge a word of 6+ letters", "Forge an animal word", "Use a rare letter: J, Q, X or Z"…). Fill one for bonus points and a burst of heat.
- **Streaks multiply** — consecutive forged words raise the multiplier up to ×4; a rejected word breaks the streak and makes the fire sputter.
- **The fire hungers** — every six words the level rises and the fire cools faster, while the live preview under the anvil always shows exactly what the word on it is worth and how much it will stoke.
- **Feedback on every move** — forged, rejected, too short, order filled, level up: the game says what happened and why, in words, the moment it happens.

## How to play

Open `game/index.html` in desktop Chrome (or run `node serve.ts` and visit http://localhost:8080). Click tiles or type letters to build a word, press ENTER (or hit FORGE IT) to strike it, BACKSPACE takes a tile back, ESC clears, SHUFFLE and SCRAP trade a little fire for fresh letters, M mutes. The title screen carries the full how-to.

## Layout

- `main.ts` — the hand-in program (Node 22, standard library only): copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored library.
- `vendor/makefun-game.ts` — make.fun's dossier library, copied from the competition kit unchanged.
- `game/` — the playable game: `index.html` plus ES modules under `game/src/`, each with one job: `words.js` is the dictionary and the themed word lists, `rack.js` deals tiles and keeps the never-dead promise, `forge.js` holds the rules (building, scoring, fire, streaks, orders, levels), `render.js` paints the forge and the flames, `input.js` turns clicks and keys into moves, `audio.js` synthesizes the anvil clang and chimes, `shots.js` stages the screenshot scenes, `config.js` holds every tuning number, `random.js` is the seeded random source that makes runs replayable.
- `screenshots/` — four real renders of the game itself (the title with its how-to panel, a word on the anvil, a low-fire streak with a golden tile in play, the final reckoning), staged deterministically through the game's own `?shot=` scenes listed in `shots.json`.
