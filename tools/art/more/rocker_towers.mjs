// THE HEADLINER'S SIX TOWERS, four ranks each (a.v = 0 to 3, src/data/ranks.js). Every rank is a bigger show than the last: one box on a case, then a
// stack, then a stage, then a stadium. Each tower owns a colour, so that they are told apart in the dark: the speakers are black and cyan, the disco is
// chrome and pink, the drums magenta and gold, the decks black and violet, the lasers chrome and cyan, the fire black, gold and orange.
import { kit, base, head, aim, fire, sin, cos, PI, TAU, rad, hyp, mod, mix, stripes, hazard, planks, worn, band, turn, V, lerp, hash, X90, Z90, FLATM, HAND, STAR5, kick, firing } from '../towerkit.mjs';
import { K, S, G, EYE, NEON, flight, cone, truss, can, laser, neon, arc, mirror, vinyl, drum, cymbal, stick, chase, flag, coil, toEye } from './rocker_kit.mjs';
// ==== THE WALL OF SPEAKERS ==============================================================================================================================
const SU = [9, 11, 12, 13], LEAN = turn(0, -76, 0);                                   // the cones lean back a little: rounder from above
function speaker_base(c, a) {
  const T = kit(c), v = a.v, u = SU[v], w = [10, 12, 14.4, 15][v]; flight(T, [0, u / 2 - 0.6, 0], [w, u / 2 - 0.6, 9 + Math.min(v, 2)], { rim: v > 2 ? G : S }); T.cyl(v > 2 ? G : S, [0, u - 0.8, 0], 6.4 + v * 0.6, 0.9, { d: -1 });
  // the lead, and the plug that has come out
  if (v < 2) { T.rope(K, [[w - 3, 3, 9], [w, 1, 12], [w - 6, 0.8, 13.4], [w - 10, 0.8, 12]], 0.8, { st: 'leather', d: 1 }); T.box(G, [w - 11, 0.9, 11.8], [1.2, 0.8, 0.8], {}); }
  if (v > 1) chase(T, [-w + 3, u * 0.5, 11.2], [w - 4, u * 0.5, 11.2], 7, a.i, v > 2 ? 'sun' : '$glow');
  if (v > 2) for (const s of [-1, 1]) { flight(T, [s * 11, 3, 12.6], [4, 3, 2.4], { rim: G }); T.lamp([s * 11, 6.6, 12.8], 1.3); }
  flag(T, -w + 1, u - 2, 30 + v * 6, -8, a, { dir: -1, w: 8 + v });
}
/** One cabinet of the stack: a box and the cones in its face. C = [[u, R, z]]. */
const cab = (T, p, h, C, o = {}) => { flight(T, p, h, { rim: o.rim, tone: o.badge ? (l) => (Math.abs(l[1] - o.badge) < 0.8 ? { r: '$a', d: 0 } : 0) : null }); for (const [u, R, z = 0, q = {}] of C) cone(T, [p[0] + h[0] + R * 0.2, p[1] + u, p[2] + z], R, { m: LEAN, push: o.push, rim: o.rim, ...q }); };
function speaker_head(c, a) {
  const v = a.v, T = kit(c).sub([kick(a, 2.4), 0, 0]), push = firing(a) ? [1, 0.5, 0][a.i] : 0, o = { push, badge: 0 };
  if (v === 0) { cab(T, [0, 10, 0], [5, 10, 7], [[-3.6, 5.6], [5.8, 2.7]], { push, badge: 1.6 }); T.rope(S, [[0, 20, -3], [0, 22.4, -2], [0, 22.4, 2], [0, 20, 3]], 0.8); return; }
  if (v === 1) { cab(T, [0, 7.4, 0], [6.4, 7.4, 10.4], [[0, 6.6, 0, { rim: G }]], { push }); for (const s of [-1, 1]) T.cyl('ink', [6.4, 3, s * 8.2], 1.3, 0.4, { m: X90 }); cab(T, [-0.6, 24.6, 0], [5.2, 9.6, 7.2], [[-3.4, 5.4], [5.8, 2.7]], { push, badge: 1.8 }); T.rope(S, [[0, 34, -3], [0, 36.4, -2], [0, 36.4, 2], [0, 34, 3]], 0.8); return; }
  // two stacks side by side, turned a little apart
  for (const s of [-1, 1]) { const Q = T.sub([0, 0, s * 7.9], turn(s * 4, 0, 0)); cab(Q, [0, 7.2, 0], [6.4, 7.2, 7.4], [[0, 6.3, 0, { rim: G }]], { push }); cab(Q, [-0.6, 24.6, 0], [5.2, 10, 6.8], [[-3.8, 5.2], [5.8, 2.8, 0, { rim: v > 2 ? G : S }]], { push, badge: 1.4, rim: v > 2 ? G : S }); }
  if (v === 2) { flight(T, [-0.6, 37, 0], [4, 2.4, 9.6], { w: 0.8 }); for (let i = -3; i <= 3; i++) T.lamp([3.8, 37, i * 2.4], 1, i > 1 ? 'psy' : '$glow'); return; }
  // eight horns that shout in every direction, and the star over them
  T.cyl(K, [0, 37, 0], 6.4, 2.4, {}); for (let i = 0; i < 8; i++) { const Q = T.sub([0, 39.4, 0], turn(i * 45, 8, 0)); Q.lathe(G, [0, 0, 0], [[3, 1.4], [7, 1.9], [10.6, 3.2], [12, 4.4]], { m: X90, tone: (l) => (l[1] > 11.4 && hyp(l[0], l[2]) < 3.5 ? { r: push ? '$glow' : 'ink', s: push ? 6 : 1 } : 0) }); }
  T.lathe(K, [0, 41, 0], [[0, 6], [2.4, 5], [4, 2.4]], {}); T.lamp([0, 46.4, 0], 2.8); T.star(G, [0, 54, 0], 7, 5, 1.2, PI / 2, { m: toEye(c, 0.5), d: 1 });
}
// ==== THE DISCO BALL ====================================================================================================================================
const DB = [[7.6, 27], [9.6, 31], [11, 35], [14, 39]];
export const discoBall = (v) => DB[v];
function disco_base(c, a) {
  const T = kit(c), v = a.v, [R, y] = DB[v], F = firing(a), t = a.clip === 'idle' ? a.t : a.t * 0.67, P = 'psy';
  if (v < 2) { flight(T, [0, 3.6, -1], [9 + v * 2, 3.6, 8]); const h = y + R + 6, x = -R - 4; truss(T, [x, 1, -4], [x, h, -4], 1.8); T.box('gun', [x, 1, -3], [3, 1, 5], { d: 1 }); truss(T, [x - 1, h, -3], [3, h, -1], 1.5, { side: [0, 1, 0] }); T.bar(S, [x + 1, h - 7, -4], [x + 7, h - 1, -3], 0.9); T.bar('gun', [0, h, -1], [0, y + R - 1, 0], 0.7); }
  // its lamps
  if (v > 0) for (const s of [-1, 1]) { const x = s * (v > 1 ? 11 : 9.4), z = v > 1 ? 9 : 5; T.bar('gun', [x, 7, z], [x, 9.6, z], 1); can(T, [x, v > 1 ? 9.6 : 11.4, z], s > 0 ? 180 : 0, 52, 1.15, { lens: s > 0 ? 'cyan' : P }); }
  if (v < 2) flag(T, -R - 5, y + R + 5, y + R + 14, -4, a, { w: 8, h: 6 });
  if (v > 1) {
    const X = v > 2 ? 17 : 15, h = v > 2 ? 62 : 54, z = -6, rim = v > 2 ? G : S; flight(T, [0, 3.4, 0], [X, 3.4, 11.6], { rim, tone: (l, q) => (q.ny < -0.5 && Math.abs(l[0]) < X - 1.6 && Math.abs(l[2]) < 10 ? { r: mod(Math.floor((l[0] + 40) / 5) + Math.floor((l[2] + 40) / 5) + a.i, 2) ? 'psy' : 'plasma', s: 3 } : 0) });
    for (const s of [-1, 1]) { truss(T, [s * X, 6, z], [s * X, h, z], 2, { r: rim }); } truss(T, [-X, h, z], [X, h, z], 2, { r: rim, side: [0, 1, 0] }); T.bar('gun', [0, h, z], [0, y + R - 1, 0], 0.7);
    // the strobes: one of them is always caught in the act
    for (let i = 0; i < (v > 2 ? 4 : 3); i++) { const x = (i - (v > 2 ? 1.5 : 1)) * (v > 2 ? 9 : 10), on = F || a.i % 3 === i % 3; if (Math.abs(x) < 1) continue; flight(T, [x, h - 5, z + 2], [2.8, 2.2, 1.6], { w: 0.7 }); T.slab('snow', [x, h - 5, z + 3.8], [[-2, -1.4], [2, -1.4], [2, 1.4], [-2, 1.4]], 0.3, { tone: () => ({ r: on ? 'snow' : 'gun', s: on ? 6 : 4 }) }); }
    if (v === 2) { for (const s of [-1, 1]) T.pennant([s * (X - 1), h - 6, z + 2], 7, 13, a.ph + s, '$a', { dir: s, tail: 'point', nu: 8, tone: () => 1 }); T.star(G, [0, h + 3, z + 2], 4.6, 5, 1, PI / 2); }
    else { neon(T, arc([0, h + 1, z + 1], X, 0.05, PI - 0.05, 14, 0.62), P, 1.3); neon(T, arc([0, h + 1, z + 1], X - 4, 0.1, PI - 0.1, 12, 0.6), 'cyan', 1.1); T.star(G, [0, h + 12, z + 2], 7.4, 5, 1.2, PI / 2); for (const s of [-1, 1]) { can(T, [s * (X + 1), 40, z + 3], s > 0 ? 180 : 0, -8, 1.2, { rim: G, lens: s > 0 ? 'cyan' : P }); T.sheet('$a', (u, w) => [s * (X + 2 + u * 6 - sin(w * 3) * 1.6), 32 - w * 24, z + 1 + sin(u * 7 + a.ph) * 1.1], 8, 12, { st: 'cloth', flip: s < 0, tone: (p) => (p[1] > 0.9 ? { r: G, d: 1 } : 1) }); } }
  }
  mirror(T, [0, y, 0], R, t, { hot: F && a.i < 2 }); T.cyl(v > 2 ? G : S, [0, y + R - 0.4, 0], 2.2 + v * 0.3, 1, {});
}
// ==== THE DRUM KIT ======================================================================================================================================
function drums_base(c, a) {
  const T = kit(c), v = a.v, F = firing(a), hit = F ? [1, 0.6, 0.25, 0][a.i] : 0, b = F ? (a.i < 2 ? 0 : 0.6) : (1 + cos(a.ph)) / 2, b2 = F ? b : 1 - b, M = 'magenta', w = F ? sin(a.i * 2.2) * (14 - a.i * 3) : sin(a.ph) * 2.4;
  const y0 = v > 2 ? 9 : v > 1 ? 6 : 0; if (v > 1) { flight(T, [0, y0 / 2, 0], [15.4, y0 / 2, 12], { rim: v > 2 ? G : S }); chase(T, [-12.6, y0 * 0.5, 12.2], [11.4, y0 * 0.5, 12.2], 8, a.i, 'sun'); if (v > 2) { flight(T, [0, 2.2, 12], [9, 2.2, 3], { rim: G }); } }
  const O = T.sub([0, y0, 0]), boom = (x, R, z = 0) => { drum(O, [x, R, z], R, 5, { hit: hit > 0.5 }); O.stamp([x, R - 0.4, z + 5.4], R > 9 ? ['....#....', '...###...', '#########', '.#######.', '..#####..', '..##.##..', '.##...##.'] : STAR5, { '#': [M, 3] }, 4); }, tom = (x, y, z, R = 5) => { drum(O, [x, y, z], R, 3, { m: turn(0, 0, 34), hit: hit > 0.5 }); };
  if (v === 0) { cymbal(O, [-9.4, 33, -5], 7, w, { foot: [-9, 0, -5] }); boom(1, 9); tom(4, 22, -1, 5.2); stick(O, [4, 25.6 + b * 5, 3], [13, 34 + b * 6, 4]); stick(O, [1, 25.6 + b2 * 5, 3], [-3, 38 + b2 * 5, 1]); O.box('$a', [1, 1, 5], [5, 1, 1.4], { st: 'cloth' }); }
  if (v === 1) { cymbal(O, [-14, 39, -5], 7.6, w, { foot: [-12, 0, -6] }); boom(0, 12.4); tom(-6, 29, -2, 5.4); tom(6, 29, -2, 5.4); O.lathe('gun', [13, 0, 4], [[0, 3], [1, 1], [8, 1]], {}); drum(O, [13, 10.4, 4], 4.8, 2.6, { m: turn(0, 0, 12), r: S, hit: hit > 0.5 }); stick(O, [6, 32.6 + b * 5, 3], [15, 41 + b * 6, 4]); stick(O, [-5, 32.6 + b2 * 5, 3], [-1, 45 + b2 * 5, 1]); O.box('$a', [0, 1, 5.6], [6, 1, 1.4], { st: 'cloth' }); }
  if (v === 2) { for (const s of [-1, 1]) cymbal(O, [s * 15, 41, -6], 8, w * s, { foot: [s * 12, 0, -7] }); boom(0, 12.4); for (const [x, y] of [[-10.6, 27.4], [0, 30.4], [10.6, 27.4]]) tom(x, y, -2, 5.3); for (const s of [-1, 1]) { O.lathe('gun', [s * 13, 0, 5], [[0, 2.6], [1, 1], [8, 1]], {}); drum(O, [s * 13, 9.4, 5], 4.4, 2.6, { m: turn(0, 0, 14), r: S, hit: hit > 0.5 }); } stick(O, [10, 31 + b * 5, 3], [18, 41 + b * 6, 5]); stick(O, [-10, 31 + b2 * 5, 3], [-5, 45 + b2 * 5, 2]); T.sheet('$a', (u, q) => [-9 + u * 18, y0 + 1 - q * 5, 12.4 + sin(u * 14) * 0.5], 14, 4, { st: 'cloth', tone: (p) => (p[1] > 0.78 ? { r: G, d: 0 } : 0) }); }
  if (v === 3) {
    // the backdrop: a ring of light round a star, and four sticks for two hands
    O.cyl(K, [0, 45, -11], 15.4, 1, { m: EYE, tone: (l) => { const d = hyp(l[0], l[2]); return d > 14 ? { r: G, d: 0 } : d > 11.4 && d < 13 ? { r: '$glow', s: F || (Math.floor(mod(Math.atan2(l[2], l[0]) / TAU * 12 + a.i, 12)) & 1) ? 6 : 4 } : { r: 'violet', s: 2 }; } }); O.star(G, [0, 46, -9], 10.4, 5, 1, PI / 2, { m: turn(0, 0, -26) });
    for (const s of [-1, 1]) { cymbal(O, [s * 17.4, 45, -5], 8.4, w * s, { foot: [s * 13, 0, -7] }); boom(s * 9.4, 9.8); } for (const [x, y] of [[-13, 24], [-4.6, 27], [4.6, 27], [13, 24]]) tom(x, y, -2, 4.8);
    for (const s of [-1, 1]) { stick(O, [s * 13, 28 + (s > 0 ? b : b2) * 6, 3], [s * 20, 40 + (s > 0 ? b : b2) * 6, 5]); stick(O, [s * 4.6, 31 + (s > 0 ? b2 : b) * 6, 3], [s * 8, 44 + (s > 0 ? b2 : b) * 6, 4]); }
    for (const s of [-1, 1]) T.pennant([s * 15, y0 + 26, -8], 8, 16, a.ph + s, '$a', { dir: s, tail: 'point', nu: 8, tone: () => 1 });
  }
  if (hit > 0.5) T.light((put) => { const R = v > 1 ? 13 : 11, y = y0 + (v === 3 ? 10 : R); for (let k = 0; k < 90; k++) { const q = (k / 90) * TAU; if (k % 15 > 10) continue; for (const e of [0, 1]) put([cos(q) * (R + 4 + e + a.i * 2), y + sin(q) * (R + 5 + a.i * 2 + e), 6], '$glow', 6 - e, 30); } });
}
// ==== THE DECKS =========================================================================================================================================
/** One deck: a plate, a platter with a record on it, and the arm. */
function deck(T, p, R, rot, o = {}) {
  const Q = T.sub(p), x = -R * 0.14; Q.box(o.r || 'gun', [0, 0, 0], [R * 1.18, 1.1, R * 1.12], { tone: (l, q) => (q.ny < -0.5 && Math.min(R * 1.18 - Math.abs(l[0]), R * 1.12 - Math.abs(l[2])) < 0.9 ? { r: o.rim || S, d: 1 } : 0) }); vinyl(Q, [x, 1.9, 0], R, rot, { label: o.label });
  const e = o.scr || 0; Q.cyl(o.rim || S, [R * 0.94, 2, -R * 0.72], 1.5, 1.2, {}); Q.rope(o.rim || S, [[R * 0.94, 3.6, -R * 0.72], [R * 0.98, 3.8, R * 0.3], [R * 0.4 - e, 3.2, R * 0.62]], [0.7, 0.7, 0.9]); if (o.dot !== 0) Q.dots([-R * 0.98, 1.4, R * 0.98], [[0, 0, 'fire', 6]], 3);
}
function turntable_base(c, a) {
  const T = kit(c), v = a.v, F = firing(a), rot = F ? -[0, 1.4, 2.2, 0.8][a.i] : -a.t * PI, scr = F ? [2, 3.4, 1, 2][a.i] : 0, big = -rot, rim = v > 2 ? G : S, y = [16, 17, 18, 19][v], w = [10.6, 15.4, 16, 16.6][v];
  // the record that stands behind: the more the crowd has heard, the bigger it is
  if (v === 1) { T.bar('gun', [0, 12, -9], [0, 30, -9], 1.6); vinyl(T, [0, 36, -8], 10.4, big, { m: EYE, h: 0.8 }); }
  if (v === 2) { for (const s of [-1, 1]) T.bar('gun', [s * 6, 12, -9], [s * 5, 32, -9], 1.4); vinyl(T, [0, 41, -8], 15, big, { m: EYE, h: 0.9, rim: 'psy', spiral: 1, label: 'plasma', lab: 0.5 }); }
  if (v === 3) {
    for (const s of [-1, 1]) { truss(T, [s * 13, 12, -10], [s * 13, 40, -10], 1.8, { r: G }); vinyl(T, [s * 17, 34, -7], 8, -big * s, { m: EYE, h: 0.8, label: s > 0 ? 'cyan' : 'psy', rim: G }); }
    vinyl(T, [0, 49, -9], 18.6, big, { m: EYE, h: 1, rim: G, spiral: 1, label: 'plasma', lab: 0.5 });
    // broken, and still the best record anyone ever made
    const L = [[1, 9], [4.6, 11.4], [3, 15], [8.6, 16.6], [6.6, 20.4]].map(([x, u]) => [x, 49 + u * 0.88, -7.4 - u * 0.47 + 0.9]); T.rope('ink', L.map((p) => V.add(p, [1, 0, -0.2])), 1.2, { st: 'dark' }); neon(T, L.map((p) => V.add(p, [0, 0, 1])), 'sun', 0.8); T.star(G, [0, 70, -14], 5, 5, 1, PI / 2, { m: turn(0, 0, -26) });
  }
  // the table: chrome legs, a black case, the owner's cloth
  for (const s of [-1, 1]) { T.bar(S, [s * (w - 1), 0, 7], [s * (w - 6), y - 8, 5], 0.9); T.bar(S, [s * (w - 6), 0, 7], [s * (w - 1), y - 8, 5], 0.9); } flight(T, [0, y - 4.4, 0], [w, 4.4, 8.6], { rim });
  T.sheet('$a', (u, q) => [(u - 0.5) * (w * 1.24), y - 1.4 - q * 13, 9 + q * 0.9 + sin(u * 15) * 0.6 * q], 18, 9, { st: 'cloth', tone: (p) => (p[1] > 0.84 ? { r: rim, d: 0 } : 0) }); T.stamp([0, y - 7, 10], STAR5, { '#': [G, 6] }, 5);
  if (v === 0) { deck(T, [0, y + 1, 0], 8, rot, { scr }); T.rope('gun', [[-9, y, -7], [-10, y + 13, -7], [-6, y + 17, -4]], 0.7, { d: 1 }); T.lathe(G, [-5, y + 15, -3.6], [[-1.4, 2.6], [1.4, 1]], {}); T.lamp([-5, y + 13.4, -3.2], 1.2, 'sun'); }
  else { for (const s of [-1, 1]) deck(T, [s * 8.8, y + 1, 0], 6.2, s > 0 ? rot : -rot, { scr, rim, label: s > 0 ? 'cyan' : 'psy', r: v > 2 ? K : 'gun' }); T.box(K, [0, y + 1.8, 0], [1.7, 1.8, 7], { d: 1 }); for (let i = 0; i < 4; i++) T.dots([0, y + 4, -4.6 + i * 3], [[0, 0, i > (a.i + i) % 4 ? 'toxic' : 'sun', 6], [-1, 0, 'ink', 1]], 3); }
  if (F && a.i < 3) T.light((put) => { for (let k = 0; k < 9; k++) { const q = hash(k, a.i) * TAU, r = 7 + hash(k, a.i, 2) * 5; put([(v ? 8.8 : 0) + cos(q) * r, y + 5 + hash(k, 3) * 5, sin(q) * r], 'plasma', k & 1 ? 6 : 5, 40); } });
}
// ==== THE LASER RIG =====================================================================================================================================
/** A cut prism: three faces of glass, and what comes out of the far one. */
const prism = (T, p, R, i) => { const q = 0.87 * R; T.slab('glass', p, [[-q, -R * 0.5], [q, -R * 0.5], [0, R]], 2.4, { st: 'gloss', hi: 6, tone: (l) => { const e = Math.min(l[1] + R * 0.5, (R - l[1]) * 0.5 - Math.abs(l[0]) * 0.87); return e < 0.5 ? { r: 'snow', s: 6 } : l[0] < -l[1] * 0.3 ? { r: 'glass', s: mod(l[0] - l[1] + i * 7 / 6, 7) < 2 ? 6 : 4 } : { r: 'glass', s: mod(l[0] - l[1] + i * 7 / 6, 7) < 2 ? 5 : 3 }; } }); neon(T, [[p[0] - q - 6, p[1] - 3, p[2] + 3], [p[0] - q * 0.4, p[1] + 1, p[2] + 3]], 'snow', 0.9);
  ['fire', 'sun', 'toxic', 'cyan', 'plasma'].forEach((r, k) => neon(T, [[p[0] + q * 0.4, p[1] + 2.6 - k * 0.5, p[2] + 3], [p[0] + q + 6, p[1] + 6 - k * 3, p[2] + 3]], r, [0.8, 1.3])); };
