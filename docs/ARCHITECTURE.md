# Architecture

Plain JavaScript modules and one canvas. No framework, no build step, no packages. Open the page and it runs; `server.js` (Node, no packages either) serves it and carries the network play.

```
input ─► Pilot ─► world.act() / world.step() ─► world.events ─► Stage + Fx (picture)
 (core/)  (ui/)        (sim/)                       │         └► audio (sound)
                                                    └► Caster ─► guests' Mirror worlds (net/)
profile (meta/) ─► specOf() ─► world.join()      world ─► bank() ─► profile
```

## The one rule

**`src/sim/` knows nothing about screens, sound, clocks or browsers.** A `World` is stepped by sixtieths of a second (`DT`), gets inputs and requests, and leaves
what happened in `w.events`. That is why the same code runs in the browser, on the host for others, in tests, and thousands of times faster than real time in
the balance tool. Nothing in `render/`, `ui/` or `audio/` may change the world except through `act()`.

## Folders

| Folder | Holds |
|---|---|
| `src/data/` | Every number and name: classes, guns, towers, enemies, items, packs, maps, shapes, skill trees, townspeople. Balance happens here |
| `src/sim/` | The rules. `world.js` (the run), `grid.js` (tiles, flow field), `deck.js`, `waves.js`, `foes.js`, `combat.js`, `towers.js` (what a tower does), `more.js` (the towers and guns of the last three classes), `tricks.js` (what a tower learns on its way up), `players.js`, `bot.js` |
| `src/meta/profile.js` | A person's save: gear, packs, trees, decks, quests. `specOf(P)` boils it down for a run, `bank()` pays winnings back |
| `src/art/` | Turns the baked sheets into coloured sprites; dresses heroes in layers; guns in 24 directions; builds a tower from its body, its talents' parts and its mastery (`tower.js`) |
| `src/render/` | `scenery.js` paints a map once, `stage.js` draws a frame, `towers.js` draws towers and the light of their cards, `fx.js` owns blood, sparks, numbers and shake, `more.js` the effects of the last three classes |
| `src/ui/` | `im.js` (menus for any hands), `spell.js` (what is your name?), `coach.js` (one lesson at a time), `hud.js` (one Pilot a person), `touch.js`, `top.js` (what belongs to everybody), `book.js`, `shops.js`, `menu.js`, `cardart.js` |
| `src/net/` | See [NETWORK.md](NETWORK.md) |
| `src/core/` | Input devices, lettering, palette, small helpers |
| `tools/` | Painters (`tools/art/`), baking, photos, playing by itself |
| `tests/` | Checks without a browser |

## A world

- `new World({ map, diff, wave, seed, specs, stash?, save? })`. The same seed and the same inputs give the same run.
- `w.phase`: `town`, `build`, `fight`, `over`. `w.step(inputs, DT)` with one `{ mx, my, gun, cycle, skill, ult }` a player.
- `w.act(i, { c: 'place', … })` answers `{ ok, why }`. Requests: `place lift hold swap draw`, `tower up sell aim`, `ready train ammo repair give`,
  `shake mv`, `ping speed respec leave`. A refusal always has a reason a child can read.
- `w.events` holds small arrays: `['die', id, kind, x, y, …]`. Picture, sound and network all read the same list; the scene empties it after each frame.
- **Mazing.** Tiles: `.` build, `:` walk only, `~` pit, `o` low obstacle, `#` wall. After every change one flood from the stockpile gives each tile its distance,
  and the dead simply walk downhill. `w.test()` refuses a piece that would leave any gate without a way.
- **Towers** are worked out once in `tune()` whenever something near them changes, and only read after that.
- **Speed.** Neighbours are found through a coarse grid (`Near`). A busy step takes well under a millisecond.

## A frame

`main.js` asks the scene to `update(dt)` (input, world, events) and `draw()`. The world is drawn small, in whole pixels, to its own canvas and scaled up by a
whole or half step, so pixels stay square; menus are drawn on top at their own scale. One camera holds everybody on a screen.

## One menu for every hand

A menu says each frame what is on it: `im.button('go', 'Go', x, y, w)`. `Im` remembers what this person has selected, moves the selection where they push,
and takes clicks and fingers too. Each person has an `Im` of their own, which is why four people can rip packs in four corners at once.

## Input

A `Device` turns keyboard, half a keyboard, controller or touch into the same few actions. `st` is held, `hit` is true for one frame. Nothing outside `core/input.js`
asks what somebody is holding, except to draw the right button names.

## Saves

`localStorage`, one record a person, written when something changes. With the server running, a second copy goes to `saves/`; the later one wins.
Runs are saved at the start of each build phase and can be taken up again.

## Adding things

| To add | Do |
|---|---|
| a gun, tower, enemy | a line in `src/data/`, a painter in `tools/art/`, `node tools/bake.mjs <pack>`; a new kind of behaviour goes into `AI` in `towers.js` or `foes.js` |
| a tower's lesson or talent | `src/data/ranks.js` or `trees.js`; a part for it in `tools/art/parts/` or `tools/art/more/`; `node tests/run.mjs towers art` proves that it does something and can be seen |
| a shape | a line in `src/data/shapes.js` |
| a map | a function in `src/data/maps.js`; `node tests/run.mjs sim` checks that every gate reaches the stockpile |
| a skill node | `src/data/trees.js`; numbers go into `m`, rule changes into a flag that `sim/` reads |
| a picture | a name nobody else uses. The loader refuses the same name twice (once, pools of blood were drawn as swimming pools) |
| a sound | [SOUND.md](SOUND.md): the recording into the library, `node tools/sounds.mjs`, then `sfx('cue')` or a line in `hear()` |
| a message | `src/net/sync.js`, and raise `VERSION` |
