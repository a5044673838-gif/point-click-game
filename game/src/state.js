// The game's state: one plain object, created fresh by newGameState and mutated only by
// world.js. Nothing here draws or listens; it only holds what is true about the evening.

import { ITEMS } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

/** A fresh evening: Mira has the key and the oil, the lamp is dark, Bram is waiting. */
export function newGameState() {
  return {
    screen: SCREEN_PLAY,
    seed: 20261206,
    time: 0,
    // What Bram remembers. He greets you differently once you have met, opened the
    // chest, or lit the lamp — he never forgets a thing you did.
    metBram: false,
    chestOpened: false,
    lanternOiled: false,
    lanternLit: false,
    // The pocket: two objects at the start, the flint striker joins them later.
    inventory: [ITEMS.key.id, ITEMS.oil.id],
    selectedItem: null,
    selectedHotspot: null,
    inventoryOpen: true,
    // The line shown in the dialogue box, and who says it.
    speaker: 'Mira',
    line: 'The lamp is out, the storm is coming, and the ships are out there. I have to light it tonight.',
    // A short-lived toast for item-use feedback, drawn above the inventory.
    toast: '',
    toastUntil: 0,
    // How many puzzles the player has solved (chest, oiling, lighting).
    solvedCount: 0,
    moves: 0,
  };
}

/** Does the pocket hold this item? */
export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

/** Add an item to the pocket, if it is not already there. */
export function giveItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
}

/** Take an item out of the pocket. */
export function takeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

/** Say a line in the dialogue box. */
export function say(state, speaker, line) {
  state.speaker = speaker;
  state.line = line;
}

/** Flash a short note above the inventory strip. */
export function toast(state, text) {
  state.toast = text;
  state.toastUntil = state.time + 2.5;
}
