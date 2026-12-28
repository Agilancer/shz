# The two critics

Two reviewers looked at the running game, not at promises: one with the eyes of thirty years of making 2D games, one with thirty years of pixel art and animation.
Both were played by Claude, each on its own, with nothing but the repository and a browser. The owner's rule: **no more than three rounds each**, then move on.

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
