// How a tower looks: its body by rank, the parts and the plinth its talents bolt on (art/tower.js), and the light its cards throw. The stage, the HUD, the
// ghost of a tower to be and the book all draw towers through here, so they all show the same one.
import { put, ring, line, glow, frames } from './kit.js';
import { kinds, at, draw, dirOf, flat } from '../art/atlas.js';
import { towerSheet } from '../art/tower.js';
import { TOWERS } from '../data/arsenal.js';
import { starsOf } from '../data/ranks.js';
import { hash } from '../core/util.js';
/** What each tower card gives off: c its light, d the darker half of it, k the way its bits move (DO below), g the shape of one bit. */
export const LIGHT = {
  powder: { c: '#ff9a3a', d: '#c8401a', k: 'rise', g: 'ember' }, oil: { c: '#ffc04a', d: '#9a5a1a', k: 'orbit', g: 'drip' }, lens: { c: '#8ff0ff', d: '#2e8cff', k: 'pulse' }, clover: { c: '#8aff5a', d: '#2e9a3a', k: 'rise', g: 'clover' },
  weight: { c: '#c0c8e8', d: '#5a6490', k: 'orbit', g: 'cube' }, wide: { c: '#ffd84c', d: '#d87a1a', k: 'pulse' }, manual: { c: '#fff3b0', d: '#b08a4a', k: 'rise', g: 'letter' }, barrel: { c: '#ffb060', d: '#d85a1a', k: 'orbit', g: 'round' },
  match: { c: '#ff6a2e', d: '#ffd84c', k: 'lick', g: 'flame' }, ice: { c: '#a8ecff', d: '#4a9ae0', k: 'fall', g: 'flake' }, medicine: { c: '#a8ff3f', d: '#4a9a1a', k: 'rise', g: 'bubble' }, plug: { c: '#8fe9ff', d: '#2e8cff', k: 'zap' },
  watch: { c: '#fff27a', d: '#d8a01a', k: 'orbit', g: 'star' }, purse: { c: '#ffd84c', d: '#b07a1a', k: 'hop', g: 'coin' }, blade: { c: '#ff5a6a', d: '#a01a3a', k: 'glint' }, sticker: { c: '#ff6ab0', d: '#ffffff', k: 'target' },
  frag: { c: '#ff8a4a', d: '#8a3a1a', k: 'orbit', g: 'shard' }, drill: { c: '#d0d8f8', d: '#6a78b0', k: 'spiral' }, badge: { c: '#ff4a5a', d: '#7a0a2a', k: 'scan' }, giant: { c: '#ff7a3a', d: '#ffd84c', k: 'rise', g: 'fist' }, twine: { c: '#ff9ad8', d: '#b03a8a', k: 'orbit', g: 'heart' },
};
const BITS = {
  ember: ['.a', 'ab'], drip: ['.a.', 'aab', 'aab', '.b.'], clover: ['a.a', '.b.', 'a.a'], cube: ['aaa', 'aab', 'abb'], letter: ['aaaa', 'abba', 'aaaa', 'abaa'], round: ['a', 'a', 'b'], flame: ['..a.', '.aa.', 'aaba', 'abba', '.bb.'], flake: ['a.a', '.a.', 'a.a'], bubble: ['.a.', 'a.b', '.b.'],
  star: ['..a..', 'aaaaa', '.aba.', '.a.a.'], coin: ['.aa.', 'aaab', 'aaab', '.bb.'], shard: ['a..', 'ab.', 'aab'], fist: ['aaa.', 'aaab', 'aabb', '.bb.'], heart: ['a.a', 'aaa', '.b.'],
};
const bit = (g, n, x, y, L) => { x = Math.round(x); y = Math.round(y); const B = BITS[n]; for (let b = 0; b < B.length; b++) for (let a = 0; a < B[b].length; a++) { const c = B[b][a]; if (c !== '.') { g.fillStyle = c === 'a' ? L.c : L.d; g.fillRect(x + a - (B[b].length >> 1), y + b - (B.length >> 1), 1, 1); } } };
const HUES = ['#ff5a6a', '#ffb52e', '#fff27a', '#8aff5a', '#8ff0ff', '#c78bff', '#ff9ad8'], fr = (v) => v - Math.floor(v);
/** The bits of one card. T: time, h: height of the tower, n: how many, s: a number of its own; back: only what is behind the tower, or only what is before it. */
const DO = {
  rise(g, L, T, h, n, s, back) { if (back) return; for (let i = 0; i < n; i++) { const q = hash(i, s, 3), p = fr(T * (0.42 + q * 0.2) + q * 7); if (p > 0.86 && ((T * 16) | 0) % 2) continue; bit(g, L.g, (hash(i, s, 5) - 0.5) * 42 + Math.sin(T * 2.2 + i * 2) * 3, -4 - p * (h + 12), L); } },
  fall(g, L, T, h, n, s, back) { if (back) return; for (let i = 0; i < n + 1; i++) { const q = hash(i, s, 3), p = fr(T * (0.3 + q * 0.16) + q * 5); bit(g, L.g, (hash(i, s, 5) - 0.5) * 48 + Math.sin(T * 1.6 + i * 3) * 4, -(h + 12) * (1 - p), L); } },
  orbit(g, L, T, h, n, s, back) { const m = Math.min(5, n), y0 = -h * (0.3 + 0.4 * hash(s, 2, 9)); for (let i = 0; i < m; i++) { const a = T * (1.5 + hash(s, 4, 4)) * (s % 2 ? 1 : -1) + (i / m) * 6.283, z = Math.sin(a); if (z < 0 === back) bit(g, L.g, Math.cos(a) * 25, y0 + z * 7, L); } },
  spiral(g, L, T, h, n, s, back) { for (let i = 0; i < n * 3; i++) { const p = fr(i / (n * 3) + T * 0.35), a = p * 12 + s, z = Math.sin(a); if (z < 0 !== back) continue; g.fillStyle = i % 2 ? L.c : L.d; g.fillRect(Math.round(Math.cos(a) * 24), Math.round(-p * (h + 6) + z * 6), 2, 2); } },
  hop(g, L, T, h, n, s, back) { if (back) return; for (let i = 0; i < n; i++) { const p = fr(T * 0.8 + i / n), a = i * 2.4 + s + Math.floor(T * 0.8 + i / n); bit(g, L.g, Math.cos(a) * (6 + p * 18), -h * 0.45 - Math.sin(p * Math.PI) * 24 + p * h * 0.4, L); } },
  lick(g, L, T, h, n, s, back) { for (let i = 0; i < n + 2; i++) { const a = (i / (n + 2)) * 6.283 + s, z = Math.sin(a); if (z < 0 !== back) continue; const u = fr(T * 1.7 + hash(i, s, 1)); bit(g, L.g, Math.cos(a) * 21, z * 6 - 3 - u * 9, L); } },
  pulse(g, L, T, h, n, s, back) { if (!back) return; for (let i = 0; i < 1 + (n >> 1); i++) { const p = fr(T * 0.55 + i / (1 + (n >> 1)) + s * 0.3); ring(g, 0, 0, 14 + p * (14 + n * 3), L.c, 0.8 * (1 - p), 0, 0, 0.45); } },
  zap(g, L, T, h, n, s, back) { if (back) return; for (let i = 0; i < 1 + (n >> 1); i++) { const k = Math.floor(T * 11 + i * 5); if (hash(k, i, s) > 0.4) continue; let x = (hash(k, i, 1) - 0.5) * 40, y = -hash(k, i, 2) * h; for (let j = 0; j < 4; j++) { const X = x + (hash(k + j, i, 6) - 0.5) * 18, Y = y + (hash(k + j, i, 7) - 0.35) * 14; line(g, x, y, X, Y, j % 2 ? '#ffffff' : L.c, 1); x = X; y = Y; } } },
  glint(g, L, T, h, n, s, back) { if (back) return; const p = fr(T * 0.6 + s * 0.37) * 2.6; if (p > 1) return; const y = -h * (1 - p) - 4, w = Math.round(Math.sin(p * Math.PI) * (12 + n * 2)); line(g, -w, y + w * 0.5, w, y - w * 0.5, L.c, 2); line(g, -w >> 1, y + (w >> 2), w >> 1, y - (w >> 2), '#ffffff', 1); },
  target(g, L, T, h, n, s, back) { if (!back) return; const r = 19 + Math.sin(T * 3) * 1.5; ring(g, 0, 0, r, L.c, 1, 1, T * 0.7, 0.45); ring(g, 0, 0, r - 5, L.d, 0.7, 0, 0, 0.45); for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) line(g, x * (r - 3), y * (r - 3) * 0.45, x * (r + 5), y * (r + 5) * 0.45, L.c, 1); },
  scan(g, L, T, h, n, s, back) { if (back) return; const p = Math.abs(fr(T * 0.35) * 2 - 1), y = Math.round(-4 - p * (h - 4)); g.fillStyle = L.c; g.fillRect(-19, y, 38, 1); g.globalAlpha = 0.35; g.fillRect(-19, y + 1, 38, 2); g.globalAlpha = 1; for (const x of [-20, 19]) g.fillRect(x, y - 1, 2, 3); },
};
const made = new WeakMap();
/** What the cards of a tower add up to: null for none, else { c: the light of the strongest, r: its rarity, n: how many cards, f: any foil, L: all of them }. */
export function lightOf(look) {
  if (!look?.cards?.length) return null; let o = made.get(look); if (o) return o; const L = look.cards.map(([id, r, f], i) => ({ ...LIGHT[id], id, r, f, s: i * 3 + id.length })).filter((q) => q.c).sort((a, b) => b.r - a.r); if (!L.length) return null;
  const seen = {}; for (const q of L) (seen[q.id] ??= q).more = (seen[q.id].more || 0) + (seen[q.id] === q ? 0 : 1); o = { c: L[0].c, d: L[0].d, r: L[0].r, n: L.length, f: L.some((q) => q.f), L: Object.values(seen) }; made.set(look, o); return o;
}
/** The colour of a card light right now: foil runs through the rainbow. */
export const hue = (li, T) => (li.f ? HUES[Math.floor(T * 5) % HUES.length] : li.c);
/* few: many lit towers in view, so each shows its best card only. A crowd of them reads better, and a phone keeps up */
const bits = (g, li, T, h, back, few) => { for (const q of few ? li.L.slice(0, 1) : li.L) DO[q.k](g, q, T, h, Math.min(8, 1 + ((q.r + 1) >> 1) + q.more), q.s, back); };
const SHADE = '#1c0f2e';
/** A star of a tower past its last rank: a brass stud in the rim of the block it stands on. */
const stud = (g, x, y) => { g.fillStyle = '#170c28'; g.fillRect(x - 1, y - 2, 3, 5); g.fillRect(x - 2, y - 1, 5, 3); g.fillStyle = '#d8902a'; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = '#ffd84c'; g.fillRect(x - 1, y - 1, 2, 2); g.fillStyle = '#fff6c0'; g.fillRect(x - 1, y - 1, 1, 1); };
const tall = new Map();
/** How high the picture of a tower reaches over its foot, in pixels, by rank. */
export function tallOf(k, v = 0) { const key = k + v; let h = tall.get(key); if (h) return h; const B = kinds[k + '_base'], K = kinds[k + '_head']; if (!B) return 40; const top = (Q) => { const w = Math.min(v, Q.variants - 1); return -Q.frames[w * Q.per * 6 + 5]; }; h = Math.max(top(B), K ? top(K) - ((K.info?.tiers?.[v] || K.info)?.pivot?.[1] ?? -26) - 8 : 0); tall.set(key, h); return h; }
/** Where the head turns, and how long and high its barrel is, at rank v; null for towers without one. */
export const headOf = (k, v = 0) => { const K = kinds[k + '_head']; return K ? K.info?.tiers?.[Math.min(v, K.info.tiers.length - 1)] || K.info : null; };
/** How high over its foot the thing sits that does the work: for beams, sparks and lightning. */
export const eyeOf = (k, v = 0) => { const e = kinds[k + '_base']?.info?.eye; return e ? e[Math.min(v, e.length - 1)] : headOf(k, v) ? -headOf(k, v).pivot[1] : { coil: [28, 40, 50, 50] }[k]?.[v] ?? Math.round(tallOf(k, v) * 0.7); };
/**
 * Draw tower k with its foot on (x, y). o.v: rank 0-3; look: spec.towers[k].look; fill: slots; ang: where it points; T: time; kick: 1 at the shot, down to 0;
 * busy: its idle runs faster; lv: for the stars; plain: no card light (small icons); still: no motion; edge: it stands before another tower, so a dark rim
 * parts the two; over: how many pixels of it, from the foot up, another tower stands before (they lie in its shade).
 */
