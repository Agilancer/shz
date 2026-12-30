// THE CHEF'S FOUR WEAPONS, in three tiers of grandeur (G.T 0..2), 24 directions, gloved hands on them. Frame: f along, u up, r right; (0,0,0) is the rear hand (../guns.mjs).
// $a paint, $b fittings, $glow light, $c the glove, $d the cuff.
import { gunKinds, ST, AX, AR, SIDE, plus, deco, ribs } from '../guns.mjs';
import { V, turn, lerp, noise, rad, TAU, mmul } from '../clay.mjs';
const mod = (a, n) => ((a % n) + n) % n, hyp = Math.hypot, sin = Math.sin, cos = Math.cos;
const LETTER = { S: ['.###', '#...', '.##.', '...#', '###.'], P: ['###.', '#..#', '###.', '#...', '#...'] };
const GUNS = {
  /** Salt and Pepper: one in each hand, shaken in turns. Salt is glass with a silver dome; pepper is painted, with a dark heart. */
  shakers(G) {
    const { c, T, fire } = G, L = [11, 12.6, 14][T], R = [4.1, 4.5, 5][T], U = 3.6;
    for (const s of SIDE) {
      const r = s * (6.2 + T * 0.4), k = (fire === 1 && s > 0) || (fire === 2 && s < 0), F = (s > 0 ? 0 : 1.6) + (k ? 4.4 : fire ? -1.6 : 0), X = (f) => f + F, salt = s < 0, hole = (p) => { const y = p[1] - U, z = p[2] - r, d = hyp(y, z); return d < 0.8 || (d > R * 0.42 && d < R * 0.74 && mod((Math.atan2(y, z) / TAU) * 6, 1) < 0.5) ? { r: 'ink', s: 0 } : 0; };
      G.turned(salt ? 'snow' : '$a', [[X(-4), R * 0.8], [X(-3), R], [X(L * 0.4), R * 0.84], [X(L - 1), R]], U, { r, st: 'paint', tone: (p) => { const f = p[0] - F, i = Math.floor((f + 0.2) / 1.1), j = Math.floor((U + R * 0.62 - p[1]) / 1.1); return f < -2.6 ? { r: '$b' } : Math.abs(f + 1.4) < 0.4 ? -1 : salt && f > L * 0.72 ? { r: 'glass', s: 4 } : LETTER[salt ? 'S' : 'P'][j]?.[i] === '#' && Math.abs(p[2] - r) > R * 0.3 ? { r: salt ? '$a' : 'cream', s: salt ? 3 : 6 } : 0; } });
      G.turned('$b', [[X(L - 1.4), R + 0.6], [X(L + 0.4), R + 0.7], [X(L + 0.8), R + 0.1]], U, { r, tone: (p) => (mod(Math.atan2(p[1] - U, p[2] - r) * 5, 1.6) < 0.5 ? -1 : 0) });
      G.body('steel', [c.lathe([0, U, r], [[X(L + 0.4), R], [X(L + 2.6), R * 0.94], [X(L + 4.2), R * 0.7], [X(L + 5), R * 0.3]], AX)], { st: 'iron', d: 1, tone: (p) => (p[0] - F > L + 2.4 ? hole(p) : 0) });
      if (k) for (let i = 0; i < 6; i++) G.dot([X(L + 7 + i * 1.7), U + (i % 3 - 1) * 2.4, r + ((i * 7) % 5 - 2) * 1.2], [[0, 0, salt ? 'snow' : '$a', 6], [1, 0, salt ? 'snow' : '$a', 5]], 99);
      if (T) { G.ring('$b', X(L * 0.44), U, R * 0.92, 0.8, { r }); G.body('$b', [c.lathe([X(2), U + R, r], [[-0.6, 1.6], [2.2, 1.5], [3, 0.8]])], { st: 'iron' }); G.glow('$glow', [c.ball([X(2), U + R + 3.4, r], 1.1)]); }
      if (T > 1) { for (let i = 0; i < 6; i++) { const b = (i / 6) * TAU; G.body('gold', [c.lathe([X(L - 0.6), U + sin(b) * R, r + cos(b) * R], [[0, 1.2], [4.4, 0.15]], [V.norm([0, cos(b), -sin(b)]), V.norm([-0.5, sin(b), cos(b)]), V.norm(V.cross([0, cos(b), -sin(b)], [-0.5, sin(b), cos(b)]))])], { st: 'iron' }); } G.fin('gold', X(-2), U + 1, r + s * 2.6, 9, 1.8, s, { st: 'iron', lift: 26, out: 26 }); G.glow('$glow', [c.ring([X(L * 0.44 + 2), U, r], R * 0.9, 0.6, AX)]); }
      G.fist(X(-0.4), U - 0.6, r + s * R * 0.72, s, false, [-6.6, -2.4, 1.4]);
    }
  },
  /** Chop Chop: a cleaver as big as its owner's chest. The flat of it always hangs down on the screen, so it reads from every side. */
  cleaver(G) {
    const { c, T, fire } = G, S = [[0, 10], [-58, 26], [48, -2]][fire], f = turn(S[0], S[1], 0)[0], e = V.norm(c.S[2]), w0 = V.norm(V.cross(f, e)), w = V.dot(c.S[1], w0) < -0.02 ? V.mul(w0, -1) : w0, m = [f, w, V.norm(V.cross(f, w))], P = (a, b, q = 0) => V.add(V.add(V.mul(f, a), V.mul(w, b)), V.mul(m[2], q)), cut = (R, pts, h, o) => G.body(R, [c.slab([0, 0, 0], pts, h, 0.2, m)], o), loc = (p) => [V.dot(p, f), V.dot(p, w)];
    const A = 8, L = [29, 33, 38][T], up = [-3.6, -4.2, -5][T], dn = [10.4, 12.4, 14.6][T], hx = L - 4.6, hy = up + 4.4, Q = [[A, up + 1], [A + 3, up], [L - 2, up - 0.6], [L, up + 1.6], [L + 1.4, dn - 2.4], [L - 1, dn - 0.2], [A + 5, dn], [A + 1, dn - 1.4], [A, 3]];
    if (T) cut('$glow', Q.map(([a, b]) => [a + (a > L - 3 ? 0.9 : 0), b + (b > 5 ? 1.1 : 0)]), 0.35, { st: 'glow', ao: 0, shade: 0, ghost: true });
    cut('steel', Q, 0.9, { st: 'iron', ao: 0, tone: (p) => { const [a, b] = loc(p), t = (b - up) / (dn - up), d = hyp(a - hx, b - hy); if (d < 1.7) return { r: 'ink', s: 0 }; if (d < 2.6) return { r: 'steel', s: 2 }; if (b > dn - 1.3) return { r: 'snow', s: 6 }; if (b > dn - 3.6 + sin(a * 1.1) * 0.35) return { r: 'steel', s: 6 }; if (t < 0.13) return { r: T > 1 ? 'gold' : 'steel', s: T > 1 ? 4 : 3 }; const g = mod(a + b * 0.8, 15); if (g < 3) return { r: 'steel', s: 6 }; if (T > 1 && Math.abs(b - (up + dn) * 0.5) < 2.6 && a > A + 4 && a < L - 8) { const q = Math.abs(b - (up + dn) * 0.5 - sin(a * 0.7) * 1.3); return q < 1 ? { r: '$glow', s: 5 } : { r: 'steel', s: 4 }; } return { r: 'steel', s: t > 0.5 ? 5 : 4 }; } });
    cut(T ? 'gold' : 'brass', [[A - 1.4, -3], [A + 1.6, -3], [A + 1.6, 3.4], [A - 1.4, 3.4]], 1.7, { st: 'iron' });
    G.body('$a', c.rope([P(-9.6, 0.6), P(-4, 0), P(A - 1, 0)], [2.2, 1.7, 1.8]), { st: 'glove', tone: (p) => { const [a] = loc(p); return mod(a + 20, 5) < 0.8 ? { r: '$b' } : 0; } }); for (const a of [-5.4, 5]) G.dot(P(a, 0, 1.8), [[0, 0, '$b', 6]], 3); G.ring('$b', 0, 0, 0.1, 0.1); G.body('$b', [c.ring(P(-11, 0.8), 1.7, 0.7, [f, m[2], w])], { st: 'iron' });
    if (T) { const sw = fire ? 2 : 0; for (const q of [2.4, 4.6]) G.rope('$a', [P(-11.8, 1), P(-14, q - sw), P(-17, q * 0.6 + sw), P(-19, q + 1)], [0.9, 0.9, 0.9, 0.3], { st: 'glove' }); }
    if (T > 1) for (const a of [A + 6, A + 12, A + 18]) cut('gold', [[a - 2, up + 0.6], [a + 2, up + 0.6], [a - 2.4, up - 3.8]], 0.6, { st: 'iron' });
    if (G.hands) for (const [a, s] of [[0, 1], [4.8, -1]]) { const p = P(a, 0), bk = V.add(p, [-4.2, -2.2, s * 2]); G.body('$d', c.rope([p, V.mix(p, bk, 0.5), bk], [1.5, 1.8, 2]), { k: 1, st: 'glove', d: -1 }); G.body('$c', [c.egg(p, [2.6, 3.1, 3.1], m)], { st: 'glove', tone: (q) => (mod(loc(q)[0] - a + 0.2, 1.45) < 0.4 ? -2 : 0) }); }
  },
  /** Deep Fryer: a vat of rolling oil, a tank on its back, and a basket of chips over the nozzle that is always lit. */
  fryer(G) {
    const { c, T, fire } = G, U = 4.4, B = [29, 31, 34][T];
    G.grip(); G.guard(1);
    // the oil tank behind
    G.turned('$b', [[-20, 1.6], [-19, 3.6], [-17.6, 4.4], [-7, 4.4], [-5.6, 3.4], [-4.6, 1.6]], U + 0.6, { st: 'paint', tone: (p) => (Math.abs(p[0] + 12) < 2.6 ? { r: 'cream', d: 0 } : Math.abs(p[0] + 15.4) < 0.4 || Math.abs(p[0] + 8.6) < 0.4 ? -2 : 0) }); for (const s of SIDE) G.dot([-12, U + 0.8, s * 4.5], [[0, -2, '$a', 3], [-1, -1, '$a', 3], [0, -1, '$a', 3], [-1, 0, '$a', 3], [0, 0, '$a', 3], [1, 0, '$a', 3], [-1, 1, '$a', 3], [0, 1, '$a', 3]], 3); G.body('gun', [c.lathe([-17, U + 4.6, 0], [[0, 1.4], [1.6, 1.4], [2, 2.4], [2.8, 2.4]])], { st: 'iron' });
    if (T) for (const s of SIDE) G.turned('$b', [[-17, 1], [-16, 2.4], [-8, 2.4], [-7, 1]], U - 2.6, { st: 'paint', r: s * 4.2, tone: ribs(4, 0.8, -2) });
    // the vat, open on top
    G.body('$a', [c.box([5, U - 0.2, 0], [9, 4.4, 5], 1.4)], { st: 'paint', cut: [c.box([5, U + 5, 0], [7.4, 2.4, 3.6], 0.5)], tone: (p) => (p[1] < U - 3 ? { r: 'cream', d: -1 } : p[1] > U + 3.4 ? { r: 'steel', d: 1 } : Math.abs(p[2]) > 4.4 && p[1] > U - 1.6 && p[1] < U + 1.4 && p[0] > -1 && p[0] < 11 ? ((Math.floor((p[0] + 30) / 1.6) + Math.floor((p[1] + 30) / 1.6)) & 1 ? { r: 'cream', s: 5 } : 0) : 0) });
    G.body('sun', [c.box([5, U + 2.6, 0], [7.6, 0.8, 3.8], 0.3)], { st: 'glow', ao: 0, shade: 0, tone: (p) => { const n = noise(p[0] * 0.7 + fire * 3, p[2] * 0.7, 2); return { s: n > 0.64 ? 6 : n > 0.4 ? 5 : 4 }; } }); for (const [f, r, z] of [[1, -1.4, 1.1], [6, 1.6, 1.3], [9.6, -1.4, 0.9]]) G.ball('gold', [f + (fire ? 1 : 0), U + 3.4, r], z, { st: 'paint' });
    G.rope('$b', [[-6, U + 2.6, 0], [-6.6, U + 7, 2.4], [2, U + 8.6, 5.6], [10, U + 4, 6]], 1, { st: 'iron', tone: ribs(1.7, 0.6, -2) });
    // nozzle and basket
    G.turned('gun', [[13, 2.2], [15, 3.4], [16.4, 2.2], [B - 11, 2], [B - 9, 3]], U, { tone: ribs(3, 0.7, -1) }); G.glow('$glow', [c.ball([B - 9, U, 0], fire ? 3 : 2)]);
    const w = T > 1 ? 6 : 5.2; for (const [f, q] of [[B - 9, 0.72], [B - 4.6, 0.92], [B, 1.06]]) G.ring('steel', f, U, w * q, 0.75, { d: 1 }); for (let i = 0; i < 8; i++) { const b = (i / 8) * TAU; G.body('steel', [c.bar([B - 10, U + sin(b) * w * 0.66, cos(b) * w * 0.66], [B, U + sin(b) * w * 1.06, cos(b) * w * 1.06], 0.55, 0.6)], { st: 'iron', d: 1 }); }
    for (let i = 0; i < 9; i++) { const b = i * 2.4, q = w * 0.72 * Math.sqrt(i / 9), k = (i * 5) % 4; G.body('sun', [c.box([B - 1.6 + k + (fire === 1 ? 1.6 : 0), U + sin(b) * q, cos(b) * q], [4.4, 0.95, 0.95], 0.3, turn(cos(b) * 12, sin(b) * 12, 0))], { st: 'paint', d: i & 1 ? 0 : 1 }); }
    G.rope('gun', [[9, U - 4.6, 0], [18, U - 5.4, 0], [B - 5, U - w - 0.6, 0]], [1, 0.9, 0.8], { st: 'iron' }); G.glow('$glow', [c.bar([B - 5, U - w - 0.4, 0], [B - 0.6 + (fire ? 2.4 : 0), U - w + 1, 0], 1.5, 0.3)]);
    if (T) { G.box('$b', 15, 19, U + 2, U + 5.4, 1.2, { st: 'iron' }); G.glow('$glow', [c.ball([17, U + 6.2, 0], 1.5)]); for (const s of SIDE) G.lamp(0, 10, U - 2.6, s * 5.1, 0.55); }
    if (T > 1) { for (const s of SIDE) { G.rope('$b', [[-3, U + 2, s * 4], [-6, U + 7, s * 6], [-9, U + 12, s * 6.4]], [1.6, 1.6, 2.1], { st: 'iron' }); G.glow('$glow', [c.bar([-9.4, U + 12.6, s * 6.4], [-11.4, U + 17, s * 6.4], 1.7, 0.2)]); G.fin('gold', 13, U + 1, s * 3, 9, 1.8, s, { st: 'iron', lift: 22, out: 30 }); } for (const f of [B - 0.4]) G.ring('gold', f, U, w * 1.16, 1); }
    G.fist(17, U - 4.6, -0.4, -1, true, [-6.6, -2.4, 3.4]);
  },
  /** Extra Large: a baker's peel on a sprung stock, with tonight's pizza on it. */
  pizza(G) {
    const { c, T, fire } = G, U = 3, R = [10.4, 11.8, 13.4][T], F = 20 + T * 1.2, off = [0, 99, -4][fire], tip = fire === 1 ? 5 : 0, W = R * 0.94;
    const cheese = (p) => { const x = p[0] - F - off, y = p[2], d = hyp(x, y) / R, b = Math.atan2(y, x); if (d > 0.84) return { r: noise(p[0] * 0.5, p[2] * 0.5, 4) > 0.62 ? 'rust' : 'tan', d: d > 0.95 ? -1 : 1 }; if (mod((b / TAU) * 8 + 0.06, 1) < 0.1 / (d + 0.12) * 0.42) return { r: 'rust', s: 3 }; for (const [a, q] of [[0.4, 0.58], [1.5, 0.6], [2.7, 0.52], [3.6, 0.62], [4.7, 0.56], [5.7, 0.6], [2, 0.18]]) { const e = hyp(x - cos(a) * q * R, y - sin(a) * q * R); if (e < 1.9) return { r: 'red', s: e > 1.3 ? 2 : 4 }; } return noise(p[0] * 0.6 + 7, p[2] * 0.6, 1) > 0.72 ? { r: 'lime', s: 4 } : noise(p[0] * 0.5, p[2] * 0.5, 8) > 0.66 ? { r: 'cream', s: 5 } : d > 0.76 ? { r: 'crimson', s: 4 } : { r: 'sun', s: noise(p[0] * 0.4, p[2] * 0.4, 3) > 0.5 ? 5 : 4 }; };
    // the peel: a long handle and a round-nosed board
    G.rope('wood', [[-15, U - 0.6, 0], [2, U - 0.4, 0], [10, U, 0]], [1.9, 1.5, 1.7], { st: 'wood', tone: ribs(5, 0.6, -1) }); G.ball('$b', [-15.6, U - 0.6, 0], 2.3, { st: 'iron' });
    const Q = [[7, -2], [10, -W * 0.8], [F, -W], [F + R * 0.8, -W * 0.86], [F + R + 1.4, -W * 0.4], [F + R + 1.4, W * 0.4], [F + R * 0.8, W * 0.86], [F, W], [10, W * 0.8], [7, 2]]; G.slab('wood', Q.map(([a, b]) => [a + tip, b]), 0.8, { u: U + (tip ? 1 : 0), m: AR, st: 'wood', e: 0.4, tone: (p) => (mod(p[2] + 40, 4) < 0.5 ? -1 : noise(p[0] * 0.2, p[2] * 1.2, 5) > 0.66 ? -1 : 1) });
    // springs that throw it
    G.box('$a', -6, 7, U - 4.6, U - 1.6, 2.6, { e: 0.8, tone: (p) => ((Math.floor((p[0] + 30) / 1.7) + Math.floor((p[1] + 30) / 1.6)) & 1 && Math.abs(p[2]) > 2 ? { r: 'cream', s: 5 } : 0) }); for (const s of SIDE) { for (let i = 0; i < 5; i++) G.ring('copper', 5 + i * (fire === 1 ? 3 : fire ? 1.7 : 2.2), U - 2, 1.7, 0.6, { r: s * 4 }); G.rope('$b', [[6, U - 1.4, s * 2], [4, U, s * 6], [-2, U + 1, s * (8.4 + T)]], [1.3, 1.1, 0.7], { st: 'iron' }); G.rope('cream', [[-2, U + 1, s * (8.4 + T)], fire === 1 ? [8, U + 1.6, s * 2] : [-6, U + 1.6, s * 1.4]], 0.5, { st: 'bone' }); }
    if (off < 50) for (let k = T > 1 ? 1 : 0; k >= 0; k--) { const u = U + 1.5 + k * 2.6, r = R - k * 1.6; G.body('tan', [c.lathe([F + off, u, 0], [[-0.6, r * 0.96], [0.3, r], [0.8, r * 0.97], [0.5, r * 0.84]])], { st: 'wood', d: 0, tone: cheese }); }
    if (T) { for (let i = 0; i < 2 + T; i++) G.box(i & 1 ? 'cream' : 'crimson', -13, -5, U + 1.2 + i * 1.9, U + 2.9 + i * 1.9, 4.4, { e: 0.3, tone: (p) => (Math.abs(p[2]) < 0.6 ? -1 : 0) }); G.glow('$glow', [c.ball([-3.4, U + 3, 0], 1.5)]); }
    if (T > 1) { for (const s of SIDE) { G.fin('gold', -4, U, s * 3, 11, 2, s, { st: 'iron', lift: 24, out: 34 }); G.rope('gold', [[8, U + 0.8, s * (W * 0.62)], [F, U + 0.8, s * (W + 1)], [F + R, U + 0.8, s * W * 0.7]], [0.8, 1, 0.6], { st: 'iron' }); G.glow('$glow', [c.bar([F + 2, U + 1.4, s * (W + 1.4)], [F - 4, U + 5, s * (W + 3)], 1.6, 0.2)]); } }
    G.fist(-1, U + 0.2, 0.6, 1, false, [-6.4, -2.4, 3]); G.fist(6.4, U + 0.2, -0.8, -1, false, [-7, -2.4, 3.6]);
  },
};
const INFO = { shakers: [17, 3.6, 6.2], cleaver: [34, 2], fryer: [31, 4.4], pizza: [33, 4.4] };
const LOOKS = { shakers: ['crimson', 'gold', 'fire'], cleaver: ['crimson', 'gold', 'fire'], fryer: ['copper', 'crimson', 'fire'], pizza: ['crimson', 'gold', 'fire'] };
export default gunKinds(GUNS, INFO, LOOKS, ['pizza', 'shakers']);
