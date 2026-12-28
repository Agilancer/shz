// Which recording belongs to which moment. Tables only, no sound in here, so tests/sound.mjs can walk through every one of them.
export const TOWER = { gatling: 'tower_gatling', mortar: 'mortar', razor: 'tower_razor', dragon: 'flame', banner: 'drum', bertha: 'bertha', coil: 'tower_coil', factory: 'clank', cryo: 'ice', magnet: 'magnet', hive: 'tower_hive', rail: 'tower_rail', shrine: 'tower_shrine', dojo: 'tower_dojo', lantern: 'hiss', gate: 'tower_gate', koi: 'whirl', gong: 'gong', perch: 'tower_perch', eye: 'tower_eye', ballista: 'tower_ballista', claymore: 'tower_claymore', roost: 'caw', sat: 'sat' };
export const HAND = { up: 'high_five', right: 'slap', down: 'low_dap', left: 'snap' };
export const DROP = { pack: 'pack_pickup', heart: 'heal', coin: 'cash', buck: 'buck', ammo: 'ammo' };
export const SPIT = { acid_glob: 'acid_glob', orb_psy: 'orb_psy', bullet_big: 'hostile_heavy' };
/** What a floor sounds like under a boot, and how loud: soft ground is the same boot, quieter. Letters are FLOORS in data/maps.js. */
export const STEP = { p: ['step_boards', 1], w: ['step_boards', 1], h: ['step_metal', 1], k: ['step_tile', 1], m: ['step_tile', 1], n: ['step_tile', 1], f: ['step_tile', 1], g: ['step_pave', 0.45], d: ['step_pave', 0.45], e: ['step_pave', 0.55], c: ['step_boards', 0.4], x: ['step_tile', 0.4] };
export const floorCue = (c) => STEP[c] || ['step_pave', 0.8];
/** Tunes and places: town takes turns between two, a map has one for building, two for fighting (odd and even waves) and one for bosses. */
export function tunes(name, o = {}) {
  if (name === 'title') return ['title']; if (name === 'town') return [o.n % 2 ? 'town_02' : 'town_01', 'amb_town']; if (!name || !o.map) return [];
  return [`${o.map}_${name === 'fight' ? (o.wave % 2 ? 'fight_a' : 'fight_b') : name}`, 'amb_' + o.map];
}
// While a recording is on its way, or when it cannot be had: which of the made sounds stands in for it. Not in here: silence.
const MADE = {
  tower_gatling: 'mini', tower_razor: 'saw', tower_coil: 'zap', tower_hive: 'ping', tower_rail: 'rail', tower_shrine: 'star', tower_dojo: 'whoosh', tower_perch: 'sniper', tower_eye: 'ping', tower_ballista: 'bow', tower_claymore: 'click', dragonlauncher: 'rocket', acid_glob: 'splat', orb_psy: 'plasma', hostile_heavy: 'pistol', shield_break: 'shatter', enemy_blink: 'whoosh', slam: 'boom', rise: 'groan',
  high_five: 'beat', slap: 'beat', low_dap: 'beat', snap: 'beat', shake_miss: 'no', shake_start: 'r2', lift: 'rot', repair: 'up', train: 'up', give: 'take', tax: 'sell', pack_pickup: 'r3', buck: 'take', ammo: 'take', win: 'r5', frag: 'skill', decoy: 'skill', blink: 'skill', smoke: 'skill', danger: 'ult', overclock: 'ult', cuts: 'ult', breath: 'ult', buy: 'cash', funds_low: 'no', unsellable: 'no', equip: 'build', unequip: 'back', enchant: 'skill', socket: 'take', unsocket: 'back', fuse: 'skill', stars: 'r3', node: 'r1', keystone: 'r4', ban: 'r3', respec: 'back', quest: 'r3', daily: 'r4', brew: 'heal', pet_feed: 'up', wardrobe: 'ok', lock: 'nav', unlock: 'nav', wheel_tick: 'nav', wheel_stop: 'ok', wheel_loss: 'no',
  click: 'ok', open: 'ok', close: 'back', tab: 'flip', focus: 'nav', slider: 'nav', toggle_on: 'nav', toggle_off: 'nav', settings: 'ok', pause: 'ok', resume: 'back', map_select: 'ok', difficulty: 'ok', run_start: 'ok', return_town: 'ok', delete_confirm: 'no', join: 'ok', invite: 'ok', pad_lost: 'no', pad_found: 'ok', ready: 'ok', unready: 'back', deck_valid: 'flip', deck_invalid: 'no', tower_focus: 'rot', dialogue_next: 'talk',
};
const FAMILY = { talk_: 'talk', fall_: 'splat', foe_: 'groan', enter_: 'roar', warn_: 'roar', defeat_: 'r5' };
export const made = (id) => MADE[id] || FAMILY[id.slice(0, id.indexOf('_') + 1)] || id;
