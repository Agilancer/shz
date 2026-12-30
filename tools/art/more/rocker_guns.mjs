// THE HEADLINER'S FOUR INSTRUMENTS, in three tiers of grandeur, turned through 24 directions with the gloved hands on them (the frame is guns.mjs: f down
// the barrel, u up, r to the right; (0, 0, 0) is the rear hand). Everything is bigger than it ought to be: it has to read next to a 46 px hero.
import { gunKinds, ST, AX, AR, SIDE, plus, deco, ribs, stencil } from '../guns.mjs';
import { V, turn, lerp, rad, TAU, mmul, I3, clamp } from '../clay.mjs';
const sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot, mod = (a, n) => ((a % n) + n) % n;
/** A plane that holds the gun's own f and turns its face to the eye as far as it can: flat things (a guitar) then never vanish. [f, w, n]. */
const faced = (c, lift = 0) => { const f = turn(0, lift, 0)[0], e = V.norm(c.S[2]), w = V.norm(V.cross(e, f)); return [f, w, V.norm(V.cross(f, w))]; };
/** A speaker cone looking down f, at height u. */
const cone = (G, f, u, r, R, o = {}) => {
  const C = G.c.toS([f, u, r]), push = G.fire === 1 ? 1 : G.fire ? 0.5 : 0; G.body(o.rim || 'steel', [G.c.lathe([f, u, r], [[-1.6, R * 0.94], [-1, R], [0.8, R], [1.3, R - 0.4]], AX)], { st: 'iron', tone: (p, q) => { if (p[0] < f + 0.7) return 0; const d = hyp(p[1] - u, p[2] - r), lit = ((q.x - C[0]) * 0.55 + (q.y - C[1]) * 0.8) / R; return d > R - Math.max(1, R * 0.12) ? 1 : d > R - Math.max(1.8, R * 0.24) ? { r: 'ink', s: 1 } : d < R * (0.32 + push * 0.16) ? { r: '$glow', s: push || lit < 0 ? 6 : 5 } : d < R * (0.42 + push * 0.16) ? { r: 'ink', s: 1 } : { r: o.r || '$b', s: clamp(Math.round(3 + lit * 2 + push), 1, 5) }; } });
};
/** Black board, bright edges. */
const cased = (G, f0, f1, u0, u1, h, o = {}) => { const m = [(f0 + f1) / 2, (u0 + u1) / 2, o.r || 0], q = [(f1 - f0) / 2, (u1 - u0) / 2, h]; G.box(o.R || '$a', f0, f1, u0, u1, h, { e: 0.5, st: 'black', ...o, tone: plus(o.tone, (p) => (p.map((v, i) => q[i] - Math.abs(v - m[i])).filter((d) => d < 1).length > 1 ? { r: o.rim || 'steel', d: 1 } : 0)) }); };
const rays = (G, R, L, f, u, r = 0, o = {}) => { for (const [b, len] of L) G.glow(R, [G.c.bar([f, u, r], [f + cos(b * rad) * len * (o.fw ?? 1), u + sin(b * rad) * len, r], 0.8, 0.2)]); };
const GUNS = {
  /** Six String: a star with a neck. It is played at people. */
  guitar(G) {
    const { c, T, fire } = G, m = faced(c, 6), P = (a, b, q = 0) => V.add(V.add(V.mul(m[0], a), V.mul(m[1], b)), V.mul(m[2], q)), loc = (p) => [V.dot(p, m[0]), V.dot(p, m[1]), V.dot(p, m[2])], cut = (R, pts, h, o = {}) => G.body(R, [c.slab(P(o.a || 0, o.b || 0, o.q || 0), pts, h, o.e ?? 0.5, m)], o);
    const Z = [1, 1.1, 1.18][T], A = -8, star = (k) => [[13, 2], [5, 4.4], [6.6, 14], [-2, 6.4], [-13.6, 11.6], [-7.4, 0], [-13.6, -11.6], [-2, -6.4], [6.6, -14], [5, -4.4], [13, -2]].map(([x, y]) => [x * k * Z, y * k * Z]);
    // the body: a lit edge, the colour, and a bolt of the other colour across it
    if (T > 1) cut('gold', star(1.13), 0.7, { a: A, q: -0.8, st: 'iron' }); cut('$b', star(1), 1.5, { a: A, st: 'iron', e: 0.6 });
    cut('$a', star(0.8), 0.7, { a: A, q: 1.4, tone: (p) => { const [x, y] = loc(p); return T && Math.abs(mod(x - A + y * 0.5, 9) - 4) < 0.8 ? { r: '$b', d: 1 } : y > 3 ? 1 : y < -4 ? -1 : 0; } });
    // pickups, bridge and knobs
    for (const x of [-9.4, -4.6]) cut('ink', [[-1.2, -2.8], [1.2, -2.8], [1.2, 2.8], [-1.2, 2.8]], 0.5, { a: x, q: 2.2, st: 'black' }); cut('steel', [[-1, -3], [1, -3], [1, 3], [-1, 3]], 0.7, { a: -14, q: 2.2, st: 'iron' }); for (const [x, y] of [[-14, -6.6], [-10, -6.8]]) G.ball('gold', P(x, y, 2.4), 1.2, { st: 'iron' });
    // the neck, its frets, its strings and the head; the fourth tier of loudness has two
    const neck = (b, L, W) => {
      cut(T > 1 ? '$b' : 'wood', [[0, -W - 0.5], [L, -W], [L, W], [0, W + 0.5]], 1, { a: 2, b, q: 0.8, st: 'wood' }); cut('char', [[0, -W + 0.3], [L, -W + 0.4], [L, W - 0.4], [0, W - 0.3]], 0.5, { a: 2, b, q: 1.9, st: 'black', tone: (p) => { const [x, y] = loc(p); return mod(x, 3.4) < 0.9 ? { r: 'brass', d: 0 } : fire || T > 1 ? (Math.abs(y - b) < 0.7 ? { r: '$glow', s: fire ? 6 : 5 } : 0) : Math.abs(y - b) < 0.5 ? { r: 'steel', s: 5 } : 0; } });
      cut('$a', [[0, -W], [3, -4], [9.6, -5.6], [7, -1], [9.6, 4.2], [3, 3.4], [0, W]], 0.9, { a: 2 + L, b, q: 0.9, tone: (p) => (loc(p)[0] > L + 9.6 ? 1 : 0) }); for (const y of [-3.4, -1.1, 1.2]) for (const x of [4, 6.4]) G.ball('gold', P(2 + L + x, b + y * (x / 6), 2), 0.7, { st: 'iron' });
    };
    if (T > 1) { neck(3, 22, 1.7); neck(-3, 18, 1.5); } else neck(0, 22, 2);
    if (T) for (const s of SIDE) for (const k of [0, 1]) G.glow('$glow', [c.bar(P(A + 6 * Z, s * 14 * Z), P(A + 6 * Z + 3, s * (16.4 + k * 1.2) * Z, 1), 1.1, 0.2)]);
    if (fire) for (const [x, y] of [[36, 5], [38, -3], [31, 9]]) G.glow('$glow', [c.bar(P(x - fire * 2, y), P(x + 3 - fire, y + 2.4), 0.9, 0.3)]);
    G.fist(0, -2.2, 0.6, 1, true, [-6.2, -2.4, 3]); G.fist(15, -0.6, -0.6, -1, false, [-7, -2.4, 3.4]);
  },
  /** Feedback: a stage microphone that has started to answer back. */
  mic(G) {
    const { c, T, fire } = G, U = 3.6, R = [6, 6.8, 7.8][T], F = 24, ring = [0, 3, 1.4][fire];
    // the stand it was pulled off, with its round foot
    G.turned('gun', [[-15, 1.2], [6, 1.2]], 0.2, {}); G.turned(T > 1 ? 'gold' : '$a', [[-17.4, 4.4], [-16.6, 5.4], [-15.4, 5.4], [-14.6, 2]], 0.2, { tone: ribs(20, 0.1) }); G.turned('gun', [[5, 2], [9, 2]], 0.8, {});
    // the lead, swinging under it
    G.rope('$b', [[6, U - 1, 0], [2, U - 6, 1.4], [-5, U - 9, 1], [-11, U - 6, 0]], 0.9, { st: 'glove' });
    // handle, collar, and the big basket
    G.turned('char', [[5, 1.9], [7, 2.4], [17, 3.4], [18, 3]], U, { st: 'black', tone: (p) => (p[0] > 10 && p[0] < 13 && p[1] > U + 1 ? { r: '$glow', s: 6 } : 0) }); G.turned('$b', [[16.6, 3.4], [17.4, 4.6], [19.4, R * 0.8], [20.2, R * 0.7]], U, {});
    G.body('$a', [c.egg([F, U, 0], [R * 1.05, R, R])], { st: 'iron', tone: (p) => { const b = Math.atan2(p[1] - U, p[2]), x = p[0] - F; return Math.abs(x) < 0.9 ? { r: '$b', d: 1 } : mod(b / TAU * 14, 1) < 0.3 || mod(x + 20, 2.6) < 0.7 ? -2 : 1; } });
    if (T) { G.body('$b', [c.ring([F, U, 0], R + 1, 0.9, AX)], { st: 'iron' }); G.body('$b', [c.bar([F, U - R - 0.6, 0], [9, 1, 0], 1, 1.2)], { st: 'iron' }); }
    if (T > 1) { for (let i = 0; i < 6; i++) { const b = (i / 6) * TAU + 0.5; G.body('gold', [c.bar([F - 2, U + sin(b) * (R + 0.6), cos(b) * (R + 0.6)], [F + 3, U + sin(b) * (R + 4.6), cos(b) * (R + 4.6)], 1.3, 0.2)], { st: 'iron' }); } G.ball('$glow', [F + R + 0.4, U, 0], 2.2, { st: 'glow', ao: 0 }); }
    // what comes back out of the loudspeakers
    for (let k = 0; k < 1 + T; k++) G.glow('$glow', [c.ring([F + R + 2.4 + k * 3.6 + ring, U, 0], 3.4 + k * 1.9 + (fire ? 1 : 0), 0.85, AX)], { d: fire ? 0 : -1 });
    G.fist(0, -0.8, 0.4, 1, false, [-6.2, -2.2, 3.2]); G.fist(11, 0.6, -0.6, -1, false, [-7, -2.4, 3.4]);
  },
  /** Lighting Rig: a stage lamp with its colour gel torn out. */
  lazer(G) {
    const { c, T, fire } = G, U = 4.4, R = [5.6, 6.2, 6.8][T], F = 21; G.grip(); G.guard(1);
    // the can: cooling fins behind, a wide mouth, a yoke round it
    G.turned('$a', [[-9, 2.6], [-8, 4.2], [-2, 4.6], [4, R - 0.6], [F - 4, R], [F, R + 1.4], [F + 0.8, R + 1]], U, { st: 'black', tone: (p) => { const d = hyp(p[1] - U, p[2]); return p[0] > F ? (d < R ? { r: '$glow', s: d < R * 0.45 || fire ? 6 : mod(d, 2.2) < 0.8 ? 4 : 5 } : { r: 'steel', d: 1 }) : p[0] < -1 && mod(p[0], 2.2) < 0.9 ? -2 : Math.abs(p[0] - 4) < 0.7 || Math.abs(p[0] - F + 4) < 0.7 ? { r: '$b', d: 1 } : 0; } });
    G.rope('steel', [[9, U, R + 1], [9, U + 5, R + 1.4], [9, U + R + 4, 0], [9, U + 5, -R - 1.4], [9, U, -R - 1]], 1, { st: 'iron' }); for (const s of SIDE) G.ball('$b', [9, U, s * (R + 1)], 1.7, { st: 'iron' });
    G.glow('$glow', [c.egg([F - 0.6, U, 0], [R * 0.72, R * 0.8, R * 0.8])], { tone: (p) => (p[0] > F + R * 0.36 ? { s: 6 } : 0) });
    // barn doors
    for (const s of SIDE) { G.slab('char', [[0, -5], [6.4, -6.6], [6.4, 6.6], [0, 5]], 0.5, { f: F, u: U, r: s * (R + 1.2), m: turn(-s * -24, 0, 0), st: 'black', tone: (p) => (p[0] > F + 4.6 ? { r: 'steel', d: 1 } : 0) }); } G.slab('char', [[0, -5], [6, -6.6], [6, 6.6], [0, 5]], 0.5, { f: F, u: U + R + 1.2, m: mmul(turn(0, 26, 0), AR), st: 'black', tone: (p) => (p[0] > F + 4.4 ? { r: 'steel', d: 1 } : 0) });
    G.rope('char', [[-8.6, U, 0], [-13, U - 1, 1], [-14, U - 6, 2], [-9, U - 10, 2]], 1.1, { st: 'black', d: 1 });
    if (T) for (const s of SIDE) { G.tube('gun', 4, 22, U - 1, 1.9, { r: s * (R + 3.6), tone: ribs(4, 0.8, -1) }); G.glow(s > 0 ? 'psy' : 'toxic', [c.ball([22.4, U - 1, s * (R + 3.6)], 1.7)]); G.glow('$glow', [c.bar([-6, U + 2.4, s * 3.6], [2, U + 3.4, s * 4.6], 0.6)]); }
    if (T > 1) { for (const s of SIDE) { G.fin('gold', -4, U + 4, s * 2.6, 12, 2, s, { st: 'iron', lift: 36, out: 22 }); G.fin('$b', -4, U + 1, s * 4, 9, 1.6, s, { lift: 12, out: 34 }); } G.body('gold', [c.ring([F - 1, U, 0], R + 1.8, 0.9, AX)], { st: 'iron' }); G.tube('gun', 4, 20, U + R + 4, 2, { tone: ribs(4, 0.8, -1) }); G.glow('sun', [c.ball([20.4, U + R + 4, 0], 1.8)]); }
    if (fire) rays(G, '$glow', [[40, 9], [-40, 9], [0, 8], [90, 6], [-90, 6]], F + 2, U, 0, { fw: 1 });
    G.fist(11, U - R - 1.2, -0.4, -1, true, [-6.6, -2.2, 3.4]);
  },
  /** Eleven: everything else goes to ten. */
  amp(G) {
    const { c, T, fire } = G, H = [8.4, 9.2, 10][T], u0 = 1.6, u1 = [19, 21, 23][T], F = 13 + (fire === 1 ? -2 : 0), B = -9 + (fire === 1 ? -2 : 0), um = (u0 + u1 - 3.6) / 2;
    G.grip(); G.guard(1); cased(G, B, F, u0, u1, H, { rim: T > 1 ? 'gold' : 'steel', tone: plus((p) => { // the dial on both flanks says it all
      if (Math.abs(p[2]) < H - 0.7) return 0; const x = (p[0] - (B + F) / 2) * Math.sign(p[2]), y = p[1] - (u0 + u1) / 2, X = mod(x + 9, 9) - 6; if (Math.abs(x) > 8.4 || Math.abs(y) > 5.6) return 0; return Math.abs(X) < 1.35 || (y > 1.6 && y < 4 && X < 0 && X > -3.4) ? { r: '$b', s: 6 } : 0; }) });
    // the front: a strip of knobs over the cone
    cone(G, F + 0.4, um, 0, Math.min(H - 0.8, (u1 - u0 - 4.6) / 2 + 0.4), { rim: T ? '$b' : 'steel', r: 'cyan' }); G.box('$b', F - 1, F + 0.7, u1 - 4, u1 - 1.2, H - 1.4, { st: 'iron', e: 0.3, tone: (p) => (Math.abs(mod(p[2] + 20, 3.2) - 1.6) < 0.8 && Math.abs(p[1] - u1 + 2.6) < 0.9 ? { r: 'ink', s: 0 } : 0) });
    const ut = u1 + (T ? 8.4 : 0); if (T) { cased(G, B + 3, F - 2, u1, ut, H - 0.6, { rim: T > 1 ? 'gold' : 'steel', e: 0.4 }); for (const s of SIDE) cone(G, F - 1.6, u1 + 4.2, s * (H * 0.46), 3.7, { rim: '$b', r: 'cyan' }); } G.rope('leather', [[-4, ut, 0], [-3, ut + 3, 0], [7, ut + 3, 0], [8, ut, 0]], 1.2, { st: 'glove' });
    // the lead that does not go anywhere good
    G.rope('$glow', [[B, 6, 2], [B - 5, 5, 3], [B - 6, 0, 2], [B - 2, -4, 1]], 0.9, { st: 'glove' });
    if (T > 1) { for (const s of SIDE) { G.turned('gold', [[-3, 1.4], [5, 2], [10, 3.6], [13, 5.4]], ut + 2.6, { r: s * 6, tone: (p) => (p[0] > 12.4 && hyp(p[1] - ut - 2.6, p[2] - s * 6) < 4.2 ? { r: fire ? '$glow' : 'ink', s: fire ? 6 : 1 } : 0) }); G.fin('gold', B + 3, u1 - 1, s * (H - 1), 11, 2, s, { st: 'iron', lift: 34, out: 26 }); } }
    if (fire) for (const k of [0, 1]) G.glow('$glow', [c.ring([F + 5 + k * 4 + fire * 2, um, 0], 5 + k * 2.4, 0.9, AX)]);
    G.fist(9, u0 - 1.4, -0.6, -1, true, [-6.6, -2.2, 3.4]);
  },
};
const INFO = { guitar: [36, 3.4], mic: [34, 3.6], lazer: [27, 4.4], amp: [16, 9] };
const LOOKS = { guitar: ['magenta', 'gold', 'cyan'], mic: ['steel', 'gold', 'cyan'], lazer: ['cyan', 'gold', 'psy'], amp: ['char', 'gold', 'cyan'] };
export default gunKinds(GUNS, INFO, LOOKS);
