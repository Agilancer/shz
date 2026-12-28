# For whoever works on this next (people and Claude alike)

Secret Handshake Z: a hero tower defense with mazing for 1 to 4 people, made for a parent and their daughter. Read [docs/HANDOFF.md](docs/HANDOFF.md) first.

## Rules of the house

- **No build step, no runtime packages.** Plain modules, Canvas 2D, Node only for the server and the tools.
- **`src/sim/` stays pure**: no drawing, sound, clock or browser in there. Everything else reads `w.events` and asks through `w.act()`.
- **All art is made by code** in `tools/art/`. No paid generators, no downloaded pictures. **Sound is recorded**: the owner's library, packed into `assets/sound/` ([docs/SOUND.md](docs/SOUND.md)); the sounds made in `src/audio/audio.js` only stand in when a recording is missing. The owner's screenshots are a reference and are never copied or committed.
- **Enemies never hurt blocks or towers.** They can hurt people and summons. The way to the stockpile can never be closed.
- **The Velscour V** is horned, its left blade is lit, and it is never mirrored. Mr. Velscour is a man in a business suit.
- **At most 3 rounds** with any critic, then move on.
- Works for every hand: keyboard, half a keyboard, controller, touch. In menus use `Im`; never ask what somebody is holding.
- Words in the game: short, plain, funny. A refusal says why.
- No personal details in code, commits or documents: this repository is public.

## Before a commit

`node tools/check.mjs` and `node tests/run.mjs`. Touched menus or input: `tools/couch.mjs`, `tools/names.mjs` and `tools/phone.mjs`. Touched the network: `tools/house.mjs`. Touched numbers: `tools/balance.mjs`.
Touched sound: `tools/ears.mjs`.
Changed something you can see: take photographs with `tools/tour.mjs` in **real drawn time** (`for (…) S.tick(1/60)`) and look at them. `S.skip()` hides effects.

## Style of the code

Dense but readable: one thought a line, a short comment that says why, plain names. Numbers live in `src/data/`. Documents in `docs/` are kept true in the same pull request.
