// The deck of 25 block cards: draw, hand, hold, discard, reshuffle. Skill nodes add cards beyond the 25 and ban families of shapes.
import { STARTER, FAMILIES } from '../data/shapes.js';
export function newDeck(spec) { const cards = (spec.deck?.length ? spec.deck : STARTER.map((s) => ({ s, b: 'brick' }))).map((c) => ({ ...c })), extra = (spec.shapes || []).map((s) => ({ s, b: 'brick', x: 1 })); return { all: [...cards, ...extra], draw: [], disc: [], hand: [], hold: null, held: false, bans: new Set((spec.bans || []).flatMap((f) => FAMILIES[f]?.ids || [])), first: true, turns: 0 }; }
/** Draw n cards into the hand. Returns 'shuffle' if the deck was turned over on the way. */
export function draw(D, R, n) {
  let sh = false; for (let i = 0; i < n; i++) { let guard = 0; do { if (!D.draw.length) { D.draw = R.shuffle(D.first ? D.all.slice() : D.disc.length ? D.disc : D.all.slice()); D.disc = []; if (!D.first) { sh = true; D.turns++; } D.first = false; } const c = D.draw.pop(); if (D.bans.has(c.s) && guard++ < 60 && D.all.some((q) => !D.bans.has(q.s))) { D.disc.push(c); continue; } D.hand.push(c); break; } while (true); } return sh ? 'shuffle' : '';
}
/** The profile's deck changed in the middle of a run: known cards keep their place, new ones wait in the discard pile, sold ones are gone. */
export function retune(D, spec) {
  const N = newDeck(spec), by = new Map(N.all.filter((c) => c.u).map((c) => [c.u, c])), seen = new Set(), fix = (c) => { if (!c) return null; if (!c.u) return c.x ? null : c; const n = by.get(c.u); if (!n) return null; seen.add(c.u); return Object.assign(c, { b: n.b, r: n.r, p: n.p, s: n.s }); };
  for (const k of ['hand', 'draw', 'disc']) D[k] = D[k].map((c) => (k === 'hand' && c.x ? c : fix(c))).filter(Boolean); D.hold = D.hold && (D.hold.x ? D.hold : fix(D.hold)); if (!D.first) for (const c of N.all) if (!c.u || !seen.has(c.u)) D.disc.push(c); D.all = N.all; D.bans = N.bans;
}
export const used = (D) => { const c = D.hand.shift(); if (c) { D.disc.push(c); D.held = false; } return c; };
export function hold(D) { if (!D.hand.length || D.held) return false; const c = D.hand.shift(); if (D.hold) D.hand.unshift(D.hold); D.hold = c; D.held = !!D.hand.length; return true; }
export function swap(D) { if (D.hand.length < 2) return false; [D.hand[0], D.hand[1]] = [D.hand[1], D.hand[0]]; return true; }
/** A held card can always be taken back, even with an empty hand. */
export function unhold(D) { if (!D.hold) return false; D.hand.unshift(D.hold); D.hold = null; D.held = false; return true; }
