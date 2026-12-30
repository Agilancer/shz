# Build guide

There is nothing to compile. Needed: [Node.js](https://nodejs.org) 22 or later, and a browser. Developed on Windows with Chromium.

## Run it

| | |
|---|---|
| Play | double-click `PLAY.bat`, or `sh play.sh`, or `node server.js --open` |
| Never start it by hand (Windows) | once: `node tools/autostart.mjs on`; `off` takes it back. How it works: [NETWORK.md](NETWORK.md#starting-by-itself) |
| Another port | `node server.js 8080` |
| Only for looking at files | any static web server on this folder works too, without network play and the second save copy |

`index.html` cannot be opened straight from the disk: browsers do not load modules from there.

## Check it

| Command | Checks | Takes |
|---|---|---|
| `node tools/check.mjs` | every script reads without errors | 3 s |
| `node tests/run.mjs` | rules, saves, controllers, network, camera code, art names, and that every rank, talent and card changes its tower. Names pick parts: `… meta sim` | 40 s |
| `node tools/couch.mjs <outdir>` | four controllers on one screen, start to finish, with photos | 1 min |
| `node tools/names.mjs <outdir>` | names with a real keyboard: alone, two on one keyboard, changed later | 20 s |
| `node tools/house.mjs <outdir>` | three devices with the real server | 1 min |
| `node tools/phone.mjs <outdir>` | a phone, with real fingers | 1 min |
| `node tools/ears.mjs` | every recording plays where it should, tunes change, loops have no seam, nothing clips | 40 s |
| `node tools/balance.mjs fresh` | how far new heroes come (`clumsy`, `party`, `towers`, `career`: see the top of the file) | 1 min |

The four browser tools need [Playwright](https://playwright.dev) with Chromium installed globally. The game itself never does.

## Look at it

```
node tools/tour.mjs out "index.html?run=mall&c=soldier,ninja&wave=20&bot=1" 1920x1080 "fight=S.skip(12); return S.scene.world.foes.length" gear "skills:tree"
```

`return await m.grown(S,'witch',{from:0})` lines up three towers of a class from level 1 to everything at once; `m.brawl(S,'chef',{gun:3,lv:12,ult:1})` lays on a fight (`tools/scenes.mjs`).

One page load, many photographs. A step is `name=code` with `S` as the game, or the name of a page.

Address options: `run=suburb|mall|rooftops|town`, `c=` classes, `wave=`, `diff=easy|normal|hard|hell`, `seed=`, `bot=1`, `bucks=`, `touch=1`.
In the browser console `SHZ` is the game: `SHZ.scene.world`, `SHZ.hold = true` stops the clock, `SHZ.tick(1/60)` moves one frame, `SHZ.skip(10)` runs ten seconds unseen.

## Paint it

```
node tools/art/look.mjs tools/art/foes_dead.mjs out.png shambler,brute walk+atk 0,2,4 4     look at work in progress
node tools/art/dressed.mjs out.png witch 3                                                 towers as they grow, dressed like in the game
node tools/bake.mjs dead                                                                  bake one pack (all without a name)
node tools/sounds.mjs "<library folder>"                                                      pack the sound library again (needs ffmpeg; docs/SOUND.md)
```

Baking uses all cores and takes seconds to two minutes a pack. The sheets in `assets/` are not pictures to look at: red is the colour ramp, green the step, blue the depth.
Colour is put on in the browser. Commit the `.png` and the `.json` together. "TOUCHES THE EDGE OF ITS CELL" means: make `w` or `h` in the painter bigger.

How things should look: [STYLE_GUIDE.md](STYLE_GUIDE.md), [ART_DIRECTIVE.md](ART_DIRECTIVE.md).

## Hand it in

1. Branch from `main`, one part of the game a branch.
2. `check`, `tests`, and whichever of the browser tools your change touches. Look at the photographs yourself.
3. Pull request with what is in it, what was checked, what was not. Merge when a part is complete.
4. Update the guide your change makes untrue.
