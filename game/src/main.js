import { World } from './world.js';
import { InputManager } from './input.js';
import { renderGame } from './render.js';
import { audio } from './audio.js';
import { applyShot, SHOT_NAMES } from './shots.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const urlParams = new URLSearchParams(window.location.search);
const shotName = urlParams.get('shot');
const seed = parseInt(urlParams.get('seed') || '1', 10);

const game = new World(seed);
const input = new InputManager(canvas);

if (shotName && SHOT_NAMES.includes(shotName)) {
  applyShot(game, shotName, seed);
  renderGame(ctx, game, seed);
} else {
  let lastTime = performance.now();

  function gameLoop(currentTime) {
    const dt = Math.min(0.1, (currentTime - lastTime) / 1000);
    lastTime = currentTime;

    game.step(dt, input, audio);
    renderGame(ctx, game, seed);
    input.clearFrame();

    requestAnimationFrame(gameLoop);
  }

  requestAnimationFrame(gameLoop);
}
