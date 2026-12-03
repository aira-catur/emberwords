// input.js — mouse and keyboard for Emberwords. Clicking a rack tile
// adds it to the word (clicking a tile already in the word takes the word
// back to that tile); typing a letter does the same by letter. Enter
// strikes the anvil, Backspace takes the last tile back, Esc clears, and
// the on-screen buttons cover shuffle, scrap and mute. This file only
// translates events into forge.js calls and sound cues.
import {
  SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER, startGame, addTile, typeLetter,
  removeLast, clearWord, forgeWord, shuffleRack, scrapRack, currentTiles,
} from './forge.js';
import {
  sndPick, sndRemove, sndClang, sndChime, sndThud, sndLevel, sndWhoosh,
  sndGameOver, toggleMute,
} from './audio.js';
import { tileRect, buttonRect } from './render.js';

function strike(game) {
  const levelBefore = game.level;
  const result = forgeWord(game);
  if (result.ok) {
    sndClang();
    if (result.ordersFilled > 0) sndChime();
    if (game.level > levelBefore) sndLevel();
  } else {
    sndThud();
  }
  return result;
}

export function handleKey(game, key) {
  if (game.screen === SCREEN_TITLE) {
    if (key === 'Enter' || key === ' ') { startGame(game); sndChime(); }
    return;
  }
  if (game.screen === SCREEN_OVER) {
    if (key === 'Enter' || key === ' ') { startGame(game); sndChime(); }
    return;
  }
  if (game.screen !== SCREEN_PLAY) return;
  if (key === 'Enter') { strike(game); return; }
  if (key === 'Backspace') { removeLast(game); sndRemove(); return; }
  if (key === 'Escape') { clearWord(game); sndRemove(); return; }
  if (key === 'm' || key === 'M') { toggleMute(); return; }
  if (/^[a-zA-Z]$/.test(key)) {
    if (typeLetter(game, key)) sndPick();
  }
}

export function handleClick(game, x, y) {
  if (game.screen === SCREEN_TITLE || game.screen === SCREEN_OVER) {
    startGame(game);
    sndChime();
    return;
  }
  if (game.screen !== SCREEN_PLAY) return;
  // Buttons first.
  for (const name of ['forge', 'shuffle', 'scrap', 'mute']) {
    const r = buttonRect(name);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      if (name === 'forge') strike(game);
      else if (name === 'shuffle') { if (shuffleRack(game)) sndWhoosh(); }
      else if (name === 'scrap') { if (scrapRack(game)) sndWhoosh(); }
      else if (name === 'mute') toggleMute();
      return;
    }
  }
  // Rack tiles.
  for (let i = 0; i < game.rack.length; i += 1) {
    const tile = game.rack[i];
    if (!tile) continue;
    const r = tileRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      const inWordAt = game.current.indexOf(tile.id);
      if (inWordAt === -1) {
        if (addTile(game, tile)) sndPick();
      } else {
        // Take the word back to just before this tile.
        while (game.current.length > inWordAt) removeLast(game);
        sndRemove();
      }
      return;
    }
  }
  // Clicking the built word clears it.
  const built = currentTiles(game);
  if (built.length > 0 && y >= 268 && y <= 356 && x >= 350 && x <= 930) {
    clearWord(game);
    sndRemove();
  }
}
