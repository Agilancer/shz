# Style guide: "Bruised Neon"

The look of Secret Handshake Z in one line: **toys left out in a haunted city at midnight.** Chunky, characterful pixel figures with real anatomy
under them, modelled like clay, lit by one cold moon, bleeding far more than they should.

The bar is *Vesperwrithe*: solid forms, hard colour clusters, a different surface for every material, faces with intent. The mood board is the owner's
set of arcade zombie-shooter screenshots: big-haired heroes in the middle, hundreds of dead around them, weapons that fill the screen. We take the energy
of those pictures (scale contrast, readable crowds, lavish hair and gear, hot muzzle light on cool ground) and **never copy** a character, tile, icon,
logo or layout from them.

![The dead](visuals/the_dead.png)

## 1. How it is made

Every sprite is painted by code. There are no hand-imported images anywhere in the repo.

1. **Clay** (`tools/art/clay.mjs`): a figure, gun or tower is built once as solid forms (balls, eggs, bars, boxes, cut-outs, lathes, slabs, cloth sheets) in
   its own space, posed on a skeleton, turned to any side, then lit and rendered straight to pixels.
2. **Flat** (`tools/art/flat.mjs`): what faces the eye square on (floors, blocks, signs, cards, icons) is laid by hand-written pixel rules.
3. Both write **indexed** pixels: each is *(ramp, step)*, never an RGB colour. The game picks the ramps when it dresses a sprite, so one zombie sheet
   gives hundreds of zombies, a shirt can be dyed, and a frozen enemy simply wears the ice ramp.
4. `node tools/bake.mjs` packs the result into `assets/`.

## 2. The light

- **One moon**, upper left, a little toward the viewer. It never moves. When a turret turns or a zombie walks away, the light stays where it is.
- **A thin bounce** on the lower right edge, one step up. That is the city's neon.
- **Contact shadow** (AO) wherever two forms meet, and cast shadow from big forms onto small ones.
- Muzzle flashes, fires, lasers and lamps are light too, but the game adds them at run time (additive glows), never the sprite.
- **Light in the world falls in clean, hard rings**, 13 of them, without a dither weave: a weave would lie over every face. Lamps of the place bloom a little.
  People, towers and shots light the ground but never bloom, or four friends standing together would turn white. One gun has one muzzle light.
- **The light of cards** is the one exception to "never bloom": a tower with cards has a hard-edged halo and particles in the colour of the card, because that is what the card was bought for. It lies behind and under the tower, never over a face, and is gone in a second when the tower is sold.
- **Show light lies on the floor**: disco beams, the fever, the headliner's laser. A third as strong between waves. What does cross people (the Satellite's strike) is a thin hot thread in a veil one can see them through.
- **Being hit** shows as a warm one-pixel rim and a slight lift for three frames, never as a white hole, and neighbours do not flash in the same frame. Summons too.
- **Lamps, shots and card light are laid on as `screen`**, so sixty lit towers stay sixty towers; only blasts and beams really add (`lighter`). With more than fifteen lit towers in view each shows its best card only.
- **Flashes do not add up**: blasts of one colour close together share one light, and three different ones are enough anywhere. A crowd may be lit, never erased.
- **Nobody loses themselves**: whoever stands in smoke or behind a glass tower keeps a one-pixel line in their own colour.

## 3. Colour

All colour comes from the ramps in `src/core/palette.js`. Seven steps each, dark to light, and **the hue turns as it climbs**:

- shadows fall into plum and indigo, never black, never grey;
- mids are slightly dusty;
- lights lean to peach on warm things, mint or ice on cold things.

| Use | Ramps |
|---|---|
| The dead | `rot`, `rotPale`, `rotBruise`, `rotGrey`, `rotOlive`, `rotBlue`, with `gut`, `blood`, `bone`, `tar` |
| The unnatural | `ghost`, `ice`, `psy`, `plasma`, `acid`, `toxic` |
| Velscour Corp | `vIron`, `vRed`, `vSteel`, `vSuit`. **Nobody else may wear black iron, blood red and cold steel together.** |
| Heroes | anything saturated. The player must be the brightest, cleanest thing on the ground |
| Ground and walls | `concrete`, `concWarm`, `asphalt`, `brick`, `plaster`, `tile`, `wood`, `earth`, `grass`, kept to steps 1 to 4 so that characters stand out |

Value plan for any screen: **ground dark to middle, enemies middle, heroes and pickups bright, shots and flashes brightest.**

