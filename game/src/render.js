// Everything the player sees, drawn by hand on one canvas: the dusk cliff, the sea, the
// cottage, the lamp post, the chest, Bram, Mira, the hotspot rings, the dialogue box and
// the inventory strip. No images, no fonts from the network — only canvas shapes.

import { DIALOGUE_BOX, FIELD, FONT, HOTSPOTS, INVENTORY, ITEMS, PALETTE, TITLE, UI_FONT } from './config.js';
import { makeRng, range } from './rng.js';
import { END_LINE } from './dialogue.js';
import { hintLine, solvedSteps } from './world.js';

const TAU = Math.PI * 2;

/** Round-rect path helper (works everywhere, no roundRect dependency). */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** The whole frame: title, play or end, chosen by state.screen. */
export function render(ctx, state, width, height) {
  const scale = Math.min(width / FIELD.width, height / FIELD.height);
  const ox = (width - FIELD.width * scale) / 2;
  const oy = (height - FIELD.height * scale) / 2;
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);
  drawScene(ctx, state);
  drawHotspots(ctx, state);
  drawMira(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state);
  else drawDialogueBox(ctx, state);
  drawInventory(ctx, state);
  if (state.screen === 'end') drawEnd(ctx, state);
  ctx.restore();
}

/** Sky, sea, cliff, cottage, lamp post and chest — the painted backdrop. */
function drawScene(ctx, state) {
  const rng = makeRng(state.seed);
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, 420);
  // Early stars, fixed by the seed.
  ctx.fillStyle = 'rgba(245, 239, 224, 0.85)';
  for (let i = 0; i < 46; i += 1) {
    const x = range(rng, 0, FIELD.width);
    const y = range(rng, 8, 190);
    const r = range(rng, 0.8, 2.1);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  // The low sun, half sunk behind the sea.
  ctx.fillStyle = '#f7b267';
  ctx.beginPath();
  ctx.arc(1060, 398, 46, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(247, 178, 103, 0.35)';
  ctx.beginPath();
  ctx.arc(1060, 398, 70, 0, TAU);
  ctx.fill();
  // Sea, with seeded wave crests.
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(0, 400, FIELD.width, 160);
  ctx.strokeStyle = 'rgba(245, 239, 224, 0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i += 1) {
    const y = 420 + i * 9;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 16) {
      const wave = Math.sin((x + i * 61) / 90) * 4;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  // The sun's path on the water.
  ctx.fillStyle = 'rgba(247, 178, 103, 0.22)';
  ctx.fillRect(1010, 400, 100, 160);
  // Cliff and foreground ground.
  ctx.fillStyle = PALETTE.cliff;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(0, FIELD.height);
  ctx.lineTo(FIELD.width, FIELD.height);
  ctx.lineTo(FIELD.width, 560);
  ctx.lineTo(940, 540);
  ctx.lineTo(620, 552);
  ctx.lineTo(300, 540);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cliffDark;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.lineTo(0, FIELD.height);
  ctx.lineTo(FIELD.width, FIELD.height);
  ctx.lineTo(FIELD.width, 660);
  ctx.lineTo(700, 648);
  ctx.lineTo(340, 656);
  ctx.lineTo(0, 640);
  ctx.closePath();
  ctx.fill();
  // Grass tufts on the cliff edge, fixed by the seed.
  ctx.strokeStyle = '#5d7a52';
  ctx.lineWidth = 2;
  for (let i = 0; i < 30; i += 1) {
    const x = range(rng, 10, FIELD.width - 10);
    const y = range(rng, 545, 575);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y - 9);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 3, y - 8);
    ctx.stroke();
  }
  drawCottage(ctx);
  drawLampPost(ctx, state);
  drawChest(ctx, state);
  drawBram(ctx, state);
  if (state.lanternLit) drawBeam(ctx, state);
}

