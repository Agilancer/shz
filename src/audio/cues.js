// Which recording belongs to which moment. Tables only, no sound in here, so tests/sound.mjs can walk through every one of them.
export const TOWER = { gatling: 'tower_gatling', mortar: 'mortar', razor: 'tower_razor', dragon: 'flame', banner: 'drum', bertha: 'bertha', coil: 'tower_coil', factory: 'clank', cryo: 'ice', magnet: 'magnet', hive: 'tower_hive', rail: 'tower_rail', shrine: 'tower_shrine', dojo: 'tower_dojo', lantern: 'hiss', gate: 'tower_gate', koi: 'whirl', gong: 'gong', perch: 'tower_perch', eye: 'tower_eye', ballista: 'tower_ballista', claymore: 'tower_claymore', roost: 'caw', sat: 'sat', ...Object.fromEntries(['cauldron', 'pumpkin', 'scarecrow', 'crystal', 'grave', 'blackcat', 'grill', 'popcorn', 'fridge', 'noodle', 'toaster', 'diner', 'speaker', 'disco', 'drums', 'turntable', 'lasers', 'pyro'].map((k) => [k, 'tower_' + k])) };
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
/**
 * The witch, the chef and the headliner came after the library was recorded. Until they have recordings of their own, each of their cues is put together out of
 * others: [recording, pitch, loudness, seconds later]. As soon as the library has a cue of that name, it is played instead and its line here can go.
 */