## 4. Edges

- **Outer line**: one pixel. Plum ink (`ink` 0) below and right; on the moonlit side the form's own darkest step, so the edge breathes.
- **Inner lines**: where one form passes in front of another, the one behind drops two or three steps along *its own* ramp. Never draw black lines inside a figure.
- **Towers in a column** cover each other. Whoever stands in front has a plum edge, two to three pixels, where somebody is behind, and the covered part of the one behind is in shade (`edge` and `over` in `src/render/towers.js`). Stars are brass studs in the rim of the block, never a plate on its face.
- Hard clusters only. No blur, no anti-aliasing, no gradients, no dither on characters, no scaled or rotated bitmaps, no lone noisy pixels.

## 5. Shape

- Tile: **32 px**. The world is drawn at about 540 px tall and scaled up by whole or half steps, so every sprite pixel is the same size on screen.
- **Heroes** are toys: head about 45% of the height, lavish hair and hats, small body, **oversized hands** (this is a game about a handshake). About 46 px tall without hair or hat.
- **The dead** are people who went wrong: head about 30% of the height, hunched, long arms, about 56 px. The bigger they are, the smaller the head.
- **Brutes** 90 to 110 px, **bosses** 130 to 200 px. A bigger thing gets *more authored detail*, never bigger pixels.
- Silhouette first. Fill any sprite with one colour: you must still know what it is and which way it faces.

## 6. Materials

| Stuff | How it reads |
|---|---|
| Skin (dead) | matte, blotched one step up and down, veins as thin bent lines, wounds in `gut` with `bone` showing |
| Cloth | creases from `folds()`, ragged hems cut with noise, stains with hard edges |
| Hair | separate tapered locks, each streaked along its length |
| Metal | tight highlight, dark core, bright lower edge; scratches on corners only |
| Glass, slime, lamps | small very bright spot, deep dark opposite, colour strongest at the rim |
| Bone | low contrast, warm, darkest in the gaps |

## 7. Movement

- Everything that walks has 8 frames, plants its feet and drops its hips. The upper body counter-turns, the head lags.
- Attacks: a clear wind-up held long enough to read, one fast strike frame, a slow recovery.
- Recoil belongs to the shooter as well as the gun: towers kick back, heroes lean.
- Hung things (hair, capes, guts, chains, skirts) lag one frame and overshoot.

## 8. Blood and gibs

Lots, and cartoonish. A kill bursts into pieces that came from *that* zombie (its skin, its shirt), thrown away from the shot, bouncing once or twice and staying on the floor.
Blood pools are three flat steps with a hard edge and stay for the whole wave. **When the wave is over everything on the floor fades away**: it waits a second and a half, then goes in three (`SWEEP` in `src/render/fx.js`), and what lands late is swept too. The maps have no blood painted into them, so a clean floor is clean. Ghosts burst into ice, machines into sparks and cogs. Settings can turn it down.
Flying pieces drip most at the start and then run dry; where blood lands it is a **smear along its way**, thick first and thin at the end, never a row of dots.
Shots land on the chest. Damage numbers stand over the head and add up in a crowd.
The dead keep their hair: eight dusty colours, dealt out by number, on the head that flies off too.

## 9. Velscour

- The mark is the **horned V** (`src/art/vmark.js`): left blade lit, right blade in shade. Never mirror it, stretch it or recolour it outside `vSteel` on `vIron`, `vRed` or `vSuit`.
- It belongs on everything of theirs: trucks, soldiers, crates, towers, screens, shopping bags, the pin on the boss's lapel. It never appears on anything of the heroes'.
- **Velscour himself is a man in a business suit.** Tall, immaculate, polite, and the most frightening thing in the game. No robe, no horns, no monster form.
- They look expensive and clean where everything else is ruined.

## 10. Lettering and panels

- 5 x 7 pixel type for reading, fat drawn capitals for titles (`src/core/font.js`). It knows plain letters only: no accents. A word is written once and kept, so words may be many. Titles are two-tone with a plum drop.
- Panels are dark indigo with a one-pixel lit top edge and the owner's player colour as trim. Rarity is always shown by colour **and** by pips, so nobody needs to tell colours apart.

## 11. Before you call it finished

1. View it at 1x and 4x, front and back, on a dark floor and on a pale floor.
2. Fill it with black. Still readable?
3. Put it next to a hero and a shambler. Same world, same pixel, same light?
4. Play its loop. Do the feet stay put? Does anything flicker?
