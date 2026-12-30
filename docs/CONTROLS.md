# Controls

Everybody at the screen has their own hands, their own corner and their own menus. Nobody ever has to share a controller or wait for "player 1".
The gun aims and shoots by itself at the nearest of the dead it can see.

## Who can play on one screen

One to four people, in any mixture of:

| Hands | Notes |
|---|---|
| Up to 4 controllers | Xbox, PlayStation, Nintendo and most others, by cable or Bluetooth |
| Keyboard and mouse | the left half of the keyboard |
| Arrow keys and number pad | a second person on the same keyboard |
| Touch screen | a phone or tablet: one person |

**Sitting down:** on the title screen press the first button (A, cross) on each controller. Every controller gets its own place, picks or makes its own hero
and keeps its own save. Browsers only show a controller once a button on it has been pressed, and stay silent until somebody clicks or presses a key once.

**Your name** comes first when you make a hero. A name is suggested; the first letter you give replaces it. With the keyboard to yourself, type it and press
Enter. With a controller, half a keyboard or a finger, pick the letters from the board (B takes one away, Menu is done). Two people on one keyboard pick
letters until one of them is ready; then the other may type. Up to 12 letters; accents are left out, because the game's lettering has none. Later:
**Pause, Change my name**. Everybody sees it at once, on other screens too, and the save keeps it.

**Later:** an unused controller can jump in at any time, in the town or in the middle of a wave. Leave from the pause menu.

## The buttons

| | Controller | Keyboard | Arrows and number pad |
|---|---|---|---|
| Walk | left stick | WASD | arrows |
| Skill | left trigger, or A | Space | Num 7 or K |
| Ultimate | right trigger | X | Num 9 or O |
| Last, next gun | shoulders, or cross left and right | 1 to 4, wheel | Num 4, Num 6 |
| Lay blocks | X | Q, right click | Num 1 or , |
| Build towers | Y | E, click a tower | Num 2 or . |
| Ready: start the wave | cross up | G | Num + or ] |
| Secret Handshake | cross down (or A and B together) | H | Num 8 or P |
| Backpack | View, Share, minus | Tab | Num * or I |
| Map: see the whole place | press the left stick | Z | Num / or U |
| Pause | Menu, Options, plus | Escape | End or J |
| No, done | B | Backspace | Num . or M |
| Lift a block, sell a tower | left trigger | C or Delete | Num - or N |

While **laying blocks**: the left stick or the cross moves the piece square by square, the right stick still walks, the shoulders turn it, X (or pressing
the right stick) goes to the next card of the five, A lays it, left trigger lifts one of your own, B is done. On the keyboard 1 to 5 pick a card; with a mouse or a finger, press it.

While **building towers**: the shoulders choose the tower, A builds or upgrades, right shoulder changes what it aims at, left trigger sells, B is done.

The pictures of the buttons follow the controller in *that* person's hands: Xbox letters, PlayStation shapes, Nintendo's letters (its A and B sit the
other way round, so the lower button is always "yes"), or plain numbers.

## When something is odd

- **A controller goes to sleep or its battery dies:** the game waits. Switch it back on and it is the same hero again, or press the first button on any other
  free controller (or Enter on the keyboard) to take over, or let the others go on alone. In a network game the world does not wait, but the hero does.
- **A controller nobody knows** (its driver does not say which button is which): the game asks for each button once and remembers it for that model.
  *Options, Teach this controller* does the same for any controller whose buttons feel wrong; *Usual buttons* undoes it.
- **A controller without sticks:** its cross walks. Ready and Go fight are in the pause menu.
- **Steam or a driver shows one controller twice:** the copy is noticed (it presses what the first one pressed a blink before) and gets no place.
- **Rumble** can be switched off in Options. Each controller shakes only for its own hero, all of them for bosses and handshakes.
- **Somebody runs off the screen:** the camera draws back as far as it can; after that an arrow in their colour shows where they are.

## For whoever changes this

`src/core/input.js` turns hardware into `Device`s with the same small set of actions; `seatPads()` decides which physical pad belongs to whom,
`learn()` stores taught layouts in `localStorage['shz.pads']`. `Pilot.update` in `src/ui/hud.js` gives the actions their meaning, `src/ui/cardart.js`
draws the buttons, `Run.missing()` and `Run.joiners()` handle dropouts and drop-ins.

Tests: `node tests/run.mjs pads` (the input layer alone) and `node tools/couch.mjs <outdir> [1280x720]` (four made-up controllers play a whole evening in a
real browser: joining, teaching, shopping, building, fighting, losing, swapping and handing over controllers).
