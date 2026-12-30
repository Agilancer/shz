// Powering a tower up has to change what it does. Every rank, every talent and every tower card is tried on the same street with the same dice; if nothing
// in the whole fight turns out differently, whatever it promises is not true.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fights } from './fights.mjs';
import { specFor } from './play.mjs';
import { World, DT } from '../src/sim/world.js';
import { tune } from '../src/sim/towers.js';
import { TOWERS, TOWER_IDS } from '../src/data/arsenal.js';
import { TOWER_TREES, treeGives } from '../src/data/trees.js';
import { RANKS, RANK_AT, STAR_AT, tierOf, starsOf } from '../src/data/ranks.js';
import { TCARDS } from '../src/data/items.js';
/** L: [name, a job, the same job without it]. Returns the names of those that made no difference. */
const idle = async (L, scene = 0) => { const R = await fights(L.flatMap(([, a, b]) => [{ ...a, scene }, { ...b, scene }])), no = L.filter((_, i) => R[i * 2].all === R[i * 2 + 1].all); return no.length && scene < 2 ? idle(no, scene + 1) : no.map((q) => q[0]); };
const times = (o, k) => Object.fromEntries(Object.entries(o || {}).map(([s, v]) => [s, s === 'exec' ? 0.3 : s === 'luck' ? v * 40 : v * k]));
export default {
  'ranks come at 1, 3, 7 and 12, stars after that'() { RANK_AT.forEach((lv, i) => { assert.equal(tierOf(lv), i); if (i) assert.equal(tierOf(lv - 1), i - 1); }); assert.equal(starsOf(STAR_AT[2]), 3); for (const k of TOWER_IDS) { assert.equal(RANKS[k]?.length, 3, k); for (const r of RANKS[k]) assert(r.n && r.d && (r.x || r.m || r.sp), k + ' ' + r.n); } },
  'every extra a rank, a talent or a card gives is read by the sim'() { const code = readdirSync(new URL('../src/sim/', import.meta.url)).map((f) => readFileSync(new URL('../src/sim/' + f, import.meta.url), 'utf8')).join('\n'), use = {}; const from = (x, who) => { for (const s in x || {}) (use[s] ??= []).push(who); }; for (const k of TOWER_IDS) { RANKS[k].forEach((r) => from(r.x, `${k}: ${r.n}`)); for (const n of TOWER_TREES[k].nodes) from(n.e, `${k}: ${n.n}`); } for (const c in TCARDS) from(TCARDS[c].x, 'card ' + c); for (const s in use) assert(new RegExp(`\\bX\\??\\.${s}\\b`).test(code), `nobody reads "${s}" (${use[s][0]})`); },
  'a trick for every so many shots waits for those shots'() {
    // a new tower whose gun is held: whoever stands in front of it must not be touched
    let n = 0; for (const k of TOWER_IDS) RANKS[k].forEach((r, i) => { if (!r.sp?.n) return; n++; const w = new World({ map: 'mall', diff: 'normal', wave: 1, seed: 9, specs: [specFor(TOWERS[k].cls)], sandbox: 1 }); delete w.players[0].pet; w.players[0].guns.forEach((g) => { g.k = 1e-9; }); w.players[0].x = 200; w.phase = 'fight'; w.queue = [{ t: 1e9 }]; w.addBlock({ cells: [[31, 12]], b: 'brick', lv: 1, own: 0 }); w.rebuild(); const t = w.addTower({ k, x: 31, y: 12, own: 0, lv: RANK_AT[i + 1] }); for (let q = 0; q < 6; q++) w.addFoe('shambler', (30 + q * 0.5) * 32, 10.5 * 32, { hp: 50 }); for (let q = 0; q < 90; q++) { t.cd = 9; w.step([{}], DT); } assert.equal(t.done, 0, `${k}: ${r.n} goes off by itself`); assert.equal(w.shots.length, 0, k); }); assert(n > 9);
  },
  'banners lift the towers around them, never each other'() {
    // six in a row, worked out again and again: what they give may not grow by being worked out
    const w = new World({ map: 'mall', diff: 'normal', wave: 1, seed: 9, specs: [specFor('soldier')], sandbox: 1 }); w.addBlock({ cells: Array.from({ length: 7 }, (_, i) => [28 + i, 12]), b: 'brick', lv: 1, own: 0 }); w.rebuild(); const g = w.addTower({ k: 'gatling', x: 31, y: 12, own: 0, lv: 1 }), B = [28, 29, 30, 32, 33, 34].map((x) => w.addTower({ k: 'banner', x, y: 12, own: 0, lv: 7 })), again = () => { for (const t of w.towers) tune(w, t); }; again(); again(); const gun = g.S.tDmg, flag = B[1].S.tDmg || 0; for (let i = 0; i < 40; i++) again(); assert(gun > 0.5, 'a banner lifts the gun beside it'); assert.equal(g.S.tDmg, gun); assert.equal(B[1].S.tDmg || 0, flag);
  },
  'what a banner gives is there at once, whoever was built first'() {
    const w = new World({ map: 'mall', diff: 'normal', wave: 1, seed: 9, specs: [specFor('soldier')], sandbox: 1 }), sums = (q) => ['tDmg', 'tRate', 'tCrit'].map((k) => +(q.towers.find((t) => t.k === 'gatling').S[k] || 0).toFixed(6)); w.addBlock({ cells: [[30, 12], [31, 12]], b: 'brick', lv: 1, own: 0 }); w.rebuild();
    w.addTower({ k: 'gatling', x: 30, y: 12, own: 0, lv: 1 }); w.addTower({ k: 'banner', x: 31, y: 12, own: 0, lv: 7 }); w.step({}, DT); const now = sums(w); for (let i = 0; i < 3; i++) { for (const t of w.towers) t.dirty = true; w.step({}, DT); } assert.deepEqual(now, sums(w));
    const v = new World({ map: 'mall', diff: 'normal', wave: 1, seed: 9, specs: [specFor('soldier')], sandbox: 1 }); v.restore(JSON.parse(JSON.stringify(w.save()))); v.step({}, DT); assert.deepEqual(sums(v), now);
  },
  async 'every rank changes what the tower does'() { const L = []; for (const k of TOWER_IDS) for (let r = 1; r < 4; r++) L.push([`${k}: ${RANKS[k][r - 1].n}`, { k, lv: RANK_AT[r] }, { k, lv: RANK_AT[r], less: r }]); assert.deepEqual(await idle(L), []); },
  async 'every talent changes what the tower does, the big and the small'() { const L = []; for (const k of TOWER_IDS) { const had = new Set(); for (const n of TOWER_TREES[k].nodes) { if (n.k === 'heart') continue; const g = treeGives(TOWER_TREES[k], [n.id]), id = Object.keys(g.mods) + '|' + Object.keys(g.x); if (n.k === 'small' && had.has(id)) continue; had.add(id); const o = g.mods.luck ? { k, lv: 9 } : { k }; /* luck shows on the fallen, so somebody has to fall */ L.push([`${k}: ${n.n}`, { ...o, mods: times(g.mods, 3), x: g.x }, o]); } } assert.deepEqual(await idle(L), []); },
  async 'every card does something on every tower'() { const L = []; for (const k of TOWER_IDS) for (const c in TCARDS) { /* luck needs somebody to fall; a last blow needs somebody nearly gone, so it may show at any of three levels */ for (const lv of TCARDS[c].m?.luck ? [9] : TCARDS[c].x?.exec ? [1, 5, 3] : [1]) L.push([`${c} on ${k}`, { k, lv, s: 8, mods: times(TCARDS[c].m, 6), x: times(TCARDS[c].x, 6) }, { k, lv, s: 8 }]); } const no = await idle(L), fine = /^(match|ice|medicine|plug|watch|purse|blade|sticker|frag|drill|barrel|giant|wide|powder|oil|clover|weight) on (banner|diner)$|^(match|ice|medicine|watch|purse|blade|sticker|frag|clover|weight|giant) on eye$|^twine on /; const all = L.map((q) => q[0]), count = (A, q) => A.filter((o) => o === q).length; assert.equal(no.filter((q) => !fine.test(q) && count(no, q) === count(all, q)).join(', '), ''); },
};
