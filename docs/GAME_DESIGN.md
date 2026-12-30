# Game design: Secret Handshake Z

A hero tower defense with mazing for one to four players on one couch or one network. You run, shoot, build a maze out of blocks, put towers on the
blocks, and defend one stockpile against 300 waves. Between waves and between runs you rip card packs, build decks, dress up and grow huge skill trees.

**Pillars**
1. *The maze is yours.* Every wall on the map is a card you drew and turned and placed.
2. *Always one more pack.* Something is always about to pop: a level, a pack, a wave, a boss.
3. *Better together.* Everything is stronger when two players touch gloves.
4. *Horde spectacle.* Hundreds of dead, tons of gibs, enormous guns, always readable.

## 1. The loop

`Herrington Hollow (shop, dress, deck, trees)` → `pick a map, difficulty and wave` → `build phase ⇄ wave` → `boss every 10 waves` → `loot, packs, levels` → town.

- **Build phase**: draw blocks from your deck, place them, buy towers. Ready up to start early for bonus cash. **Wave**: you can still build and shoot.
- **Lose** when the stockpile is empty. Everything earned is kept. A run is saved at the start of every wave and can be resumed.
- **Win** a map on a difficulty by beating wave 300. That unlocks **UNLIMITED WAVES** for that map and difficulty. For now any starting wave can be picked.

## 2. The grid

| Cell | Walk | Build | Shots pass |
|---|---|---|---|
| `.` build ground | yes | **yes** | yes |
| `:` no-build ground (roads, doorways, bridges, spawn aprons) | yes | no | yes |
| `~` pit (drop between roofs, fountain, atrium) | no | no | yes |
| `#` wall (house walls, stair huts, shop walls) | no | no | **no** |

- **Blocks** stop enemies. Enemies cannot hurt them. Players and their pets **hop up** onto them and **hop off** again: a real little jump that starts just before the edge, with a puff of dust and a thud. On top they walk along the wall.
- **Towers never stop a player.** You walk straight through them. A tower turns to glass while anybody stands behind it, and whoever stands there keeps a line in their own colour. The same in smoke.
- **Blocks can be laid over blocks.** The new piece takes the cells it covers. A tower standing there is left exactly as it is, on the brick it already has; plain brick never replaces a better one. Lifting the piece brings back what was under it.
- A block is refused if it would seal off *any* spawn point or *any* living enemy from the stockpile, or if a new cell is not build ground. The ghost piece shows green or red per cell and says why.
- All spawn points that this map can use are marked from the start with a number; the ones used by the *next* wave pulse, and a line of arrows shows the path the dead will take right now.
- **Critical squares**: a few ground cells glow. A tower on a block that covers one gets its bonus (fire rate, range, critical chance, extra projectiles, damage, or two of these at once). More of them, and stronger, with wave, level and skills.

## 3. Block cards and the 25-card deck

- Your blocks are **cards**. You build a **deck of exactly 25**. Every round **five** of them come up by chance. All five are on the screen, and you lay them in **any order**. What you did not lay goes back when the next round starts.
- **Rotate** the piece any way. If the hand is no good, the backpack changes it for **other cards** (the first time free with some skills, then for money). Whoever starts at a later wave gets a few extra hands before it.
- When all 25 have been drawn the deck is **shuffled** and drawing begins again.
- Shapes are connected and fit in 5 x 5. A new player owns only shapes of one to four cells. Bigger and odder shapes come from packs. A card has: shape, rarity, brick type, and sometimes a perk (*gives cash when placed*, *comes with a critical square*, *echo: draws another*).
- Skill nodes can **add shapes**: each takes the place of your plainest card, so it stays 25. They can also **ban** a kind of shape so that it is skipped and redrawn.

**Bricks.** Everyone has *Brick*. Each class has three more, upgraded by cards:

| Class | Brick | What it does |
|---|---|---|
| Soldier | **Barbed** | cuts and slows whoever brushes past |
| | **Powder Keg** | erupts when enough dead have passed, then rebuilds itself |
| | **Tool Crate** | towers on it fire faster; now and then somebody finds money in it |
| Engineer | **Conductor** | linked conductors arc lightning between them |
| | **Coolant** | chills everything next to it |
| | **Battery** | charges skills and towers near it |
| Cyber Ninja | **Toxin** | poisons what passes, stacking |
| | **Neon** | towers on it crit more; marks the dead in light |
| | **Smoke** | shooters cannot see past it; players on it are hidden |
| Sniper Assassin | **Scope** | towers on it reach much farther |
| | **Bounty** | dead that die beside it drop more coin |
| | **Marked** | dead passing it take more damage for a while |
| Street Witch | **Salt Line** | slows and burns a little |
| | **Candle** | towers on it hit a wider area |
| | **Rune** | one in three who die beside it get up on your side |
| Night Chef | **Chilli** | sets fire to whoever brushes past |
| | **Grease** | they slip and fall over |
| | **Tip Jar** | kills by the tower on it pay a third more |
| Headliner | **Woofer** | every few seconds it kicks everybody beside it away |
| | **Strobe** | now and then it stuns whoever passes |
| | **Stage** | towers on it land bigger critical hits; people on it shoot faster |

