// Profiles: packs, gear, trees, decks, saving. Run by tests/run.mjs.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import * as M from '../src/meta/profile.js';
import { PACK_IDS, SLOTS, gemSlots, makeItem } from '../src/data/items.js';
import { GUNS } from '../src/data/arsenal.js';
import { gunNow, dps } from '../src/sim/players.js';
import { RNG } from '../src/core/util.js';
import { CLASS_TREES } from '../src/data/trees.js';
import { World, DT } from '../src/sim/world.js';
export default {
  'a new profile has a full deck and three packs'() { const P = M.newProfile('Ada', 'ninja', {}); assert.equal(P.deck.length, 25); assert.equal(P.packs.length, 3); assert.equal(M.specOf(P).deck.length, 25); },
  'ripping, equipping, sockets, enchanting, fusing, selling'() {
    const P = M.newProfile('Ada', 'soldier', {}); P.bucks = 1e6; for (let i = 0; i < 80; i++) { assert(M.buyPack(P, PACK_IDS[i % PACK_IDS.length])); } while (P.packs.length) assert(M.rip(P, 0)); for (const s of SLOTS) { const it = P.inv.filter((i) => i.k === s).sort((a, b) => b.r - a.r)[0]; assert(it, s); M.equip(P, it.u); } const g = P.inv.find((i) => i.k === 'gun' && i.r >= 2), gem = P.inv.find((i) => i.k === 'gem'); assert(gemSlots(g) > 0); const n = P.inv.length; assert(M.socket(P, g.u, gem.u, 0)); assert.equal(P.inv.length, n - 1); assert(M.unsocket(P, g.u, 0)); assert.equal(P.inv.length, n);
    const free = P.inv.filter((i) => !M.inUse(P, i.u) && i.r === 0).slice(0, 3); const f = M.fuse(P, free.map((i) => i.u)); assert.equal(f.r, 1); const L = M.level(P, g.u); assert(L); assert.equal(g.lv, 2); const s = M.specOf(P); assert(Object.keys(s.mods).length > 4); assert.equal(P.deck.length, 25);
  },
  'a gun in the bag says what it would do in these hands, and that is what it does'() {
    const P = M.newProfile('Ada', 'soldier', {}); M.gainXp(P, 3000); const R = new RNG(4), a = makeItem(R, 'gun', { id: 'rifle', r: 1 }), b = makeItem(R, 'gun', { id: 'rifle', r: 4 }); P.inv.push(a, b); assert.equal(M.carried(P, 'rifle'), null); M.equip(P, a.u); assert.equal(M.carried(P, 'rifle'), a);
    const A = M.gunSheet(P, 'rifle', a), B = M.gunSheet(P, 'rifle', b), none = M.gunSheet(P, 'rifle'); assert(none.dps < A.dps && A.dps < B.dps, 'better cards hit harder');
    M.equip(P, b.u); const w = new World({ map: 'suburb', diff: 'easy', wave: 1, seed: 3, specs: [M.specOf(P)] }), p = w.players[0], G = gunNow(w, p); assert(Math.abs(G.dmg - B.dmg) < 1e-6 && Math.abs(G.rate - B.rate) < 1e-6 && Math.abs(dps(p, p.guns[0]) - B.dps) < 1e-6); for (const id in GUNS) assert(M.gunSheet(P, id).dps > 0, id);
  },
  'the tree can be learned outward from the heart and taken back only from the edge'() { const P = M.newProfile('Ada', 'sniper', {}); M.gainXp(P, 5000); const T = CLASS_TREES.sniper, a = T.by.h.l[0]; assert(!M.learn(P, T.nodes.find((n) => n.k === 'key').id)); assert(M.learn(P, a)); const b = T.by[a].l.find((q) => q !== 'h'); assert(M.learn(P, b)); assert(!M.unlearn(P, a)); assert(M.unlearn(P, b)); assert(M.unlearn(P, a)); },
  'export and import give the same person'() { const P = M.newProfile('Zoë ★', 'engineer', { hair: 'bun' }); const Q = M.importText(M.exportText(P)); assert.deepEqual(JSON.parse(JSON.stringify(Q)), JSON.parse(JSON.stringify(P))); assert.equal(M.importText('rubbish'), null); },
  'winnings are banked once'() { const P = M.newProfile('Ada', 'soldier', {}), w = new World({ map: 'suburb', diff: 'easy', wave: 1, seed: 3, specs: [M.specOf(P)] }), seen = {}; w.players[0].gain.xp = 500; w.players[0].gain.bucks = 40.6; w.players[0].gain.packs.push('gem'); w.players[0].gain.txp.gatling = 100; const b = P.bucks, o = M.bank(P, w.players[0], seen, w); assert(o.lv > 0); assert.equal(P.bucks, b + 40); const again = M.bank(P, w.players[0], seen, w); assert.equal(again.lv + again.bucks + again.packs.length, 0); assert.equal(P.packs.at(-1), 'gem'); },
  'daily quests change with the day and pay once'() { const P = M.newProfile('Ada', 'soldier', {}); assert(M.daily(P, '2026-01-01')); assert.equal(P.q.length, 3); const q = P.q[0]; q.v = q.n; const b = P.bucks; assert.equal(M.claim(P, 0), q.pay); assert.equal(M.claim(P, 0), 0); assert.equal(P.bucks, b + q.pay); },
  'a character from before keeps everything: ammo became something else'() {
    const P = M.newProfile('Ada', 'soldier', {}); P.inv[0].b = 'ammo'; P.inv[0].a = [['ammo', 0.1], ['ammoMax', 0.2]]; P.bricks.ammo = 3; P.album['bcard.ammo'] = 2; const n = P.inv.length, Q = M.mend(JSON.parse(JSON.stringify(P))) || P; assert.equal(Q.inv.length, n); assert.equal(Q.inv[0].b, 'tools'); assert.deepEqual(Q.inv[0].a.map((a) => a[0]), ['luck', 'magnet']); assert.equal(Q.bricks.tools, 3); assert.equal(Q.bricks.ammo, undefined); assert(Q.album['bcard.tools'] >= 2); assert(M.specOf(Q));
  },
  'a run can be saved and taken up again'() { const P = M.newProfile('Ada', 'soldier', {}), w = new World({ map: 'mall', diff: 'normal', wave: 3, seed: 9, specs: [M.specOf(P)] }); let n = 0; for (let y = 5; y < 40 && n < 3; y++) for (let x = 14; x < 50 && n < 3; x++) if (w.act(0, { c: 'place', x, y, r: 0 }).ok) n++; assert.equal(n, 3); const c = w.blocks[0].cells[0]; w.players[0].cash = 500; assert(w.act(0, { c: 'tower', k: 'gatling', x: c[0], y: c[1] }).ok); const S = JSON.parse(JSON.stringify(w.save())), v = new World({ map: 'mall', diff: 'normal', seed: S.seed, stash: S.stashAt, specs: [M.specOf(P)], save: S }); assert.equal(v.blocks.length, 3); assert.equal(v.towers.length, 1); assert.equal(v.players[0].cash, w.players[0].cash); assert.equal(v.players[0].deck.hand.length, w.players[0].deck.hand.length); assert.equal(v.next.w, w.next.w); for (let i = 0; i < 300; i++) v.step([{}], DT); },
  'the save of a won wave stays as it was while the next one is played'() {
    const P = M.newProfile('Ada', 'soldier', {}), w = new World({ map: 'suburb', diff: 'easy', wave: 3, seed: 4, specs: [M.specOf(P)] }), p = w.players[0]; w.clearWave(); const was = JSON.stringify(w.saved), hand = p.deck.hand.length; assert(hand > 0); let n = 0;
    for (let y = 5; y < 60 && p.deck.hand.length; y++) for (let x = 5; x < 60 && p.deck.hand.length; x++) if (w.act(0, { c: 'place', x, y, r: 0 }).ok) n++; assert(n >= hand - 1); assert.equal(JSON.stringify(w.saved), was);
    const v = new World({ map: 'suburb', diff: 'easy', seed: w.saved.seed, stash: w.saved.stashAt, specs: [M.specOf(P)], save: w.saved }); assert.equal(v.players[0].deck.hand.length, hand);
  },
  'every picture has a name of its own'() { const by = {}; for (const f of readdirSync(new URL('../assets/', import.meta.url)).filter((n) => n.endsWith('.json'))) for (const k in JSON.parse(readFileSync(new URL('../assets/' + f, import.meta.url), 'utf8')).kinds) { assert(!by[k], `"${k}" is in ${by[k]} and ${f}`); by[k] = f; } assert(Object.keys(by).length > 700); },
};
