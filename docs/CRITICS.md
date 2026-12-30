# The critics

Reviewers look at the running game, not at promises: one with the eyes of thirty years of making 2D games, one with thirty years of pixel art and animation, and since December 2026 a third who looks at the works underneath: rules, saves, network, speed.
All are played by Claude, each on its own, with nothing but the repository and a browser. The owner's rule since December 2026: **as many rounds as it takes, over the whole game**. (Before that it was three at most.)

- [The first game](#the-first-game): two critics, two rounds
- [Growing towers and three new classes](#growing-towers-and-three-new-classes): three critics

# The first game

## Critic one: the game

### Round one: REVISE

| What was wrong | What was done |
|---|---|
| The dead vanished under house roofs | Roofs open for people and cursors, and thin out for the dead and for towers |
| The left trigger laid a block instead of lifting one | It lifts, and sells in tower mode. `tools/couch.mjs` checks it with a controller |
| Newcomers were told everything at once, or nothing | One lesson at a time (`src/ui/coach.js`), and the first wave waits for the first tower |
| Making a hero did not say what a class does | A sentence, four guns and six towers for each class |
| No way to see the whole map | A map view on one button, and a flight along the way at the start |
| Nobody knew where the dead would walk | Dotted ways, new and old, and signs for the gates |
| Bosses came and went without a scene | A card on arrival, an arrow while they are away, slow motion and a last word at the end |
| Levels went unnoticed | Level and bar in the corner, a big word over the hero |
| The backpack opened with the wrong thing selected | A page starts on what is on it |
| The handshake was hard to read | A bigger panel with arrows under the hands and one line of instruction |
| Signs lay under the corners | Signs slide along the rim, clear of every panel |
| Losing just ended | What each person earned, their level, and one tip |

Told to leave alone: laying blocks, corners of one's own, dropping in, the packs.

### Round two: APPROVE

Nine of twelve solved, three partly. No blockers. What was left:

| What was left | What was done |
|---|---|
| The dotted line a newcomer should block often lies behind a panel | The first piece somebody ever lays starts on the line, seven steps from the stockpile |
| "Mend it" opened on "Train your guns" and spent the money there | It opens on mending |
| The second person could not sit down while the first was typing a name | The arrows and the number pad belong to the second person at all times |
| A name somebody had accepted could be swapped by "Surprise me" | An accepted name stays |
| Names of twelve letters were cut in the corner | They fit |
| With four people, gate signs can lie over the kitchen | Left as it is |

## Critic two: the pictures

### Round one: REVISE

| What was wrong | What was done |
|---|---|
| Heroes bleached white when they stood together | People, towers and shots light the ground but do not bloom; one light a muzzle |
| White flashes erased a crowd | A warm rim and a slight lift, never everybody in the same frame |
| Blood trails were dotted lines | Smears along the way, thick first, thin at the end |
| Shots landed on shins | They land on the chest; numbers stand over the head |
| Towers were lost against their own blocks | The top of a block under a tower is dark, its front edge stays lit |
| Bosses hid behind the panels or turned their backs | The camera makes room, their life is in the wave panel, they face you when they act |
| The light was a checkerboard | Clean hard rings |
| Tree crowns and the food court were noise | Crowns of leaf clumps, lit from the upper left; a seventh of the specks |
| All the dead had the same grey hair | Eight dusty colours, on flying heads too |
| Words and pictures ran into each other | Whole pictures, whole titles |
| House walls were too bright | One to two steps darker |
| Far windows broke into stripes | They are averaged with distance and fade into the dark |

Told to leave alone: the figures and bosses, packs, cards, the logo, gibs that belong to their owner.

### Round two: APPROVE

Ten of twelve solved, two half. No blockers. What was left:

| What was left | What was done |
|---|---|
| Damage numbers still stood at the waist | They stand over the head, also for the last hit |
| The big circles at the ends of the skill tree covered the branch names | The names stand clear of the circles |
| The Landlord's sign read backwards when he walked left, and so did every V | Marked figures are baked for both directions, see the art directive |

Both critics approved in their second round, so there was no third.

# Growing towers and three new classes

Every tower changes with its level and its talents, cards give light, the witch, the chef and the headliner arrive, the helicopter flies above the roofs.

## Round one

### Critic one, the game: REVISE

| What was wrong | What was done |
|---|---|
| A trick for "every fifth shot" went off sixty times a second until the tower's first shot | A tower counts from nought. A test holds every such trick to it |
| Making a hero named the class far from its sentence, and guns and towers could not be read | The sentence stands under the class; guns and towers are two stops one can go through, with name and what they do |
| Nine new bricks had no colour of their own on their cards | They have |
| "Flambé" has a letter the pixel type does not know | "Up in Flames" |
| The training page promised another percentage than the game gives | It reads the number the game uses |
| Thirty-six big talents had no picture | They have |
| The tip about the handshake, and "You keep all of it" after keeping nothing | Both say what is true |
| One could not see what a tower had learnt | Its card says so |
| `tools/balance.mjs` played careers without tower cards | It puts them in |

Told to leave alone: the moment a tower steps up, the picture of its four bodies, the coach's lines, refusals at the spot, the handshake panel, the four corners, the screen for a lost controller, the Hollow.

### Critic two, the pictures: REVISE

| What was wrong | What was done |
|---|---|
| Towers in a column ran into one lump | A plum edge round whoever stands in front, shade on what it covers |
| Stars sat on a plate over the block's face | Brass studs in its rim |
| A hero who was hit turned white | A warm rim and a slight lift, three frames |
| Disco beams, the fever and the show beam lay over faces | They lie on the floor, and are quiet between waves |
| The crystal ball's beam was a plain line | It is painted crystal |
| Popcorn on the ground looked like blood | It is the colour of popcorn |
| Shop signs lay over people | They are sorted with the figures |
| The helicopter's beam ran past its pool of light | It ends on the near edge |
| Numbers and words lay on each other | A word moves up |
| Razorwire, Mortar, Diner, Toaster and Haunted Grave changed too little at some steps | A fence, a rack of shells, a parasol, slices of toast, and the stone stays in front |
| Tower list without feet, whisper on the bar, "Wave" under the V | Room for all three |

Told to leave alone: how all the other towers grow, talent parts, the light of cards, heroes and guns, the helicopter, bosses, gore, title, town and maps.

### Critic three, the works underneath: REVISE

| What was wrong | What was done |
|---|---|
| **The first boss that fell broke its killer's ultimate for the rest of the run**, and the handshake with it. A boss has no price, and the meters counted on one | It counts like a small crowd. A test over every boss |
| The same tricks without a shot, after loading too | As above |
| Big fights fell below sixty frames: beams and rings were laid square by square | They are filled in one go, and words are written once and kept. The heaviest scene went from 29 to 21 ms, below the game before all this |
| Walkers could be thrown far off the map | One tile, no further |
| A block under another was lost after loading | It is saved with the one on top |
| A headliner who left during the fever went on hitting | The ultimate ends with the leaving |
| Two tests that could never fail | They can now |

Sound: 84 random runs without a crash, no way ever closed, nothing hurt that must not be hurt, no memory lost in ten minutes, old saves and saved runs come back whole, the network holds.

## Round two

### Critic two, the pictures: REVISE

Thirteen of fourteen solved. What it found this time:

| What was wrong | What was done |
|---|---|
| Many blasts on one spot burned white, worst with the Engineer | Flashes of one colour close together share one light, three different ones are enough anywhere, and the third blast on a spot in a fifth of a second is a small one |
| The hero maker opened scrolled past its own top | It opens at the top, with "That's me" chosen |
| What a gun or a tower does was cut off in the middle of a sentence | The list makes room for the longest sentence |
| The list of towers in the book cut off their feet | Each is a small picture of the whole tower |
| Summons turned into a white cut-out when hit | A warm rim and a slight lift, like people |
| The Sniper vanished in their own smoke, and people melted into a glass tower | Thinner smoke, and a line in the player's colour round whoever stands in smoke or behind glass |
| Notes flew across the Headliner's face | They rise beside the head |
| Words at the cursor and names were tiny with the camera far out | They are as big as the words in the corners |
| The name of the town lay on the fountain | It is said on arrival and then fades |
| The light out of a pack was blunt rods | Rays that run out to a point |
| The plate over a card's name touched the name | Two pixels higher |
| The frame of the portrait ran behind the buttons, and tall hats were cut | A shorter frame, and a hat may stick out over it |
| The album had no pictures | Everything ever found, each in the best frame it came in |
| "Combine cards 1 times" | "Combine cards once" |

### Critic one, the game: REVISE

Everything from round one solved. One big fault, four small ones:

| What was wrong | What was done |
|---|---|
| Rally Banners lifted each other, and every new tower gave the loop another turn: five of them made a gun hundreds of times too strong | A banner takes nothing from other banners. A test works six of them out forty times |
| Left and right jumped out of the row in "Where tonight?" and on some pages | Sideways goes along the row first, and at its end only to what lies on that side |
| Somebody alone was never told that the handshake works with their pet | The whisper, the words over the hero, the tip after losing and the supplies page say so |
| New engineers lose to the first boss of the mall more often than anybody else | The Arc Coil hits harder (17 to 20). Over 80 games a new engineer lost 24 to that boss, now 9 |
| Descriptions cut off in the hero maker, thumbnails without feet | Already done for critic two, who saw a newer copy |

### Critic three, the works underneath: REVISE

All seven from round one solved. Four new ones, two of them older than this work:

| What was wrong | What was done |
|---|---|
| "Try wave N again" gave back an empty hand: the save pointed at the deck that went on being played | The save is a copy. A test plays on after it and then goes back |
| Sixty towers full of cards burned to pure white | Lamps, shots and card light are laid on as "screen", which never adds up to white. Blasts still do |
| Card light was the dearest thing to draw on a phone | More than fifteen lit towers in view, and each shows its best card only: 56 to 44 ms a frame on a slowed-down phone, 30 to 24 on a full desktop screen |
| After a handshake across a car or a hedge both stood inside it | They meet where both have room. 1,332 handshakes across every obstacle of the three places: 1,225 people inside before, none now |

## Round three

### Critic two, the pictures: REVISE, narrowly

Thirteen of fourteen solved, one partly. What it found this time:

| What was wrong | What was done |
|---|---|
| The standard gun's picture stuck out of its panel on the gear page, and with four players the text fell out below | The picture fits the panel, and is half as big where there is little room |
| On a phone held upright everything was half the size it should be | A narrower page with letters as big as on a phone lying down; the wave has its place under the corner |
| The light out of a torn pack was short and always green | It has the colour of the best card in the pack, twice as long, white at the root |
| Long words ran into the frame on the best cards | A long word ends before the frame |
| The line round somebody behind a glass tower ran across the face of whoever stood in front | Whoever stands in front is cut out of it |
| "LEVEL 2!" four times at once | One "LEVEL UP!" for all of them, in the middle |
| Towers page with four players: names cut, words on the frame, the tower on a card slot | Names on two lines, slots beside the tower, the button beside the heading |
| The Engineer's wings were cut off at the sides of the portrait | A wider portrait, and wings may stick out like hats |

## Round four

### Critic two, the pictures: REVISE, narrowly

All eight solved. Four faults on the upright phone, now that it can be read, and one in the shops:

| What was wrong | What was done |
|---|---|
| What a tower does ran off the side of an upright phone | As many lines as it takes, beside the round buttons |
| Ripped cards covered each other on a narrow screen | Two rows, three and two |
| With three or four players some shops left out their workbench without a word | It stands beside the packs where there is no room below |
| Two packs covered each other in a narrow shop; map cards, album rewards and the first hint ran into something | The packs get the whole width and the buttons go below; shorter words; rewards on two lines; the hint sits under the next wave |
| "Golden" five times on top of itself | A word over the dead is left out where it would cross another |
| What a level gives was gold on its first line and grey on its second | The level and its name in gold, everything it does in one colour |

## Asked for by the owner: the packs

The people on the packs had long bare necks and did not look like the people in town. All eight are modelled again: the head rests on the shoulders, and face, hair and
clothes are those of whoever sells the pack.

## Round five

### Critic two, the pictures: REVISE, narrowly

All seven solved; the new packs and the "screen" light are good. Three small repairs asked for, and what we saw ourselves on the way:

| What was wrong | What was done |
|---|---|
| With three or four players a shop's sentence ran under the workbench | It ends before the workbench, on a second line if need be |
| Eight cards stopped in the middle of a sentence | A short sentence for the card, the long one stays in the lists. A test reads every card to the last word |
| Zafir was much paler on the pack than in the shop | Two steps darker, like the portrait |
| The lights of a crowd could flicker at the sixteenth tower | It takes three fewer to go back |
| The name of a branch lay under a node on an upright phone | The word moves out of the way, or is left out |
| Two people on an upright tablet: nearly every page was too narrow | Their books lie one above the other |
| The delivery drone's names ran into each other on a phone | Two rows |
| With four players at 1280x720 "Wardrobe" covered a slot | The slots end above it |

### Critic two, once more: APPROVE

| What was left | What was done |
|---|---|
| A touch player beside somebody else on one screen: hints ran off the edge and across the other person's book, the round buttons lay on the wave display | The wave has its place below the buttons, hints stay whole and are silent while somebody reads there. On an upright screen the buttons have the whole width above the other person's panel |

### Critic one, the game: APPROVE

| What was left | What was done |
|---|---|
| New engineers still lose more often than others on Hard | The Arc Coil at 22. The critic's count on Maple Court, Hard: 24 of 48 lost with 20, 10 of 48 with 22. In the mall on Normal 40 of 40 get past wave 14. The engineer stays the hardest start |
| The words promise a pet to somebody who has none | Without one it is "your own other hand" |

### Critic three, the works underneath: REVISE

| What was wrong | What was done |
|---|---|
| One odd request (`/src/%00`, a hello with a broken address) ended the server, and the one that starts by itself has no window and nobody to start it again | Every request stands on its own; what nobody foresaw is written down and it goes on. A test asks all of them |
| A gun built before its banner missed a part of what the banner gives after loading | Banners are worked out first. A test loads such a game |
| Changing banner cards in a run did not reach a friend's towers | It does |
| The self-start could miss the folder of somebody with an accent in their name | PowerShell answers in UTF-8 |

### Critic three, once more: APPROVE

One thing was left, older than all this: with a touch player and somebody else on one upright screen, the other's panel lay on the round buttons and the first gun was off the screen. The
buttons now have a place of their own, above that panel. With that all three critics have approved the whole game.
