// Every tuning number, colour and piece of fixed text in one place. The scene is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below depends on
// the screen size. All names, places and lines here are original to this game.

export const FIELD = { width: 1280, height: 720, groundY: 560 };

export const TITLE = 'The Lantern Keeper\u2019s Last Light';

export const PALETTE = {
  skyTop: '#2b2350',
  skyMid: '#7a4a6e',
  skyLow: '#e08a5a',
  sea: '#274b63',
  seaDark: '#1d3a4e',
  cliff: '#4a3a52',
  cliffDark: '#382c40',
  cottage: '#e8dcc3',
  cottageRoof: '#8a4a3c',
  wood: '#6b4a2f',
  woodDark: '#4e3421',
  brass: '#d9a441',
  brassDark: '#a67c2e',
  flame: '#ffd76a',
  flameCore: '#fff3b0',
  text: '#f5efe0',
  muted: '#c9bda6',
  panel: 'rgba(24, 18, 38, 0.88)',
  panelEdge: '#d9a441',
  hotspot: '#ffd76a',
  mira: '#3f7d8c',
  miraHair: '#3a2a1e',
  bram: '#7a5a8c',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** The three things in the scene the player can click. Positions are logical pixels. */
export const HOTSPOTS = [
  {
    id: 'lantern',
    key: '1',
    label: 'Brass Lantern',
    x: 1010, y: 300, w: 110, h: 190,
    hint: 'The lamp post. Its glass is dark.',
  },
  {
    id: 'chest',
    key: '2',
    label: 'Old Sea Chest',
    x: 700, y: 470, w: 150, h: 110,
    hint: 'A salt-stained chest, locked tight.',
  },
  {
    id: 'bram',
    key: '3',
    label: 'Old Bram',
    x: 300, y: 330, w: 110, h: 230,
    hint: 'Bram, retired sailor, mending his net.',
  },
];

/** Items the player can carry. Two start in the pocket; the flint is earned. */
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Heavy, warm from your pocket.' },
  oil: { id: 'oil', name: 'Oil Flask', blurb: 'Lamp oil, half a flask left.' },
  flint: { id: 'flint', name: 'Flint Striker', blurb: 'One good spark left in it.' },
};

/** Where the inventory strip sits, in logical pixels. */
export const INVENTORY = { x: 880, y: 612, slot: 64, gap: 12 };

/** The dialogue box at the bottom of the scene. */
export const DIALOGUE_BOX = { x: 60, y: 560, w: 760, h: 128 };

export const SAVE_KEY = 'lantern-keepers-last-light.best';
