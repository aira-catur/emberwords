// rack.js — the tile rack: drawing tiles from the letter bag, and the
// fairness guarantee behind every rack Emberwords deals. A fresh rack is
// only accepted when the dictionary can build at least one 4+ letter word
// (or two 3-letter words) from its letters, counting a wild ember as any
// letter — so the player is never handed a dead rack. forge.js owns the
// game rules; this file owns only tiles.
import { LETTERS, RACK_SIZE, GOLDEN_CHANCE, WILD_CHANCE } from './config.js';
import { randInt } from './random.js';
import { DICTIONARY } from './words.js';

let nextTileId = 1;

function makeTile(letter, rng) {
  const roll = rng();
  const tile = {
    id: nextTileId,
    letter,
    value: LETTERS[letter][0],
    golden: false,
    wild: false,
    as: null, // the letter a wild ember stands for, once the player picks it
    born: 0,  // animation clock, set by the renderer
  };
  nextTileId += 1;
  if (roll < WILD_CHANCE) tile.wild = true;
  else if (roll < WILD_CHANCE + GOLDEN_CHANCE) tile.golden = true;
  return tile;
}

export function buildBag() {
  const bag = [];
  for (const [letter, [, copies]] of Object.entries(LETTERS)) {
    for (let i = 0; i < copies; i += 1) bag.push(letter);
  }
  return bag;
}

export function drawTile(rng, bag) {
  return makeTile(bag[randInt(rng, bag.length)], rng);
}

// Can `word` be spelled from these tiles? Wild embers cover any one letter.
export function canSpell(tiles, word) {
  const pool = new Map();
  let wilds = 0;
  for (const t of tiles) {
    if (t.wild) wilds += 1;
    else pool.set(t.letter, (pool.get(t.letter) || 0) + 1);
  }
  for (const ch of word.toUpperCase()) {
    const n = pool.get(ch) || 0;
    if (n > 0) pool.set(ch, n - 1);
    else if (wilds > 0) wilds -= 1;
    else return false;
  }
  return true;
}

// The rack fairness test described above.
export function rackHasPlay(tiles) {
  let shortWords = 0;
  for (const word of DICTIONARY) {
    if (word.length > tiles.length) continue;
    if (!canSpell(tiles, word)) continue;
    if (word.length >= 4) return true;
    shortWords += 1;
    if (shortWords >= 2) return true;
  }
  return false;
}

// Last-resort fairness: deal the letters of a real 5-letter word into the
// rack's plain slots. Used only when honest draws keep failing the test
// (a vowel flood can do it), so the guarantee is absolute, not statistical.
const FIVE_LETTER = [...DICTIONARY].filter((w) => w.length === 5);
function forcePlay(rng, rack) {
  const word = FIVE_LETTER[randInt(rng, FIVE_LETTER.length)].toUpperCase();
  let i = 0;
  for (let s = 0; s < rack.length && i < word.length; s += 1) {
    if (rack[s] && !rack[s].wild) {
      rack[s] = makeTile(word[i], rng);
      rack[s].wild = false;
      i += 1;
    }
  }
}

// Deal a full rack that passes the fairness test. The redraw loop almost
// always accepts the first deal (the bag is vowel-rich); the attempt cap
// plus forcePlay keep the promise on pathological seeds.
export function dealRack(rng, bag) {
  let rack = [];
  for (let attempt = 0; attempt < 24; attempt += 1) {
    rack = [];
    for (let i = 0; i < RACK_SIZE; i += 1) rack.push(drawTile(rng, bag));
    if (rack.filter((t) => t.wild).length > 1) continue; // at most one ember
    if (rackHasPlay(rack)) return rack;
  }
  forcePlay(rng, rack);
  return rack;
}

// Refill spent slots after a word is forged, then re-check fairness: swap
// plain tiles for fresh draws while the rack is dead, with forcePlay as
// the backstop (same reasoning as dealRack).
export function refillRack(rng, bag, rack) {
  for (let i = 0; i < rack.length; i += 1) {
    if (rack[i] === null) rack[i] = drawTile(rng, bag);
  }
  let guard = 0;
  while (!rackHasPlay(rack) && guard < 24) {
    guard += 1;
    const plain = rack.map((t, i) => (t && !t.wild ? i : -1)).filter((i) => i >= 0);
    if (plain.length === 0) break;
    rack[plain[randInt(rng, plain.length)]] = drawTile(rng, bag);
  }
  if (!rackHasPlay(rack)) forcePlay(rng, rack);
  return rack;
}
