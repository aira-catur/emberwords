// main.js — boots Emberwords: canvas, the game loop, input wiring, the
// saved best score, and the staged screenshot mode (?shot=...&seed=...)
// the entry's screenshots are taken with. All rules live in forge.js;
// this file only connects the game to the page.
import { createGame, stepGame, SCREEN_OVER } from './forge.js';
import { createRandom } from './random.js';
import { render } from './render.js';
import { handleKey, handleClick } from './input.js';
import { stageScene } from './shots.js';
import { VIEW_W, VIEW_H } from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function loadBest() {
  try {
    const n = Number(localStorage.getItem('emberwords-best'));
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  } catch { return 0; }
}
function saveBest(n) {
  try { localStorage.setItem('emberwords-best', String(n)); } catch { /* private mode */ }
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;

let game;
if (shot) {
  game = stageScene(shot, seed);
} else {
  game = createGame(createRandom((Date.now() % 2147483647) || 1));
  game.best = loadBest();
}

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

let lastScreen = game.screen;
function announce() {
  if (!status) return;
  if (game.screen !== lastScreen || game.message) {
    lastScreen = game.screen;
    status.textContent = game.message ? game.message.text
      : game.screen === SCREEN_OVER ? `Game over. Final score ${game.score}.`
      : game.screen === 'play' ? `Score ${game.score}. Fire at ${Math.round(game.heat)} percent.`
      : 'Emberwords. Press Enter to play.';
  }
}

if (shot) {
  // A still tableau: render the staged scene and hold it for the camera.
  render(ctx, game);
  window.__EMBER_READY = true;
} else {
  let last = performance.now();
  let wasOver = false;
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    stepGame(game, dt);
    if (game.screen === SCREEN_OVER && !wasOver) {
      wasOver = true;
      saveBest(game.best);
    }
    if (game.screen !== SCREEN_OVER) wasOver = false;
    render(ctx, game);
    announce();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Backspace' || ev.key === ' ') ev.preventDefault();
    if (ev.repeat) return;
    handleKey(game, ev.key);
    announce();
  });
  canvas.addEventListener('click', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * (VIEW_W / rect.width);
    const y = (ev.clientY - rect.top) * (VIEW_H / rect.height);
    handleClick(game, x, y);
    announce();
  });
}
