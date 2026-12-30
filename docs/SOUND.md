# Sound

367 cues (758 takes), 15 tunes and 4 places. The owner supplied them as a finished library, made with OpenAI's sound generation plus synthesis. By the
library's own notes there are no samples, songs or voices of anybody else in it, and nobody speaks words. The files here are the packed copies.

## How it works

| File | Job |
|---|---|
| `assets/sound/index.json` | every cue: shortest gap, and for each take which pack, where, how long; every loop: how long |
| `assets/sound/fx_*.mp3` | the cues, one mono file a group (weapons, towers, boss, …) |
| `assets/sound/<tune>.mp3`, `amb_*.mp3` | loops, with a quarter second of wrap at both ends |
| `src/audio/bank.js` | fetches, plays cues, fades between loops |
| `src/audio/cues.js` | tables: which tower, floor, map or move has which cue, and which made sound stands in for it |
| `src/audio/audio.js` | `sfx()`, `music()`, `hear(event)`, and the made sounds and tunes |
| `src/audio/ears.js` | what no event tells: steps, low health, a skill that is back, muttering, the last seconds before a wave |

- **Fetching** starts with the first key, click or touch, because browsers are silent until then. Menu and card sounds come first. That is 5 MB; a tune is
  about 1 MB more and comes when it is wanted. All in all there are 23 MB.
- **Until a recording is here**, or if it never comes, the made sound stands in. A tune gets 2.5 seconds before the made band starts.
- **MP3 decoders** put different amounts of silence in front. Every pack begins with a loud tick at 0.05 s; `bank.js` finds it and moves everything by the
  same amount. Loops carry their own wrap instead: they run from 0.15 s to 0.15 s plus their length, so the seam is inside the same music.
- **How many at once**: 26, and 8 more for things that must be heard (`top: 1`). At most three loops stay unpacked in memory.

## What plays when

| Moment | Cue |
|---|---|
| Title | `title` |
| Herrington Hollow | `town_01` and `town_02` by turns, over `amb_town` |
| A map | `<map>_build`; `<map>_fight_a` on odd waves, `_fight_b` on even ones; `<map>_boss` while a boss is about; `amb_<map>` underneath |
| A gun | its `sfx` in `data/arsenal.js`; the ninja's Dragon Breath is `dragonlauncher`. `empty` and `reload` were recorded when there was still ammo and wait for another use |
| A tower | `TOWER` in `cues.js`; a new body or a star: `stars` after `up` |
| A block | `place`, then `brick_<what it is made of>`; shut the way: `path_sealed`; opened it a good deal: `path_open` |
| The dead | `foe_<kind>` now and then, `fall_<kind>` when they drop, `shatter` when frozen, `elite_<trait>` the first time one shows up |
| A boss | `enter_`, `warn_<what comes>`, `defeat_`, then `boss_down` |
| The secret handshake | `shake_ready`, `shake_start`, up `high_five`, right `slap`, down `low_dap`, left `snap`, a miss `shake_miss`; well done `shake_perfect`; two people: `bond` |
| You | steps by floor (boards, metal, tile, pavement; soft ground quieter), `low_health` under 30 %, `ability_ready`, `ultimate_ready` |
| The stockpile | `bite`, `stash_low` at half, `stash_critical` at a quarter |
| Pets | `pet_<who>` when there is nothing to do, `pet_hit_<who>` when there is |
| Packs | `tear`, `pack_<which>`, `r0` to `r5`, `foil` from Epic up, `new_item`, `album` at a new page |
| Townspeople | `talk_<who>` |

`talk` is the only cue nothing plays: everybody in town has a voice of their own.

## Still without a recording

The library was finished before the witch, the chef and the headliner came. Nothing was invented: each of their cues is **put together from recordings that are there**, at another pitch, one a little after the other (`LIKE` in `cues.js`).
Where nothing comes near, instruments mostly, the game plays a sound it makes itself (`WANTED`). As soon as the library has a cue of that name it is played instead, and `tests/sound.mjs` asks for the line to go.

| Wanted | For |
|---|---|
| `guitar` `mic` `lazer` `amp` | the headliner's guns: a power chord, a howl of feedback, a stage light humming, one enormous chord |
| `tower_speaker` `tower_turntable` | a bass thump; a record scratched back |
| `piano` `croak` | a piano landing on somebody; somebody turned into a frog |
| `wand broom flask book shakers cleaver fryer pizza` | the other new guns |
| `tower_cauldron tower_pumpkin tower_scarecrow tower_crystal tower_grave tower_blackcat tower_grill tower_popcorn tower_fridge tower_noodle tower_toaster tower_diner tower_disco tower_drums tower_lasers tower_pyro` | the other new towers |
| `hex meal dive witching rush fever` | skills and ultimates |
| `brick_salt brick_candle brick_rune brick_chilli brick_grease brick_tipjar brick_woofer brick_strobe brick_stage` | new bricks |

## Adding or changing one

1. Put the WAV in the library and its line in the library's `index.json`.
2. `node tools/sounds.mjs "<library folder>"` packs everything again (needs ffmpeg, about 20 seconds).
3. Name it where it happens: `sfx('cue', { v, pan, p, gap, wait, top })` in menus, a line in `hear()` for a world event, `ears.js` for a state.
   Give it a stand-in in `cues.js` if silence would confuse.
4. `node tests/run.mjs sound` fails when a cue has no recording or a recording has no place. `node tools/ears.mjs` plays all of it in a real browser and
   measures: every event speaks, the watcher notices, tunes change, loops have no seam, nothing clips, and the game still sounds without any recordings.
