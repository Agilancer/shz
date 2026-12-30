// THE HEADLINER'S PROPS: what every stage in the world is built from. Black flight cases with bright edges, speaker cones, chrome trusses, lamps in cans,
// vinyl, drums, cymbals, neon tube. Used by the towers and the parts (rocker_towers.mjs, rocker_parts.mjs).
import { kit, mix, clamp, V, TAU, rad, hash, sin, cos, PI, hyp, mod, turn, X90, Z90 } from '../towerkit.mjs';
export const K = 'char', S = 'steel', G = 'gold';
/** Tilted up at the eye: a disc drawn with this comes out nearly round (the camera looks down 45 degrees). */
export const EYE = turn(0, 0, 62);
/** A flight case: black board, bright metal on every edge, brighter still on the corners. */
export const flight = (T, p, h, o = {}) => T.box(o.r || K, p, h, { e: 0.4, ...o, tone: mix((l) => { const e = [0, 1, 2].map((i) => h[i] - Math.abs(l[i])), n = e.filter((d) => d < (o.w ?? 1)).length, k = e.filter((d) => d < 2.4).length; return n > 1 ? (k > 2 ? { r: o.rim || S, s: 6 } : { r: o.rim || S, d: 1 }) : 0; }, o.tone) });
/**
 * A speaker cone. m: which way it looks (Z90 at the eye, X90 along f). push: how far the beat has thrown it out, 0 to 1. r: the cone, cap: its middle.
 * It is a bowl, so the side away from the moon is the lit one; that has to follow the screen, not the cone.
 */