## 4. Classes

Each has four guns (there is no ammo: every one is endless, and every one does the same damage a second to whoever it aims at; they differ in range, spread and how many they hit), an active skill, an ultimate, six towers and three bricks. Guns **fire by themselves at the nearest enemy**; you steer and choose the gun.

### Soldier: *hold the line*
Guns: `rifle` **Handshaker**, `shotgun` **Door Knocker**, `minigun` **Last Word**, `rocket` **Big Hello**. Skill: *Frag Out*. Ultimate: *Danger Close* (walking artillery).

| id | Tower | Unique because |
|---|---|---|
| `gatling` | **Gatling Nest** | spins up: the longer it fires, the faster it gets |
| `mortar` | **Mortar Pit** | lobs over everything, any range but its own feet; craters slow |
| `razor` | **Razorwire Spool** | fires no shots: unrolls wire along the path beside it that shreds and slows |
| `dragon` | **Dragonmouth** | a cone of fire that leaves burning ground |
| `banner` | **Rally Banner** | an aura: nearby towers and players hit harder and faster; drums on boss waves. Banners never lift each other |
| `bertha` | **Big Bertha** | one colossal shell every few seconds at the biggest thing alive |

### Engineer: *let the machines do it*
Guns: `nailgun` **Nail Biter**, `welder` **Arc Buddy**, `sawgun` **Ripsaw**, `plasma` **Sun Jar**. Skill: *Decoy Buddy*. Ultimate: *Overclock*.

| id | Tower | Unique because |
|---|---|---|
| `coil` | **Arc Coil** | lightning that leaps from body to body |
| `factory` | **Tank Bot Factory** | builds stout tank bots that walk out and hold the dead in place |
| `cryo` | **Cryo Vent** | freezes all round it; frozen dead shatter |
| `magnet` | **Magnet Crane** | drags the dead backward along the path, and pulls coins to you |
| `hive` | **Drone Hive** | a swarm that hunts anywhere on the map and returns to recharge |
| `rail` | **Rail Driver** | a beam through everything in a straight line |

### Cyber Ninja: *be everywhere*
Guns: `shuriken` **Star Thrower**, `smg` **Twin Whispers**, `katana` **Neon Edge**, `dragonlauncher` **Dragon Breath**. Skill: *Blink*. Ultimate: *Thousand Cuts*.

| id | Tower | Unique because |
|---|---|---|
| `shrine` | **Shuriken Shrine** | returning blades that hit going out and coming back |
| `dojo` | **Mirage Dojo** | light clones that leap out and duel what comes near |
| `lantern` | **Poison Lantern** | a drifting cloud; poison that spreads on death |
| `gate` | **Katana Gate** | two gates in line stretch a blade of light between them |
| `koi` | **Gravity Koi Pond** | a whirlpool that gathers the dead into one spot |
| `gong` | **Storm Gong** | a ring of sound that stuns, stronger the more dead it hits |

### Sniper Assassin: *one is enough*
Guns: `pistol` **Quiet Word**, `crossbow` **Long Goodbye**, `sniper` **Kingfisher**, `fifty` **.50 Apology**. Skill: *Smoke and Mark*. Ultimate: *One Breath*.

| id | Tower | Unique because |
|---|---|---|
| `perch` | **Longshot Perch** | reaches across the map; more damage with distance |
| `eye` | **Marked Eye** | never shoots: marks targets so everything else hits harder |
| `ballista` | **Venom Ballista** | a bolt that pins several dead together |
| `claymore` | **Claymore Dispenser** | keeps the path in front of it mined |
| `roost` | **Raven Roost** | ravens that peck eyes and steal coin from the living dead |
| `sat` | **Execution Satellite** | finishes off anything below a sliver of health, map-wide |

### Street Witch: *turn them into something nice*
Guns: `wand` **Magic Word** (finds its own way), `broom` **Clean Sweep**, `potion` **Bottoms Up**, `grimoire` **Required Reading**. Skill: *Ribbit* (the nearest dead are frogs for a while). Ultimate: *Witching Hour* (whoever dies gets up again on your side).

| id | Tower | Unique because |
|---|---|---|
| `cauldron` | **Bubbling Cauldron** | throws fire, frost and poison by turns |
| `pumpkin` | **Pumpkin Alley** | bowls pumpkins up the path that go through everybody and shove them back |
| `scarecrow` | **Scarecrow** | frightens the dead: they walk back the way they came |
| `crystal` | **Crystal Ball** | stares at one of them, and hurts more the longer it stares |
| `grave` | **Friendly Grave** | ghosts climb out and box |
| `blackcat` | **Black Cat** | a piano falls on somebody |

