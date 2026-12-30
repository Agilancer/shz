// The baked pictures: everything the game may ask for by name is there, and no two are called the same (the second pack would not load at all).
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { CLASSES, GUNS, TOWERS, TOWER_IDS, BRICKS } from '../src/data/arsenal.js';
import { RANKS } from '../src/data/ranks.js';
import { TCARDS, PETS, ENCH, PERKS, makeItem } from '../src/data/items.js';
import { saysAll } from '../src/ui/cardart.js';
import { RNG } from '../src/core/util.js';
import { SHAPES } from '../src/data/shapes.js';
import { TOWER_TREES } from '../src/data/trees.js';
const dir = new URL('../assets/', import.meta.url), kinds = {}, twice = []; for (const f of readdirSync(dir)) if (f.endsWith('.json')) { const J = JSON.parse(readFileSync(new URL(f, dir), 'utf8')); for (const k in J.kinds || {}) { if (kinds[k]) twice.push(`${k} in ${kinds[k].pack} and ${f}`); kinds[k] = { pack: f, ...J.kinds[k] }; } }
const need = (L, why) => assert.deepEqual(L.filter((k) => !kinds[k]), [], why);
export default {
  'what a card says is there to the last word'() {
    const cut = new Set(), look = (it) => { if (!saysAll(it)) cut.add(it.k + ' ' + (it.p || it.b || it.id)); }; for (let r = 0; r < 6; r++) { for (const [k, D] of [['tcard', TCARDS], ['pet', PETS], ['ench', ENCH], ['bcard', BRICKS]]) for (const id in D) look({ ...makeItem(new RNG(3), k, { id, r }), id, r }); const id = Object.keys(SHAPES)[0]; for (const b in BRICKS) look({ k: 'shape', id, r, b }); for (const p in PERKS) look({ k: 'shape', id, r, b: 'brick', p }); }
    assert.deepEqual([...cut], []);
  },
  'no two pictures have one name'() { assert.deepEqual(twice, []); },
  'every tower has four bodies, six parts and a plinth'() { for (const k of TOWER_IDS) { need([`${k}_base`], 'body'); assert.equal(kinds[k + '_base'].variants, 4, k); if (TOWERS[k].head) assert.equal(kinds[k + '_head']?.variants, 4, k + ' head'); for (const b of [0, 1, 2]) for (const q of ['n', 'k']) { need([`${k}_p${b}${q}`], 'part'); assert(TOWER_TREES[k].nodes.some((n) => n.id === `${b}.${q}`), `${k} has a part for a talent it has not got`); assert(['base', 'head'].includes(kinds[`${k}_p${b}${q}`].info.on)); } } need(Object.keys(CLASSES).map((c) => 'mast_' + c), 'plinth'); },
  'each rank of a tower is bigger than the last'() { for (const k of TOWER_IDS) { const K = kinds[k + '_base'], H = kinds[k + '_head'], at = (Q, v, i) => Q.frames[v * Q.n * Q.views.length * 6 + i], S = [0, 1, 2, 3].map((v) => [at(K, v, 2) * at(K, v, 3) + (H ? at(H, v, 2) * at(H, v, 3) : 0), at(K, v, 3) - (H ? H.info.tiers[v].pivot[1] : 0)]); for (const v of [1, 2, 3]) assert(S[v][0] > S[v - 1][0] * 1.04 || S[v][1] >= S[v - 1][1] + 4, `${k}: rank ${v + 1} is no bigger (${S.join(' | ')})`); assert(S[3][0] > S[0][0] * 1.6, `${k} at its best is not much bigger than new (${S.join(' | ')})`); } },
  'every gun, brick, class and shot has a picture'() { need(Object.keys(GUNS).flatMap((g) => [g, g + '_icon']), 'gun'); need(Object.keys(BRICKS).map((b) => 'blk_' + b), 'brick'); need(Object.values(CLASSES).flatMap((c) => ['ic_' + c.skill, 'ic_' + c.ult]), 'icon'); need(Object.keys(TCARDS).map((c) => 'tc_' + c), 'card'); const as = { shell_big: 'shell', rocket: 'rocket_shot', piano: 'piano_drop', wave: null }, S = new Set(); for (const o of [...Object.values(GUNS), ...Object.values(TOWERS)]) if (o.shot) S.add(o.shot); for (const g of Object.values(GUNS)) if (g.wave) S.add(g.wave); for (const L of Object.values(RANKS)) for (const r of L) if (r.sp?.k) S.add(r.sp.k); need([...S].map((k) => (k in as ? as[k] : k)).filter(Boolean), 'shot'); },
};
