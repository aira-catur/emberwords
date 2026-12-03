// forge.js — the rules of Emberwords, with no DOM in sight so the Node
// harness can play whole games headlessly. One state object, plain
// functions: create the game, build a word tile by tile, forge it (score
// it, stoke the fire, feed the streak, check the customer orders), and
// step the clock — when the fire reaches zero the run ends.
import {
  HEAT_START, HEAT_MAX, COOL_PER_SEC, COOL_LEVEL_GROWTH, STOKE_PER_LETTER,
  STOKE_BASE, GOLDEN_STOKE, ORDER_STOKE, LEVEL_STOKE, REJECT_HEAT,
  SHUFFLE_COST, SCRAP_COST, WORDS_PER_LEVEL, MIN_WORD, ORDER_POINTS,
  lengthBonus, streakMultiplier,
} from './config.js';
import { buildBag, dealRack, refillRack } from './rack.js';
import { DICTIONARY, CATEGORIES } from './words.js';
import { pick, shuffleInPlace } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const ORDER_MAKERS = [
  (rng) => { const n = 5 + Math.floor(rng() * 3); return { kind: 'len', need: n, text: `Forge a word of ${n}+ letters`, test: (c) => c.word.length >= n }; },
  () => ({ kind: 'double', text: 'Forge a word with a double letter', test: (c) => /([a-z])\1/.test(c.word) }),
  () => ({ kind: 'golden', text: 'Forge a word using a golden tile', test: (c) => c.usedGolden }),
  () => ({ kind: 'rich', need: 30, text: 'Forge a word worth 30+ points', test: (c) => c.points >= 30 }),
  () => ({ kind: 'rich', need: 45, text: 'Forge a word worth 45+ points', test: (c) => c.points >= 45 }),
  () => ({ kind: 'vowels', text: 'Forge a word with 3+ vowels', test: (c) => (c.word.match(/[aeiou]/g) || []).length >= 3 }),
  () => ({ kind: 'rare', text: 'Use a rare letter: J, Q, X or Z', test: (c) => /[jqxz]/.test(c.word) }),
  () => ({ kind: 'streak', need: 3, text: 'Reach a streak of 3 in a row', test: (c) => c.streak >= 3 }),
  (rng) => {
    const cat = pick(rng, Object.keys(CATEGORIES));
    const label = {
      animal: 'Forge an animal word',
      food: 'Forge a food word',
      sea: 'Forge a sea word',
      sky: 'Forge a sky or weather word',
      home: 'Forge a household word',
    }[cat];
    return { kind: 'cat', cat, text: label, test: (c) => CATEGORIES[cat].has(c.word) };
  },
];

function freshOrder(rng, avoidKinds) {
  for (let i = 0; i < 12; i += 1) {
    const order = pick(rng, ORDER_MAKERS)(rng);
    if (!avoidKinds.has(order.kind + ':' + (order.cat || order.need || ''))) return order;
  }
  return ORDER_MAKERS[0](rng);
}

export function createGame(rng) {
  const bag = buildBag();
  const game = {
    rng, bag,
    screen: SCREEN_TITLE,
    score: 0,
    best: 0,
    heat: HEAT_START,
    level: 1,
    wordsForged: 0,
    streak: 0,
    bestStreak: 0,
    bestWord: null,       // { word, points }
    lastWord: null,       // { word, points }
    rack: dealRack(rng, bag),
    current: [],          // tile ids, in the order the player picked them
    orders: [],
    floaters: [],         // { text, x, y, t, kind } rising score popups
    message: null,        // { text, kind, t } feedback line
    shake: 0,             // seconds of rack shake left (a rejected word)
    time: 0,
    overAt: 0,
  };
  game.orders = [freshOrder(rng, new Set()), freshOrder(rng, new Set())];
  dedupeOrders(game);
  return game;
}

function dedupeOrders(game) {
  const seen = new Set();
  game.orders = game.orders.map((o) => {
    let order = o;
    let guard = 0;
    while (seen.has(order.kind + ':' + (order.cat || order.need || '')) && guard < 12) {
      order = freshOrder(game.rng, seen);
      guard += 1;
    }
    seen.add(order.kind + ':' + (order.cat || order.need || ''));
    return order;
  });
}

export function startGame(game) {
  const best = game.best;
  const fresh = createGame(game.rng);
  Object.assign(game, fresh);
  game.best = best;
  game.screen = SCREEN_PLAY;
  say(game, 'The fire is lit — forge your first word!', 'good');
}

export function currentWord(game) {
  let word = '';
  for (const id of game.current) {
    const tile = game.rack.find((t) => t && t.id === id);
    if (!tile) continue;
    word += tile.wild ? (tile.as || '').toLowerCase() : tile.letter.toLowerCase();
  }
  return word;
}

export function currentTiles(game) {
  return game.current
    .map((id) => game.rack.find((t) => t && t.id === id))
    .filter(Boolean);
}

// Add a rack tile to the word being built (click, or typing its letter).
export function addTile(game, tile) {
  if (game.screen !== SCREEN_PLAY || !tile) return false;
  if (game.current.includes(tile.id)) return false;
  game.current.push(tile.id);
  return true;
}

// Typing a letter: take the first free rack tile with that letter; if the
// rack has none but a wild ember is in hand, the ember becomes that letter;
// if an unassigned ember is already in the word, the letter fills it.
export function typeLetter(game, ch) {
  if (game.screen !== SCREEN_PLAY) return false;
  const letter = ch.toUpperCase();
  const openEmber = currentTiles(game).find((t) => t.wild && !t.as);
  if (openEmber) { openEmber.as = letter; return true; }
  const free = game.rack.filter((t) => t && !game.current.includes(t.id));
  const match = free.find((t) => !t.wild && t.letter === letter);
  if (match) return addTile(game, match);
  const ember = free.find((t) => t.wild);
  if (ember) { ember.as = letter; return addTile(game, ember); }
  return false;
}

