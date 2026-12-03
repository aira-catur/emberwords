// render.js — everything Emberwords draws, on one 1280x720 canvas. The
// fire is the centrepiece: a stone hearth on the left whose flames stand
// as tall as the heat the player has left, so the clock is something you
// see, not a number you read. All layout constants live here; input.js
// imports tileRect/buttonRect so clicks land exactly on what is drawn.
import { VIEW_W, VIEW_H, STOKE_BASE, STOKE_PER_LETTER, GOLDEN_STOKE, ORDER_POINTS, streakMultiplier } from './config.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER, currentWord, currentTiles, previewPoints } from './forge.js';
import { isMuted } from './audio.js';

const TILE_W = 76;
const TILE_H = 92;
const RACK_Y = 478;
const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = 'Verdana, Geneva, sans-serif';

export function tileRect(i) {
  const total = 8 * TILE_W + 7 * 10;
  return { x: (VIEW_W - total) / 2 + i * (TILE_W + 10), y: RACK_Y, w: TILE_W, h: TILE_H };
}

export function buttonRect(name) {
  if (name === 'forge') return { x: 440, y: 600, w: 400, h: 58 };
  if (name === 'shuffle') return { x: 250, y: 600, w: 170, h: 58 };
  if (name === 'scrap') return { x: 860, y: 600, w: 170, h: 58 };
  if (name === 'mute') return { x: 1206, y: 10, w: 58, h: 44 };
  return { x: 0, y: 0, w: 0, h: 0 };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, color, align = 'center') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function wrap(ctx, str, maxWidth) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const trial = line ? line + ' ' + w : w;
    if (ctx.measureText(trial).width > maxWidth && line) { lines.push(line); line = w; }
    else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

// --- shared scenery -------------------------------------------------------

function drawBackground(ctx, game) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#241209');
  grad.addColorStop(0.55, '#170b06');
  grad.addColorStop(1, '#0d0603');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // brick courses, barely lit
  ctx.fillStyle = 'rgba(255,150,60,0.045)';
  for (let row = 0; row < 12; row += 1) {
    const y = row * 62 + 8;
    const off = row % 2 ? 46 : 0;
    for (let col = 0; col < 15; col += 1) ctx.fillRect(col * 92 + off, y, 84, 52);
  }
  // drifting embers, deterministic in game.time
  ctx.fillStyle = 'rgba(255,170,60,0.5)';
  for (let i = 0; i < 26; i += 1) {
    const speed = 12 + (i % 5) * 5;
    const x = ((i * 173 + game.time * speed * 0.4) % VIEW_W);
    const y = VIEW_H - ((game.time * speed + i * 61) % (VIEW_H + 40)) + 20;
    ctx.globalAlpha = 0.16 + 0.2 * Math.abs(Math.sin(game.time * 2 + i));
    ctx.fillRect(x, y, 3, 3);
  }
  ctx.globalAlpha = 1;
  // danger pulse when the fire is nearly out
  if (game.screen === SCREEN_PLAY && game.heat < 25) {
    const a = 0.1 + 0.08 * Math.sin(game.time * 6);
    ctx.strokeStyle = `rgba(255,60,30,${a + 0.12})`;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, VIEW_W - 10, VIEW_H - 10);
  }
}

