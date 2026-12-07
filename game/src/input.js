// Mouse and keyboard: every way to play. Clicking a hotspot with an item in hand uses
// the item on it; clicking it empty-handed looks at it (or talks to Bram). Keys 1/2/3 do
// the same as clicking, I opens and closes the pocket, H asks Mira for a hint, R restarts.

import { FIELD, HOTSPOTS, INVENTORY } from './config.js';
import { newGameState, say } from './state.js';
import { inspectHotspot, useItemOn, hintLine } from './world.js';
import { sfx } from './audio.js';

/** Convert a client-space pointer event to logical scene coordinates. */
function toLogical(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
  const ox = (rect.width - FIELD.width * scale) / 2;
  const oy = (rect.height - FIELD.height * scale) / 2;
  return {
    x: (event.clientX - rect.left - ox) / scale,
    y: (event.clientY - rect.top - oy) / scale,
  };
}

/** Which hotspot, if any, holds this logical point. */
function hotspotAt(point) {
  return HOTSPOTS.find((spot) => point.x >= spot.x && point.x <= spot.x + spot.w && point.y >= spot.y && point.y <= spot.y + spot.h) ?? null;
}

/** Which pocket slot, if any, holds this logical point. */
function itemAt(state, point) {
  if (!state.inventoryOpen) return null;
  const inv = INVENTORY;
  for (let index = 0; index < state.inventory.length; index += 1) {
    const sx = inv.x + 12 + index * (inv.slot + inv.gap);
    const sy = inv.y + 22;
    if (point.x >= sx && point.x <= sx + inv.slot && point.y >= sy && point.y <= sy + inv.slot) {
      return state.inventory[index];
    }
  }
  return null;
}

/** Act on a hotspot: use the held item, or look at it. */
function actOnHotspot(state, hotspotId) {
  if (state.selectedItem !== null) {
    const itemId = state.selectedItem;
    const solved = useItemOn(state, itemId, hotspotId);
    state.selectedItem = null;
    if (state.lanternLit) sfx.win();
    else if (solved) sfx.success();
    else sfx.wrong();
    return;
  }
  inspectHotspot(state, hotspotId);
  sfx.select();
}

/** Wire mouse and keyboard onto the canvas. Returns a function that reads the state. */
export function attachInput(canvas, getState, setState) {
  canvas.addEventListener('pointermove', (event) => {
    const state = getState();
    const point = toLogical(event, canvas);
    const spot = state.screen === 'play' ? hotspotAt(point) : null;
    const item = state.screen === 'play' ? itemAt(state, point) : null;
    canvas.style.cursor = spot !== null || item !== null ? 'pointer' : 'default';
    if (spot !== null) state.hoveredHotspot = spot.id;
  });

  canvas.addEventListener('click', (event) => {
    const state = getState();
    if (state.screen === 'title') {
      state.screen = 'play';
      sfx.click();
      return;
    }
    if (state.screen === 'end') return;
    const point = toLogical(event, canvas);
    const item = itemAt(state, point);
    if (item !== null) {
      state.selectedItem = state.selectedItem === item ? null : item;
      sfx.select();
      return;
    }
    const spot = hotspotAt(point);
    if (spot !== null) actOnHotspot(state, spot.id);
  });

  window.addEventListener('keydown', (event) => {
    const state = getState();
    if (event.key === 'r' || event.key === 'R') {
      const fresh = newGameState();
      fresh.screen = 'play';
      setState(fresh);
      sfx.click();
      return;
    }
    if (state.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
      state.screen = 'play';
      sfx.click();
      return;
    }
    if (state.screen !== 'play') return;
    if (event.key === 'i' || event.key === 'I') {
      state.inventoryOpen = !state.inventoryOpen;
      sfx.click();
      return;
    }
    if (event.key === 'h' || event.key === 'H') {
      say(state, 'Mira', hintLine(state));
      sfx.select();
      return;
    }
    if (event.key === 'Escape') {
      state.selectedItem = null;
      state.selectedHotspot = null;
      return;
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      if (state.inventory.length === 0) return;
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const current = state.inventory.indexOf(state.selectedItem);
      const next = (current + direction + state.inventory.length) % state.inventory.length;
      state.selectedItem = state.inventory[next];
      sfx.select();
      return;
    }
    const spot = HOTSPOTS.find((candidate) => candidate.key === event.key);
    if (spot !== undefined) actOnHotspot(state, spot.id);
  });
}
