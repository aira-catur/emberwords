// config.js — every tuning number of Emberwords in one place: the letter
// table (face value + how many of each tile go into the bag), the fire
// economy (how fast the forge cools, how much a word stokes it) and the
// scoring curve. No logic lives here; forge.js reads these numbers.
export const VIEW_W = 1280;
export const VIEW_H = 720;

// letter: [face value, copies in the 98-tile bag]
export const LETTERS = {
  A: [1, 9], B: [4, 2], C: [4, 2], D: [2, 4], E: [1, 12], F: [5, 2],
  G: [3, 3], H: [5, 2], I: [1, 9], J: [6, 1], K: [5, 1], L: [2, 4],
  M: [4, 2], N: [2, 6], O: [1, 8], P: [4, 2], Q: [6, 1], R: [2, 6],
  S: [2, 4], T: [2, 6], U: [2, 4], V: [5, 2], W: [5, 2], X: [6, 1],
  Y: [5, 2], Z: [6, 1],
};
export const VOWELS = 'AEIOU';

export const RACK_SIZE = 8;
export const MIN_WORD = 3;
export const GOLDEN_CHANCE = 0.07; // a drawn tile turns golden (burns longer)
export const WILD_CHANCE = 0.05;    // a drawn tile becomes a wild ember

// The fire is the clock. Heat runs 0..100.
export const HEAT_START = 78;
export const HEAT_MAX = 100;
export const COOL_PER_SEC = 100 / 75;        // an untouched fire dies in ~75 s
export const COOL_LEVEL_GROWTH = 0.16;       // each level cools this much faster
export const STOKE_PER_LETTER = 2.2;         // heat a forged word feeds back
export const STOKE_BASE = 4;
export const GOLDEN_STOKE = 10;              // extra heat when a word uses gold
export const ORDER_STOKE = 14;               // heat for filling a customer order
export const LEVEL_STOKE = 10;               // heat bonus when the level rises
export const REJECT_HEAT = 2;                // a rejected word makes it sputter
export const SHUFFLE_COST = 3;               // heat to shuffle the rack
export const SCRAP_COST = 6;                 // heat to melt the whole rack down
export const WORDS_PER_LEVEL = 6;

// Scoring: face values, a length bonus, then the streak multiplier.
export function lengthBonus(len) {
  return len <= 4 ? 0 : (len - 4) * 3;
}
export function streakMultiplier(streak) {
  return 1 + 0.5 * Math.min(streak, 6); // x1 .. x4
}
export const ORDER_POINTS = 40;
