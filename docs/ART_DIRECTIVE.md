# Art directive: what to paint, and the contract it must meet

Read `STYLE_GUIDE.md` first; it says how things must look. This file says what exists, what it is called, and how the game expects to receive it.

## The order from the owner
- "Make all the art FAR more detailed." "Actually cool like Vesperwrithe."
- Reference the arcade zombie-shooter screenshots for energy, density and charm; **do not copy them**.
- Velscour himself is a guy in a business suit.
- Tons of blood and gibs. Towers and weapons must look fantastic, with effects to match.

## How a painter works
1. Write `tools/art/<module>.mjs` whose default export is `{ kindName: { w, h, ox, oy, k, clips, variants, views | dirs, pitch, look, paint(c, a) } }` (see the head of `tools/art/studio.mjs`).
   `foes_dead.mjs` is the worked example. Shared parts are in `kit.mjs` and `human.mjs`.
2. Look at it: `node tools/art/look.mjs tools/art/<module>.mjs out.png kind,kind clip+clip 0,2,4 4`. Look often. Look at front, back and every clip.
3. Ship it: `node tools/bake.mjs <pack>`. Pack names are in `tools/art/packs.json`. Fix every "touches the edge of its cell".
4. The game reads it through `src/art/atlas.js`.

Rules: the anchor (`ox`, `oy`) is the point on the ground under the thing. Model everything at true size (never scale a finished picture). Colours that the game may change use slots (`$skin`, `$hair`, `$a`, `$b`, `$c`, `$d`, `$eye`, `$glow`); give defaults in `look`. Things that aim use `dirs` (0 faces right, then clockwise on screen) so the light stays put; walkers use front and back views and the game mirrors them. **A walker with a V or with words on it** also gets the views `l` and `m`: front and back again with the marks written backwards (`FLIP` in `src/art/vmark.js`), so that they read right once the game has mirrored them. Every soldier has them; bosses are listed in `MARKED` in `tools/art/bosses.mjs`.

## The list

**dead** `shambler`(6) `runner` `bloater` `brute` `crawler` `spitter` `screamer` `hollow` `hound` `grip`: clips `walk` 8, `atk` 6.
**velscour** `riot` `trooper` `drone` `exorcist` `heavy` `psyop` `stitcher`: the same clips. For shooters `atk` frame 3 is the shot.
**bosses** `landlord` `hoa` `manager` `biggrip` `colonel` `choir` `vtitan` `velscour`: `walk` 8, `atk` 8 (blow lands on frame 4), `cast` 8 (special), 130 to 200 px tall.
**heroes** parts drawn separately and laid together by depth in `src/art/hero.js`: body, legs, hair, face, helm, chest, arms, feet, cape, back.
**guns** all 28, `dirs: 24`, three tiers of grandeur, gloved hands on them.
**pets** twelve, three stages each: `idle` 4, `walk` 6, `atk` 4.
**towers** 42, four bodies each: `<id>_base` and, if it aims, `<id>_head` with `dirs: 16`. The body follows the level in the run (1, 3, 7, 12). **Every step must be a new silhouette, not a new colour**: taller, wider, more barrels, and still the same tower.
**tower parts** one for every big talent, laid onto the body by depth in `src/art/tower.js`: `tools/art/parts/<class>.mjs`, `tools/art/more/<class>_parts.mjs`. A part says what the talent does (a second barrel for a second shot, bellows for a longer flame). Mastery dresses the foot of any tower: `tools/art/towerkit.mjs`. `tests/art.mjs` measures that each body and each part really changes the picture.
**tower light** is what cards add, and only cards: a halo in the card's own colour, a pattern on the ground, particles (`src/render/towers.js`). No card changes the body, and no body glows by itself like a card does.
A tower **stands on the block's raised top**, never over the whole picture of the block: its foot is at `SEAT` (`src/render/stage.js`), it throws a shadow on the top, and the block's front face stays in full view ([before and after](visuals/tower_seats.png)). Barrels, flashes, beams, lights and the ghost of a tower in hand follow the same height.
**blocks** twenty-two brick types that join up, five kinds of critical square.
**fx** shots, blasts, flames, clouds, gibs, pools, pickups, marks.
**world**, **town** floors, walls, roofs, props, parallax layers, buildings.
**cards** card faces, packs, icons, panels, the logo. The people on the packs are in `sellers.mjs`: whoever sells the pack, as they stand in town.

## The critics
Reviewers who look only at rendered pictures, real play and running code: one for the game, one for the pictures, one for the works underneath. Verdict: APPROVE or REVISE with a ranked list. They get as many rounds as they need; what is still open is written down. The log is `CRITICS.md`.
