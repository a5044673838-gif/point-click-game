// The rules of the evening: what happens when the player uses an item on a hotspot, or
// simply looks at one. The puzzle is one story chain, solved in order: the key opens the
// chest, the chest gives the flint striker, the oil wets the wick, the spark lights it.

import { ITEMS } from './config.js';
import { giveItem, hasItem, say, takeItem, toast } from './state.js';
import { bramGreeting, lookLine, RIGHT_LINES, wrongUseLine } from './dialogue.js';

/** The three right moves, in the order the story wants them. */
const PUZZLE_STEPS = ['openChest', 'oilLamp', 'lightLamp'];

/**
 * Use the selected item on a hotspot. Returns true when the move was a story step, so
 * the caller can play the success sound.
 */
export function useItemOn(state, itemId, hotspotId) {
  state.moves += 1;
  if (hotspotId === 'chest' && itemId === 'key' && !state.chestOpened) {
    state.chestOpened = true;
    state.solvedCount += 1;
    giveItem(state, ITEMS.flint.id);
    say(state, 'Mira', RIGHT_LINES.openChest);
    toast(state, 'Got the Flint Striker!');
    return true;
  }
  if (hotspotId === 'lantern' && itemId === 'oil' && !state.lanternOiled && !state.lanternLit) {
    state.lanternOiled = true;
    state.solvedCount += 1;
    takeItem(state, ITEMS.oil.id);
    say(state, 'Mira', RIGHT_LINES.oilLamp);
    toast(state, 'The lamp is oiled.');
    return true;
  }
  if (hotspotId === 'lantern' && itemId === 'flint' && state.lanternOiled && !state.lanternLit) {
    state.lanternLit = true;
    state.solvedCount += 1;
    say(state, 'Mira', RIGHT_LINES.lightLamp);
    state.screen = 'end';
    return true;
  }
  say(state, 'Mira', wrongUseLine(itemId, hotspotId));
  return false;
}

/** Look at a hotspot, or talk to Bram when the hotspot is him. */
export function inspectHotspot(state, hotspotId) {
  state.moves += 1;
  state.selectedHotspot = hotspotId;
  if (hotspotId === 'bram') {
    say(state, 'Bram', bramGreeting(state));
    state.metBram = true;
    return;
  }
  say(state, 'Mira', lookLine(hotspotId, state));
}

/** Which puzzle step is next, for the hint line. */
export function nextStep(state) {
  if (!state.chestOpened) return 'openChest';
  if (!state.lanternOiled) return 'oilLamp';
  if (!state.lanternLit) return 'lightLamp';
  return null;
}

/** A gentle hint for players who are stuck, in Mira's own voice. */
export function hintLine(state) {
  const step = nextStep(state);
  if (step === 'openChest') return 'Hint: the Brass Key in your pocket opens the Old Sea Chest.';
  if (step === 'oilLamp') return 'Hint: the Oil Flask wets the lamp\'s wick. Use it on the Brass Lantern.';
  if (step === 'lightLamp') return 'Hint: strike the Flint Striker on the oiled lamp.';
  return 'The lamp burns. The evening is won.';
}

/** The solved steps, for the end screen's tally. */
export function solvedSteps(state) {
  return PUZZLE_STEPS.filter((step, index) => index < state.solvedCount);
}

export { hasItem };
