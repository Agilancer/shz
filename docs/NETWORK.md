# Playing from several devices

## For players

1. One computer runs `PLAY.bat` (Mac, Linux: `sh play.sh`), or has it [start by itself](#starting-by-itself). Its title screen shows an address, for example `192.168.1.20:7777`, and a square camera code.
2. A second computer has the game too, started the same way. Without it, or on a phone or tablet: open the address of the first one, or point the camera at the square.
3. Everybody sits down and picks their hero. Then the game asks how you want to play:
   - **Host a game:** you start it, the others come to you. While nobody has come yet, the top of the Hollow says how they get in.
   - **Join a game:** a list of the games on this network. It looks by itself; a new one shows up after a few seconds.
   - **Just us, on this screen:** nobody else sees it. *Let others join* in the menu opens it later.
4. Everybody walks about the same Hollow and goes into the same run. It only ever works inside one network, never over the internet.

- Up to four people in all, on any number of screens. Two on the couch and two on a tablet is fine. More can sit down at any screen, at any time.
- The game on both computers is the better way: every hero stays on the computer of the one who plays it, and controllers work (some browsers only
  allow them on pages that come from the same computer).
- The host picks the map. Everybody else is taken along, also back to town.
- Menus do not stop the world while others are connected.
- If a device loses the connection it keeps trying for about 20 seconds and gets its heroes back exactly where the run is. Nothing is paid twice.
- If the host stops, everybody keeps what they earned.
- If nobody can connect: allow Node.js on *private networks* when Windows asks, and check that all devices use the same network (guest Wi-Fi is often separate).

**Heroes.** Every hero lives on the computer it was made on: in the browser, and as a file in that computer's own `saves/`. Joining somebody else's game does not
copy it there. Only a phone, a tablet or a computer that opened the *address* of another one leaves a second copy in the `saves/` of that computer, because its own browser
may forget; it finds its heroes again under "Kept on the host's computer". Of two copies the later one wins.

**Backup.** Menu, Options, *Back up (name)* saves the hero as a file, for example `Rae 2026-12-29.shz.txt`, where downloads go. *Load a backup* brings it back, on this or any
other computer. A hero who has played on since is not set back by an older file. A browser opens its file window only after a click, a tap or a key, not from a controller.

## Starting by itself

On Windows, `node tools/autostart.mjs on`, once, on the computer that is on the most. After that nobody starts anything: whoever wants to play opens the address in a browser,
also on that computer (`http://localhost:7777`). A bookmark or "add to home screen" makes it one tap.

- It is one shortcut in that person's Startup folder. It begins when they sign in, has no window and waits at port 7777. `node tools/autostart.mjs` says how it stands, `off` takes it away again.
- If a game was started by hand, the one in the background waits and takes over when that one ends. `PLAY.bat` notices it and only opens the page.
- The computer has to be awake. The number in the address can change when the router hands out new ones; the name (`http://<name of the computer>.local:7777`) stays, but some older phones do not know names.
- New pictures, maps and rules are there after loading the page again. A change to `server.js` itself needs `off` and `on`.
- Nothing anybody asks of it may end it, because nobody would start it again. Odd requests get no answer; anything unforeseen is written to `saves/server.log` and it goes on.

## How it works

| File | Does |
|---|---|
| `server.js` | Hands out the game's own files, passes messages, answers `/lan`, keeps `/saves`, calls out on UDP 47474 every two seconds. No dependencies |
| `src/net/lan.js` | Host or guest? Joining, leaving, reconnecting, moving together |
| `src/net/sync.js` | `Caster`: the host's world as small messages. `Mirror`: a `World` that is told what happened |
| `src/net/qr.js` | The camera code |

- **The host's world is the only real one.** A guest's page never decides anything. It sends inputs 30 times a second and requests ("place this here"), the host answers
  with what became of them.
- **20 messages a second**, each with what moves and only what changed of the rest. A busy wave with two people measures about 1.2 KB a message, 23 KB a second.
- **Shots are told once** and flown by each screen on its own. Blocks and towers are sent when they change. Damage numbers are limited to 70 a message.
- **Your own hero moves at once.** A guest walks its own hero with the same `stride()` the host uses and is gently corrected when the two differ.
- **Requests are checked twice:** the mirror refuses at once what cannot work (no money, no room), the host has the last word.
- **A slow guest is cut off, not skipped.** Messages build on each other, so a missing one would leave a wrong world. The guest connects again and is told everything.
- **A host in a background window** keeps its world running with a worker's clock, because browsers stop drawing there.
- **Safety:** only `index.html`, the manifest, `src/` and `assets/` are handed out. Requests must name one of this computer's own addresses, sockets must come from
  the same page (or a `localhost` page of another player). Hero files are checked by name and size. Nothing leaves the local network.

### Messages

| From | Message | Meaning |
|---|---|---|
| guest | `hi { v, dev, people }` | these people want in |
| host | `w { rid, map, seed, stash, specs, slots… }` | this is the world, these are your people |
| host | `s { … }` | what moved and changed (`Caster.snap`) |
| guest | `i { q, p }` | what the hands do |
| guest | `c { i, c }` | person i asks for c |
| guest, host | `add { spec }`, `slot { i }` | one more at that screen |
| host | `no { why }` | no, and why |
| server | `!busy`, `!full`, `!gone` | there is a host, too many screens, the host has left |

Raise `VERSION` in `sync.js` whenever a message changes its shape: two different versions refuse each other politely.

## Tests

- `node tests/run.mjs net qr`: both ends in one process, the real server with real sockets, the camera code read back by a second decoder.
- `node tools/house.mjs <outdir>`: a host with two controllers, a tablet and a phone, each a browser of its own, with the real server between them:
  joining, walking, building, a wave, one more at the tablet, no room for the phone, a lost connection, the end, and the saves.
