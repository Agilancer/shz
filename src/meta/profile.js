// A person: everything somebody owns, has learned and wears. One profile per person, kept on their own device and, in local games, also in the
// host's vault, so the same hero can be played alone or together. specOf() boils a profile down to what a run needs to know.
import { CLASSES, TOWERS, BRICKS, GUNS } from '../data/arsenal.js';
import { gunOf, gunStats, dps } from '../sim/players.js';
import { STARTER, DECK } from '../data/shapes.js';
import { CLASS_TREES, TOWER_TREES, treeGives, removable } from '../data/trees.js';
import { SLOTS, makeItem, modsOf, extrasOf, maxLv, lvCost, sellFor, ENCH, PACKS, BRICK_NEED, gemSlots, openPack } from '../data/items.js';
import { add } from '../data/stats.js';
import { BREWS } from '../data/npcs.js';
import { RNG, uid, today, clamp, cleanName } from '../core/util.js';
const KEY = 'shz.v1', store = typeof localStorage !== 'undefined' ? localStorage : { getItem: () => null, setItem() {}, removeItem() {} };
export const needXp = (lv) => Math.round(70 * Math.pow(lv, 1.45) + 40 * lv), needTxp = (lv) => Math.round(24 * Math.pow(lv, 1.35) + 12 * lv), needBond = (lv) => 6 + lv * 5;
export const LEVEL_CAP = 200, INV_MAX = 400;
const freshClass = () => ({ xp: 0, lv: 1, tree: [], guns: [null, null, null, null] });
export function newProfile(name, cls, look) {
  const R = new RNG(Date.now() >>> 0), P = { v: 1, id: uid(), name: cleanName(name) || 'Nobody', cls: cls || 'soldier', seed: R.int(1, 1e9), made: today(), look, classes: {}, inv: [], eq: { helm: null, chest: null, arms: null, feet: null, cape: null, back: null, pet: null }, wear: {}, ward: { helm: [], chest: [], arms: [], feet: [], cape: [], back: [], legs: ['jeans', 'cargo', 'skirt'] }, dyes: ['denim', 'char', 'crimson', 'olive', 'sun', 'magenta', 'cyan', 'snow'], bucks: 260, dust: 0, packs: ['mason', 'arms', 'threads'], deck: [], decks: {}, towers: {}, bricks: {}, album: {}, best: {}, unl: {}, bonds: {}, petBond: 0, pity: 0, q: null, day: '', run: null, stats: { kills: 0, waves: 0, bosses: 0, packs: 0, shakes: 0, runs: 0, time: 0 }, seen: {}, opts: {} };
  for (const c in CLASSES) P.classes[c] = freshClass(); STARTER.forEach((s) => { const it = makeItem(R, 'shape', { r: 0, id: s }); it.b = 'brick'; delete it.p; delete it.f; it.n = 0; P.inv.push(it); P.deck.push(it.u); }); return P;
}
/** What is no longer in the game lives on as something else: there is no ammo to find or to carry, and its crate holds tools now. */
const NOW = { ammo: 'luck', ammoMax: 'magnet' };
function renew(P) {
  for (const it of P.inv) { for (const a of it.a || []) a[0] = NOW[a[0]] || a[0]; if (it.b === 'ammo') it.b = 'tools'; }
  if (P.bricks.ammo) { P.bricks.tools ??= P.bricks.ammo; delete P.bricks.ammo; } if (P.album['bcard.ammo']) { P.album['bcard.tools'] = Math.max(P.album['bcard.tools'] || 0, P.album['bcard.ammo']); delete P.album['bcard.ammo']; }
}
/** Bring an older or foreign profile up to date; missing parts are filled in, nothing is thrown away. */
export function mend(P) { const N = newProfile(P.name, P.cls, P.look); P.name = N.name; for (const k in N) if (P[k] === undefined) P[k] = N[k]; for (const c in CLASSES) P.classes[c] ??= freshClass(); for (const k in N.stats) P.stats[k] ??= 0; for (const k in N.ward) P.ward[k] ??= []; renew(P); const ids = new Set(P.inv.map((i) => i.u)); P.deck = P.deck.filter((u) => ids.has(u)); fillDeck(P); return P; }
export const item = (P, u) => P.inv.find((i) => i.u === u) || null;
export function fillDeck(P) { const inDeck = new Set(P.deck); for (const it of P.inv) { if (P.deck.length >= DECK) break; if (it.k === 'shape' && !inDeck.has(it.u)) { P.deck.push(it.u); inDeck.add(it.u); } } P.deck.length = Math.min(DECK, P.deck.length); }
// ---- shelves: all the profiles on this device ----
export const shelf = {
  list: [], sig: new Map(), mark(P) { const s = JSON.stringify({ ...P, at: 0 }), old = this.sig.get(P.id); this.sig.set(P.id, s); return old !== s; },
  load() { try { this.list = JSON.parse(store.getItem(KEY) || '[]').map(mend); } catch { this.list = []; } for (const P of this.list) this.mark(P); return this.list; },
  /** Whoever changed gets a new time stamp: of two copies the later one wins. */
  save() { const L = this.list.filter((P) => this.mark(P)); for (const P of L) P.at = Date.now(); try { store.setItem(KEY, JSON.stringify(this.list)); } catch { /* full or private: the vault still has it */ } if (L.length) this.onSave?.(L); },
  put(P) { const i = this.list.findIndex((q) => q.id === P.id); if (i < 0) this.list.push(P); else this.list[i] = P; this.save(); }, remove(id) { this.list = this.list.filter((q) => q.id !== id); this.sig.delete(id); this.onGone?.(id); this.save(); }, get(id) { return this.list.find((q) => q.id === id); },
  /** The newer of two copies of one person wins. */
  merge(L) { for (const Q of L) { const P = this.get(Q.id); const N = !P ? mend(Q) : (Q.at || 0) > (P.at || 0) ? Object.assign(P, mend(Q)) : null; if (!P) this.list.push(N); if (N) this.mark(N); } this.save(); },
};
export const exportText = (P) => 'SHZ1:' + btoa(unescape(encodeURIComponent(JSON.stringify(P)))), importText = (t) => { try { return mend(JSON.parse(decodeURIComponent(escape(atob(t.trim().replace(/^SHZ1:/, '')))))); } catch { return null; } };
// ---- what it all adds up to ----
export const cls = (P) => P.classes[P.cls];
export const points = (P, c = P.cls) => P.classes[c].lv - 1 + (P.album.pts || 0) - P.classes[c].tree.length;
/** Shapes the skill tree has put into this person's deck. */
export const learntShapes = (P) => treeGives(CLASS_TREES[P.cls], cls(P).tree).shapes;
export const towerOf = (P, k) => (P.towers[k] ??= { xp: 0, lv: 1, own: [], cards: [null, null, null, null, null, null] }), tPoints = (P, k) => towerOf(P, k).lv - 1 - towerOf(P, k).own.length;
/** What skills, clothes, pet, album and brew add up to. */
function bodyOf(P) { const T = treeGives(CLASS_TREES[P.cls], cls(P).tree), mods = add({}, T.mods); for (const s of SLOTS) add(mods, modsOf(item(P, P.eq[s]))); const pet = item(P, P.eq.pet); if (pet) add(mods, modsOf(pet)); add(mods, albumMods(P)); if (P.brew && BREWS[P.brew]) add(mods, BREWS[P.brew].m); return { T, mods, pet }; }
/** The card a person carries where this gun would go, or undefined for the standard one. */
export const carried = (P, id) => item(P, P.classes[GUNS[id].cls].guns[GUNS[id].slot]);
/** What a gun does in this person's hands (for its own class), with everything they wear and know. it: its card, or nothing for the standard one. */
export function gunSheet(P, id, it) { const Q = { ...P, cls: GUNS[id].cls }, B = bodyOf(Q), p = { spec: { lv: cls(Q).lv }, S: add(add({}, CLASSES[Q.cls].base), B.mods), flags: B.T.flags, gl: 0, hp: 1, max: 1, buff: {}, heat: 0, still: 0 }, g = gunOf(id, it), G = gunStats(p, g); return { dps: dps(p, g), dmg: G.dmg, n: G.n, rate: G.rate, cc: clamp(G.cc), cd: G.cd, range: G.range }; }
/** How this player's tower k looks: how many talents, which big ones, which cards (render/towers.js). The same object until something changes. */
const looks = new WeakMap();
export function towerLook(P, k) { const t = towerOf(P, k), key = t.own.join() + '|' + t.cards.join(), o = looks.get(t); if (o?.key === key) return o.look; const look = { n: t.own.length, p: bigOnes(k, t.own), cards: t.cards.map((u) => item(P, u)).filter(Boolean).map((it) => [it.id, it.r, it.f ? 1 : 0]) }; looks.set(t, { key, look }); return look; }
/** The big talents of tower k among these, as the art names them: '0.n' is part 0n (art/tower.js). */
const bigOnes = (k, own) => own.filter((id) => /^\d\.[nk]$/.test(id)).map((id) => id.replace('.', '')).sort();
export function specOf(P) {
  const C = cls(P), { T, mods, pet } = bodyOf(P), guns = C.guns.map((u) => item(P, u)), towers = {};
  for (const g of guns) if (g) { const m = modsOf(g); for (const s of ['leech', 'cash', 'xp']) if (m[s]) mods[s] = (mods[s] || 0) + m[s]; }
  for (const k of CLASSES[P.cls].towers) { const t = towerOf(P, k), g = treeGives(TOWER_TREES[k], t.own), m = add({}, g.mods), x = { ...g.x }; for (const u of t.cards) { const it = item(P, u); if (it) { add(m, modsOf(it)); add(x, extrasOf(it)); } } for (const [s, cap] of [['dbl', 0.6], ['stunC', 0.35], ['exec', 0.12]]) if (x[s] > cap && !g.x[s]) x[s] = cap; m.tDmg = (m.tDmg || 0) + (t.lv - 1) * 0.012; towers[k] = { mods: m, x, lv: t.lv, look: towerLook(P, k) }; }
  const deck = P.deck.map((u) => item(P, u)).filter(Boolean).map((it) => ({ s: it.id, b: it.b && BRICKS[it.b] && (!BRICKS[it.b].cls || BRICKS[it.b].cls === P.cls) ? it.b : 'brick', r: it.r, p: it.p, u: it.u })), bricks = {}; for (const b in P.bricks) bricks[b] = P.bricks[b].lv; const bonds = {}; for (const id in P.bonds) bonds[id] = P.bonds[id].lv;
  for (const s of ['dodge', 'armor', 'speed']) if (mods[s]) mods[s] = Math.min(mods[s], { dodge: 0.55, armor: 0.7, speed: 0.7 }[s]);
  return { id: P.id, name: P.name, cls: P.cls, lv: C.lv, mods, flags: T.flags, shapes: T.shapes, bans: T.bans, deck, bricks, towers, guns: guns.map((g) => g && { id: g.id, r: g.r, lv: g.lv, st: g.st, k: 'gun', f: g.f, a: g.a, g: g.g, e: g.e, c: g.c }), ench: guns.map((g) => g?.e && { id: g.e.id, el: ENCH[g.e.id].el, x: ENCH[g.e.id].x }), pet: pet ? { id: pet.id, lv: pet.lv, st: petStage(pet), r: pet.r, c: pet.c } : null, look: lookOf(P), seed: P.seed, bonds, petBond: Math.min(6, Math.floor(P.petBond / 12)), col: P.opts.col ?? 0 };
}
export const petStage = (it) => (it.lv >= 20 ? 2 : it.lv >= 8 ? 1 : 0);
/** What this person looks like now: the worn piece unless a wardrobe look covers it. wear[slot]: { k, R, T } | 'none' */
export function lookOf(P) { const L = { ...P.look }; for (const s of SLOTS) { const w = P.wear[s], it = item(P, P.eq[s]); if (w === 'none') L[s] = null; else if (w) L[s] = { G: 'cyan', ...w }; else if (it) L[s] = { k: it.id, R: it.c[0], T: it.c[1], G: ['cyan', 'cyan', 'cyan', 'psy', 'sun', 'magenta'][it.r] }; } if (P.wear.legs) L.legs = P.wear.legs; return L; }
// ---- gaining ----
export function gainXp(P, n, c = P.cls) { const C = P.classes[c]; C.xp += n; let up = 0; while (C.lv < LEVEL_CAP && C.xp >= needXp(C.lv)) { C.xp -= needXp(C.lv); C.lv++; up++; } return up; }
export function gainTxp(P, k, n) { const t = towerOf(P, k); t.xp += n; let up = 0; while (t.lv < 100 && t.xp >= needTxp(t.lv)) { t.xp -= needTxp(t.lv); t.lv++; up++; } return up; }
export function gainBond(P, id, n, name) { const b = (P.bonds[id] ??= { n: 0, lv: 0, name }); b.name = name || b.name; b.n += n; let up = 0; while (b.lv < 12 && b.n >= needBond(b.lv)) { b.n -= needBond(b.lv); b.lv++; up++; } return up; }
/** Take an item in: dyes and brick cards are used at once, the wardrobe remembers every look, a full bag sells the least. Returns what happened. */
export function receive(P, it) {
  const key = `${it.k}.${it.id}`, fresh = !P.album[key]; P.album[key] = Math.max(P.album[key] || 0, it.r + 1); if (it.k === 'dye') { if (P.dyes.includes(it.id)) { P.bucks += 15; return { fresh, got: 'bucks', v: 15 }; } P.dyes.push(it.id); return { fresh, got: 'dye' }; }
  if (it.k === 'bcard') { const b = (P.bricks[it.id] ??= { n: 0, lv: 1 }); b.n += 1 + it.r; let up = 0; while (b.lv < 15 && b.n >= BRICK_NEED(b.lv)) { b.n -= BRICK_NEED(b.lv); b.lv++; up++; } return { fresh, got: 'brick', up }; }
  if (P.ward[it.k] && !P.ward[it.k].includes(it.id)) { P.ward[it.k].push(it.id); } P.inv.push(it); let sold = 0; while (P.inv.length > INV_MAX) { const L = P.inv.filter((q) => !inUse(P, q.u) && !q.lock).sort((a, b) => a.r - b.r || a.lv - b.lv); if (!L.length) break; sold += sellFor(L[0]); drop(P, L[0].u); } P.bucks += sold; return { fresh, got: 'item', sold };
}
export const inUse = (P, u) => Object.values(P.eq).includes(u) || P.deck.includes(u) || Object.values(P.classes).some((c) => c.guns.includes(u)) || Object.values(P.towers).some((t) => t.cards.includes(u));
export const drop = (P, u) => { P.inv = P.inv.filter((i) => i.u !== u); };
export function sell(P, u) { const it = item(P, u); if (!it || inUse(P, u) || it.lock) return 0; const v = sellFor(it) + (it.g || []).reduce((a, g) => a + (g ? sellFor(g) : 0), 0); drop(P, u); P.bucks += v; return v; }
// ---- the shops ----
export function buyPack(P, id, price = PACKS[id].price) { if (P.bucks < price) return false; P.bucks -= price; P.packs.push(id); return true; }
export function rip(P, i) { const id = P.packs[i]; if (!id) return null; P.packs.splice(i, 1); const R = new RNG((Math.random() * 4294967296) >>> 0), S = specOf(P).mods.luck || 0, cards = openPack(R, id, P, Math.min(1.5, S)); P.stats.packs++; const res = cards.map((c) => receive(P, c)); quest(P, 'pack', 1); return { id, cards, res }; }
export function level(P, u) { const it = item(P, u); if (!it || !it.a || it.lv >= maxLv(it)) return false; const c = lvCost(it); if (P.bucks < c) return false; P.bucks -= c; it.lv++; return true; }
/** Fuse: three of one rarity become one of the next; copies of the same thing raise its stars instead. */
export function fuse(P, us) { const L = us.map((u) => item(P, u)); if (L.length !== 3 || L.some((i) => !i || inUse(P, i.u) || i.lock) || L.some((i) => i.r !== L[0].r)) return null; const R = new RNG((Math.random() * 4294967296) >>> 0), same = L.every((i) => i.k === L[0].k && i.id === L[0].id), k = R.pick(L).k, it = makeItem(R, k, { r: Math.min(5, L[0].r + 1), cls: P.cls, ...(same ? { id: L[0].id } : {}) }); if (L[0].r >= 5) it.st = Math.min(5, Math.max(...L.map((i) => i.st || 0)) + 1); for (const i of L) { for (const g of i.g || []) if (g) P.inv.push(g); if (i.e) P.inv.push(i.e); drop(P, i.u); } receive(P, it); quest(P, 'fuse', 1); return it; }
export function star(P, u, food) { const it = item(P, u), F = item(P, food); if (!it || !F || it === F || F.k !== it.k || F.id !== it.id || (it.st || 0) >= 5 || F.r < it.r - 1 || inUse(P, food)) return false; it.st = (it.st || 0) + 1; for (const g of F.g || []) if (g) P.inv.push(g); if (F.e) P.inv.push(F.e); drop(P, food); quest(P, 'fuse', 1); return true; }
export function socket(P, u, gem, slot) { const it = item(P, u), G = item(P, gem); if (!it || !G || G.k !== 'gem' || slot >= gemSlots(it)) return false; it.g ??= []; const old = it.g[slot]; it.g[slot] = G; drop(P, gem); if (old) P.inv.push(old); return true; }
export function unsocket(P, u, slot) { const it = item(P, u), g = it?.g?.[slot]; if (!g) return false; it.g[slot] = null; P.inv.push(g); return true; }
export function enchant(P, u, e) { const it = item(P, u), E = item(P, e); if (!it || !E || E.k !== 'ench') return false; if ((it.k === 'gun') !== (ENCH[E.id].on === 'gun')) return false; if (it.e) P.inv.push(it.e); it.e = E; drop(P, e); return true; }
export function unenchant(P, u) { const it = item(P, u); if (!it?.e) return false; P.inv.push(it.e); it.e = null; return true; }
export function equip(P, u, slot) { const it = item(P, u); if (!it) return false; if (it.k === 'gun') { const c = Object.keys(CLASSES).find((q) => CLASSES[q].guns.includes(it.id)), s = CLASSES[c].guns.indexOf(it.id); P.classes[c].guns[s] = P.classes[c].guns[s] === u ? null : u; return true; } if (it.k === 'pet') { P.eq.pet = P.eq.pet === u ? null : u; return true; } if (SLOTS.includes(it.k)) { P.eq[it.k] = P.eq[it.k] === u ? null : u; return true; } if (it.k === 'tcard' && slot) { const t = towerOf(P, slot.t); for (const q of Object.values(P.towers)) q.cards = q.cards.map((c) => (c === u ? null : c)); t.cards[slot.i] = u; return true; } return false; }
export function learn(P, id) { const C = cls(P), T = CLASS_TREES[P.cls]; if (points(P) <= 0 || C.tree.includes(id) || !T.by[id] || !T.by[id].l.some((q) => q === 'h' || C.tree.includes(q))) return false; C.tree.push(id); quest(P, 'learn', 1); return true; }
export function unlearn(P, id) { const C = cls(P); if (!C.tree.includes(id) || !removable(CLASS_TREES[P.cls], C.tree, id)) return false; C.tree = C.tree.filter((q) => q !== id); return true; }
export function learnT(P, k, id) { const t = towerOf(P, k), T = TOWER_TREES[k]; if (tPoints(P, k) <= 0 || t.own.includes(id) || !T.by[id]?.l.some((q) => q === 'h' || t.own.includes(q))) return false; t.own.push(id); return true; }
export function unlearnT(P, k, id) { const t = towerOf(P, k); if (!t.own.includes(id) || !removable(TOWER_TREES[k], t.own, id)) return false; t.own = t.own.filter((q) => q !== id); return true; }
// ---- album, quests, the daily gift ----
const ALBUM = [[10, { cash: 0.05 }, '5% more cash'], [25, { dmg: 0.05 }, '5% gun damage'], [45, { tDmg: 0.06 }, '6% tower damage'], [70, { luck: 0.1 }, '10% luck'], [100, { hp: 0.1 }, '10% life'], [130, { draw: 1 }, 'one free new hand a round'], [160, { dmg: 0.12, tDmg: 0.12 }, '12% damage for everything']];
export const albumCount = (P) => Object.keys(P.album).filter((k) => k.includes('.')).length, albumMods = (P) => { const n = albumCount(P), m = {}; for (const [need, g] of ALBUM) if (n >= need) add(m, g); return m; }, ALBUM_STEPS = ALBUM;
const QUESTS = [['kill', 'Put {n} of the dead back to bed', [150, 300, 500], 60], ['wave', 'Survive {n} waves', [8, 15, 25], 60], ['boss', 'Beat {n} bosses', [1, 2, 3], 80], ['pack', 'Rip {n} packs', [2, 4, 6], 50], ['shake', 'Do {n} Secret Handshakes', [2, 4, 6], 60], ['build', 'Place {n} blocks', [20, 40, 60], 50], ['fuse', 'Combine cards {n} times', [1, 2, 3], 50], ['tower', 'Build {n} towers', [8, 14, 20], 50]];
const ONE = { boss: 'Beat a boss', fuse: 'Combine cards once' };
/** New quests and a gift each day. Returns true if a gift waits. */
export function daily(P, day = today()) { if (P.day === day) return !!P.gift; const R = new RNG(P.seed ^ [...day].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)), L = R.shuffle(QUESTS.slice()).slice(0, 3); P.q = L.map(([k, t, ns, pay], i) => { const n = ns[Math.min(2, i)]; return { k, t: n === 1 ? ONE[k] || t.replace('{n}', n) : t.replace('{n}', n), n, v: 0, pay: Math.round(pay * (1 + i * 0.6)), done: 0 }; }); P.day = day; P.gift = R.pick(['mason', 'arms', 'threads', 'works', 'gem', 'spell', 'drip']); return true; }
export function quest(P, k, n) { for (const q of P.q || []) if (q.k === k && !q.done) q.v = Math.min(q.n, q.v + n); }
export function claim(P, i) { const q = P.q?.[i]; if (!q || q.done || q.v < q.n) return 0; q.done = 1; P.bucks += q.pay; if (P.q.every((o) => o.done)) P.packs.push('black'); return q.pay; }
/** Move a run's winnings from the world into the profile. `seen` remembers what has been taken already, so it can be called at any time. */
export function bank(P, wp, seen, w) {
  const g = wp.gain, out = { lv: 0, tl: [], packs: [], bucks: 0, bond: 0 }, d = (k) => { const v = (g[k] || 0) - (seen[k] || 0); seen[k] = g[k] || 0; return v; }; out.lv = gainXp(P, d('xp')); const b = Math.floor(g.bucks) - (seen.b || 0); seen.b = Math.floor(g.bucks); P.bucks += b; out.bucks = b; seen.txp ??= {}; for (const k in g.txp) { const v = g.txp[k] - (seen.txp[k] || 0); seen.txp[k] = g.txp[k]; if (v > 0 && gainTxp(P, k, v)) out.tl.push(k); } for (let i = seen.packs || 0; i < g.packs.length; i++) { P.packs.push(g.packs[i]); out.packs.push(g.packs[i]); } seen.packs = g.packs.length;
  seen.bond ??= {}; for (const o in g.bond) { const v = g.bond[o] - (seen.bond[o] || 0), q = w.players[o]; seen.bond[o] = g.bond[o]; if (v > 0 && q) out.bond += gainBond(P, q.spec.id, v, q.spec.name); } P.petBond += d('petBond'); const kills = wp.kills - (seen.kills || 0); seen.kills = wp.kills; P.stats.kills += Math.max(0, kills); if (kills > 0) quest(P, 'kill', kills); return out;
}
/** A wave was beaten: records, quests, and unlocking endless play. */
export function beat(P, w) { const b = (P.best[w.mapId] ??= {}); b[w.diff] = Math.max(b[w.diff] || 0, w.wave); P.stats.waves++; quest(P, 'wave', 1); if (w.wave % 10 === 0) { P.stats.bosses++; quest(P, 'boss', 1); } if (w.wave >= 300) P.unl[`${w.mapId}.${w.diff}`] = 1; }
export { clamp, TOWERS, uid };
