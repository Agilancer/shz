// The deck: 25 block cards, never more. Every round five of them come up by chance; they may be laid in any order. What is not laid goes back,
// and when the pile is through it is shuffled again: with five a round, everything in the deck comes by once in five rounds.
import { STARTER, FAMILIES, SHAPES, DECK, HAND } from '../data/shapes.js';
const STOCK = STARTER.map((s) => ({ s, b: 'brick' }));
/** The cards somebody brings: always 25. A shape learnt in the skill tree takes the place of the plainest card. */
export function cardsOf(spec) {
  const L = [...(spec.deck || []), ...STOCK].slice(0, DECK).map((c) => ({ ...c })), plain = (c) => (c.x ? 1e6 : 0) + (c.p ? 400 : 0) + (c.b && c.b !== 'brick' ? 200 : 0) + (c.r || 0) * 20 + SHAPES[c.s].n;
  for (const s of spec.shapes || []) { let k = 0; for (let i = 1; i < L.length; i++) if (plain(L[i]) < plain(L[k])) k = i; L[k] = { s, b: 'brick', x: 1 }; }
  return L;
}
export function newDeck(spec) { return { all: cardsOf(spec).map((c, n) => ({ ...c, n })), draw: [], disc: [], hand: [], bans: bansOf(spec), first: true, turns: 0, more: 0, free: 0, bought: 0, up: 0 }; }
const bansOf = (spec) => new Set((spec.bans || []).flatMap((f) => FAMILIES[f]?.ids || []));
/** n cards from the pile. Shapes somebody has banned are passed over, as long as there is anything else. */
function take(D, R, n) {
  const L = [], some = D.all.some((c) => !D.bans.has(c.s)); let sh = false, guard = 0;
  while (L.length < n) {
    if (!D.draw.length) { if (!D.first && !D.disc.length) break; D.draw = R.shuffle(D.first ? D.all.slice() : D.disc); D.disc = []; if (!D.first) { sh = true; D.turns++; } D.first = false; }
    const c = D.draw.pop(); if (some && D.bans.has(c.s) && guard++ < 60) D.disc.push(c); else L.push(c);
  }
  return [L, sh];
}
/** A new round: five cards. What was left of the old five goes back; a piece that was lifted and never laid again is gone. Returns true if the pile was shuffled. */
export function deal(D, R) { const old = D.hand.filter((c) => !c.up), [L, sh] = take(D, R, HAND); D.hand = L; D.disc.push(...old); return sh; }
/** Other cards for the ones still in the hand. */
export function redeal(D, R) { const old = D.hand.filter((c) => !c.up), up = D.hand.filter((c) => c.up), [L, sh] = take(D, R, old.length); D.hand = [...L, ...up]; D.disc.push(...old); return sh; }
/** One more card, for a card that says so. */
export function extra(D, R) { if (D.hand.length > HAND) return false; const [L, sh] = take(D, R, 1); D.hand.push(...L); return sh; }
/** The card with this number, or the first one. */
export const cardAt = (D, n) => (n === undefined ? D.hand[0] : D.hand.find((c) => c.n === n)) || null;
export function used(D, c) { D.hand = D.hand.filter((q) => q !== c); if (!c.up) D.disc.push(c); }
/** A piece lifted off the ground is held as a loose copy: the deck itself stays 25. */
export function lifted(D, c) { D.up = (D.up || 0) + 1; D.hand.unshift({ s: c.s, b: c.b, r: c.r, p: c.p, up: 1, n: 1000 + D.up }); }
export const full = (D) => D.hand.length > HAND;
/** The profile's deck changed in the middle of a run: known cards keep their place, new ones wait among the used ones, sold ones are gone. */
export function retune(D, spec) {
  const left = cardsOf(spec), same = (a, b) => (a.u || b.u ? a.u === b.u : a.s === b.s && !a.x === !b.x); let n = Math.max(0, ...D.all.map((c) => c.n)) + 1;
  const fix = (c) => { if (c.up) return c; const i = left.findIndex((q) => same(q, c)); if (i < 0) return null; const [q] = left.splice(i, 1); return Object.assign(c, { b: q.b, r: q.r, p: q.p, s: q.s }); };
  for (const k of ['hand', 'draw', 'disc']) D[k] = D[k].map(fix).filter(Boolean); const nu = left.map((c) => ({ ...c, n: n++ })); D.bans = bansOf(spec);
  if (D.first) D.all = cardsOf(spec).map((c, i) => ({ ...c, n: i })); else { D.disc.push(...nu); D.all = [...D.hand.filter((c) => !c.up), ...D.draw, ...D.disc]; }
}
/** For a saved run. One saved before every card had a number was dealt from another kind of deck: it gets a new one. */
export const pack = (D) => ({ v: 2, draw: D.draw, disc: D.disc, hand: D.hand, turns: D.turns, more: D.more, free: D.free, bought: D.bought, up: D.up });
export function unpack(D, q, spec, R) {
  if (q.v !== 2) { deal(D, R); return; } Object.assign(D, { ...q, draw: q.draw.slice(), disc: q.disc.slice(), hand: q.hand.slice(), first: false }); delete D.v; D.all = [...D.hand.filter((c) => !c.up), ...D.draw, ...D.disc]; retune(D, spec);
}
