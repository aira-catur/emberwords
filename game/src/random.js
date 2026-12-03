// random.js — a tiny seeded random source (mulberry32). The whole game
// draws from one of these, so a seed replays a run exactly: the harness
// and the staged screenshots depend on that.
export function createRandom(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function randInt(rng, n) {
  return Math.floor(rng() * n);
}
export function pick(rng, arr) {
  return arr[randInt(rng, arr.length)];
}
export function shuffleInPlace(rng, arr) {
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = randInt(rng, i + 1);
    const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
  }
  return arr;
}