function lasers_base(c, a) {
  const T = kit(c), v = a.v, hot = firing(a) && a.i < 3, rim = v > 2 ? G : S, col = ['$glow', 'psy', 'toxic', '$glow'], sw = sin(a.ph) * 6, L = (x, y, z, k, q = 1) => laser(T, [x, y, z], 90 - x * 1.6 + (firing(a) ? 0 : sw * (k & 1 ? 1 : -1)), -4, q, { hot, rim, lens: col[k % 3] });
  if (v === 0) { flight(T, [0, 3.4, 0], [6.4, 3.4, 5.4]); for (const s of [-1, 1]) { T.bar(S, [s * 13, 0.8, 6], [0, 17, 0], 1, 1, { d: 1 }); T.ball(K, [s * 13, 1, 6], 1.7); } truss(T, [0, 6, 0], [0, 38, 0], 1.9); truss(T, [-13, 39, 0], [13, 39, 0], 1.6, { side: [0, 1, 0] }); for (const k of [-1, 0, 1]) L(k * 9.4, 31.6, 2, k + 1, 1.15); flag(T, 0, 39, 48, -1, a, { w: 8, h: 6 }); return; }
  const X = v > 2 ? 17 : 15, h = [0, 47, 52, 62][v], z = -5; flight(T, [0, 4, -1], [v > 1 ? 13 : 9, 4, 8], { rim }); for (const s of [-1, 1]) { T.box('gun', [s * X, 0.9, z + 3], [3, 0.9, 7], { d: 1 }); truss(T, [s * X, 1.6, z], [s * X, h, z], 2, { r: rim }); }
  if (v < 3) truss(T, [-X, h, z], [X, h, z], 2, { r: rim, side: [0, 1, 0] }); for (const k of [0, 1, 2, 3]) L((k - 1.5) * 8.4, h - 6, z + 3, k); 
  T.sheet('$a', (u, q) => [-7 + u * 14, 7 - q * 6, 7.4 + sin(u * 12) * 0.4], 12, 4, { st: 'cloth', tone: (p) => (p[1] > 0.8 ? { r: rim, d: 0 } : 0) });
  if (v === 1) { coil(T, [5, 9, 1], 3.6, 3); flight(T, [-4, 10.6, -1], [3.6, 2.6, 3], { rim }); chase(T, [-6.4, 10.6, 2.4], [-3, 10.6, 2.4], 3, a.i); T.lamp([0, h + 3, z], 1.5, a.i & 1 ? 'fire' : 'sun'); }
  if (v > 1) { T.lathe(rim, [0, 8, 1], [[0, 5], [1.4, 4.4], [3, 2]], {}); prism(T, [0, 18.4 - (v > 2 ? 1 : 0), 2], v > 2 ? 10 : 10.6, a.i); }
  if (v === 2) { for (const s of [-1, 1]) { laser(T, [s * (X + 1), 24, z + 4], 90 - s * 24, -4, 1.1, { hot, lens: 'psy' }); T.pennant([s * X, h - 1, z + 1], 7, 8, a.ph + s, '$a', { dir: s, tail: 'point', nu: 7, tone: () => 1 }); } }
  if (v > 2) {
    // the light show: a great lamp in the middle, a fan of tubes over the top
    for (const s of [-1, 1]) for (const u of [20, 34]) laser(T, [s * (X + 1), u, z + 4], 90 - s * 26, -4, 1.15, { hot, rim: G, lens: u > 30 ? 'psy' : '$glow' });
    truss(T, [-X, h, z], [X, h, z], 2, { r: G, side: [0, 1, 0] }); T.cyl(K, [0, 38, z + 3], 8.4, 5, { m: turn(0, 0, 72), tone: (l) => { const d = hyp(l[0], l[2]); return l[1] < 4.4 ? (Math.abs(l[1]) < 0.7 ? { r: G, d: 0 } : 0) : d > 7 ? { r: G, d: 1 } : d < 3 || hot ? { r: 'snow', s: 6 } : { r: '$glow', s: d < 5 ? 6 : mod(d, 1.6) < 0.8 ? 4 : 5 }; } });
    for (let k = 0; k < 7; k++) { const b = (0.14 + (k / 6) * 0.72) * PI, r = k === 3 ? 21 : 17 - Math.abs(k - 3), on = hot || mod(k + a.i, 3) !== 0; neon(T, [[cos(b) * 5, h + 2 + sin(b) * 3, z], [cos(b) * r * 1.1, h + 2 + sin(b) * r, z]], k & 1 ? 'psy' : '$glow', [1, 1.3], { d: on ? 0 : -3 }); } T.cyl(G, [0, h + 2, z + 1], 5, 1.6, { m: Z90 }); T.star(K, [0, h + 2, z + 3], 3.8, 5, 0.6, PI / 2, { tone: () => ({ r: 'ink', s: 1 }) });
  }
}
// ==== THE PYRO RIG ======================================================================================================================================
const bottle = (T, p, R, h, r, o = {}) => { T.lathe(r, p, [[0, R - 0.6], [1, R], [h - 4, R], [h - 1.6, R * 0.8], [h, R * 0.4]], { st: 'gloss', tone: mix(band(1, h * 0.62, 1.2, { r: 'cream', d: 0 }), band(1, 0.8, 0.8, { r: 'gun', d: 0 })) }); T.cyl(G, [p[0], p[1] + h + 1, p[2]], 1.4, 1.2, {}); T.cyl(o.tap || 'magenta', [p[0], p[1] + h + 2.8, p[2]], 2.2, 0.6, {}); T.stamp([p[0], p[1] + h * 0.34, p[2] + R + 0.3], ['.#..', '.##.', '####', '.##.'], { '#': ['fire', 5] }, 4); };
/** A flash pot: a black can with a gold lip and something going on inside. */
const pot = (T, p, R, h, f, t, o = {}) => { T.lathe(o.r || K, p, [[0, R * 0.8], [1, R], [h - 1, R], [h, R * 1.2]], { tone: (l) => (l[1] > h - 1.2 ? (l[1] > h - 0.4 && hyp(l[0], l[2]) < R * 0.86 ? { r: 'fire', s: 5 } : { r: o.rim || G, d: 0 }) : 0) }); fire(T, [p[0], p[1] + h, p[2]], f, t, o.fr || 'fire'); };
function pyro_base(c, a) {
  const T = kit(c), v = a.v, F = firing(a), J = F ? [7, 11, 9, 5][a.i] : 0, rim = v > 2 ? G : S, X = [13, 14.6, 15.4, 16.4][v], u = 5, B = 'cyan', fl = (k) => (J ? J + (k & 1 ? 1 : 0) : 3.4), t = (k) => mod(a.t + k * 0.37, 1);
  // a piece of the stage: black boards, a chrome lip, and from the third rank on it is hot from below
  flight(T, [0, u / 2, 0], [X, u / 2, 11], { rim, tone: (l, q) => (q.ny < -0.5 && Math.abs(l[0]) < X - 1.4 && Math.abs(l[2]) < 9.6 ? (v > 1 ? (mod(l[0] + 50, 4.4) < 1.5 || mod(l[2] + 50, 4.4) < 1.5 ? { r: K, s: 2 } : { r: 'fire', s: 3 + ((Math.floor((l[0] + 50) / 4.4) * 3 + Math.floor((l[2] + 50) / 4.4) + a.i) % 3 === 0 ? 1 : 0) }) : mod(l[2] + 50, 4) < 0.7 ? -1 : 0) : 0) });
  if (v < 2) T.box('sun', [0, 2.2, 11.2], [X - 2, 1.1, 0.4], { tone: hazard(5) }); else chase(T, [-X + 2.4, 2.4, 11.4], [X - 3.4, 2.4, 11.4], 8, a.i, 'sun');
  if (v === 0) { bottle(T, [-7.6, u, -5], 4.4, 24, B); T.rope(K, [[-7.6, u + 24, -5], [-1, u + 24, -5], [1, u + 8, -3], [1, u + 1, 1]], 0.9, { st: 'leather', d: 1 }); for (const k of [0, 1, 2]) pot(T, [-6 + k * 7.6, u, 6 - (k & 1) * 2], 2.8, 5, fl(k), t(k)); flag(T, 9, u, 34, -7, a, { w: 8 }); return; }
  if (v === 1) { for (const s of [-1, 1]) { bottle(T, [s * 9.4, u, -6], 4.6, 27, B); T.rope(K, [[s * 9.4, u + 27, -6], [s * 4, u + 30, -6], [s * 2, u + 14, -5], [s * 2, u, -2]], 0.9, { st: 'leather', d: 1 }); } T.box(K, [0, u + 15, -7], [3.4, 5, 2], { d: 1 }); T.cyl('cream', [0, u + 17, -4.8], 2.6, 0.5, { m: Z90 }); T.dots([0, u + 17, -4], [[0, 0, 'ink', 0], [1, -1, 'fire', 4]], 3); for (const k of [0, 1, 2, 3]) pot(T, [-10.4 + k * 7, u, 6 - (k === 1 || k === 2 ? 2.4 : 0)], 2.9, 6, fl(k), t(k)); flag(T, 0, u + 18, 46, -8, a, { w: 9 }); return; }
  const n = 2; for (const s of [-1, 1]) for (let k = 0; k < n; k++) bottle(T, [s * (12.4 - k * 7), u, -7 + k * 0.6], 3.9, 26 + (v > 2 ? 2 : 0), k ? 'magenta' : B, { tap: k ? B : 'magenta' });
  // two torches on chrome legs
  for (const s of [-1, 1]) { const y = v > 2 ? 38 : 34, x = s * (X + 1); truss(T, [x, 1, 2], [x, y, 0], 1.6, { r: rim }); T.lathe(rim, [x, y, 0], [[0, 1.6], [2, 2.6], [5, 5], [6, 5.2]], { tone: (l) => (l[1] > 5.4 && hyp(l[0], l[2]) < 4.2 ? { r: 'fire', s: 5 } : 0) }); fire(T, [x, y + 6, 0], F ? J * 0.9 + 3 : 6.4, t(s + 3)); }
  for (const k of [0, 1, 2, 3]) pot(T, [-9.6 + k * 6.4, u, 7 - (k === 1 || k === 2 ? 2.6 : 0)], 2.7, 6, fl(k), t(k), { rim: G });
  if (v === 2) { T.pennant([-X + 1, 32, 1], 7, 11, a.ph, '$a', { dir: -1, tail: 'point', nu: 7, tone: () => 1 }); T.pennant([X - 1, 32, 1], 7, 11, a.ph + 2, '$a', { tail: 'point', nu: 7, tone: () => 1 }); truss(T, [-X, 36, -8], [X, 36, -8], 1.6, { side: [0, 1, 0] }); T.star(G, [0, 40, -6], 7, 5, 1, PI / 2); }
  if (v > 2) {
    // the finale: a fan of ten tubes, and a wheel of fire turning on its hub
    const H = [0, 42, -7]; for (let k = 0; k < 10; k++) { const b = (k - 4.5) * 17, d = [sin(b * rad), cos(b * rad), 0], L = 23 - Math.abs(k - 4.5) * 0.5; T.bar(k & 1 ? 'magenta' : G, V.add(H, V.mul(d, 6)), V.add(H, V.mul(d, L)), 1.8, 2.5, { st: 'gloss', d: 1 }); T.cyl(K, V.add(H, V.mul(d, L)), 3, 1.2, { m: turn(0, -b, 0), tone: (l) => (l[1] > 0.6 ? { r: 'fire', s: 5 } : 0) }); if (F) fire(T, V.add(H, V.mul(d, L + 2)), J * 0.4 + 1, t(k)); }
    T.bar('gun', [0, u, -8], [0, 42, -8], 2.4); const q = a.ph / 4 + (F ? a.i * 0.3 : 0), W = turn(0, 0, 70); T.star(G, [0, 43, -2], 10.4, 8, 1, q, { in: 0.58, m: turn(0, 0, -20) }); T.cyl('fire', [0, 43, 0], 5, 0.8, { m: W, tone: (l) => ({ r: 'fire', s: hyp(l[0], l[2]) < 2.8 ? 6 : 4 }) }); for (let k = 0; k < 8; k++) { const b = (k / 8) * TAU + q; T.lamp([cos(b) * 10.4, 43 + sin(b) * 9.8, -1 - sin(b) * 3.6], 1.4, k & 1 ? 'fire' : 'sun'); }
    for (const e of [-1, 1]) T.pennant([e * (X + 1), 36, 1], 7, 13, a.ph + e, '$a', { dir: e, tail: 'point', nu: 7, tone: () => 1 });
  }
}
// ==== the list ==========================================================================================================================================
const lk = (g) => ({ $a: 'cyan', $glow: g }), I = { ...aim(SU, [7, 9], [8, 10], [8, 14], [8, 16]), eye: [13, 16, 19, 22] };
export const LOOK = { speaker: lk('cyan'), disco: lk('psy'), drums: lk('cyan'), turntable: lk('plasma'), lasers: lk('cyan'), pyro: lk('fire') };
const B = (id, paint, eye, clips) => base(paint, clips, { eye }, { all: true, look: LOOK[id] });
export default {
  speaker_base: base(speaker_base, { idle: 6 }, I, { all: true, look: LOOK.speaker }), speaker_head: head(speaker_head, I, { all: true, look: LOOK.speaker }),
  disco_base: B('disco', disco_base, DB.map(([, y]) => Math.round(y * 0.707))), drums_base: B('drums', drums_base, [4, 6, 9, 10]), turntable_base: B('turntable', turntable_base, [13, 14, 14, 15]), lasers_base: B('lasers', lasers_base, [21, 30, 34, 28]), pyro_base: B('pyro', pyro_base, [7, 8, 8, 30]),
};