/** Mira's cottage, small and warm, with one lit window. */
function drawCottage(ctx) {
  ctx.fillStyle = PALETTE.cottage;
  ctx.fillRect(70, 430, 180, 130);
  ctx.fillStyle = PALETTE.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(55, 432);
  ctx.lineTo(160, 372);
  ctx.lineTo(265, 432);
  ctx.closePath();
  ctx.fill();
  // Lit window.
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(105, 470, 34, 40);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(105, 470, 34, 40);
  ctx.beginPath();
  ctx.moveTo(122, 470);
  ctx.lineTo(122, 510);
  ctx.moveTo(105, 490);
  ctx.lineTo(139, 490);
  ctx.stroke();
  // Door.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(185, 480, 42, 80);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(220, 520, 4, 0, TAU);
  ctx.fill();
  // Chimney with a curl of smoke.
  ctx.fillStyle = '#6b5a52';
  ctx.fillRect(215, 380, 22, 40);
  ctx.strokeStyle = 'rgba(245, 239, 224, 0.5)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(226, 378);
  ctx.quadraticCurveTo(240, 350, 228, 330);
  ctx.stroke();
}

/** The brass lamp post: dark glass until the lamp is oiled and lit. */
function drawLampPost(ctx, state) {
  const x = 1065;
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 6, 380, 12, 180);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x - 16, 552, 32, 10);
  // Lamp head.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(x - 34, 380);
  ctx.lineTo(x + 34, 380);
  ctx.lineTo(x + 24, 344);
  ctx.lineTo(x - 24, 344);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x - 30, 338, 60, 8);
  // Glass: dark, amber when oiled, bright when lit.
  const glow = state.lanternLit ? 1 : state.lanternOiled ? 0.45 : 0;
  ctx.fillStyle = state.lanternLit ? PALETTE.flameCore : state.lanternOiled ? '#c98f2e' : '#2c2f45';
  ctx.fillRect(x - 24, 350, 48, 28);
  if (state.lanternLit) {
    const flicker = 0.75 + 0.25 * Math.sin(state.time * 6);
    ctx.fillStyle = `rgba(255, 215, 106, ${0.35 * flicker})`;
    ctx.beginPath();
    ctx.arc(x, 364, 58, 0, TAU);
    ctx.fill();
    // Flame tongue.
    ctx.fillStyle = PALETTE.flame;
    ctx.beginPath();
    ctx.moveTo(x, 352);
    ctx.quadraticCurveTo(x + 9, 362, x, 376);
    ctx.quadraticCurveTo(x - 9, 362, x, 352);
    ctx.fill();
  }
}

/** The old sea chest: closed and locked, or open with the flint gone. */
function drawChest(ctx, state) {
  const x = 700;
  const y = 478;
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, x, y, 150, 100, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x, y + 34, 150, 8);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 6, y + 6, 138, 88);
  if (state.chestOpened) {
    // Lid swung open, empty inside.
    ctx.fillStyle = '#3a2a1e';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 150, y);
    ctx.lineTo(x + 138, y - 52);
    ctx.lineTo(x + 12, y - 52);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.fillRect(x + 10, y + 10, 130, 84);
  } else {
    // Brass lock.
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(x + 62, y + 30, 26, 30);
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 75, y + 30, 10, Math.PI, 0);
    ctx.stroke();
  }
}

/** Bram, the retired sailor: purple coat, white beard, flat cap, mending his net. */
function drawBram(ctx, state) {
  const x = 355;
  const y = 560;
  const bob = Math.sin(state.time * 1.2) * 1.5;
  // Legs and boots.
  ctx.fillStyle = '#2e2a33';
  ctx.fillRect(x - 22, y - 62, 18, 62);
  ctx.fillRect(x + 4, y - 62, 18, 62);
  // Coat.
  ctx.fillStyle = PALETTE.bram;
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 62);
  ctx.lineTo(x + 34, y - 62);
  ctx.lineTo(x + 28, y - 150);
  ctx.lineTo(x - 28, y - 150);
  ctx.closePath();
  ctx.fill();
  // White beard.
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 168);
  ctx.lineTo(x + 14, y - 168);
  ctx.lineTo(x, y - 132);
  ctx.closePath();
  ctx.fill();
  // Head and flat cap.
  ctx.fillStyle = '#d9a986';
  ctx.beginPath();
  ctx.arc(x, y - 178, 17, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#4e3421';
  ctx.beginPath();
  ctx.arc(x, y - 186, 18, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 20, y - 188, 40, 5);
  // Net in his hands.
  ctx.strokeStyle = '#c9bda6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 4; i += 1) {
    ctx.moveTo(x - 40 + i * 10, y - 108 + bob);
    ctx.lineTo(x + 40 - i * 10, y - 88 + bob);
  }
  ctx.stroke();
}

