// The deterministic scenes behind ?shot=start|play|solved|end. Each one plays the real
// rules forward from a fresh evening with a fixed clock, so the same query always renders
// the same frame — no randomness, no waiting, no animation mid-frame.

import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE, newGameState } from './state.js';
import { inspectHotspot, useItemOn } from './world.js';

/** The frozen clock every screenshot uses, so flames and waves never move between runs. */
const SHOT_TIME = 12;

/**
 * Set `state` to the named scene and return the screen to draw. Unknown names are the
 * title scene. The play scene talks to Bram, so the cover shows a dialogue line; the
 * solved scene opens the chest and oils the lamp; the end scene lights it.
 */
export function stageShot(name, state) {
  const fresh = newGameState();
  fresh.time = SHOT_TIME;
  if (name === 'play') {
    fresh.screen = SCREEN_PLAY;
    inspectHotspot(fresh, 'bram');
    Object.assign(state, fresh);
    return SCREEN_PLAY;
  }
  if (name === 'solved') {
    fresh.screen = SCREEN_PLAY;
    useItemOn(fresh, 'key', 'chest');
    useItemOn(fresh, 'oil', 'lantern');
    inspectHotspot(fresh, 'lantern');
    Object.assign(state, fresh);
    return SCREEN_PLAY;
  }
  if (name === 'end') {
    fresh.screen = SCREEN_END;
    useItemOn(fresh, 'key', 'chest');
    useItemOn(fresh, 'oil', 'lantern');
    useItemOn(fresh, 'flint', 'lantern');
    // The victory frame speaks for itself: no leftover toast over the pocket.
    fresh.toast = '';
    Object.assign(state, fresh);
    return SCREEN_END;
  }
  fresh.screen = SCREEN_TITLE;
  Object.assign(state, fresh);
  return SCREEN_TITLE;
}
