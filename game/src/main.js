// Boot: read ?shot= for a deterministic screenshot scene, wire input, and run the frame
// loop. The loop is a plain requestAnimationFrame with a fixed clock step for the live
// game; screenshot scenes freeze the clock, so their frame never moves.

import { FIELD } from './config.js';
import { newGameState } from './state.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

let state = newGameState();
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot !== null) {
  state.screen = stageShot(shot, state);
} else {
  state.screen = 'title';
}

attachInput(canvas, () => state, (next) => { state = next; });

function resize() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
}

window.addEventListener('resize', resize);
resize();

let last = performance.now();

/** One frame: advance the live clock (never in a shot scene) and draw. */
function frame(now) {
  const delta = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (shot === null) state.time += delta;
  render(ctx, state, canvas.width, canvas.height);
  if (status !== null) status.textContent = `${state.speaker}: ${state.line}`;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
