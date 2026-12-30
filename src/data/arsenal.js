// Classes, guns, skills, towers and bricks. Damage numbers are for level 1; sim/ scales them.
// Guns: four for every class (slot 0 to 3), all of them endless. Every one does the same damage a second to whoever it aims at (GUN_DPS, below): they differ in how
// that feels. rate shots a second, range px, proj projectiles, spread rad, spd px/s, kind: how it flies, side: the share everybody else gets who is hit by the same shot,
// after: how much more the first one gets when it burns on, bleeds on or comes back.
export const TILE = 32;
export const GUNS = {
  rifle: { cls: 'soldier', slot: 0, n: 'Handshaker', rate: 5.2, range: 230, spread: 0.05, spd: 620, shot: 'bullet', pierce: 1, side: 0.6, sfx: 'rifle', d: 'Firm, reliable, never lets go.' },
  shotgun: { cls: 'soldier', slot: 1, n: 'Door Knocker', rate: 1.5, range: 165, proj: 7, spread: 0.3, spd: 560, shot: 'bullet', knock: 60, pierce: 1, side: 0.5, sfx: 'shotgun', d: 'Knock, knock.' },
  minigun: { cls: 'soldier', slot: 2, n: 'Last Word', rate: 15, range: 250, spread: 0.1, spd: 700, shot: 'bullet_big', pierce: 1, spin: 0.5, slow: 0.25, side: 0.8, sfx: 'mini', d: 'It always has it.' },
  rocket: { cls: 'soldier', slot: 3, n: 'Big Hello', rate: 0.9, range: 330, spd: 330, shot: 'rocket', splash: 62, knock: 110, el: 'fire', side: 0.24, after: 0.4, sfx: 'rocket', d: 'Waves back from three streets away.' },
  nailgun: { cls: 'engineer', slot: 0, n: 'Nail Biter', rate: 6.4, range: 210, spread: 0.07, spd: 580, shot: 'nail', pierce: 1, side: 0.6, sfx: 'nail', d: 'Building code violation.' },
  welder: { cls: 'engineer', slot: 1, n: 'Arc Buddy', rate: 4, range: 150, kind: 'chain', chain: 4, el: 'shock', side: 0.5, sfx: 'zap', d: 'Joins things that should not be joined.' },
  sawgun: { cls: 'engineer', slot: 2, n: 'Ripsaw', rate: 2.2, range: 260, spd: 380, shot: 'sawblade', pierce: 9, bounce: 4, side: 0.35, sfx: 'saw', d: 'Comes back for seconds.' },
  plasma: { cls: 'engineer', slot: 3, n: 'Sun Jar', rate: 1.4, range: 280, spd: 190, shot: 'plasma_ball', splash: 44, pierce: 5, el: 'shock', side: 0.15, after: 0.9, sfx: 'plasma', d: 'Do not open indoors.' },
  shuriken: { cls: 'ninja', slot: 0, n: 'Star Thrower', rate: 3.6, range: 215, proj: 2, spread: 0.22, spd: 470, shot: 'star', pierce: 1, side: 0.6, sfx: 'star', d: 'Wishes granted.' },
  smg: { cls: 'ninja', slot: 1, n: 'Twin Whispers', rate: 15, range: 185, spread: 0.11, spd: 640, shot: 'bullet', pierce: 1, side: 0.7, sfx: 'smg', d: 'They say the same thing, twice.' },
  katana: { cls: 'ninja', slot: 2, n: 'Neon Edge', rate: 2.3, range: 120, kind: 'slash', arc: 1.3, side: 0.5, sfx: 'slash', d: 'Cuts the lights.' },
  dragonlauncher: { cls: 'ninja', slot: 3, n: 'Dragon Breath', rate: 1.1, range: 300, proj: 5, spread: 0.7, spd: 300, shot: 'fireball', splash: 40, home: 4, el: 'fire', side: 0.75, after: 0.1, sfx: 'rocket', d: 'New year, new you.' },
  pistol: { cls: 'sniper', slot: 0, n: 'Quiet Word', rate: 2.7, range: 260, spread: 0.02, spd: 760, shot: 'bullet', critB: 0.12, pierce: 1, side: 0.7, sfx: 'silenced', d: 'Just between us.' },
  crossbow: { cls: 'sniper', slot: 1, n: 'Long Goodbye', rate: 1.7, range: 300, spd: 560, shot: 'arrow', pierce: 3, el: 'poison', side: 0.65, after: 0.8, sfx: 'bow', d: 'Takes a while to sink in.' },
  sniper: { cls: 'sniper', slot: 2, n: 'Kingfisher', rate: 1.1, range: 420, spd: 1200, shot: 'bullet_big', pierce: 5, critB: 0.2, side: 0.95, sfx: 'sniper', d: 'Perches, waits, dives.' },
  fifty: { cls: 'sniper', slot: 3, n: '.50 Apology', rate: 0.62, range: 520, kind: 'rail', knock: 140, critB: 0.2, side: 0.95, sfx: 'rail', d: 'Sorry about that.' },
  wand: { cls: 'witch', slot: 0, n: 'Magic Word', rate: 3.6, range: 225, spread: 0.12, spd: 330, shot: 'wisp', home: 5, pierce: 1, side: 0.6, sfx: 'wand', d: 'It is not please.' },
  broom: { cls: 'witch', slot: 1, n: 'Clean Sweep', rate: 1.9, range: 150, kind: 'slash', arc: 1.6, wave: 'leaves', knock: 130, side: 0.4, sfx: 'broom', d: 'Tidies the street.' },
  potion: { cls: 'witch', slot: 2, n: 'Bottoms Up', rate: 1.3, range: 250, kind: 'lob', shot: 'flask', splash: 54, el: 'poison', puddle: 1, side: 0.14, after: 0.95, sfx: 'flask', d: 'Do not ask what is in it.' },
  grimoire: { cls: 'witch', slot: 3, n: 'Required Reading', rate: 1.2, range: 320, proj: 7, spread: 2.4, spd: 240, shot: 'ghostling', home: 7, pierce: 1, el: 'void', side: 0.7, sfx: 'book', d: 'Chapter one: they all die.' },
  shakers: { cls: 'chef', slot: 0, n: 'Salt and Pepper', rate: 4.4, range: 180, proj: 3, spread: 0.2, spd: 430, shot: 'pepper', pierce: 1, side: 0.6, sfx: 'shakers', d: 'Season to taste.' },
  cleaver: { cls: 'chef', slot: 1, n: 'Chop Chop', rate: 1.7, range: 200, spd: 330, shot: 'cleaver_shot', pierce: 99, back: 1, w: 9, side: 0.4, after: 0.45, sfx: 'cleaver', d: 'Always comes back to the kitchen.' },
  fryer: { cls: 'chef', slot: 2, n: 'Deep Fryer', rate: 11, range: 150, kind: 'cone', arc: 0.42, el: 'fire', slow: 0.15, side: 0.18, sfx: 'fryer', d: 'Hot, crispy, legally dead.' },
  pizza: { cls: 'chef', slot: 3, n: 'Extra Large', rate: 0.95, range: 360, spd: 260, shot: 'pizza_shot', pierce: 14, hop: 14, w: 15, knock: 60, side: 0.18, sfx: 'pizza', d: 'Delivered in thirty seconds.' },
  guitar: { cls: 'rocker', slot: 0, n: 'Six String', rate: 4.6, range: 220, spread: 0.1, spd: 400, shot: 'note', pierce: 1, side: 0.7, sfx: 'guitar', d: 'Three chords and a grudge.' },
  mic: { cls: 'rocker', slot: 1, n: 'Feedback', rate: 2.1, range: 165, kind: 'cone', arc: 0.55, look: 'sound', stunC: 0.16, knock: 90, side: 0.2, sfx: 'mic', d: 'Is this thing on?' },
  lazer: { cls: 'rocker', slot: 2, n: 'Lighting Rig', rate: 7.5, range: 270, kind: 'rail', thin: 1, side: 0.6, sfx: 'lazer', d: 'Not certified for indoor use.' },
  amp: { cls: 'rocker', slot: 3, n: 'Eleven', rate: 0.85, range: 330, spd: 300, shot: 'soundwave', pierce: 99, w: 34, knock: 170, side: 0.22, sfx: 'amp', d: 'One louder.' },
};
/** What every weapon does a second to the one it aims at, with nothing learnt and nothing worn. A hit is worth whatever makes that come out, so no weapon can drift away from the others. */
export const GUN_DPS = 100, CRIT = 0.05, CRIT_DMG = 1.8;
/** How often one shot hits the one it is aimed at, criticals counted in (c: how much they add; n: projectiles). */
export const hitsOf = (D, c, n) => (D.kind === 'chain' || D.kind === 'rail' || D.kind === 'cone' ? c : D.kind === 'slash' ? c + 0.7 * n : c * n) * (1 + (D.after || 0));
for (const D of Object.values(GUNS)) { D.dmg = GUN_DPS / (D.rate * hitsOf(D, 1 + (CRIT + (D.critB || 0)) * (CRIT_DMG - 1), D.proj || 1)); }
export const SKILLS = {
  frag: { n: 'Frag Out', cd: 9, d: 'Lob a grenade at the thickest crowd.' }, decoy: { n: 'Decoy Buddy', cd: 16, d: 'An inflatable friend the dead cannot resist. Pops loudly.' }, blink: { n: 'Blink', cd: 6, d: 'Dash through everything, cutting as you go.' }, smoke: { n: 'Smoke and Mark', cd: 13, d: 'Vanish in smoke; everything near is marked.' },
  hex: { n: 'Ribbit', cd: 12, d: 'Turns the nearest dead into frogs. Frogs do not bite.' }, meal: { n: 'Hot Meal', cd: 14, d: 'Heals everybody near. The well-fed shoot faster.' }, dive: { n: 'Stage Dive', cd: 8, d: 'Leap into the crowd. They do not catch you.' },
  danger: { n: 'DANGER CLOSE', ult: 1, d: 'Artillery walks across the whole crowd.' }, overclock: { n: 'OVERCLOCK', ult: 1, d: 'Every tower fires twice as fast for ten seconds.' }, cuts: { n: 'THOUSAND CUTS', ult: 1, d: 'Time slows. You are everywhere.' }, breath: { n: 'ONE BREATH', ult: 1, d: 'Shoot the forty strongest things alive, all at once.' },
  witching: { n: 'WITCHING HOUR', ult: 1, d: 'For nine seconds whoever dies gets up again, on your side.' }, rush: { n: 'DINNER RUSH', ult: 1, d: 'Ten seconds: everybody heals, shoots faster and earns double.' }, fever: { n: 'DANCE FEVER', ult: 1, d: 'Every one of the dead has to dance. Dancing hurts.' },
};
export const CLASSES = {
  soldier: { n: 'Soldier', tag: 'Hold the line', how: 'Tough. Stands in front and never stops shooting.', guns: ['rifle', 'shotgun', 'minigun', 'rocket'], skill: 'frag', ult: 'danger', towers: ['gatling', 'mortar', 'razor', 'dragon', 'banner', 'bertha'], bricks: ['barbed', 'powder', 'tools'], hp: 130, speed: 118, ramp: 'olive', color: '#b4bc80', base: { armor: 0.08 } },
  engineer: { n: 'Engineer', tag: 'Let the machines do it', how: 'Builds the best towers and robots. Stays back.', guns: ['nailgun', 'welder', 'sawgun', 'plasma'], skill: 'decoy', ult: 'overclock', towers: ['coil', 'factory', 'cryo', 'magnet', 'hive', 'rail'], bricks: ['conductor', 'coolant', 'battery'], hp: 110, speed: 118, ramp: 'sun', color: '#ffcc48', base: { tDmg: 0.1 } },
  ninja: { n: 'Cyber Ninja', tag: 'Be everywhere', how: 'Fast and fragile. Dances through the crowd.', guns: ['shuriken', 'smg', 'katana', 'dragonlauncher'], skill: 'blink', ult: 'cuts', towers: ['shrine', 'dojo', 'lantern', 'gate', 'koi', 'gong'], bricks: ['toxin', 'neon', 'smoke'], hp: 95, speed: 142, ramp: 'magenta', color: '#ec66ac', base: { dodge: 0.08 } },
  sniper: { n: 'Sniper Assassin', tag: 'One is enough', how: 'Slow, huge hits from very far away.', guns: ['pistol', 'crossbow', 'sniper', 'fifty'], skill: 'smoke', ult: 'breath', towers: ['perch', 'eye', 'ballista', 'claymore', 'roost', 'sat'], bricks: ['scope', 'bounty', 'marked'], hp: 90, speed: 126, ramp: 'violet', color: '#c4a0fa', base: { crit: 0.06 } },
  witch: { n: 'Street Witch', tag: 'Turn them into something nice', how: 'Shots find their own way. Turns the dead on each other.', guns: ['wand', 'broom', 'potion', 'grimoire'], skill: 'hex', ult: 'witching', towers: ['cauldron', 'pumpkin', 'scarecrow', 'crystal', 'grave', 'blackcat'], bricks: ['salt', 'candle', 'rune'], hp: 98, speed: 124, ramp: 'jade', color: '#6fdca8', base: { tArea: 0.1 } },
  chef: { n: 'Night Chef', tag: 'Everybody eats', how: 'Feeds friends, brings in money. Best up close.', guns: ['shakers', 'cleaver', 'fryer', 'pizza'], skill: 'meal', ult: 'rush', towers: ['grill', 'popcorn', 'fridge', 'noodle', 'toaster', 'diner'], bricks: ['chilli', 'grease', 'tipjar'], hp: 122, speed: 116, ramp: 'crimson', color: '#ff8a7a', base: { regen: 1 } },
  rocker: { n: 'Headliner', tag: 'Play it louder', how: 'Shoves, stuns, shows off. Towers keep time.', guns: ['guitar', 'mic', 'lazer', 'amp'], skill: 'dive', ult: 'fever', towers: ['speaker', 'disco', 'drums', 'turntable', 'lasers', 'pyro'], bricks: ['woofer', 'strobe', 'stage'], hp: 102, speed: 132, ramp: 'cyan', color: '#6fd0ff', base: { tRate: 0.06 } },
};
export const CLASS_IDS = Object.keys(CLASSES);
// Towers. cost: cash for level 1. ai: how it behaves (sim/towers.js). range in px. d: what it does, in plain words.
export const TOWERS = {
  gatling: { cls: 'soldier', n: 'Gatling Nest', cost: 60, ai: 'gun', dmg: 7, rate: 4, range: 120, shot: 'bullet', spd: 620, spin: 1.6, spinT: 3, head: 1, sfx: 'mini', d: 'Spins up: the longer it fires, the faster it gets.' },
  mortar: { cls: 'soldier', n: 'Mortar Pit', cost: 110, ai: 'lob', dmg: 42, rate: 0.5, range: 230, min: 60, splash: 46, shot: 'shell', head: 1, slow: 0.35, el: 'fire', sfx: 'mortar', d: 'Lobs shells over everything. Craters slow the dead. Cannot hit close by.' },
  razor: { cls: 'soldier', n: 'Razorwire Spool', cost: 80, ai: 'wire', dmg: 20, rate: 2.5, range: 80, slow: 0.35, sfx: 'wire', d: 'Unrolls wire over the path beside it: cuts and slows all who cross.' },
  dragon: { cls: 'soldier', n: 'Dragonmouth', cost: 130, ai: 'flame', dmg: 9, rate: 10, range: 106, arc: 0.55, el: 'fire', head: 1, sfx: 'flame', d: 'A cone of fire that leaves the ground burning.' },
  banner: { cls: 'soldier', n: 'Rally Banner', cost: 120, ai: 'aura', dmg: 0, rate: 1, range: 104, aura: { tDmg: 0.22, tRate: 0.15 }, sfx: 'drum', d: 'Towers and players near it hit harder and faster.' },
  bertha: { cls: 'soldier', n: 'Big Bertha', cost: 320, ai: 'lob', dmg: 250, rate: 0.085, range: 420, min: 90, splash: 84, shot: 'shell', head: 1, big: 1, el: 'fire', target: 'strong', sfx: 'bertha', d: 'One colossal shell at the biggest thing alive.' },
  coil: { cls: 'engineer', n: 'Arc Coil', cost: 90, ai: 'chain', dmg: 22, rate: 1.1, range: 116, chain: 4, el: 'shock', sfx: 'zap', d: 'Lightning that leaps from body to body.' },
  factory: { cls: 'engineer', n: 'Tank Bot Factory', cost: 150, ai: 'spawn', dmg: 36, rate: 1, range: 130, unit: 'tankbot', max: 2, every: 7, uhp: 190, sfx: 'clank', d: 'Builds tank bots that march out and hold the dead in place.' },
  cryo: { cls: 'engineer', n: 'Cryo Vent', cost: 100, ai: 'pulse', dmg: 11, rate: 0.8, range: 88, chill: 0.34, el: 'ice', sfx: 'ice', d: 'Chills all around it. Enough chill freezes; the frozen shatter.' },
  magnet: { cls: 'engineer', n: 'Magnet Crane', cost: 140, ai: 'pull', dmg: 60, rate: 0.4, range: 150, head: 1, pull: 90, sfx: 'magnet', d: 'Yanks the dead back along the path. Pulls coins to you.' },
  hive: { cls: 'engineer', n: 'Drone Hive', cost: 170, ai: 'hive', dmg: 9, rate: 2.4, range: 900, drones: 2, sfx: 'buzz', d: 'Drones that hunt anywhere on the map.' },
  rail: { cls: 'engineer', n: 'Rail Driver', cost: 240, ai: 'rail', dmg: 150, rate: 0.42, range: 300, head: 1, el: 'shock', target: 'line', sfx: 'rail', d: 'A beam through everything in a straight line.' },
  shrine: { cls: 'ninja', n: 'Shuriken Shrine', cost: 80, ai: 'boomerang', dmg: 15, rate: 1.2, range: 128, proj: 2, shot: 'star', spd: 260, sfx: 'star', d: 'Blades that cut going out and coming home.' },
  dojo: { cls: 'ninja', n: 'Mirage Dojo', cost: 150, ai: 'spawn', dmg: 60, rate: 1.7, range: 140, unit: 'clone', max: 2, every: 7, uhp: 80, sfx: 'whoosh', d: 'Clones of light leap out and duel what comes near.' },
  lantern: { cls: 'ninja', n: 'Poison Lantern', cost: 100, ai: 'cloud', dmg: 11, rate: 0.45, range: 112, el: 'poison', splash: 40, sfx: 'hiss', d: 'Drifting clouds. Its poison jumps to others on death.' },
  gate: { cls: 'ninja', n: 'Katana Gate', cost: 110, ai: 'gate', dmg: 34, rate: 4, range: 230, el: 'void', sfx: 'hum', d: 'Two gates in a clear line stretch a blade of light between them.' },
  koi: { cls: 'ninja', n: 'Gravity Koi Pond', cost: 160, ai: 'vortex', dmg: 30, rate: 0.2, range: 150, splash: 74, sfx: 'whirl', d: 'A whirlpool that gathers the dead into one spot.' },
  gong: { cls: 'ninja', n: 'Storm Gong', cost: 190, ai: 'gong', dmg: 105, rate: 0.26, range: 118, stun: 0.9, el: 'shock', sfx: 'gong', d: 'A ring of sound that stuns. More dead, more thunder.' },
  perch: { cls: 'sniper', n: 'Longshot Perch', cost: 110, ai: 'gun', dmg: 58, rate: 0.55, range: 330, far: 0.9, shot: 'bullet_big', spd: 1100, pierce: 1, critB: 0.12, head: 1, target: 'strong', sfx: 'sniper', d: 'Reaches across the map. The farther the target, the harder it hits.' },
  eye: { cls: 'sniper', n: 'Marked Eye', cost: 100, ai: 'mark', dmg: 0, rate: 1.4, range: 200, mark: 0.25, head: 1, sfx: 'ping', d: 'Never shoots. What it stares at takes more damage from everyone.' },
  ballista: { cls: 'sniper', n: 'Venom Ballista', cost: 130, ai: 'gun', dmg: 44, rate: 0.6, range: 190, shot: 'bolt', spd: 520, pierce: 5, el: 'poison', head: 1, sfx: 'bow', d: 'One bolt pins several of the dead and poisons them all.' },
  claymore: { cls: 'sniper', n: 'Claymore Dispenser', cost: 90, ai: 'mine', dmg: 60, rate: 0.36, range: 96, splash: 42, max: 5, head: 1, el: 'fire', sfx: 'click', d: 'Keeps the path in front of it mined.' },
  roost: { cls: 'sniper', n: 'Raven Roost', cost: 120, ai: 'roost', dmg: 13, rate: 1.5, range: 170, coin: 0.2, sfx: 'caw', d: 'Ravens that peck out eyes and steal coins from the living dead.' },
  sat: { cls: 'sniper', n: 'Execution Satellite', cost: 280, ai: 'sat', dmg: 90, rate: 0.5, range: 2000, exec: 0.12, el: 'void', sfx: 'sat', d: 'Finishes off anything nearly dead, anywhere on the map.' },
  cauldron: { cls: 'witch', n: 'Bubbling Cauldron', cost: 90, ai: 'brew', dmg: 30, rate: 0.75, range: 146, splash: 40, shot: 'flask', sfx: 'brew', d: 'Throws fire, frost and poison, one after another.' },
  pumpkin: { cls: 'witch', n: 'Pumpkin Alley', cost: 100, ai: 'bowl', dmg: 36, rate: 0.42, range: 250, shot: 'pumpkin_shot', spd: 150, knock: 90, sfx: 'bowl', d: 'Bowls pumpkins up the path. The dead are the pins.' },
  scarecrow: { cls: 'witch', n: 'Scarecrow', cost: 110, ai: 'fear', dmg: 40, rate: 0.24, range: 118, n_: 5, fear: 1.5, sfx: 'fear', d: 'Frightens the dead: they turn and run back the way they came.' },
  crystal: { cls: 'witch', n: 'Crystal Ball', cost: 130, ai: 'focus', dmg: 6.5, rate: 8, range: 150, hot: 3, el: 'void', target: 'strong', sfx: 'focus', d: 'Stares at one of them. The longer it stares, the more it hurts.' },
  grave: { cls: 'witch', n: 'Friendly Grave', cost: 140, ai: 'spawn', dmg: 54, rate: 1.3, range: 140, unit: 'spook', max: 2, every: 6, uhp: 130, sfx: 'grave', d: 'Ghosts who are on your side climb out and box.' },
  blackcat: { cls: 'witch', n: 'Black Cat', cost: 210, ai: 'luck', dmg: 115, rate: 0.27, range: 260, splash: 50, sfx: 'cat', d: 'It crosses their path. Then a piano falls on somebody.' },
  grill: { cls: 'chef', n: 'Street Grill', cost: 70, ai: 'sear', dmg: 8, rate: 3, range: 76, el: 'fire', sfx: 'grill', d: 'Cooks everybody who walks past it.' },
  popcorn: { cls: 'chef', n: 'Popcorn Cannon', cost: 100, ai: 'pop', dmg: 10, rate: 4.4, range: 132, splash: 22, shot: 'kernel', sfx: 'pop', d: 'Pop. Pop. Pop pop pop pop pop.' },
  fridge: { cls: 'chef', n: 'Open Fridge', cost: 110, ai: 'gust', dmg: 24, rate: 0.7, range: 116, arc: 0.6, chill: 0.3, el: 'ice', sfx: 'fridge', d: 'Somebody left the door open. A gust of cold blows them stiff.' },
  noodle: { cls: 'chef', n: 'Noodle Bar', cost: 130, ai: 'tie', dmg: 34, rate: 0.3, range: 132, ties: 4, share: 0.3, sfx: 'noodle', d: 'Ties them together with noodles. Hurt one and you hurt them all.' },
  toaster: { cls: 'chef', n: 'Turbo Toaster', cost: 90, ai: 'gun', dmg: 17, rate: 0.9, range: 150, proj: 2, shot: 'toast', spd: 340, hop: 2, head: 1, sfx: 'toaster', d: 'Fires toast that bounces from head to head.' },
  diner: { cls: 'chef', n: 'Lunch Counter', cost: 140, ai: 'serve', dmg: 0, rate: 0.17, range: 120, pay: 3, sfx: 'bell', d: 'Sells dinner while you fight. Pays you and feeds whoever is near.' },
  speaker: { cls: 'rocker', n: 'Wall of Speakers', cost: 80, ai: 'wave', dmg: 28, rate: 0.8, range: 150, shot: 'soundwave_s', spd: 250, knock: 70, w: 17, head: 1, sfx: 'speaker', d: 'A wave of sound that goes through everybody and shoves them back.' },
  disco: { cls: 'rocker', n: 'Disco Ball', cost: 110, ai: 'beams', dmg: 21, rate: 6, range: 122, beams: 3, sfx: 'disco', d: 'Beams of light that go round and round. They are hotter than they look.' },
  drums: { cls: 'rocker', n: 'Drum Kit', cost: 130, ai: 'beat', dmg: 17, rate: 1.7, range: 96, sfx: 'drums', d: 'Every beat hurts. On every fourth, the towers near it fire at once.' },
  turntable: { cls: 'rocker', n: 'Turntable', cost: 140, ai: 'rewind', dmg: 95, rate: 0.2, range: 134, n_: 4, pull: 110, sfx: 'scratch', d: 'Scratches the record. Four of them have to walk it all again.' },
  lasers: { cls: 'rocker', n: 'Laser Rig', cost: 170, ai: 'multi', dmg: 11, rate: 6, range: 160, n_: 3, el: 'shock', sfx: 'lasers', d: 'Three lasers, three targets, all the time.' },
  pyro: { cls: 'rocker', n: 'Pyro Rig', cost: 220, ai: 'jets', dmg: 62, rate: 0.42, range: 190, splash: 32, n_: 3, el: 'fire', sfx: 'pyro', d: 'Columns of fire right under their feet, on cue.' },
};
export const TOWER_IDS = Object.keys(TOWERS), TMAX = 60;
// Bricks: what a block card can be made of. lv comes from brick upgrade cards.
export const BRICKS = {
  brick: { n: 'Brick', d: 'Honest work.' },
  barbed: { cls: 'soldier', n: 'Barbed Brick', dmg: 5, slow: 0.2, d: 'Cuts and slows whoever brushes past.' }, powder: { cls: 'soldier', n: 'Powder Keg', dmg: 85, need: 14, splash: 58, d: 'Erupts once enough dead have passed. Rebuilds itself.' }, tools: { cls: 'soldier', n: 'Tool Crate', mods: { tRate: 0.18 }, d: 'Towers on it fire faster. Now and then somebody finds money in it.' },
  conductor: { cls: 'engineer', n: 'Conductor', dmg: 9, d: 'Conductors close together arc lightning between them.' }, coolant: { cls: 'engineer', n: 'Coolant Brick', chill: 0.12, d: 'Chills everything beside it.' }, battery: { cls: 'engineer', n: 'Battery', mods: { tDmg: 0.14 }, d: 'Towers on it hit harder. Charges the skills of players near it.' },
  toxin: { cls: 'ninja', n: 'Toxin Brick', dmg: 4, d: 'Poisons what passes, again and again.' }, neon: { cls: 'ninja', n: 'Neon Brick', mods: { tCrit: 0.1 }, d: 'Towers on it land more critical hits.' }, smoke: { cls: 'ninja', n: 'Smoke Brick', d: 'Shooters cannot see players who stand on it or beside it.' },
  scope: { cls: 'sniper', n: 'Scope Brick', mods: { tRange: 0.25 }, d: 'Towers on it reach much farther.' }, bounty: { cls: 'sniper', n: 'Bounty Brick', coin: 0.4, d: 'Dead that die beside it drop more cash.' }, marked: { cls: 'sniper', n: 'Marked Brick', mark: 0.15, d: 'Dead that pass it take more damage for a while.' },
  salt: { cls: 'witch', n: 'Salt Line', slow: 0.3, d: 'The dead hate salt. They slow down and burn a little.' }, candle: { cls: 'witch', n: 'Candle Brick', mods: { tArea: 0.22 }, d: 'Towers on it hit a wider area.' }, rune: { cls: 'witch', n: 'Rune Brick', soul: 0.3, d: 'One in three who die beside it get up on your side.' },
  chilli: { cls: 'chef', n: 'Chilli Brick', dmg: 5, d: 'Sets fire to whoever brushes past.' }, grease: { cls: 'chef', n: 'Greasy Brick', d: 'They slip and fall over beside it.' }, tipjar: { cls: 'chef', n: 'Tip Jar', tip: 0.35, d: 'Kills by the tower on it pay a third more.' },
  woofer: { cls: 'rocker', n: 'Woofer', knock: 1, d: 'Every few seconds it kicks everybody beside it away.' }, strobe: { cls: 'rocker', n: 'Strobe Brick', d: 'Now and then it stuns whoever passes.' }, stage: { cls: 'rocker', n: 'Stage Brick', mods: { tCritDmg: 0.4 }, d: 'Towers on it land bigger critical hits. You shoot faster on it.' },
};
export const CRITS = { rate: { n: 'Fire rate', mods: { tRate: 0.35 } }, range: { n: 'Range', mods: { tRange: 0.3 } }, crit: { n: 'Critical', mods: { tCrit: 0.2, tCritDmg: 0.3 } }, multi: { n: 'Multishot', mods: { tProj: 1 } }, damage: { n: 'Damage', mods: { tDmg: 0.4 } } };
export const CRIT_IDS = Object.keys(CRITS);
export const TARGETS = ['first', 'strong', 'close', 'weak'];
