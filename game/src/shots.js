// shots.js — the staged screenshot scenes behind ?shot=cover|play|frenzy|end.
// Each scene plays the real rules forward from a seeded start (the same
// bot logic the harness uses: find a formable word, type it, forge it),
// then arranges the final tableau the screenshot shows. Nothing is drawn
// here that the game itself cannot produce.
import { createGame, startGame, typeLetter, forgeWord, stepGame, currentWord } from './forge.js';
import { canSpell } from './rack.js';
import { DICTIONARY } from './words.js';
import { createRandom } from './random.js';

// The most valuable word the rack can spell right now, or null.
export function bestWordFor(rack) {
  const tiles = rack.filter(Boolean);
  let best = null;
  for (const word of DICTIONARY) {
    if (word.length < 3 || word.length > tiles.length) continue;
    if (!canSpell(tiles, word)) continue;
    let value = 0;
    const pool = tiles.map((t) => ({ letter: t.letter, value: t.golden ? t.value * 2 : t.value, wild: t.wild, used: false }));
    for (const ch of word.toUpperCase()) {
      let slot = pool.find((p) => !p.used && !p.wild && p.letter === ch);
      if (!slot) slot = pool.find((p) => !p.used && p.wild);
      if (!slot) { value = -1; break; }
      slot.used = true;
      value += slot.wild ? 1 : slot.value;
    }
    if (value >= 0 && (!best || value + word.length > best.value + best.word.length)) {
      best = { word, value };
    }
  }
  return best;
}

function typeWord(game, word) {
  for (const ch of word) typeLetter(game, ch);
}

function forgeBest(game) {
  const found = bestWordFor(game.rack);
  if (!found) return false;
  typeWord(game, found.word);
  return forgeWord(game).ok;
}

function settle(game, seconds) {
  const steps = Math.round(seconds * 30);
  for (let i = 0; i < steps; i += 1) stepGame(game, 1 / 30);
}

export function stageScene(name, seed) {
  const game = createGame(createRandom(seed));
  if (name === 'cover') {
    settle(game, 1.2);
    return game;
  }
  startGame(game);
  if (name === 'play') {
    forgeBest(game);
    settle(game, 1.7);
    forgeBest(game);
    settle(game, 1.7);
    forgeBest(game);
    const found = bestWordFor(game.rack);
    if (found) typeWord(game, found.word);
    game.heat = 66;
    settle(game, 0.4);
    return game;
  }
  if (name === 'frenzy') {
    for (let i = 0; i < 9; i += 1) { forgeBest(game); settle(game, 1.7); }
    // Make sure the tableau shows a golden tile in play.
    if (!game.rack.some((t) => t && t.golden)) {
      const plain = game.rack.find((t) => t && !t.wild);
      if (plain) plain.golden = true;
    }
    const golden = game.rack.find((t) => t && t.golden);
    let staged = null;
    if (golden) {
      for (const word of DICTIONARY) {
        if (word.length < 4 || word.length > 7) continue;
        if (!word.toUpperCase().includes(golden.letter)) continue;
        if (canSpell(game.rack.filter(Boolean), word)) { staged = word; break; }
      }
    }
    if (staged) typeWord(game, staged);
    else { const found = bestWordFor(game.rack); if (found) typeWord(game, found.word); }
    game.heat = 31;
    game.floaters.push({ text: 'ORDER FILLED! +40', kind: 'order', x: 640, y: 196, t: 0.15 });
    settle(game, 0.3);
    return game;
  }
  // end: play honestly, then let the fire die.
  for (let i = 0; i < 7; i += 1) forgeBest(game);
  settle(game, 90);
  return game;
}

export { currentWord };