/** Mira, the keeper: teal cloak, dark hair, a silhouette that reads at a glance. */
function drawMira(ctx, state) {
  const x = 560;
  const y = 560;
  const sway = Math.sin(state.time * 1.6) * 2;
  // Boots.
  ctx.fillStyle = '#2e2a33';
  ctx.fillRect(x - 20, y - 30, 16, 30);
  ctx.fillRect(x + 4, y - 30, 16, 30);
  // Cloak.
  ctx.fillStyle = PALETTE.mira;
  ctx.beginPath();
  ctx.moveTo(x - 30, y - 28);
  ctx.lineTo(x + 30, y - 28);
  ctx.lineTo(x + 22, y - 128);
  ctx.lineTo(x - 22, y - 128);
  ctx.closePath();
  ctx.fill();
  // Cloak clasp.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x, y - 118, 5, 0, TAU);
  ctx.fill();
  // Head and hair.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(x, y - 142, 16, 0, TAU);
  ctx.fill();
  ctx.fillStyle = PALETTE.miraHair;
  ctx.beginPath();
  ctx.arc(x, y - 148, 17, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.fillRect(x - 17, y - 148, 6, 34 + sway);
  ctx.fillRect(x + 11, y - 148, 6, 34 - sway);
  // A small hand lantern, unlit, held at her side.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 24, y - 58, 14, 20);
  ctx.fillStyle = '#2c2f45';
  ctx.fillRect(x + 26, y - 56, 10, 16);
}

/** The beam that sweeps out over the sea once the lamp burns. */
function drawBeam(ctx, state) {
  const x = 1065;
  const y = 364;
  const sweep = Math.sin(state.time * 0.5) * 0.35;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.PI + sweep);
  const beam = ctx.createLinearGradient(0, 0, 700, 0);
  beam.addColorStop(0, 'rgba(255, 215, 106, 0.5)');
  beam.addColorStop(1, 'rgba(255, 215, 106, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(700, -90);
  ctx.lineTo(700, 90);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The three hotspot rings, with their number keys and names. */
function drawHotspots(ctx, state) {
  if (state.screen === 'title' || state.screen === 'end') return;
  for (const spot of HOTSPOTS) {
    const selected = state.selectedHotspot === spot.id;
    const pulse = 0.6 + 0.4 * Math.sin(state.time * 3 + spot.x);
    ctx.save();
    ctx.strokeStyle = selected ? '#ffffff' : `rgba(255, 215, 106, ${pulse})`;
    ctx.lineWidth = selected ? 4 : 3;
    ctx.setLineDash([10, 6]);
    roundRect(ctx, spot.x - 8, spot.y - 8, spot.w + 16, spot.h + 16, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    // Key badge and label.
    ctx.fillStyle = 'rgba(24, 18, 38, 0.85)';
    roundRect(ctx, spot.x - 8, spot.y - 34, 34, 24, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.hotspot;
    ctx.font = `bold 15px ${UI_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spot.key, spot.x + 9, spot.y - 21);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 16px ${UI_FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(spot.label, spot.x + 34, spot.y - 21);
    ctx.restore();
  }
}

/** The dialogue box: who speaks, and what they say. */
function drawDialogueBox(ctx, state) {
  const box = DIALOGUE_BOX;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.font = `bold 17px ${UI_FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(state.speaker, box.x + 22, box.y + 14);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `19px ${FONT}`;
  wrapText(ctx, state.line, box.x + 22, box.y + 42, box.w - 44, 26);
  // Controls reminder, small and quiet.
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `13px ${UI_FONT}`;
  ctx.fillText('Click a hotspot, or press 1 / 2 / 3 — I toggles the inventory, H hints', box.x + 22, box.y + box.h - 22);
}

/** Word-wrap a paragraph inside the dialogue box. */
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let row = 0;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, y + row * lineHeight);
      line = word;
      row += 1;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, y + row * lineHeight);
}

/** The inventory strip: two slots at the start, the flint joining them later. */
function drawInventory(ctx, state) {
  if (!state.inventoryOpen) return;
  const inv = INVENTORY;
  const slots = state.inventory.length;
  const width = slots * inv.slot + (slots - 1) * inv.gap + 24;
  const x = inv.x;
  const y = inv.y;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, width, inv.slot + 40, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, width, inv.slot + 40, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `bold 12px ${UI_FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('POCKET', x + 12, y + 6);
  state.inventory.forEach((itemId, index) => {
    const sx = x + 12 + index * (inv.slot + inv.gap);
    const sy = y + 22;
    const selected = state.selectedItem === itemId;
    ctx.fillStyle = selected ? 'rgba(255, 215, 106, 0.3)' : 'rgba(245, 239, 224, 0.08)';
    roundRect(ctx, sx, sy, inv.slot, inv.slot, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffffff' : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, sx, sy, inv.slot, inv.slot, 8);
    ctx.stroke();
    drawItemIcon(ctx, itemId, sx + inv.slot / 2, sy + inv.slot / 2);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `11px ${UI_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[itemId].name, sx + inv.slot / 2, sy + inv.slot + 4);
  });
  // Toast above the strip, clear of the panel.
  if (state.toast !== '' && state.time < state.toastUntil) {
    ctx.fillStyle = PALETTE.brass;
    ctx.font = `bold 15px ${UI_FONT}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(state.toast, x + width, y - 10);
  }
}

/** A small hand-drawn icon for each pocket item. */
function drawItemIcon(ctx, itemId, cx, cy) {
  if (itemId === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx - 6, cy - 4, 8, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 1, cy + 2);
    ctx.lineTo(cx + 14, cy + 12);
    ctx.moveTo(cx + 9, cy + 7);
    ctx.lineTo(cx + 12, cy + 4);
    ctx.moveTo(cx + 12, cy + 10);
    ctx.lineTo(cx + 15, cy + 7);
    ctx.stroke();
  } else if (itemId === 'oil') {
    ctx.fillStyle = '#7a9cc6';
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - 12);
    ctx.lineTo(cx + 10, cy - 12);
    ctx.lineTo(cx + 12, cy + 12);
    ctx.lineTo(cx - 12, cy + 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(cx - 4, cy - 18, 8, 7);
    ctx.fillStyle = 'rgba(255, 215, 106, 0.8)';
    ctx.beginPath();
    ctx.arc(cx, cy + 4, 5, 0, TAU);
    ctx.fill();
  } else if (itemId === 'flint') {
    ctx.fillStyle = '#8d8d94';
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy + 8);
    ctx.lineTo(cx - 2, cy - 12);
    ctx.lineTo(cx + 12, cy - 4);
    ctx.lineTo(cx + 4, cy + 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.flame;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + 2, cy - 14);
    ctx.lineTo(cx + 8, cy - 20);
    ctx.moveTo(cx + 10, cy - 10);
    ctx.lineTo(cx + 16, cy - 14);
    ctx.stroke();
  }
}

/** The title screen over the dusk scene. */
function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(24, 18, 38, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 54px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(TITLE, FIELD.width / 2, 150);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = `21px ${FONT}`;
  ctx.fillText('A point-and-click evening in one small lighthouse', FIELD.width / 2, 224);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `19px ${UI_FONT}`;
  ctx.fillText('The lamp is out. The storm is coming. Light it before the ships are lost.', FIELD.width / 2, 300);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = `bold 22px ${UI_FONT}`;
  ctx.fillText('Click anywhere, or press Enter, to begin', FIELD.width / 2, 380);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `15px ${UI_FONT}`;
  ctx.fillText('Mouse: click hotspots and pocket items  •  Keys: 1 / 2 / 3 hotspots, I inventory, H hint, R restart', FIELD.width / 2, 440);
}

/** The victory screen over the lit scene. */
function drawEnd(ctx, state) {
  ctx.fillStyle = 'rgba(24, 18, 38, 0.5)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.flame;
  ctx.font = `bold 46px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('The Light Burns Again', FIELD.width / 2, 130);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `20px ${FONT}`;
  wrapCentered(ctx, END_LINE, FIELD.width / 2, 210, 760, 28);
  const steps = solvedSteps(state);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = `bold 18px ${UI_FONT}`;
  ctx.fillText(`Puzzles solved: ${steps.length} of 3  •  Moves: ${state.moves}`, FIELD.width / 2, 320);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `19px ${UI_FONT}`;
  ctx.fillText('Thank you for playing. Press R to light the lamp again.', FIELD.width / 2, 380);
}

/** Centre-aligned word wrap for the end screen. */
function wrapCentered(ctx, text, cx, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let row = 0;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, cx, y + row * lineHeight);
      line = word;
      row += 1;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, cx, y + row * lineHeight);
}

export { hintLine };