export function drawTower(g, k, x, y, o = {}) {
  const bk = k + '_base', B = kinds[bk], v = o.v || 0, T = o.T || 0, look = o.look, li = o.plain ? null : lightOf(look); x = Math.round(x); y = Math.round(y); if (!B) { g.fillStyle = '#888'; g.fillRect(x - 10, y - 40, 20, 30); return; }
  const s = towerSheet(k, 'base', v, look, o.fill), kick = o.kick || 0, fires = kick > 0 && B.clips.fire, i = at(s, fires ? 'fire' : 'idle', 0, o.still ? 0 : fires ? Math.min(B.clips.fire[1] - 1, ((1 - kick) * B.clips.fire[1]) | 0) : T * (o.busy ? 12 : 7)), hk = k + '_head', K = kinds[hk], P = headOf(k, v); let H = null, j = 0;
  if (K) { H = towerSheet(k, 'head', v, look, o.fill); const f = kick > 0 && K.clips.fire; j = at(H, f ? 'fire' : 'idle', dirOf(H, o.ang ?? 0.5), f ? Math.min(K.clips.fire[1] - 1, ((1 - kick) * K.clips.fire[1]) | 0) : o.busy ? T * 20 : 0); }
  const h = tallOf(k, v), parts = (im) => { draw(g, s, i, x + im[0], y + im[1], false, im[2] ? flat(s, im[2]) : undefined); if (H) draw(g, H, j, x + P.pivot[0] + im[0], y + P.pivot[1] + im[1], false, im[2] ? flat(H, im[2]) : undefined); };
  if (o.edge) { const m = li ? 3 : 2; for (const [a, b] of [[-m, 0], [m, 0], [0, -m], [1 - m, 1 - m], [m - 1, 1 - m]]) parts([a, b, SHADE]); }
  if (li) {
    // the light: a ring on the block, what floats behind, and a rim of whole pixels that breathes in three steps
    const c = hue(li, T), a = g.globalAlpha; g.save(); g.translate(x, y); ring(g, 0, 0, 16 + (li.r > 3 ? Math.round(fr(T * 0.8) * 5) : 0), c, a * (0.5 + li.r * 0.1), li.r < 2 ? 1 : 0, T * 0.5, 0.45); bits(g, li, T, h, true, o.few); g.restore();
    if (li.r > 0 || li.n > 2) { g.globalAlpha = a * [0.4, 0.6, 0.85, 0.6][((T * 4) | 0) % 4] * Math.min(1, 0.55 + li.r * 0.12); if (li.r > 3 && !o.few) for (const [m, n] of [[-2, 0], [2, 0], [0, -2], [-1, -1], [1, -1]]) parts([m, n, li.d]); for (const [m, n] of [[-1, 0], [1, 0], [0, -1]]) parts([m, n, c]); } g.globalAlpha = a;
  }
  parts([0, 0]); if (o.over > 0) for (const [m, q] of [[7, 0.3], [0, 0.36]]) { const a = g.globalAlpha; g.save(); g.beginPath(); g.rect(x - 70, y - Math.round(o.over) - m, 140, Math.round(o.over) + m + 16); g.clip(); g.globalAlpha = a * q; parts([0, 0, SHADE]); g.restore(); }
  if (li) { g.save(); g.translate(x, y); bits(g, li, T, h, false, o.few); if (li.f) for (let q = 0; q < 3; q++) { const u = Math.floor(T * 3 + q * 0.33), a = fr(T * 3 + q * 0.33); if (a > 0.7) continue; const X = Math.round((hash(u, q, 1) - 0.5) * 36), Y = Math.round(-hash(u, q, 2) * h), r = a < 0.35 ? 2 : 1; g.fillStyle = HUES[(u + q) % HUES.length]; g.fillRect(X - r, Y, r * 2 + 1, 1); g.fillRect(X, Y - r, 1, r * 2 + 1); } g.restore(); }
  const st = starsOf(o.lv || 0); for (let q = 0; q < st; q++) stud(g, x + Math.round((q - (st - 1) / 2) * 8), y + 8);
  return s;
}
/** The glow a lit tower throws, for the pass that adds light. (x, y): its foot. */
export function glowTower(g, li, k, v, x, y, T) { const h = tallOf(k, v), c = hue(li, T), p = [0.8, 0.9, 1, 0.9][((T * 4) | 0) % 4]; glow(g, x, y - h * 0.45, 30 + li.r * 6, c, (0.1 + li.r * 0.035) * p); glow(g, x, y, 22 + li.r * 3, c, (0.14 + li.r * 0.04) * p); if (li.r > 4) for (let i = 0; i < 3; i++) { const X = Math.round(x - 12 + i * 12 + Math.sin(T * 1.3 + i * 2) * 4), H = h + 26 + Math.round(Math.sin(T * 2 + i) * 6); g.globalAlpha = 0.12 * p; g.fillStyle = c; g.fillRect(X - 3, Math.round(y - H), 7, H); g.fillRect(X - 1, Math.round(y - H), 3, H); g.globalAlpha = 1; } }
export { put, frames, TOWERS };
