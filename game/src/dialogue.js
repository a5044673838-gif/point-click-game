// Every line anyone says. Bram is the only NPC, and he remembers: each of his greetings
// is chosen from what the player has already done, so a second visit is never the first.

/** Bram's greeting, picked from the flags he remembers. */
export function bramGreeting(state) {
  if (state.lanternLit) {
    return 'Bram: There she burns! I knew the light never left you, Mira. The ships will see her from twenty miles.';
  }
  if (state.chestOpened) {
    return 'Bram: You found the striker, then. Strike it true — one spark is all a lamp like that needs. You always did have steady hands.';
  }
  if (state.metBram) {
    return 'Bram: Back again? The striker is in that chest, love. Your key opens it — you always forget it is in your own pocket.';
  }
  return 'Bram: Evening, Mira. Lamp\'s gone dark, has it? The striker you need is locked in your own sea chest — and the key, as ever, is in your pocket.';
}

/** What Mira says when she looks at a hotspot with nothing in hand. */
export function lookLine(hotspotId, state) {
  if (hotspotId === 'lantern') {
    if (state.lanternLit) return 'Mira: The lamp burns bright. The beam turns slow over the water, like it is saying goodnight to every ship.';
    if (state.lanternOiled) return 'Mira: The lamp is oiled and waiting. One spark and she will burn.';
    return 'Mira: The lamp post. Its glass is cold and dark, and the wick is dry as old rope.';
  }
  if (hotspotId === 'chest') {
    if (state.chestOpened) return 'Mira: The chest stands open. Inside, only dust and the smell of old voyages.';
    return 'Mira: My sea chest. Locked tight — I keep the flint striker in there, and the key is right here in my pocket.';
  }
  return 'Mira: Old Bram, mending his net as always. He has forgotten nothing in forty years at sea.';
}

/** The line for a wrong item on a hotspot: the game answers at once, never with silence. */
export function wrongUseLine(itemId, hotspotId) {
  if (hotspotId === 'lantern' && itemId === 'key') return 'Mira: The key does not fit the lamp. The lamp wants oil and a spark, not a lock.';
  if (hotspotId === 'chest' && itemId === 'oil') return 'Mira: Oil on the lock? No — the chest wants its key, and the lamp wants this oil.';
  if (hotspotId === 'chest' && itemId === 'flint') return 'Mira: Striking sparks at a locked chest will only scare the gulls. The key opens it.';
  if (hotspotId === 'bram') return 'Bram: A kind offer, but keep it, love. What I need is for that lamp to burn.';
  if (hotspotId === 'lantern' && itemId === 'flint') return 'Mira: A spark on a dry wick dies at once. The lamp needs oil first.';
  return 'Mira: That does nothing here.';
}

/** The lines for the three right moves, in story order. */
export const RIGHT_LINES = {
  openChest: 'Mira: The key turns — and there it is, wrapped in oilcloth: the flint striker. One good spark left in it.',
  oilLamp: 'Mira: The oil soaks into the wick, dark and slow. Now the lamp is ready for a spark.',
  lightLamp: 'Mira: The spark catches — the wick blooms, the glass warms, and the light swings out over the sea. She burns again!',
};

export const END_LINE = 'The beam turns over the water, and somewhere out in the dark, a ship answers with its horn. The storm can come now.';