### Night Chef: *everybody eats*
Guns: `shakers` **Salt and Pepper**, `cleaver` **Chop Chop** (comes back), `fryer` **Deep Fryer**, `pizza` **Extra Large**. Skill: *Hot Meal* (heals everybody near; the well-fed shoot faster). Ultimate: *Dinner Rush* (heal, shoot faster, earn double).

| id | Tower | Unique because |
|---|---|---|
| `grill` | **Street Grill** | cooks everybody within reach, all the time |
| `popcorn` | **Popcorn Cannon** | very many very small blasts |
| `fridge` | **Open Fridge** | a gust of cold in one direction |
| `noodle` | **Noodle Bar** | ties some of them together: hurt one and you hurt them all |
| `toaster` | **Turbo Toaster** | toast that bounces from head to head |
| `diner` | **Lunch Counter** | never shoots: pays you and feeds whoever is near. Each further counter earns less |

### Headliner: *play it louder*
Guns: `guitar` **Six String**, `mic` **Feedback**, `lazer` **Lighting Rig**, `amp` **Eleven**. Skill: *Stage Dive*. Ultimate: *Dance Fever* (every one of the dead has to dance, and dancing hurts).

| id | Tower | Unique because |
|---|---|---|
| `speaker` | **Wall of Speakers** | a wave that goes through everybody and shoves them back |
| `disco` | **Disco Ball** | beams that go round and round |
| `drums` | **Drum Kit** | hurts on the beat; on every fourth the towers near it fire at once |
| `turntable` | **Turntable** | winds a few of the dead back along the way they came |
| `lasers` | **Laser Rig** | three targets at the same time |
| `pyro` | **Pyro Rig** | columns of fire right under their feet |

### What makes a tower grow

A tower is powered up in three ways, and each has its own look, so that one glance says what a tower is made of:

| | How long | What it changes |
|---|---|---|
| **Level** in the run (cash) | this run | At levels **3, 7 and 12** the tower gets a new body and learns something new. The tower card says what comes next. At 20, 30 and 45 it earns a star |
| **Talents** (its own tree) | for ever | Every big talent builds a part onto the tower: a second barrel, wings, a chimney, a rack of bottles. Mastery (3, 12 and 24 points) dresses the foot of it |
| **Cards** (six slots) | while it is in the slot | Light: a glow in the colour of the card, and its own particles. Higher rarity, more of it |

The three lessons of all 42 towers are in `src/data/ranks.js`, with the reason beside each. Two of something for the price of one would double a tower at a stroke, so where a lesson adds a second barrel each of the two is a little weaker.
`tests/towers.mjs` fights every rank, every talent and every card on every tower, with and without, on the same street with the same dice. If nothing turns out differently, it fails.

## 5. The enemy

Two sides: **the dead** (green, sick, sad, ordinary people of the city) and **Velscour Corp** (black, clean, armed).

| id | Who | Trick |
|---|---|---|
| `shambler` | six neighbours | numbers |
| `runner` | the jogger | sprints |
| `crawler` | half a man | low, quick, hard to hit with heavy shells |
| `bloater` | man on holiday | bursts into acid |
| `brute` | the docker with one arm grown huge | tough, knocks players down |
| `spitter` | throat full of acid | spits at players |
| `screamer` | the woman in white | screams: the dead near her run |
| `hollow` | what is left of someone | floats over pits and through blocks slowly |
| `hound` | company guard dog, flayed | packs, very fast |
| `grip` | a severed hand | climbs over blocks |
| `riot` | dead guard with a shield | blocks shots from the front |
| `trooper` | rifleman | shoots players |
| `drone` | quadcopter | flies, shoots players |
| `exorcist` | Occult Division | wards the dead round it against damage |
| `heavy` | walking minigun | suppresses players |
| `psyop` | floating mind in a jacket | pulls and confuses players, blinks |
| `stitcher` | plague surgeon | heals and raises the fallen |

**Bosses** every 10 waves, in turn, each with its own attacks and a big entrance: `landlord` **The Landlord**, `hoa` **Karen of the HOA**, `manager` **The Night Manager**, `biggrip` **The Big Grip**, `colonel` **Colonel Cross**, `choir` **The Choir**, `vtitan` **V-Titan**, and `velscour` **Mr. Velscour**, a man in a business suit who only wants to shake your hand.

Elites (from wave 15) carry one trait: *Armoured, Swift, Vampiric, Splitting, Shielded, Explosive, Frozen heart, Golden*.

