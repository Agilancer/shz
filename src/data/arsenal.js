// Classes, guns, skills, towers and bricks. Damage numbers are for level 1; sim/ scales them.
// Guns: slot 0 main (endless ammo), 1 mid, 2 high, 3 heavy. dmg a hit, rate shots a second, range px, n projectiles, spread rad, spd px/s, kind: how it flies.
export const TILE = 32;
export const GUNS = {
  rifle: { cls: 'soldier', slot: 0, n: 'Handshaker', dmg: 9, rate: 5.2, range: 230, spread: 0.05, spd: 620, shot: 'bullet', sfx: 'rifle', d: 'Firm, reliable, never lets go.' },
  shotgun: { cls: 'soldier', slot: 1, n: 'Door Knocker', dmg: 10, rate: 1.5, range: 165, proj: 7, spread: 0.42, spd: 560, shot: 'bullet', knock: 60, pierce: 1, ammo: 60, sfx: 'shotgun', d: 'Knock, knock.' },
  minigun: { cls: 'soldier', slot: 2, n: 'Last Word', dmg: 13, rate: 15, range: 250, spread: 0.13, spd: 700, shot: 'bullet_big', pierce: 1, ammo: 300, spin: 0.8, slow: 0.25, sfx: 'mini', d: 'It always has it.' },
  rocket: { cls: 'soldier', slot: 3, n: 'Big Hello', dmg: 190, rate: 0.9, range: 330, spd: 330, shot: 'rocket', splash: 62, ammo: 14, knock: 110, el: 'fire', sfx: 'rocket', d: 'Waves back from three streets away.' },
  nailgun: { cls: 'engineer', slot: 0, n: 'Nail Biter', dmg: 7, rate: 6.4, range: 210, spread: 0.07, spd: 580, shot: 'nail', pierce: 1, sfx: 'nail', d: 'Building code violation.' },
  welder: { cls: 'engineer', slot: 1, n: 'Arc Buddy', dmg: 15, rate: 4, range: 150, kind: 'chain', chain: 4, el: 'shock', ammo: 120, sfx: 'zap', d: 'Joins things that should not be joined.' },
  sawgun: { cls: 'engineer', slot: 2, n: 'Ripsaw', dmg: 34, rate: 2.2, range: 260, spd: 380, shot: 'sawblade', pierce: 9, bounce: 4, ammo: 60, sfx: 'saw', d: 'Comes back for seconds.' },
  plasma: { cls: 'engineer', slot: 3, n: 'Sun Jar', dmg: 90, rate: 1.4, range: 280, spd: 190, shot: 'plasma_ball', splash: 44, pierce: 30, ammo: 18, el: 'shock', sfx: 'plasma', d: 'Do not open indoors.' },
  shuriken: { cls: 'ninja', slot: 0, n: 'Star Thrower', dmg: 8, rate: 3.6, range: 215, proj: 2, spread: 0.22, spd: 470, shot: 'star', pierce: 1, sfx: 'star', d: 'Wishes granted.' },
  smg: { cls: 'ninja', slot: 1, n: 'Twin Whispers', dmg: 7, rate: 15, range: 185, spread: 0.16, spd: 640, shot: 'bullet', ammo: 260, sfx: 'smg', d: 'They say the same thing, twice.' },
  katana: { cls: 'ninja', slot: 2, n: 'Neon Edge', dmg: 62, rate: 2.3, range: 120, kind: 'slash', arc: 1.3, ammo: 60, sfx: 'slash', d: 'Cuts the lights.' },
  dragonlauncher: { cls: 'ninja', slot: 3, n: 'Dragon Breath', dmg: 40, rate: 1.1, range: 300, proj: 5, spread: 0.7, spd: 300, shot: 'fireball', splash: 40, home: 4, el: 'fire', ammo: 14, sfx: 'rocket', d: 'New year, new you.' },
  pistol: { cls: 'sniper', slot: 0, n: 'Quiet Word', dmg: 19, rate: 2.7, range: 260, spread: 0.02, spd: 760, shot: 'bullet', critB: 0.12, sfx: 'silenced', d: 'Just between us.' },
  crossbow: { cls: 'sniper', slot: 1, n: 'Long Goodbye', dmg: 40, rate: 1.7, range: 300, spd: 560, shot: 'arrow', pierce: 3, el: 'poison', ammo: 50, sfx: 'bow', d: 'Takes a while to sink in.' },
  sniper: { cls: 'sniper', slot: 2, n: 'Kingfisher', dmg: 150, rate: 1.1, range: 420, spd: 1200, shot: 'bullet_big', pierce: 5, critB: 0.2, ammo: 30, sfx: 'sniper', d: 'Perches, waits, dives.' },
  fifty: { cls: 'sniper', slot: 3, n: '.50 Apology', dmg: 520, rate: 0.62, range: 520, kind: 'rail', ammo: 10, knock: 140, critB: 0.2, sfx: 'rail', d: 'Sorry about that.' },
};
export const SKILLS = {
  frag: { n: 'Frag Out', cd: 9, d: 'Lob a grenade at the thickest crowd.' }, decoy: { n: 'Decoy Buddy', cd: 16, d: 'An inflatable friend the dead cannot resist. Pops loudly.' }, blink: { n: 'Blink', cd: 6, d: 'Dash through everything, cutting as you go.' }, smoke: { n: 'Smoke and Mark', cd: 13, d: 'Vanish in smoke; everything near is marked.' },
  danger: { n: 'DANGER CLOSE', ult: 1, d: 'Artillery walks across the whole crowd.' }, overclock: { n: 'OVERCLOCK', ult: 1, d: 'Every tower fires twice as fast for ten seconds.' }, cuts: { n: 'THOUSAND CUTS', ult: 1, d: 'Time slows. You are everywhere.' }, breath: { n: 'ONE BREATH', ult: 1, d: 'Shoot the forty strongest things alive, all at once.' },
};
export const CLASSES = {
  soldier: { n: 'Soldier', tag: 'Hold the line', how: 'Tough. Stands in front and never stops shooting.', guns: ['rifle', 'shotgun', 'minigun', 'rocket'], skill: 'frag', ult: 'danger', towers: ['gatling', 'mortar', 'razor', 'dragon', 'banner', 'bertha'], bricks: ['barbed', 'powder', 'ammo'], hp: 130, speed: 118, ramp: 'olive', color: '#b4bc80', base: { armor: 0.08 } },
  engineer: { n: 'Engineer', tag: 'Let the machines do it', how: 'Builds the best towers and robots. Stays back.', guns: ['nailgun', 'welder', 'sawgun', 'plasma'], skill: 'decoy', ult: 'overclock', towers: ['coil', 'factory', 'cryo', 'magnet', 'hive', 'rail'], bricks: ['conductor', 'coolant', 'battery'], hp: 110, speed: 118, ramp: 'sun', color: '#ffcc48', base: { tDmg: 0.1 } },
  ninja: { n: 'Cyber Ninja', tag: 'Be everywhere', how: 'Fast and fragile. Dances through the crowd.', guns: ['shuriken', 'smg', 'katana', 'dragonlauncher'], skill: 'blink', ult: 'cuts', towers: ['shrine', 'dojo', 'lantern', 'gate', 'koi', 'gong'], bricks: ['toxin', 'neon', 'smoke'], hp: 95, speed: 142, ramp: 'magenta', color: '#ec66ac', base: { dodge: 0.08 } },
  sniper: { n: 'Sniper Assassin', tag: 'One is enough', how: 'Slow, huge hits from very far away.', guns: ['pistol', 'crossbow', 'sniper', 'fifty'], skill: 'smoke', ult: 'breath', towers: ['perch', 'eye', 'ballista', 'claymore', 'roost', 'sat'], bricks: ['scope', 'bounty', 'marked'], hp: 90, speed: 126, ramp: 'violet', color: '#c4a0fa', base: { crit: 0.06 } },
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
  coil: { cls: 'engineer', n: 'Arc Coil', cost: 90, ai: 'chain', dmg: 17, rate: 1.1, range: 116, chain: 4, el: 'shock', sfx: 'zap', d: 'Lightning that leaps from body to body.' },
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
};
export const TOWER_IDS = Object.keys(TOWERS), TMAX = 60;
// Bricks: what a block card can be made of. lv comes from brick upgrade cards.
export const BRICKS = {
  brick: { n: 'Brick', d: 'Honest work.' },
  barbed: { cls: 'soldier', n: 'Barbed Brick', dmg: 5, slow: 0.2, d: 'Cuts and slows whoever brushes past.' }, powder: { cls: 'soldier', n: 'Powder Keg', dmg: 85, need: 14, splash: 58, d: 'Erupts once enough dead have passed. Rebuilds itself.' }, ammo: { cls: 'soldier', n: 'Ammo Crate', mods: { tRate: 0.18 }, d: 'Towers on it fire faster. Drops ammo now and then.' },
  conductor: { cls: 'engineer', n: 'Conductor', dmg: 9, d: 'Conductors close together arc lightning between them.' }, coolant: { cls: 'engineer', n: 'Coolant Brick', chill: 0.12, d: 'Chills everything beside it.' }, battery: { cls: 'engineer', n: 'Battery', mods: { tDmg: 0.14 }, d: 'Towers on it hit harder. Charges the skills of players near it.' },
  toxin: { cls: 'ninja', n: 'Toxin Brick', dmg: 4, d: 'Poisons what passes, again and again.' }, neon: { cls: 'ninja', n: 'Neon Brick', mods: { tCrit: 0.1 }, d: 'Towers on it land more critical hits.' }, smoke: { cls: 'ninja', n: 'Smoke Brick', d: 'Shooters cannot see players who stand on it or beside it.' },
  scope: { cls: 'sniper', n: 'Scope Brick', mods: { tRange: 0.25 }, d: 'Towers on it reach much farther.' }, bounty: { cls: 'sniper', n: 'Bounty Brick', coin: 0.4, d: 'Dead that die beside it drop more cash.' }, marked: { cls: 'sniper', n: 'Marked Brick', mark: 0.15, d: 'Dead that pass it take more damage for a while.' },
};
export const CRITS = { rate: { n: 'Fire rate', mods: { tRate: 0.35 } }, range: { n: 'Range', mods: { tRange: 0.3 } }, crit: { n: 'Critical', mods: { tCrit: 0.2, tCritDmg: 0.3 } }, multi: { n: 'Multishot', mods: { tProj: 1 } }, damage: { n: 'Damage', mods: { tDmg: 0.4 } } };
export const CRIT_IDS = Object.keys(CRITS);
export const TARGETS = ['first', 'strong', 'close', 'weak'];
