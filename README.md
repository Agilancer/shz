# SECRET HANDSHAKE Z

A hero tower defense with mazing for one to four people on one screen or one network, in detailed pixel art. The dead want the stockpile. You have a deck of blocks, six towers, four guns, a pet and each other.

**Play:** double-click `PLAY.bat` (Mac and Linux: `sh play.sh`). It needs [Node.js](https://nodejs.org) and nothing else; there is nothing to build and nothing to install.

**Together on the couch:** plug in up to four controllers, any make, and press the first button on each. Keyboard, mouse, number pad and touch screens can join in the mix. See [Controls](docs/CONTROLS.md).

**Two computers:** one chooses *Host a game*, the other *Join a game*. Everybody keeps their hero on their own computer, and can back it up to a file under Options. **Phones and tablets:** open the address on the title screen, or point a phone's camera at the square next to it. See [Several devices](docs/NETWORK.md).

**Never start it by hand:** on Windows, run `node tools/autostart.mjs on` once. From then on the game is there whenever that computer is on.

![Maple Court](docs/visuals/map_suburb.png)

- **Three places:** Skyline (rooftops and makeshift bridges), Maple Court (a suburb block where the stockpile moves from house to house) and the Velscour Galleria (a very large mall).
- **Seven classes:** Soldier, Engineer, Cyber Ninja, Sniper Assassin, Street Witch, Night Chef, Headliner. Each has four guns, six towers of its own, its own bricks and a tree of about 200 nodes.
- **Blocks are cards.** Build a deck of 25, turn the pieces, lay them over each other, wall the dead into a long walk. Closing the way completely is not possible.
- **Towers that grow up.** 42 of them. Each gets a new body and a new trick at levels 3, 7 and 12, new parts from its own talent tree, and light and sparks from its cards.
- **Packs to rip,** in your own corner, while the others keep playing. Weapons, armour, capes, wings, pets, gems, enchantments, tower cards, brick cards.
- **Herrington Hollow** between runs: a walkable town with a vendor for every bad habit.
- **300 waves** on four difficulties, bosses on the way, UNLIMITED WAVES after that.
- **The Secret Handshake.** Fill the meter, stand together, follow the moves.

## Documents

| | |
|---|---|
| [Game design](docs/GAME_DESIGN.md) | Every rule and why it is there |
| [Story](docs/STORY.md) | Herrington Hollow, Velscour Corp., who is who |
| [Style guide](docs/STYLE_GUIDE.md) | The look, "Bruised Neon", in depth |
| [Art directives](docs/ART_DIRECTIVE.md) | How to paint something new so that it belongs |
| [Visuals](docs/visuals/) | Line-ups of everything drawn |
| [Architecture](docs/ARCHITECTURE.md) | What is where in the code |
| [Build guide](docs/BUILD_GUIDE.md) | Running, checking, photographing, painting |
| [Handoff](docs/HANDOFF.md) | Where it stands, what was decided, what was not tried |
| [Critics](docs/CRITICS.md) | The critics, their rounds, and what came of them |
| [Several devices](docs/NETWORK.md) | Joining from phones, tablets and other computers, and how it works |
| [Controls](docs/CONTROLS.md) | Controllers, keyboard, touch, and what to do when a controller misbehaves |

## For builders

`node tests/run.mjs` runs every check. `node tools/bake.mjs <pack>` paints an atlas again from the code in `tools/art/`. All pictures in this game are made by code in this repository. The sounds and the music are recordings from the owner's own library, made with OpenAI's sound generation and synthesis; [docs/SOUND.md](docs/SOUND.md) says what plays when.
