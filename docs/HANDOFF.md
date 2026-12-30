# Handoff

For whoever takes this up next, a person or Claude. Ten minutes of reading, then you can change things.

## Where it stands

The game is complete from the first press to wave 300 and beyond:

- three places, the town of Herrington Hollow, seven classes with 28 guns, 42 towers and their trees, 12 pets, 17 kinds of dead and soldiers, 8 bosses, packs, cards, sockets, transmog, quests and bonds
- one to four people on one screen in any mix of controllers, keyboard halves and touch, and more devices in the same house through `server.js`
- everybody has a name they chose, a save of their own, and a second copy of it on the host's computer
- all pictures are made by code in this repository; nothing is bought, borrowed or downloaded
- 367 sounds, 15 tunes and 4 places to hear come from the owner's sound library, packed into `assets/sound/` ([SOUND.md](SOUND.md)). They were checked by measuring, not by a person listening: levels are the first thing to try with real ears

## Start here

1. Play it: `PLAY.bat`, or `node server.js --open`.
2. [CLAUDE.md](../CLAUDE.md): the rules of the house. Short, and they matter.
3. [ARCHITECTURE.md](ARCHITECTURE.md): what is where, and the one rule (`src/sim/` knows nothing of the screen).
4. [BUILD_GUIDE.md](BUILD_GUIDE.md): checking, photographing, painting.
5. Then the guide for what you want to change: [GAME_DESIGN.md](GAME_DESIGN.md), [STYLE_GUIDE.md](STYLE_GUIDE.md) and [ART_DIRECTIVE.md](ART_DIRECTIVE.md), [STORY.md](STORY.md), [CONTROLS.md](CONTROLS.md), [NETWORK.md](NETWORK.md). What the critics said, and what came of it: [CRITICS.md](CRITICS.md).

## What the owner decided

These came from the people the game is for. Do not undo them without asking.

- Block shapes are **cards from a deck of 25** that people build themselves. Five come up every round and may be laid in any order; what is left goes back. When all 25 have been, the deck is shuffled. **There is no ammo**, and every gun does the same damage a second to whoever it aims at (`GUN_DPS` in `src/data/arsenal.js`). Pieces turn before they are laid.
- The **secret handshake** warns both players in big letters and counts 3, 2, 1 before the first move (`WARN`, `COUNT` in `src/sim/players.js`).
- **One hosts, the other joins**, on the local network only. Everybody keeps their hero on their own computer and can back it up to a file.
- A piece may be laid **over** blocks that are there. Towers on them stay as they are.
- People **hop** onto and off blocks and **walk through** towers, which go see-through when somebody is behind them.
- The dead can never be shut out, and never hurt a block or a tower.
- Guns shoot by themselves at the nearest enemy. The first gun never runs dry.
- Opening packs happens in one's own corner while the others play on.
- Mr. Velscour is a **man in a business suit**. The V is horned, its left blade lit, never mirrored.
- Towers stand **on top of** the blocks, with the front of the block in full view.
- Lots of blood and gibs, cartoonish, with a switch to turn it down. They **fade away after every wave**.
- Weapons show their **DPS**. A weapon in the bag, pointed at or tapped, stands beside the one that is carried: better in green, worse in red.
- People **type their own names**.
- Art is far more detailed than the usual pixel game, and original. The reference pictures are not in this repository and are never copied.
- Critics get **as many rounds as they need**, and look at the whole game. (Until December 2026 it was three at most.)
- Every tower **changes its look and what it does** as it is powered up: by level and by talents a lot, by cards with light and particles.
- The helicopter over Skyline flies **above** the buildings and shines down.
- Any wave can be picked to start from, *for now*.

## Not tried yet

Said plainly, so that nobody takes it for tested:

- **Real controllers.** All four seats, teaching an unknown one, losing and swapping were played by made-up gamepads in a real browser.
- **Really separate devices.** Host and guests were separate browsers on one computer, talking through the real server.
- Firefox and Safari. Everything was made and checked in Chromium.
- Waves 200 to 300 by hand. Bots with grown profiles reach about 150 to 185 in four to seven hours of play; beyond that is meant for long careers.

## Things worth knowing

- `S.skip()` runs the world without drawing it, so sparks and gibs are missing from photographs taken that way. Use `for (…) S.tick(1/60)`.
- A tower's picture is put together in the browser from parts: `towerSheet()` in `src/art/tower.js`. Bodies by level and parts by talent are painted in `tools/art/parts/` (first four classes) and `tools/art/more/` (the other three). `node tools/art/dressed.mjs out.png witch` shows a class without a browser; `m.grown(S, 'witch')` in `tools/tour.mjs` shows it in the game.
- The witch, the chef and the headliner have **no recordings of their own yet**. `LIKE` in `src/audio/cues.js` puts their sounds together from others; `WANTED` lists what the game has to make itself. [SOUND.md](SOUND.md) has the list for whoever records them.
- **Speed.** Many small `fillRect` calls are what a frame dies of. `line()`, `ring()` and `band()` in `src/render/kit.js` lay one path and fill it once; words are kept ready in `src/core/font.js`. `band()` covers each pixel once, for light that is half clear.
- A **trick** (`sp` in `src/data/ranks.js`) goes off every so many seconds (`s`) or shots (`n`). `tests/towers.mjs` holds the ones for shots to their shots, and fights hundreds of small fights to see that every rank, talent and card makes a difference.
- Two pictures with the same name in two packs used to replace each other silently. The loader now complains, and a test looks for it.
- Nothing may stand on a line behind a `//` comment. It has happened, and it hides code.
- A page that listens to the whole keyboard (`input.typing`) must renew `at` every frame. If it stops being drawn, the keys go back to walking by themselves.
- Numbers that feel right are in `docs/GAME_DESIGN.md` under *Difficulty*. After a change to them, run `node tools/balance.mjs`.

## Ideas for later

Not promised, not started: a fourth place, picking up a run on another device, trading cards between two saves, a photo mode, more tunes, a page on the web
(GitHub Pages would do for one screen; several devices need `server.js`).
