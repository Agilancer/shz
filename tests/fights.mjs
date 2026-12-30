// One tower, one street, the same dice every time: what comes out of a fight, for tests/towers.mjs. Hundreds of fights are wanted, so they are shared out
// among a few workers; this file is both the fight and the worker.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { World, DT } from '../src/sim/world.js';
import { specFor } from './play.mjs';
import { CLASSES, TOWERS } from '../src/data/arsenal.js';
import { RANKS } from '../src/data/ranks.js';
import { lvDmg } from '../src/sim/towers.js';
/** Slow towers get longer, or their third shell never comes. In seconds. */
const LONG = { bertha: 40, factory: 32, dojo: 32, grave: 32, claymore: 38, sat: 36, blackcat: 24, diner: 26, drums: 16, pyro: 22, noodle: 22, turntable: 22, scarecrow: 26, magnet: 18, crystal: 30, cryo: 20, pumpkin: 16, gate: 14, eye: 14 };
/** What every fight starts from. 0: a strong tower, so that summons live and things die. 1: a weak one, a quiet first half, then a hard crowd, so that summons fall and nobody dies early. 2: bosses and a few who are nearly dead. */
const BASE = [{ tDmg: 1.5, summon: 9 }, {}, { summon: 9 }];
/** j: { k: tower, lv, mods, x: what its tree and cards give, less: a rank whose lesson is left out, s: at least so many seconds }. Returns all that can be told apart. */
export function fight({ k, lv = 1, mods = {}, x = {}, less = 0, s = 12, scene = 0 }) {
  s = Math.max(s, LONG[k] || 0); const keep = RANKS[k][less - 1]; if (less) RANKS[k][less - 1] = { n: '', d: '' };
  const D = TOWERS[k], cls = D.cls, spec = { ...specFor(cls), towers: { [k]: { mods: Object.fromEntries([...new Set([...Object.keys(BASE[scene]), ...Object.keys(mods)])].map((q) => [q, (BASE[scene][q] || 0) + (mods[q] || 0)])), x, lv: 1 } } }, w = new World({ map: 'mall', diff: 'normal', wave: 1, seed: 9, specs: [spec], sandbox: 1 }), p = w.players[0]; delete p.pet; p.guns.forEach((g) => { g.k = 1e-9; }); p.cash = 1000; w.phase = 'fight'; w.wave = 5; w.queue = [{ t: 1e9 }]; p.x = 31 * 32; p.y = 13.6 * 32;
  w.addBlock({ cells: [[31, 12], [32, 12], [31, 15], [33, 12], [35, 12]], b: 'brick', lv: 1, own: 0 }); w.rebuild(); const t = w.addTower({ k, x: 31, y: 12, own: 0, lv }), help = CLASSES[cls].towers.find((q) => q !== k && TOWERS[q].ai !== 'aura' && TOWERS[q].dmg > 0); if (k === 'gate') w.addTower({ k, x: 31, y: 15, own: 0, lv }); if (['aura', 'beat', 'mark', 'serve', 'fear', 'tie', 'rewind'].includes(D.ai)) for (const X of [33, 35]) w.addTower({ k: help, x: X, y: 12, own: 0, lv: 3 });
  const crowd = (boss = 1) => { if (scene === 2) { for (let i = 0; i < 3; i++) w.addFoe('landlord', (30.4 + i) * 32, 10.4 * 32, { boss: 1, hp: 9 }); if (boss) for (let i = 0; i < 18; i++) { const f = w.addFoe('shambler', (29.6 + (i % 9) * 0.4) * 32, (10 + (i > 8)) * 32, { hp: 12 * lvDmg(lv) }); f.hp = f.max * (0.03 + i * 0.02); /* as tough as whoever such a tower meets, or one blow ends them all */ } w.foes[0].hp *= 0.55; return; } for (let i = 0; i < 24; i++) { const f = w.addFoe(i % 9 === 4 ? 'brute' : 'shambler', 31.5 * 32 + ((i * 7) % 13 - 6) * 13, 9 * 32 - (i % 5) * 12, { hp: i % 9 === 4 ? 1.5 : i % 3 ? 9 : 1.4 }); if (i % 4 === 1) f.hp = f.max * (scene ? 0.4 : 0.055); } for (let i = 0; i < 8; i++) w.addFoe('shambler', 31.5 * 32 + ((i * 5) % 11 - 5) * 12, 7 * 32 - i * 20, { hp: 4 }); if (boss) w.addFoe('landlord', 31 * 32, 6 * 32, { boss: 1, hp: 3 }); };
  if (scene !== 1) crowd(); let h = 0; const n = 60 * s, seen = {}; for (let i = 0; i < n; i++) { if (i % 240 === 0) p.hp = 30; if (i === (n >> 1) && scene !== 1) { for (const f of w.foes) f.dead = true; w.foes = []; } if (i === (n >> 1) + 90) crowd(scene === 1 ? 1 : 0); p.safe = scene === 1 ? 0 : 1; w.step([{}], DT); for (const e of w.events) { h = (Math.imul(h, 31) + e[0].length * 7 + (typeof e[1] === 'number' ? e[1] | 0 : 0)) | 0; seen[e[0]] = (seen[e[0]] || 0) + 1; } w.events.length = 0; }
  if (less) RANKS[k][less - 1] = keep; const all = [h, Math.round(t.done), w.kills, p.cash, Math.round(p.hp * 10), w.foes.reduce((a, f) => a + f.x + f.y * 3 + f.hp, 0).toFixed(2), w.units.length, w.drops.length, Math.round(t.range * 10), t.cc.toFixed(3), t.cd_.toFixed(3), t.learn, p.gain.txp[k]?.toFixed(3), w.towerCost(p, k), w.upgradeCost(p, t)].join();
  return { all, done: Math.round(t.done), kills: w.kills, seen };
}
if (!isMainThread && workerData?.fights) parentPort.postMessage(workerData.fights.map(fight));
/** Many fights at once. The same fight asked for twice is fought once. */
export async function fights(jobs) {
  const by = new Map(); for (const j of jobs) by.set(JSON.stringify(j), null); const L = [...by.keys()], n = Math.max(1, Math.min(8, availableParallelism() - 2, Math.ceil(L.length / 6)));
  await Promise.all(Array.from({ length: n }, (_, i) => new Promise((ok, no) => { const mine = L.filter((_, q) => q % n === i), W = new Worker(new URL(import.meta.url), { workerData: { fights: mine.map((q) => JSON.parse(q)) } }); W.once('message', (r) => { mine.forEach((q, m) => by.set(q, r[m])); ok(); }); W.once('error', no); }))); return jobs.map((j) => by.get(JSON.stringify(j)));
}
