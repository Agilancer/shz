// How hard is it? Bots play with real profiles, several runs side by side, without a screen.
//   node tools/balance.mjs fresh [diffs] [maps] [seconds]    brand-new heroes from wave 1: when does it hurt, when is it over
//   node tools/balance.mjs clumsy ...                        the same with a player who builds slowly and badly
//   node tools/balance.mjs career [diff] [seconds]           one hero of every class plays run after run, rips, equips, learns: how far after how many hours
//   node tools/balance.mjs towers [diff] [seconds]           which towers earn their money
//   node tools/balance.mjs party [diff] [seconds]            1, 2, 3 and 4 new heroes together
// `seconds` is how long each run may take on this computer (45); runs that are cut off are marked "...".
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { World, DT } from '../src/sim/world.js';
import { Bot } from '../src/sim/bot.js';
import * as M from '../src/meta/profile.js';
import { SLOTS, PACKS, maxLv } from '../src/data/items.js';
import { CLASS_TREES, TOWER_TREES, open } from '../src/data/trees.js';
import { CLASSES } from '../src/data/arsenal.js';
const WANT = { dmg: 1, rate: 1.2, crit: 1.2, tDmg: 1.5, tRate: 1.7, tCrit: 1.2, tRange: 0.8, tProj: 0.6, proj: 0.4, hp: 0.5, armor: 0.8, cash: 1, regen: 0.02, tCost: 1.2 }, worth = (m = {}) => Object.entries(m).reduce((a, [k, v]) => a + v * (WANT[k] ?? 0.1), 0);
const SHOP = ['arms', 'threads', 'tower', 'gem', 'critter', 'arms', 'threads', 'tower'].filter((k) => PACKS[k]);
/** What a sensible person does between runs. */
export function grow(P) {
for (let i = 0; i < 60; i++) if (!M.buyPack(P, SHOP[P.stats.packs2 = ((P.stats.packs2 || 0) + 1) % SHOP.length])) break; while (P.packs.length) if (!M.rip(P, 0)) P.packs.shift();
  const best = (k, f = () => 1) => P.inv.filter((i) => i.k === k && f(i)).sort((a, b) => b.r - a.r || (b.lv || 0) - (a.lv || 0))[0]; for (const s of [...SLOTS, 'pet']) { const it = best(s); if (it) M.equip(P, it.u); } for (const g of CLASSES[P.cls].guns) { const it = best('gun', (i) => i.id === g); if (it) M.equip(P, it.u); }
  // spare cards are sold, what is worn is levelled
  if (P.inv.length > 320) for (const it of P.inv.filter((i) => !M.inUse(P, i.u) && i.r < 3).slice(0, 200)) M.sell(P, it.u);
  const worn = P.inv.filter((i) => i.k !== 'shape' && M.inUse(P, i.u)); for (let i = 0; i < 400; i++) { const it = worn.sort((a, b) => a.lv - b.lv).find((q) => q.a && q.lv < maxLv(q)); if (!it || !M.level(P, it.u)) break; }
  const T = CLASS_TREES[P.cls]; for (let n = M.points(P); n > 0; n--) { const L = open(T, M.cls(P).tree).map((id) => T.by[id]).filter((q) => q.k !== 'key'); if (!L.length) break; L.sort((a, b) => worth(b.m) - worth(a.m)); M.learn(P, L[0].id); }
  for (const k of CLASSES[P.cls].towers) { const t = M.towerOf(P, k); for (let n = M.tPoints(P, k); n > 0; n--) { const L = open(TOWER_TREES[k], t.own); if (!L.length) break; L.sort((a, b) => worth(TOWER_TREES[k].by[b].m) - worth(TOWER_TREES[k].by[a].m)); if (!M.learnT(P, k, L[0])) break; } for (let s = 0; s < 6; s++) if (!t.cards[s]) { const it = P.inv.filter((i) => i.k === 'tcard' && !M.inUse(P, i.u)).sort((a, b) => b.r - a.r)[0]; if (it) t.cards[s] = it.u; } }
}
/** One run. → { from, last, first: the wave that first hurt the stockpile, lost: by tens of waves, downs, over, min } */
export function run({ map = 'suburb', diff = 'normal', P, from = 1, seed = 1, until, max = 300, skill = 1 }) {
  const w = new World({ map, diff, wave: from, seed, specs: P.map(M.specOf) }), B = P.map((_, i) => new Bot(i, { skill })), seen = P.map(() => ({})), o = { from, first: 0, lost: {}, downs: 0, over: false, guns: 0 }; let hp = w.stash.hp, n = 0; const left = () => performance.now() < until;
  while (w.phase !== 'over' && w.wave <= max && (n++ % 60 || left())) { w.step(B.map((b) => b.think(w, DT)), DT); for (const e of w.events) if (e[0] === 'clear') P.forEach((p) => M.beat(p, w)); w.events.length = 0; if (w.stash.hp < hp - 0.01) { o.first ||= w.wave; const k = Math.floor((w.wave - 1) / 10) * 10 + 1; o.lost[k] = (o.lost[k] || 0) + hp - w.stash.hp; } hp = w.stash.hp; }
  const by = w.players.reduce((a, p) => a + p.dealt, 0), tw = w.towers.reduce((a, t) => a + (t.done || 0), 0); o.guns = Math.round((1 - tw / Math.max(1, by)) * 100); o.last = w.wave; o.over = w.phase === 'over'; o.downs = w.players.reduce((a, p) => a + p.downs, 0); o.min = w.time / 60; o.towers = w.towers.length; o.lv = w.towers.reduce((a, t) => a + t.lv, 0) / Math.max(1, w.towers.length); o.gl = w.players[0].gl; o.earned = w.players[0].earned || 0; o.per = {}; for (const t of w.towers) { const q = (o.per[t.k] ??= [0, 0, 0]); q[0] += t.done || 0; q[1] += t.inv; q[2]++; } P.forEach((p, i) => M.bank(p, w.players[i], seen[i], w)); return o;
}
const hero = (c, i = 0) => { const P = M.newProfile('Bot ' + i, c, {}); grow(P); return P; }, line = (o) => `waves ${o.from}-${o.last}${o.over ? ' OVER' : ' ...'}  first hurt ${o.first || '-'}  lost ${Object.entries(o.lost).map(([k, v]) => k + '+:' + Math.round(v)).join(' ') || '0'}  downs ${o.downs}  guns ${o.guns}%  towers ${o.towers}@${o.lv.toFixed(1)} training ${o.gl}  earned ${Math.round(o.earned / 100) / 10}K  ${o.min.toFixed(0)} min`;
if (!isMainThread) {
  const { job, sec } = workerData, until = performance.now() + sec * 1000;
  const R = job.k === 'run' && run({ ...job, P: job.cls.map(hero), until }); if (R) parentPort.postMessage(`${job.name.padEnd(34)} ${line(R)}${job.per ? '\n    share of damage : share of money   ' + Object.entries(R.per).map(([k, q]) => { const d = Object.values(R.per).reduce((s, v) => s + v[0], 0), m = Object.values(R.per).reduce((s, v) => s + v[1], 0); return `${k}x${q[2]} ${Math.round(q[0] / d * 100)}:${Math.round(q[1] / m * 100)}`; }).join('  ') : ''}`);
  else { const P = hero(job.cls); let h = 0, from = 1; const L = []; for (let i = 0; performance.now() < until && i < 60; i++) { const o = run({ map: ['suburb', 'mall', 'rooftops'][i % 3], diff: job.diff, P: [P], from, seed: i + 1, until, max: from + 24 }); h += o.min / 60; L.push(`${h.toFixed(1)}h lv${M.cls(P).lv} ${o.from}-${o.last}${o.over ? 'x' : ''}`); grow(P); from = Math.max(1, o.over ? o.last - 9 : o.last + 1); } const S = M.specOf(P).mods; parentPort.postMessage(`${job.cls.padEnd(9)} ${L.join(' | ')}\n          gives: ${['dmg', 'rate', 'tDmg', 'tRate', 'hp', 'cash'].map((k) => k + ' ' + (S[k] || 0).toFixed(2)).join(', ')}, items ${P.inv.length}, bucks ${P.bucks}`); }
} else if (process.argv[1]?.endsWith('balance.mjs')) {
  const [, , mode = 'fresh', a, b, c] = process.argv, C = Object.keys(CLASSES), sec = +(mode === 'fresh' || mode === 'clumsy' ? c : b) || 45, J = [];
  if (mode === 'fresh' || mode === 'clumsy') { const D = (a || 'easy,normal,hard,hell').split(','), Q = (b || 'suburb').split(','); D.forEach((diff, i) => Q.forEach((map, j) => C.forEach((k, n) => { if (Q.length * D.length <= 2 || (i + j + n) % 2 === 0) J.push({ k: 'run', name: `${diff} ${map} ${k}`, map, diff, cls: [k], seed: 11 + n, skill: mode === 'clumsy' ? 0.35 : 1 }); }))); } else if (mode === 'towers') for (const k of C) for (const map of ['suburb', 'mall']) J.push({ k: 'run', name: `towers ${map} ${k}`, map, diff: a || 'normal', cls: [k], seed: 21, per: 1 }); else if (mode === 'party') for (let n = 1; n < 5; n++) J.push({ k: 'run', name: `${a || 'normal'} ${n} heroes`, map: 'suburb', diff: a || 'normal', cls: C.slice(0, n), seed: 5 }); else for (const k of C) J.push({ k: 'career', cls: k, diff: a || 'normal' });
  await Promise.all(J.map((job) => new Promise((ok) => { const W = new Worker(new URL(import.meta.url), { workerData: { job, sec }, execArgv: ['--no-warnings'] }); W.on('message', (m) => console.log(m)); W.on('error', (e) => { console.log('FAIL', JSON.stringify(job), e.stack?.slice(0, 500)); ok(); }); W.on('exit', ok); })));
}