Enemies always head for the stockpile. They hit players who get in the way, shoot players in range, and ignore blocks and towers. They *can* hurt what towers summon.

## 6. Secret Handshake

The heart of the game. Kills fill a shared **shake meter**. When it is full, two players who meet and press Shake both get a big warning (SECRET HANDSHAKE INCOMING!), then 3, 2, 1, and then play a short **sequence** in time (slap, bump, snap, spin). The better the timing, the bigger the blast and the longer the buff for everybody. Each pair has its own handshake that **grows by one move** each bond level, and it is saved. Alone, you shake with your pet. Helping up a fallen player is a handshake too.

## 7. Cards and packs

Bought from people in town with **Hollow Bucks**; also from bosses, levels, quests and one free pack a day. Packs are **torn open in your own corner** and flipped one by one. Odds are printed on the pack. Six rarities, foil versions, and a promise: the last card is Rare or better, and a Legendary comes within 30 packs. *Packs can never be bought with real money.*

| Pack | From | Holds |
|---|---|---|
| Arms Pack | Garrick Ironhand | weapon cards |
| Threads Pack | Stevie the Stronger | helms, chests, arms, feet |
| Drip Pack | Stevie the Stronger | capes, back pieces, dyes |
| Mason Pack | Jamie the Curator | block shape cards |
| Works Pack | Jamie the Curator | tower upgrade and brick upgrade cards |
| Spell Pack | Lily Belle the Veiled | enchantment cards |
| Gem Pouch | Zafir the Lapidary | gems |
| Critter Crate | Rowena | pets and treats |
| Black Bag | Malakor | anything, better odds, limited stock |

- **Weapon cards** have a level, stats and up to three sockets for **gems** and one **enchantment**, all removable.
- **DPS**: every weapon shows its damage a second in *these* hands (level, clothes, skills and pet counted): damage x shots x rate x average criticals, one target, all shots landing. Blasts, chains, burns and poison are left out, and so is training bought during a run. A card in the bag, pointed at or tapped, is set beside the one carried in that place (or the standard gun). `dps()` in `src/sim/players.js` uses the same numbers the guns fire with.
- **Combine**: feed copies or spares to a card to raise its stars; three of one rarity fuse into one of the next at Homunculus's bench; money levels cards.
- **Armour** changes how you look. Every piece ever owned joins the **wardrobe**: wear the stats of one and the look of another.
- **Pets** follow, fight, fetch coins and give a bonus. They level and grow twice.

## 8. Growth

- **Names.** Everybody says what they are called before anything else, and may change it later from the pause menu.
- **Player level** → skill points for the class tree (about 200 nodes in eight branches with keystones that change the rules, shape nodes and shape bans).
- **Tower levels** → points for that tower's own tree (31 nodes, three branches with two big talents each).
- **Weapons, armour and pets** by combining and money. **Bond level** between two players. **Collection album** with rewards and a picture of everything ever found. **Quests** each day.

## 9. Maps

1. **Skyline** (`rooftops`): metro roofs tied together by scaffold planks, cranes and window-washer rigs, far above the street. Pits between roofs let you shoot across. Heavy parallax, clouds below you, and wind.
2. **Maple Court** (`suburb`): a square block with four roads round it making eight entrances. The stockpile sits in one of the houses, a different one each run. Roofs fade when you walk in. You can build indoors.
3. **Velscour Galleria** (`mall`): a two-wing shopping mall with an open atrium, a dead fountain and shops you can build in and out of.

## 10. Difficulty

| | Health | Damage | Rewards |
|---|---|---|---|
| Easy | x0.6 | x0.6 | x1 |
| Normal | x1 | x1 | x1.5 |
| Hard | x1.7 | x1.4 | x2.2 |
| HELL | x3 | x2 | x3.5 |

More players: more and tougher enemies, better drops, one shared stockpile.

**How hard it is meant to be.** Measured with `tools/balance.mjs`, where bots play real profiles. A brand-new hero alone, who builds sensibly, comes about this far:

| | First hurt | The stockpile falls |
|---|---|---|
| Easy (even with a clumsy player) | wave 10 to 30 | after wave 50 |
| Normal | wave 12 to 20 | wave 24 to 60 |
| Hard | wave 3 to 14 | wave 14 to 22 |
| HELL | wave 3 to 13 | wave 10 to 17 |

- Ordinary dead wear the stockpile down bit by bit. A boss at the stockpile is an emergency with time to act, not an instant end.
- A tower level is worth a little less than it costs, so many towers of different kinds beat one big one.
- No tower should do more than about half of a class's damage. `node tools/balance.mjs towers` shows share of damage against share of money.
- **Fury.** Whoever is kept from the stockpile much longer than the walk takes glows red, shrugs off stuns, pulls and roadblocks, stops healing and speeds up. So no wave lasts for ever, however good the crowd control.