export function removeLast(game) {
  const id = game.current.pop();
  if (id === undefined) return;
  const tile = game.rack.find((t) => t && t.id === id);
  if (tile && tile.wild) tile.as = null;
}

export function clearWord(game) {
  for (const tile of currentTiles(game)) if (tile.wild) tile.as = null;
  game.current = [];
}

function say(game, text, kind) {
  game.message = { text, kind, t: 0 };
}

function floater(game, text, kind, x, y) {
  game.floaters.push({ text, kind, x, y, t: 0 });
  if (game.floaters.length > 3) game.floaters.splice(0, game.floaters.length - 3);
}

// Score the word on the anvil right now, exactly as forgeWord will pay it.
export function previewPoints(game) {
  const tiles = currentTiles(game);
  const base = tiles.reduce((s, t) => s + (t.golden ? t.value * 2 : t.value), 0);
  return Math.round((base + lengthBonus(tiles.length)) * streakMultiplier(game.streak));
}

// The heart of the game: strike the word on the anvil.
export function forgeWord(game) {
  if (game.screen !== SCREEN_PLAY) return { ok: false, why: 'not playing' };
  const tiles = currentTiles(game);
  const word = currentWord(game);
  const reject = (why, text) => {
    game.streak = 0;
    game.heat = Math.max(1, game.heat - REJECT_HEAT);
    game.shake = 0.45;
    say(game, text, 'bad');
    return { ok: false, why };
  };
  if (tiles.some((t) => t.wild && !t.as)) {
    return reject('ember', 'Give your ember tile a letter first — type any letter.');
  }
  if (word.length < MIN_WORD) {
    return reject('short', `Too short — a forged word needs ${MIN_WORD}+ letters.`);
  }
  if (!DICTIONARY.has(word)) {
    return reject('unknown', `“${word.toUpperCase()}” is not in the dictionary. The fire sputters.`);
  }
  const points = previewPoints(game);
  const usedGolden = tiles.some((t) => t.golden);
  game.score += points;
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  game.wordsForged += 1;
  if (!game.bestWord || points > game.bestWord.points) game.bestWord = { word, points };
  game.lastWord = { word, points };
  let stoke = STOKE_BASE + STOKE_PER_LETTER * word.length + (usedGolden ? GOLDEN_STOKE : 0);
  // Customer orders.
  const ctx = { word, points, usedGolden, streak: game.streak };
  const filled = [];
  game.orders = game.orders.map((order, i) => {
    if (order.test(ctx)) { filled.push(i); return null; }
    return order;
  });
  if (filled.length > 0) {
    game.score += ORDER_POINTS * filled.length;
    stoke += ORDER_STOKE * filled.length;
    floater(game, `ORDER FILLED! +${ORDER_POINTS * filled.length}`, 'order', 640, 196);
    const seen = new Set(game.orders.filter(Boolean).map((o) => o.kind + ':' + (o.cat || o.need || '')));
    game.orders = game.orders.map((o) => o || freshOrder(game.rng, seen));
    dedupeOrders(game);
  }
  game.heat = Math.min(HEAT_MAX, game.heat + stoke);
  floater(game, `+${points}`, 'score', 640, 238);
  say(game, `Forged ${word.toUpperCase()}! +${points} points — the fire roars back.`, 'good');
  // Spend the tiles and refill the rack.
  for (const tile of tiles) {
    const idx = game.rack.indexOf(tile);
    if (idx >= 0) game.rack[idx] = null;
  }
  game.current = [];
  refillRack(game.rng, game.bag, game.rack);
  // Level up: the fire grows hungrier.
  const newLevel = 1 + Math.floor(game.wordsForged / WORDS_PER_LEVEL);
  if (newLevel > game.level) {
    game.level = newLevel;
    game.heat = Math.min(HEAT_MAX, game.heat + LEVEL_STOKE);
    floater(game, `LEVEL ${newLevel} — the fire hungers!`, 'level', 640, 154);
  }
  return { ok: true, word, points, ordersFilled: filled.length };
}

export function shuffleRack(game) {
  if (game.screen !== SCREEN_PLAY) return false;
  clearWord(game);
  game.heat = Math.max(1, game.heat - SHUFFLE_COST);
  shuffleInPlace(game.rng, game.rack);
  say(game, `Rack shuffled (−${SHUFFLE_COST} fire).`, 'info');
  return true;
}

export function scrapRack(game) {
  if (game.screen !== SCREEN_PLAY) return false;
  clearWord(game);
  game.heat = Math.max(1, game.heat - SCRAP_COST);
  game.rack = dealRack(game.rng, game.bag);
  say(game, `Rack melted down and re-dealt (−${SCRAP_COST} fire).`, 'info');
  return true;
}

// Advance the clock. The fire cools; floaters rise and fade; when the
// fire dies the run ends and the best score is banked.
export function stepGame(game, dt) {
  game.time += dt;
  if (game.message) {
    game.message.t += dt;
    if (game.message.t > 3.4) game.message = null;
  }
  game.shake = Math.max(0, game.shake - dt);
  for (const f of game.floaters) f.t += dt;
  game.floaters = game.floaters.filter((f) => f.t < 1.6);
  if (game.screen !== SCREEN_PLAY) return;
  const cool = COOL_PER_SEC * (1 + COOL_LEVEL_GROWTH * (game.level - 1));
  game.heat -= cool * dt;
  if (game.heat <= 0) {
    game.heat = 0;
    game.screen = SCREEN_OVER;
    game.overAt = game.time;
    game.best = Math.max(game.best, game.score);
    clearWord(game);
  }
}