function drawFlames(ctx, cx, baseY, width, heat, time) {
  const n = 9;
  const lit = heat / 100;
  for (let layer = 0; layer < 3; layer += 1) {
    const colors = ['rgba(226,88,34,0.85)', 'rgba(240,127,19,0.9)', 'rgba(255,201,60,0.95)'];
    const heights = [150, 108, 66];
    ctx.fillStyle = colors[layer];
    for (let i = 0; i < n; i += 1) {
      const fx = cx - width / 2 + (i + 0.5) * (width / n);
      const flick = 0.78 + 0.22 * Math.sin(time * 11 + i * 1.7 + layer * 2.1);
      const h = heights[layer] * (0.10 + 0.90 * lit) * flick;
      const w = (width / n) * (1.15 - layer * 0.22);
      ctx.beginPath();
      ctx.moveTo(fx - w / 2, baseY);
      ctx.quadraticCurveTo(fx - w / 2, baseY - h * 0.6, fx, baseY - h);
      ctx.quadraticCurveTo(fx + w / 2, baseY - h * 0.6, fx + w / 2, baseY);
      ctx.closePath();
      ctx.fill();
    }
  }
  if (lit > 0.04) {
    ctx.fillStyle = 'rgba(255,243,176,0.9)';
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 8, width * 0.3 * lit + 8, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTile(ctx, tile, x, y, w, h, opts = {}) {
  const { dim = false, big = false } = opts;
  let face;
  if (tile.wild) face = '#43302a';
  else if (tile.golden) face = '#f7c948';
  else face = '#e9d8b4';
  ctx.save();
  if (dim) ctx.globalAlpha = 0.35;
  rr(ctx, x, y, w, h, 10);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  if (tile.wild) { grad.addColorStop(0, '#5a3d2c'); grad.addColorStop(1, '#2e1d16'); }
  else if (tile.golden) { grad.addColorStop(0, '#ffe066'); grad.addColorStop(1, '#e8a91c'); }
  else { grad.addColorStop(0, '#f4e7c8'); grad.addColorStop(1, '#d9c08f'); }
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = tile.wild ? '#ff8c42' : 'rgba(90,55,20,0.55)';
  ctx.stroke();
  const letter = tile.wild ? (tile.as || '✦') : tile.letter;
  const mainColor = tile.wild ? '#ffb066' : '#3a2410';
  text(ctx, letter, x + w / 2, y + h / 2 - 4, `bold ${big ? 44 : 40}px ${SERIF}`, mainColor);
  if (tile.golden) text(ctx, '★', x + 13, y + 14, `bold 15px ${SANS}`, '#8a5a00');
  if (tile.wild) text(ctx, 'any', x + w - 16, y + h - 12, `bold 10px ${SANS}`, '#ffb066');
  else text(ctx, String(tile.value * (tile.golden ? 2 : 1)), x + w - 12, y + h - 13, `bold ${big ? 16 : 14}px ${SANS}`, tile.golden ? '#8a5a00' : 'rgba(58,36,16,0.75)');
  ctx.restore();
}

// --- title screen ---------------------------------------------------------

const HOW_TO = [
  'Click tiles or type letters to build a word of 3 or more letters.',
  'Press ENTER — or hit FORGE IT — to strike it on the anvil.',
  'Real dictionary words score points and stoke the fire.',
  'THE TWIST: the fire is your clock. It cools every second —',
  'when it dies, the run ends. Every word you forge feeds it.',
  'Golden tiles ★ are worth double and burn longer.',
  'Ember tiles ✦ become any letter: add one, then type its letter.',
  'Fill the customer ORDERS on the board for bonus points and coal.',
  'Valid words in a row build a STREAK that multiplies your score.',
];

function drawTitle(ctx, game) {
  // a low hearth strip along the bottom edge, behind the text
  drawFlames(ctx, 640, 724, 1150, 42, game.time);
  text(ctx, 'EMBERWORDS', 640, 108, `bold 96px ${SERIF}`, '#ffb347');
  text(ctx, 'T H E   L E T T E R   F O R G E', 640, 168, `bold 25px ${SANS}`, '#e8d5ae');
  text(ctx, 'Forge words from letter tiles. Every word feeds the fire — when the fire dies, the run ends.', 640, 208, `19px ${SANS}`, '#cbb28a');
  // how-to panel
  rr(ctx, 250, 238, 780, 322, 16);
  ctx.fillStyle = 'rgba(20,10,5,0.82)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,179,71,0.6)';
  ctx.stroke();
  text(ctx, 'HOW TO PLAY', 640, 272, `bold 26px ${SANS}`, '#ffb347');
  ctx.font = `18px ${SANS}`;
  ctx.fillStyle = '#efe3c8';
  ctx.textAlign = 'left';
  HOW_TO.forEach((line, i) => {
    ctx.fillText(line, 292, 312 + i * 27);
  });
  ctx.textAlign = 'center';
  text(ctx, 'CONTROLS:  mouse + keyboard  ·  ENTER forge  ·  BACKSPACE undo  ·  ESC clear  ·  M mute', 640, 590, `bold 16px ${SANS}`, '#cbb28a');
  const pulse = 0.75 + 0.25 * Math.sin(game.time * 3.2);
  ctx.globalAlpha = pulse;
  text(ctx, 'CLICK OR PRESS ENTER TO LIGHT THE FORGE', 640, 632, `bold 24px ${SANS}`, '#ffd166');
  ctx.globalAlpha = 1;
  if (game.best > 0) text(ctx, `BEST SCORE: ${game.best}`, 640, 668, `bold 17px ${SANS}`, '#e8d5ae');
}

// --- play screen ----------------------------------------------------------

function drawTopBar(ctx, game) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 0, VIEW_W, 62);
  text(ctx, 'EMBERWORDS', 130, 32, `bold 24px ${SERIF}`, '#ffb347');
  text(ctx, `SCORE  ${game.score}`, 640, 32, `bold 30px ${SANS}`, '#ffffff');
  const mult = streakMultiplier(game.streak);
  const streakText = game.streak >= 1 ? `STREAK ${game.streak} · x${mult}` : 'STREAK 0 · x1';
  text(ctx, streakText, 905, 32, `bold 19px ${SANS}`, game.streak >= 2 ? '#ffd166' : '#9c8a6d');
  text(ctx, `LV ${game.level}`, 1015, 32, `bold 19px ${SANS}`, '#e8d5ae');
  text(ctx, `BEST ${Math.max(game.best, game.score)}`, 1115, 32, `bold 19px ${SANS}`, '#9c8a6d');
  const m = buttonRect('mute');
  rr(ctx, m.x, m.y, m.w, m.h, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fill();
  text(ctx, isMuted() ? '✕♪' : '♪', m.x + m.w / 2, m.y + m.h / 2 + 1, `bold 19px ${SANS}`, '#e8d5ae');
}

function drawForgePanel(ctx, game) {
  rr(ctx, 24, 84, 276, 556, 14);
  ctx.fillStyle = 'rgba(16,8,4,0.85)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,179,71,0.35)';
  ctx.stroke();
  // stone hearth: an arch with the flames inside
  ctx.fillStyle = '#2c2019';
  rr(ctx, 52, 120, 220, 240, 18);
  ctx.fill();
  ctx.fillStyle = '#120a06';
  rr(ctx, 66, 134, 192, 212, 14);
  ctx.fill();
  drawFlames(ctx, 162, 330, 170, game.heat, game.time);
  // coal bed
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(66, 330, 192, 16);
  ctx.fillStyle = '#ff7b33';
  for (let i = 0; i < 7; i += 1) {
    ctx.globalAlpha = 0.35 + 0.3 * Math.abs(Math.sin(game.time * 2.4 + i * 1.3));
    ctx.beginPath();
    ctx.ellipse(84 + i * 26, 338, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // fire meter
  text(ctx, 'FORGE FIRE', 162, 386, `bold 16px ${SANS}`, '#e8d5ae');
  rr(ctx, 44, 402, 236, 24, 8);
  ctx.fillStyle = '#241611';
  ctx.fill();
  const w = Math.max(0, 232 * (game.heat / 100));
  if (w > 2) {
    const grad = ctx.createLinearGradient(46, 0, 278, 0);
    grad.addColorStop(0, '#e25822');
    grad.addColorStop(0.6, '#f07f13');
    grad.addColorStop(1, '#ffc93c');
    rr(ctx, 46, 404, w, 20, 6);
    ctx.fillStyle = grad;
    ctx.fill();
  }
  text(ctx, `${Math.round(game.heat)}%`, 162, 415, `bold 15px ${SANS}`, '#ffffff');
  if (game.heat < 25 && game.screen === SCREEN_PLAY) {
    const a = 0.6 + 0.4 * Math.sin(game.time * 7);
    ctx.globalAlpha = a;
    text(ctx, 'THE FIRE IS DYING!', 162, 452, `bold 17px ${SANS}`, '#ff5a3c');
    ctx.globalAlpha = 1;
  }
  text(ctx, `WORDS FORGED: ${game.wordsForged}`, 162, 500, `bold 16px ${SANS}`, '#e8d5ae');
  if (game.bestWord) {
    text(ctx, 'BEST WORD', 162, 544, `bold 14px ${SANS}`, '#9c8a6d');
    text(ctx, `${game.bestWord.word.toUpperCase()} · ${game.bestWord.points}`, 162, 572, `bold 21px ${SERIF}`, '#ffd166');
  }
  text(ctx, 'the fire is your clock', 162, 616, `italic 14px ${SERIF}`, '#9c8a6d');
}

function drawOrdersPanel(ctx, game) {
  rr(ctx, 980, 84, 276, 556, 14);
  ctx.fillStyle = 'rgba(16,8,4,0.85)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,179,71,0.35)';
  ctx.stroke();
  text(ctx, 'CUSTOMER ORDERS', 1118, 116, `bold 19px ${SANS}`, '#ffb347');
  game.orders.forEach((order, i) => {
    const y = 140 + i * 118;
    rr(ctx, 998, y, 240, 104, 10);
    ctx.fillStyle = 'rgba(255,190,90,0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,179,71,0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.font = `bold 15px ${SANS}`;
    const lines = wrap(ctx, order.text, 208).slice(0, 3);
    lines.forEach((line, j) => text(ctx, line, 1118, y + 28 + j * 21, `bold 15px ${SANS}`, '#efe3c8'));
    text(ctx, `reward: +${ORDER_POINTS} pts and coal for the fire`, 1118, y + 28 + lines.length * 21 + 8, `12px ${SANS}`, '#9c8a6d');
  });
  const ly = 396;
  text(ctx, 'LAST FORGED', 1118, ly, `bold 14px ${SANS}`, '#9c8a6d');
  if (game.lastWord) {
    text(ctx, `${game.lastWord.word.toUpperCase()}  +${game.lastWord.points}`, 1118, ly + 28, `bold 20px ${SERIF}`, '#ffd166');
  } else {
    text(ctx, '— nothing yet —', 1118, ly + 28, `15px ${SANS}`, '#9c8a6d');
  }
  text(ctx, 'TILE GUIDE', 1118, 486, `bold 14px ${SANS}`, '#9c8a6d');
  text(ctx, '★ golden: double value, extra fire', 1118, 514, `14px ${SANS}`, '#efe3c8');
  text(ctx, '✦ ember: any letter — add it,', 1118, 540, `14px ${SANS}`, '#efe3c8');
  text(ctx, 'then type the letter it becomes', 1118, 562, `14px ${SANS}`, '#efe3c8');
  text(ctx, 'click the word to clear it', 1118, 606, `italic 13px ${SERIF}`, '#9c8a6d');
}

function drawPlay(ctx, game) {
  drawTopBar(ctx, game);
  drawForgePanel(ctx, game);
  drawOrdersPanel(ctx, game);
  // feedback line
  if (game.message) {
    const colors = { good: '#8ee08a', bad: '#ff7a5c', info: '#e8d5ae' };
    text(ctx, game.message.text, 640, 116, `bold 18px ${SANS}`, colors[game.message.kind] || '#e8d5ae');
  }
  // the word on the anvil
  const tiles = currentTiles(game);
  const word = currentWord(game);
  text(ctx, 'ON THE ANVIL', 640, 168, `bold 15px ${SANS}`, '#9c8a6d');
  if (tiles.length === 0) {
    text(ctx, 'build a word from your tiles…', 640, 300, `italic 24px ${SERIF}`, 'rgba(232,213,174,0.4)');
  } else {
    const tw = 64;
    const gap = 8;
    const total = tiles.length * tw + (tiles.length - 1) * gap;
    tiles.forEach((tile, i) => {
      drawTile(ctx, tile, 640 - total / 2 + i * (tw + gap), 252, tw, 84, { big: true });
    });
    if (word.length >= 1) {
      const pts = previewPoints(game);
      const stoke = Math.round(STOKE_BASE + STOKE_PER_LETTER * tiles.length + (tiles.some((t) => t.golden) ? GOLDEN_STOKE : 0));
      text(ctx, `${word.toUpperCase()} — ${pts} pts if forged · stokes the fire +${stoke}`, 640, 372, `bold 18px ${SANS}`, '#ffd166');
    }
  }
  // rack
  text(ctx, 'YOUR TILE RACK — click tiles or type letters', 640, 452, `bold 14px ${SANS}`, '#9c8a6d');
  const shakeX = game.shake > 0 ? Math.sin(game.time * 55) * 7 * game.shake : 0;
  game.rack.forEach((tile, i) => {
    if (!tile) return;
    const r = tileRect(i);
    drawTile(ctx, tile, r.x + shakeX, r.y, r.w, r.h, { dim: game.current.includes(tile.id) });
  });
  // buttons
  const drawButton = (name, label, fill, fg) => {
    const r = buttonRect(name);
    rr(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.stroke();
    text(ctx, label, r.x + r.w / 2, r.y + r.h / 2 + 1, `bold 19px ${SANS}`, fg);
  };
  drawButton('shuffle', 'SHUFFLE −3', '#3a2a1c', '#e8d5ae');
  drawButton('forge', '⚒  FORGE IT  (ENTER)', '#e25822', '#ffffff');
  drawButton('scrap', 'SCRAP −6', '#3a2a1c', '#e8d5ae');
  // floaters (staggered so simultaneous ones never print over each other)
  game.floaters.forEach((f, i) => {
    const a = Math.max(0, 1 - f.t / 1.6);
    ctx.globalAlpha = a;
    const colors = { score: '#ffd166', order: '#8ee08a', level: '#ffb347' };
    text(ctx, f.text, f.x, f.y - f.t * 46 + i * 38, `bold 30px ${SANS}`, colors[f.kind] || '#ffd166');
  });
  ctx.globalAlpha = 1;
}

// --- game over ------------------------------------------------------------

function drawOver(ctx, game) {
  drawForgePanel(ctx, { ...game, screen: SCREEN_OVER });
  ctx.fillStyle = 'rgba(5,2,1,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'THE FIRE WENT OUT', 640, 130, `bold 64px ${SERIF}`, '#ff7a5c');
  rr(ctx, 390, 180, 500, 330, 16);
  ctx.fillStyle = 'rgba(20,10,5,0.92)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,179,71,0.6)';
  ctx.stroke();
  const rows = [
    ['FINAL SCORE', String(game.score)],
    ['WORDS FORGED', String(game.wordsForged)],
    ['BEST WORD', game.bestWord ? `${game.bestWord.word.toUpperCase()} · ${game.bestWord.points} pts` : '—'],
    ['LONGEST STREAK', `${game.bestStreak} in a row`],
    ['LEVEL REACHED', String(game.level)],
    ['BEST SCORE', String(game.best)],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 430, 232 + i * 46, `bold 16px ${SANS}`, '#9c8a6d', 'left');
    text(ctx, v, 850, 232 + i * 46, `bold 21px ${SANS}`, '#efe3c8', 'right');
  });
  if (game.score > 0 && game.score >= game.best) {
    text(ctx, 'A NEW BEST!', 640, 540, `bold 22px ${SANS}`, '#ffd166');
  }
  const pulse = 0.75 + 0.25 * Math.sin(game.time * 3.2);
  ctx.globalAlpha = pulse;
  text(ctx, 'CLICK OR PRESS ENTER TO LIGHT THE FORGE AGAIN', 640, 592, `bold 22px ${SANS}`, '#ffd166');
  ctx.globalAlpha = 1;
  text(ctx, 'Every run starts with a fresh rack and a full fire. How long can you keep it burning?', 640, 648, `italic 16px ${SERIF}`, '#cbb28a');
}

// --- entry point ----------------------------------------------------------

export function render(ctx, game) {
  drawBackground(ctx, game);
  if (game.screen === SCREEN_TITLE) drawTitle(ctx, game);
  else if (game.screen === SCREEN_PLAY) drawPlay(ctx, game);
  else if (game.screen === SCREEN_OVER) drawOver(ctx, game);
}
