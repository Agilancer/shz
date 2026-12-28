// The enemy, in numbers. head: where a boss's face is, from its feet (for its portrait); end: what is said when it falls. hp and dmg at wave 1 on Normal; spd px/s; r body radius; cash dropped; bite: what a blow does to the stockpile.
// from: the first wave it can appear in. w: how common. cost: how much of a wave's budget it takes. move: walk | climb | float | fly.
export const FOES = {
  shambler: { n: 'Neighbour', hp: 46, dmg: 9, spd: 39, r: 9, cash: 3, bite: 1, from: 1, w: 10, cost: 1, skins: ['rot', 'rotPale', 'rotGrey', 'rotOlive', 'rotBlue'] },
  runner: { n: 'Jogger', hp: 32, dmg: 8, spd: 87, r: 8, cash: 4, bite: 1, from: 3, w: 6, cost: 1.3, skins: ['rotBlue', 'rotPale', 'rot'] },
  crawler: { n: 'Half a Man', hp: 36, dmg: 7, spd: 54, r: 9, cash: 3, bite: 1, from: 4, w: 5, cost: 1.1, low: 1, skins: ['rotPale', 'rotGrey'] },
  hound: { n: 'Company Dog', hp: 38, dmg: 10, spd: 114, r: 9, cash: 5, bite: 1, from: 6, w: 4, cost: 1.5, pack: 4, team: 'v', skins: ['rotBruise', 'rotGrey'] },
  bloater: { n: 'Holidaymaker', hp: 210, dmg: 12, spd: 28, r: 14, cash: 9, bite: 3, from: 7, w: 3, cost: 4, burst: { r: 52, dmg: 26, el: 'acid' }, skins: ['rotOlive', 'rot'] },
  spitter: { n: 'Sore Throat', hp: 70, dmg: 10, spd: 38, r: 9, cash: 7, bite: 1, from: 9, w: 4, cost: 2.4, shoot: { range: 150, cd: 2.6, spd: 170, dmg: 12, shot: 'acid_glob' }, skins: ['rotGrey', 'rotOlive'] },
  grip: { n: 'The Grip', hp: 60, dmg: 9, spd: 68, r: 9, cash: 6, bite: 1, from: 12, w: 3, cost: 2, move: 'climb', skins: ['rotPale', 'rot', 'skin2'] },
  trooper: { n: 'Velscour Trooper', hp: 104, dmg: 12, spd: 47, r: 9, cash: 10, bite: 1, from: 13, w: 4, cost: 3, team: 'v', shoot: { range: 185, cd: 1.9, burst: 3, spd: 330, dmg: 7, shot: 'bullet' } },
  screamer: { n: 'The Woman in White', hp: 122, dmg: 12, spd: 42, r: 9, cash: 11, bite: 1, from: 16, w: 2, cost: 4, scream: { r: 130, cd: 7, haste: 0.6, t: 3 }, skins: ['rotPale'] },
  brute: { n: 'The Docker', hp: 736, dmg: 32, spd: 32, r: 19, cash: 26, bite: 8, from: 15, w: 2, cost: 9, heavy: 1, slam: 46, skins: ['rotBruise', 'rot', 'rotGrey'] },
  riot: { n: 'Riot Guard', hp: 228, dmg: 14, spd: 35, r: 11, cash: 14, bite: 2, from: 19, w: 3, cost: 4.5, team: 'v', shield: 0.75 },
  hollow: { n: 'Hollow', hp: 104, dmg: 11, spd: 47, r: 9, cash: 11, bite: 1, from: 22, w: 3, cost: 3.5, move: 'float', ghost: 1 },
  drone: { n: 'V-Drone', hp: 84, dmg: 0, spd: 66, r: 10, cash: 12, bite: 1, from: 24, w: 3, cost: 3.5, team: 'v', move: 'fly', robot: 1, shoot: { range: 165, cd: 1.4, spd: 300, dmg: 8, shot: 'bullet' } },
  exorcist: { n: 'Exorcist', hp: 262, dmg: 14, spd: 37, r: 10, cash: 22, bite: 2, from: 28, w: 1.6, cost: 7, team: 'v', ward: { r: 96, k: 0.45 } },
  stitcher: { n: 'Stitcher', hp: 244, dmg: 12, spd: 40, r: 10, cash: 22, bite: 2, from: 33, w: 1.6, cost: 7, team: 'v', heal: { r: 110, k: 0.12, cd: 3 } },
  psyop: { n: 'Psyop', hp: 298, dmg: 0, spd: 42, r: 11, cash: 26, bite: 2, from: 38, w: 1.4, cost: 8, team: 'v', move: 'float', shoot: { range: 200, cd: 2.4, spd: 130, dmg: 16, shot: 'orb_psy', home: 1.6 }, blink: 5 },
  heavy: { n: 'Walking Gun', hp: 1084, dmg: 24, spd: 28, r: 18, cash: 44, bite: 8, from: 42, w: 1.2, cost: 14, heavy: 1, team: 'v', shoot: { range: 190, cd: 3.4, burst: 14, gap: 0.07, spread: 0.3, spd: 340, dmg: 6, shot: 'bullet_big' } },
};
export const FOE_IDS = Object.keys(FOES);
export const BOSSES = {
  landlord: { n: 'The Landlord', head: [13, -97], t: 'Rent was due yesterday', end: 'EVICTED', hp: 1080, dmg: 40, spd: 24, r: 28, bite: 40, cash: 260, acts: ['slam', 'summon'], minion: 'shambler' },
  hoa: { n: 'Karen of the HOA', head: [10, -110], t: 'Your lawn is a violation', end: 'MEMBERSHIP CANCELLED', hp: 1220, dmg: 34, spd: 32, r: 24, bite: 40, cash: 300, acts: ['fines', 'charge', 'summon'], minion: 'runner' },
  manager: { n: 'The Night Manager', head: [2, -110], t: 'You called for me?', end: 'CLOSING TIME', hp: 1510, dmg: 44, spd: 28, r: 28, bite: 45, cash: 340, acts: ['charge', 'slam', 'summon'], minion: 'bloater' },
  biggrip: { n: 'The Big Grip', head: [0, -52], t: 'It just wants to hold on', end: 'LOST ITS GRIP', hp: 1100, dmg: 48, spd: 34, r: 34, bite: 45, cash: 380, acts: ['leap', 'slam', 'summon'], minion: 'grip', move: 'climb' },
  colonel: { n: 'Colonel Cross', head: [5, -120], t: 'Velscour Asset Protection', end: 'DISHONOURABLY DISCHARGED', hp: 1660, dmg: 38, spd: 32, r: 22, bite: 45, cash: 420, acts: ['volley', 'airstrike', 'summon'], minion: 'trooper', team: 'v' },
  choir: { n: 'The Choir', head: [3, -108], t: 'Everybody, now', end: 'QUIET, PLEASE', hp: 1870, dmg: 30, spd: 20, r: 34, bite: 50, cash: 460, acts: ['scream', 'orbs', 'summon'], minion: 'hollow' },
  vtitan: { n: 'V-Titan', head: [15, -127], t: 'Model year next', end: 'WARRANTY VOID', hp: 2300, dmg: 52, spd: 24, r: 32, bite: 60, cash: 520, acts: ['minigun', 'airstrike', 'slam'], minion: 'drone', team: 'v', robot: 1 },
  velscour: { n: 'Mr. Velscour', head: [1, -121], t: 'A pleasure to finally shake your hand', end: 'NO DEAL', hp: 3020, dmg: 60, spd: 30, r: 20, bite: 80, cash: 800, acts: ['grab', 'orbs', 'blink', 'summon', 'airstrike'], minion: 'trooper', team: 'v' },
};
export const BOSS_IDS = Object.keys(BOSSES);
export const ELITES = {
  armoured: { n: 'Armoured', ramp: 'steel', color: '#aab8d0', hp: 2.4, armor: 0.4 }, swift: { n: 'Swift', ramp: 'cyan', color: '#4cc8ee', hp: 1.5, spd: 1.5 }, vampiric: { n: 'Vampiric', ramp: 'crimson', color: '#da4e48', hp: 2, regen: 0.03 }, splitting: { n: 'Splitting', ramp: 'lime', color: '#9cd244', hp: 1.8, split: 3 },
  shielded: { n: 'Shielded', ramp: 'violet', color: '#9a6ce0', hp: 1.6, bubble: 0.6 }, explosive: { n: 'Explosive', ramp: 'sun', color: '#ffcc48', hp: 1.6, burst: { r: 60, dmg: 34, el: 'fire' } }, frozen: { n: 'Cold-hearted', ramp: 'ice', color: '#9ce2f6', hp: 1.9, chill: 1 }, golden: { n: 'Golden', ramp: 'gold', color: '#ffd44c', hp: 3, cash: 8, spd: 1.2 },
};
export const ELITE_IDS = Object.keys(ELITES);
export const DIFFS = { easy: { n: 'Easy', hp: 0.6, dmg: 0.6, count: 0.85, loot: 1, color: '#9cd244' }, normal: { n: 'Normal', hp: 1, dmg: 1, count: 1, loot: 1.5, color: '#4cc8ee' }, hard: { n: 'Hard', hp: 1.7, dmg: 1.4, count: 1.12, loot: 2.2, color: '#ffa02c' }, hell: { n: 'HELL', hp: 3, dmg: 2, count: 1.25, loot: 3.5, color: '#f45444' } };
export const DIFF_IDS = Object.keys(DIFFS);
export const LAST_WAVE = 300;
export const hpMul = (w) => (1 + 0.27 * (w - 1)) * Math.pow(1.029, w - 1), dmgMul = (w) => 1 + 0.05 * (w - 1), cashMul = (w) => (1 + 0.05 * (w - 1)) * Math.pow(1.008, w - 1);