export function cone(T, p, R, o = {}) {
  const m = o.m || Z90, h = o.h ?? 1.3, push = o.push || 0, C = T.c.toS(T.P(p)), rw = Math.max(1, R * 0.13), sw = R < 7 ? 0.6 : R * 0.13, cap = R * (0.32 + push * 0.14);
  T.cyl(o.rim || S, p, R, h, { m, tone: (l, q) => {
    if (l[1] < h - 0.55) return 0; const d = hyp(l[0], l[2]), lit = ((q.x - C[0]) * 0.55 + (q.y - C[1]) * 0.8) / R; if (d > R - rw) return 1; if (d > R - rw - sw) return { r: 'ink', s: 1 };
    if (d < cap) return { r: o.cap || '$glow', s: lit < 0.02 || push ? 6 : 5 }; if (R > 7 && d < cap + 0.8) return { r: 'ink', s: 1 }; return { r: o.r || 'cyan', s: clamp(Math.round((o.r ? 3 : 2.3) + lit * 2 + push), 1, 5) };
  } });
}
/** Two chrome rails and a zigzag between them. */
export function truss(T, p, q, w = 2, o = {}) {
  const d = V.norm(V.sub(q, p)), s = o.side || V.norm(V.cross(d, [0, 0, 1])), L = V.len(V.sub(q, p)), n = Math.max(2, Math.round(L / (w * 2.3))), A = (t, e) => V.add(V.add(p, V.mul(d, L * t)), V.mul(s, e * w)), B = [];
  for (const e of [-1, 1]) B.push(['bar', A(0, e), A(1, e), 0.8, 0.8]); T.blob(o.r || S, B, { k: 0.1, hi: 6, d: 1 });
  const Z = []; for (let i = 0; i < n; i++) Z.push(['bar', A(i / n, i & 1 ? 1 : -1), A((i + 1) / n, i & 1 ? -1 : 1), 0.5, 0.5]); T.blob(o.r || S, Z, { k: 0.1 });
}
/** A stage lamp in its can, looking along the f of turn(yaw, pitch): 90 is at the eye. */
export function can(T, p, yaw, pitch, z = 1, o = {}) {
  const Q = T.sub(p, turn(yaw, pitch, 0)); Q.lathe(o.r || K, [0, 0, 0], [[-3.2 * z, 1.2 * z], [-2 * z, 2.1 * z], [2.4 * z, 2.4 * z], [3.4 * z, 3 * z]], { m: X90, tone: (l) => { const d = hyp(l[0], l[2]); return l[1] > 3.4 * z - 0.6 ? (d < 2.3 * z ? { r: o.lens || '$glow', s: d < 1.3 * z ? 6 : 5 } : { r: o.rim || S, s: 5 }) : Math.abs(l[1] + 1.2 * z) < 0.5 ? { r: o.rim || S, d: 0 } : 0; } });
}
/** A laser head: a square box with one hot eye. */
export function laser(T, p, yaw, pitch, z = 1, o = {}) {
  const Q = T.sub(p, turn(yaw, pitch, 0)), f = 3.6 * z; Q.box(o.r || 'gun', [-1.4 * z, 0, 0], [f, 3 * z, 3 * z], { e: 0.8, tone: (l) => (l[0] > f - 1.2 ? { r: o.rim || S, d: 1 } : 0) }); Q.cyl('ink', [f - 1.2 * z, 0, 0], 2.7 * z, 0.8, { m: X90, tone: (l) => (l[1] > 0.2 && hyp(l[0], l[2]) < 2.1 * z ? { r: o.lens || '$glow', s: o.hot || hyp(l[0], l[2]) < 0.9 * z ? 6 : 4 } : 0) });
  if (o.hot) Q.rope(o.lens || '$glow', [[f, 0, 0], [f + 6 * z, 0, 0]], [1.5 * z, 0.4], NEON);
}
export const NEON = { st: 'glow', ao: 0, shade: 0, rim: 0, ghost: true, d: -1 };
/** A bent tube of light. */
export const neon = (T, pts, r = '$glow', R = 0.9, o = {}) => T.rope(r, pts, R, { ...NEON, ...o });
export const arc = (p, R, b0, b1, n = 10, sq = 1) => Array.from({ length: n + 1 }, (_, i) => { const b = b0 + (b1 - b0) * (i / n); return [p[0] + cos(b) * R, p[1] + sin(b) * R * sq, p[2]]; });
/** The mirror ball. t: 0 to 1, how far the motor has brought it round (six columns of mirrors make one loop). */
export function mirror(T, p, R, t, o = {}) {
  const N = R > 10 ? 18 : 12, M = R > 10 ? 9 : R > 6 ? 7 : 5; T.ball(o.r || S, p, R, { st: 'gloss', hi: 6, tone: (l) => { const A = (Math.asin(clamp(l[1] / R, -1, 1)) / PI + 0.5) * M, B = mod(Math.atan2(l[2], l[0]) / TAU * N + t * 6, 6), la = Math.floor(A), lo = Math.floor(B), h = hash(lo, la, 7), g = 1 / R * 1.5; if (A - la < g || (B - lo < g && Math.abs(l[1]) < R * 0.86)) return -2; if (o.hot && h > 0.5) return { r: 'snow', s: 6 }; return h < 0.17 ? { r: o.c1 || 'cyan', d: 1 } : h < 0.34 ? { r: o.c2 || '$glow', d: 1 } : h > 0.82 ? 3 : h < 0.58 ? -1 : 1; } });
}
/** A black record. rot turns the label; the two glints stay where the light is. */
export function vinyl(T, p, R, rot, o = {}) {
  const h = o.h ?? 0.6, lab = R * (o.lab ?? 0.36), C = T.c.toS(T.P(p)); T.cyl(o.rim || S, p, R, h, { m: o.m, tone: (l, q) => {
    if (l[1] < h - 0.45) return o.rim ? 0 : -1; const d = hyp(l[0], l[2]), b = Math.atan2(l[2], l[0]) + rot; if (d > R - 0.9) return 0; if (d < Math.max(0.6, R * 0.05)) return { r: 'ink', s: 0 };
    if (d < lab) { if (o.spiral) return { r: mod(b / TAU * 2 + d / lab * 1.2, 1) < 0.5 ? 'snow' : o.label || '$glow', s: 5 }; return { r: o.label || '$glow', s: mod(b, PI) < PI / 2 ? 5 : 4 }; } if (d < lab + 0.8) return { r: 'ink', s: 0 };
    const g = Math.abs(mod(Math.atan2(q.y - C[1], q.x - C[0]) - 0.7 + PI / 2, PI) - PI / 2); return { r: 'tar', s: g < 0.2 ? 5 : g < 0.4 ? 3 : mod(d, 2.6) < 1 ? 1 : 2 };
  } });
}
/** A drum: its shell, two hoops, and the skin on the +y end of m. */
export function drum(T, p, R, h, o = {}) {
  T.cyl(o.r || 'magenta', p, R, h, { m: o.m || Z90, tone: (l) => { const d = hyp(l[0], l[2]); if (l[1] > h - 0.55) return d > R - 1.1 ? { r: o.hoop || G, d: 0 } : { r: o.skin || 'cream', s: o.hit ? 6 : d > R * 0.74 ? 4 : 5 }; if (h - Math.abs(l[1]) < 1.3) return { r: o.hoop || G, d: 0 }; return mod(Math.atan2(l[2], l[0]) / TAU * 8, 1) < 0.16 ? { r: S, d: 1 } : 0; } });
}
/** A cymbal on its rod. tip: how far it has been knocked over, in degrees. */
export function cymbal(T, p, R, tip = 0, o = {}) {
  T.bar('gun', o.foot || [p[0] * 0.8, 0, p[2]], p, 0.7, 0.6, { d: 1 }); T.lathe(o.r || G, p, [[-0.4, R], [0.3, R * 0.94], [0.8, R * 0.3], [1.8, R * 0.22], [2.2, 0.4]], { m: turn(0, tip, 24 + (o.lean || 0)), hi: 5, tone: (l) => { const d = hyp(l[0], l[2]); return d < R * 0.3 ? 0 : d > R - 1 ? -1 : mod(d, 2.6) < 1 ? -2 : -1; } });
}
/** A drumstick from its tip back to where a hand would be. */
export const stick = (T, tip, end, o = {}) => { T.bar('sand', tip, end, 0.8, 1.1, { st: 'cloth', d: 1, hi: 6 }); T.ball('cream', tip, 1.25, { st: 'bone' }); };
/** A row of small bulbs from p to q that chase each other. */
export const chase = (T, p, q, n, i, r = '$glow', o = {}) => { for (let k = 0; k < n; k++) { const w = V.mix(p, q, n > 1 ? k / (n - 1) : 0), on = mod(k + i, 3) === 0; T.dots(w, on ? [[0, 0, r, 6], [1, 0, r, 5]] : [[0, 0, o.off || r, 3], [1, 0, o.off || r, 2]], 3); } };
/** The owner's flag on its rod. */
export const flag = (T, x, y0, y1, z, a, o = {}) => { T.bar(S, [x, y0, z], [x, y1, z], 0.75); T.ball(G, [x, y1 + 0.8, z], 1.3); T.pennant([x, y1 - 0.4, z + 0.3], o.w ?? 9, o.h ?? 6.5, a.ph, '$a', { dir: o.dir ?? 1, tail: 'point', nu: 10, tone: () => 1 }); };
/** For things on a turning head that should always show their face: r turned to the eye, u upright. */
export const toEye = (c, lean = 0) => { const e = V.norm([c.S[2][0], lean, c.S[2][2]]), u = V.norm(V.sub([0, 1, 0], V.mul(e, e[1]))); return [V.cross(u, e), u, e]; };
export const coil = (T, p, R, n, r = K) => { for (let i = 0; i < n; i++) T.ring(r, [p[0], p[1] + i * 1.5, p[2]], R - i * 0.2, 0.95, { st: 'leather', d: 1 }); };
export { kit };
