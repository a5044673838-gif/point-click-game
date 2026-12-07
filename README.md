# point-click-game

[![best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/a5044673838-gif/point-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/a5044673838-gif/point-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

**The Lantern Keeper's Last Light** — an original point-and-click adventure game, built for the [make.fun best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Dusk is falling over a small lighthouse cliff. The lamp is out, a storm is coming, and the ships are still out there. You are Mira, the keeper. Talk to Old Bram — he remembers everything you have done — find the flint striker in your own sea chest, oil the lamp, and strike the spark that brings the light back.

## How to play

- **Mouse:** click a glowing hotspot to look at it or talk to the person there. Click a pocket item to pick it up, then click a hotspot to use it there.
- **Keyboard:** `1` / `2` / `3` select the three hotspots, `←` / `→` cycle pocket items, `I` opens and closes the pocket, `H` asks Mira for a hint, `Esc` puts things down, `R` restarts the evening.
- **The puzzle:** the Brass Key opens the Old Sea Chest, the chest holds the Flint Striker, the Oil Flask wets the lamp's wick, and the striker lights it. Wrong uses are answered at once — the game never leaves you guessing in silence.
- **Bram remembers:** visit him before and after opening the chest and he greets you differently each time.

Everything is drawn by hand on canvas and every sound is synthesised with WebAudio. No libraries, no images, no network requests — the game is plain static files under `game/`.

## Run it

Play it locally:

```sh
node serve.ts
# open http://localhost:8080
```

Build the hand-in (copies `game/` and `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are deterministic scenes of the real game: `?shot=start`, `?shot=play`, `?shot=solved`, `?shot=end` (see `shots.json`).

## Layout

- `game/index.html` — the page, one canvas and one module script
- `game/src/config.js` — tuning numbers, palette, hotspots, items
- `game/src/state.js` — the game state and what Bram remembers
- `game/src/world.js` — the puzzle rules: using items, looking, hints
- `game/src/dialogue.js` — every line anyone says
- `game/src/render.js` — the hand-drawn dusk scene, hotspots, dialogue, inventory
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesised WebAudio sounds
- `game/src/rng.js` — the seeded random source behind the stars and waves
- `game/src/shots.js` — the deterministic `?shot=` scenes
- `game/src/main.js` — boot and frame loop
- `main.ts` — the hand-in program (Node 22, standard library only)
- `serve.ts` — the local static server
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see [LICENSE](LICENSE).
