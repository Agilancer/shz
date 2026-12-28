// Shared pieces for the figure painters: eyes, teeth, wounds, guts, skirts, capes, the V, guns in hand.
import { clay, V, at, frame, child, turn, along, clamp, lerp, smooth, noise, hash, rad, dirIn, TAU } from './clay.mjs';
import * as H from './human.mjs';
import { vGrid, FLIP } from '../../src/art/vmark.js';
export * from './human.mjs';
export { clay, smooth, dirIn, TAU };
const { HP } = H;
/** The horned V as hand-set pixels: lit left blade, shaded right. */
export const vdots = (size, ramp = 'vSteel') => { const g = vGrid(size), m = { h: 5, '#': 4, '+': 6, '-': 3, '=': 2, k: 4 }, w = g[0].length, out = []; g.forEach((r, j) => [...r].forEach((ch, i) => { if (m[ch] !== undefined) out.push([FLIP.on ? w - 1 - i - (w >> 1) : i - (w >> 1), j - (g.length >> 1), ramp, m[ch]]); })); return out; };
/** Lamp eyes: a hot core, a lit rim and a dark socket. */
export function eyes(c, J, ramp = 'fire', o = {}) {
  const f = o.f ?? 0.93, u = o.u ?? 0.04, q = o.q ?? 0.38, big = o.big ?? 1, D = 'ink';
  for (const s of [-1, 1]) { if (o.lost === s) { c.dots(HP(J, f - 0.08, u, s * q), [[0, 0, D, 0], [s < 0 ? 1 : -1, 0, D, 0], [0, 1, 'blood', 3], [0, 2, 'blood', 4], [0, 3, 'blood', 3]]); continue; } const i = s < 0 ? 1 : -1, px = big ? [[0, 0, ramp, 6], [i, 0, ramp, 5], [0, 1, ramp, 5], [i, 1, ramp, 4], [2 * i, 0, ramp, 3], [-i, 0, D, 0], [-i, 1, D, 0], [0, -1, D, 0], [i, -1, D, 0], [2 * i, -1, D, 1], [0, 2, D, 1], [i, 2, D, 1]] : [[0, 0, ramp, 6], [i, 0, ramp, 4], [0, -1, D, 0], [i, -1, D, 0], [-i, 0, D, 0], [0, 1, D, 1], [i, 1, D, 1]]; c.dots(HP(J, f, u, s * q), px, o.slack ?? 2.2); }
}
export function teeth(c, J, o = {}) { const n = o.n ?? 2, u0 = o.top ?? -0.42, u1 = o.bot ?? -0.72, w = o.w ?? 0.15, f = o.f ?? 0.9; for (let t = -n; t <= n; t++) { if (o.gap && hash(t, 7) < o.gap) continue; const p = f - Math.abs(t) * 0.05; if (o.top !== null) c.dots(HP(J, p, u0, t * w), o.fang && Math.abs(t) === 1 ? [[0, 0, 'bone', 6], [0, 1, 'bone', 4]] : [[0, 0, 'bone', t & 1 ? 4 : 5]]); if (o.bot !== null && t & 1) c.dots(HP(J, p - 0.04, u1, t * w), [[0, 0, 'bone', 4]]); } }
export const mouthDark = (J, r = 0.36) => { const p0 = HP(J, 1.0, -0.56, 0), R = J.S.head * r; return (p) => (Math.hypot(p[0] - p0[0], (p[1] - p0[1]) * 1.1, p[2] - p0[2]) < R ? { r: 'blood', s: 1 } : 0); };
export const guts = (c, P0, n, len, sw, r = 1.15) => { for (let i = 0; i < n; i++) { const a = i * 1.7, p1 = V.add(P0, [1.5 + i * 0.5, -len * 0.45, Math.sin(a) * 2.6]), p2 = V.add(P0, [0.6 + sw * 0.6 + Math.cos(a) * 1.5, -len * (0.75 + (i % 2) * 0.25), Math.sin(a) * 3.2 + sw]); c.body('gut', c.rope([V.add(P0, [0, 0, Math.sin(a) * 1.6]), p1, p2], [r, r * 1.1, r * 0.8]), { k: 0.8, st: 'wet', tone: (p) => (Math.sin(p[1] * 2.1 + i) > 0.55 ? -1 : 0) }); } };
export const ribs = (c, J, s = 1, n = 3) => { const S = J.S, d = S.sh * 0.78; c.body('gut', [c.egg(at(J.chest, [d * 0.25, S.torso * 0.02, s * S.sh * 0.42]), [d * 0.76, S.torso * 0.2, S.sh * 0.5], J.chest.m)], { st: 'wet', d: -1 }); for (let i = 0; i < n; i++) { const u = S.torso * (0.14 - i * 0.12); c.body('bone', c.rope([at(J.chest, [d * 0.25, u + 0.6, s * S.sh * 0.98]), at(J.chest, [d * 0.9, u, s * S.sh * 0.62]), at(J.chest, [d * 1.1, u - 0.6, s * S.sh * 0.18])], [0.65, 0.75, 0.55]), { k: 0.4, st: 'bone' }); } };
/** A skirt or coat tails round the hips. */
export function skirt(c, J, R, o = {}) {
  const S = J.S, P = J.pel, len = o.len ?? 12, r0 = o.r0 ?? S.hw + 3, r1 = o.r1 ?? r0 + 4, a0 = o.a0 ?? 0, a1 = o.a1 ?? 1, k = o.pleats ?? 7, ph = o.ph || 0, fl = J.l.kn, fr = J.r.kn;
  return c.cloth(R, (u, v) => { const a = (a0 + (a1 - a0) * u) * TAU, rr = lerp(r0, r1, v) + Math.sin(a * k) * 0.8 * v + Math.sin(a * 2 + ph) * v * (o.wave ?? 0.8), side = Math.sin(a), kn = side < 0 ? fl : fr, push = Math.max(0, Math.cos(a)) * v * clamp((kn[0] - P.o[0]) * 0.5, -1, 4); return at(P, [Math.cos(a) * rr * (o.flat ?? 0.86) + push - (o.drag || 0) * v * v, (o.up ?? 1.5) - len * v, Math.sin(a) * rr]); }, o.nu ?? 30, o.nv ?? 8, { in: o.in, flip: true, st: o.st || 'cloth', tone: o.tone, hole: o.rag ? (u, v) => v > 1 - noise(u * 11 + (o.seed || 0), 2) * o.rag : null, id: o.id });
}
/** A cape from the shoulders. sw: how far it blows behind. */
export function cape(c, J, R, o = {}) {
  const S = J.S, C = J.chest, len = o.len ?? 26, w0 = o.w0 ?? S.sh * 0.9, w1 = o.w1 ?? S.sh * 1.5, sw = o.sw ?? 3, ph = o.ph || 0, top = S.torso * (o.top ?? 0.36), O = at(C, [-(o.off ?? S.sh * 0.62), top, 0]), rr = dirIn(C, [0, 0, 1]);
  return c.cloth(R, (u, v) => { const q = (u - 0.5) * 2, w = lerp(w0, w1, v), wave = Math.sin(u * 13 + v * 2 + ph) * (0.3 + v * 1.5) * (o.wave ?? 1); return V.add(O, [-(sw * v * v + v * 2.4) + wave - (1 - q * q) * (0.6 + v), -len * v + Math.sin(ph + v * 3) * v * 0.8, 0].map((x, i) => x + rr[i] * q * w)); }, 26, 14, { in: o.in, st: o.st || 'cloth', tone: o.tone, hole: o.rag ? (u, v) => v > 1 - noise(u * 9 + (o.seed || 0), 4) * o.rag : null, id: o.id });
}
/** Velscour's service rifle between two hands: frame f runs down the barrel from the rear grip. */
export function rifle(c, F, z = 1, o = {}) {
  const b = (R, p, q, st = 'metal', e = 0.4) => c.body(R, [c.box(at(F, p.map((v) => v * z)), q.map((v) => v * z), e, F.m)], { st });
  b('vIron', [1, 1, 0], [5.4, 1.5, 1.1]); b('vIron', [-6.4, 0.6, 0], [2.6, 1.5, 0.9]); b('vIron', [8.6, 1.3, 0], [3.2, 1.05, 0.95]); c.body('gun', [c.bar(at(F, [11 * z, 1.4 * z, 0]), at(F, [17 * z, 1.4 * z, 0]), 0.75 * z)], { st: 'metal' }); b('vSteel', [16.6, 1.4, 0], [1.2, 1, 1]); b('vIron', [3, -2.8, 0], [1.1, 2.6, 0.8]); b('gun', [1.4, 3.4, 0], [2.6, 0.8, 0.8]); c.dots(at(F, [4 * z, 3.6 * z, 0]), [[0, 0, 'vRed', 6]]); b('vRed', [6.2, 1.2, 0.9], [2, 0.5, 0.4], 'gloss', 0.2); return at(F, [18.5 * z, 1.4 * z, 0]);
}
/** Clip helper: attack curve over n frames: -1 wound up .. 1 struck. */
export const swing = (i, n) => [-0.55, -1, -1, 0.7, 1, 0.45, 0.1, 0][Math.min(7, Math.floor((i / n) * 8))];