export const LIKE = {
  wand: [['star', 1.3, 0.8], ['spark', 1.6, 0.3]], broom: [['whoosh', 0.85, 1], ['slash', 0.75, 0.5]], flask: [['lift', 1.2, 0.5], ['whoosh', 1.5, 0.5]], book: [['flip', 0.8, 1], ['orb_psy', 1.4, 0.45]],
  shakers: [['shell', 1.5, 0.8], ['silenced', 1.6, 0.35]], cleaver: [['slash', 0.8, 0.8], ['metal', 1.4, 0.35, 0.04]], fryer: [['hiss', 1.3, 0.5], ['flame', 1.5, 0.4]], pizza: [['whoosh', 1.15, 0.9], ['place', 1.5, 0.3]],
  tower_cauldron: [['acid_glob', 0.8, 0.7], ['mortar', 1.5, 0.4]], tower_pumpkin: [['mortar', 0.75, 0.9], ['slam', 1.5, 0.3]], tower_scarecrow: [['ghost', 0.8, 0.8], ['caw', 0.9, 0.7, 0.12]], tower_crystal: [['orb_psy', 1.5, 0.5]], tower_grave: [['ghost', 1.3, 0.8], ['rise', 1.2, 0.4]], tower_blackcat: [['pet_hit_cat', 1, 1.2]],
  tower_grill: [['flame', 1.2, 0.6], ['burn', 1.2, 0.4]], tower_popcorn: [['nail', 1.5, 0.4], ['shell', 1.7, 0.4]], tower_fridge: [['ice', 0.9, 0.9], ['whoosh', 0.8, 0.7]], tower_noodle: [['tower_ballista', 1.4, 0.6], ['whoosh', 0.8, 0.6]], tower_toaster: [['snap', 1, 0.7], ['bow', 1.5, 0.5]], tower_diner: [['ping', 1.5, 1], ['cash', 1, 0.4, 0.15]],
  tower_disco: [['zap', 1.6, 0.35]], tower_drums: [['drum', 1, 1], ['beat', 0.7, 0.5]], tower_lasers: [['sat', 1.7, 0.35], ['plasma', 1.6, 0.35]], tower_pyro: [['flame', 0.8, 1], ['boomS', 1.3, 0.6]],
  hex: [['enemy_blink', 1.2, 0.7], ['star', 0.7, 0.6]], meal: [['heal', 1, 0.8], ['ping', 1.3, 0.6], ['metal', 1.5, 0.4]], dive: [['whoosh', 0.7, 1], ['hop', 0.8, 0.7]], witching: [['ult', 0.8, 0.8], ['ghost', 0.7, 1], ['caw', 0.8, 0.8, 0.3]], rush: [['ult', 1.1, 0.7], ['gong', 1.5, 0.6]], fever: [['ult', 1.15, 0.7], ['drum', 1, 1, 0.2], ['drum', 1.2, 1, 0.45], ['shake_perfect', 1, 0.5, 0.6]],
  brick_salt: [['shell', 1.3, 0.6], ['brick_smoke', 1.4, 0.5]], brick_candle: [['burn', 1.2, 0.7]], brick_rune: [['brick_marked', 0.8, 0.8], ['orb_psy', 0.8, 0.3]], brick_chilli: [['burn', 1, 0.6], ['brick_powder', 1.2, 0.5]], brick_grease: [['splat', 1.2, 0.6]], brick_tipjar: [['cash', 1, 0.8], ['brick_bounty', 1.2, 0.5]], brick_woofer: [['drum', 0.6, 0.9]], brick_strobe: [['brick_neon', 1.2, 0.9], ['spark', 1.3, 0.3]], brick_stage: [['step_boards', 0.7, 1], ['brick_brick', 0.8, 0.6]],
};
/** What nothing in the library comes near, instruments mostly: the sound the game makes itself plays until there is a recording. */
export const WANTED = ['guitar', 'mic', 'lazer', 'amp', 'tower_speaker', 'tower_turntable', 'piano', 'croak'];
// While a recording is on its way, or when it cannot be had: which of the made sounds stands in for it. Not in here: silence.
const MADE = {
  wand: 'star', broom: 'slash', flask: 'whoosh', book: 'flip', shakers: 'nail', cleaver: 'slash', fryer: 'flame', pizza: 'whoosh', tower_cauldron: 'splat', tower_pumpkin: 'mortar', tower_scarecrow: 'ghost', tower_crystal: 'plasma', tower_grave: 'ghost', tower_blackcat: 'caw', tower_grill: 'flame', tower_popcorn: 'click', tower_fridge: 'ice', tower_noodle: 'whoosh', tower_toaster: 'bow', tower_diner: 'ping', tower_speaker: 'bass', tower_disco: 'zap', tower_drums: 'drum', tower_turntable: 'scratch', tower_lasers: 'plasma', tower_pyro: 'flame', hex: 'skill', meal: 'heal', dive: 'whoosh', witching: 'ult', rush: 'ult', fever: 'ult',
  tower_gatling: 'mini', tower_razor: 'saw', tower_coil: 'zap', tower_hive: 'ping', tower_rail: 'rail', tower_shrine: 'star', tower_dojo: 'whoosh', tower_perch: 'sniper', tower_eye: 'ping', tower_ballista: 'bow', tower_claymore: 'click', dragonlauncher: 'rocket', acid_glob: 'splat', orb_psy: 'plasma', hostile_heavy: 'pistol', shield_break: 'shatter', enemy_blink: 'whoosh', slam: 'boom', rise: 'groan',
  high_five: 'beat', slap: 'beat', low_dap: 'beat', snap: 'beat', shake_miss: 'no', shake_start: 'r2', lift: 'rot', repair: 'up', train: 'up', give: 'take', tax: 'sell', pack_pickup: 'r3', buck: 'take', ammo: 'take', win: 'r5', frag: 'skill', decoy: 'skill', blink: 'skill', smoke: 'skill', danger: 'ult', overclock: 'ult', cuts: 'ult', breath: 'ult', buy: 'cash', funds_low: 'no', unsellable: 'no', equip: 'build', unequip: 'back', enchant: 'skill', socket: 'take', unsocket: 'back', fuse: 'skill', stars: 'r3', node: 'r1', keystone: 'r4', ban: 'r3', respec: 'back', quest: 'r3', daily: 'r4', brew: 'heal', pet_feed: 'up', wardrobe: 'ok', lock: 'nav', unlock: 'nav', wheel_tick: 'nav', wheel_stop: 'ok', wheel_loss: 'no',
  click: 'ok', open: 'ok', close: 'back', tab: 'flip', focus: 'nav', slider: 'nav', toggle_on: 'nav', toggle_off: 'nav', settings: 'ok', pause: 'ok', resume: 'back', map_select: 'ok', difficulty: 'ok', run_start: 'ok', return_town: 'ok', delete_confirm: 'no', join: 'ok', invite: 'ok', pad_lost: 'no', pad_found: 'ok', ready: 'ok', unready: 'back', deck_valid: 'flip', deck_invalid: 'no', tower_focus: 'rot', dialogue_next: 'talk',
};
const FAMILY = { talk_: 'talk', fall_: 'splat', foe_: 'groan', enter_: 'roar', warn_: 'roar', defeat_: 'r5' };
export const made = (id) => MADE[id] || FAMILY[id.slice(0, id.indexOf('_') + 1)] || id;
