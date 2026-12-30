// THE GUNS. Sixteen of them, in three tiers of grandeur, turned through 24 directions, with the wearer's own gloved hands on them.
// The gun's frame: f down the barrel, u up, r to its right; (0, 0, 0) is the rear hand, which is also the sprite's anchor.
// $a paint, $b accent, $glow light, $c the glove, $d the cuff. clips: idle 1, fire 2 (bolt back, barrels turned, vents open; the game adds the flash).
import { V, turn, lerp, noise, rad, TAU, mmul, I3 } from './clay.mjs';
const ST = {
  paint: { th: [-1, 0.03, 0.13, 0.35, 0.82, 1.1], spec: 0.24, pow: 24 }, iron: { th: [-1, 0.04, 0.17, 0.4, 0.63, 0.86], spec: 0.42, pow: 14 }, black: { th: [-1, 0.06, 0.2, 0.5, 0.8, 1.05], spec: 0.36, pow: 18 },
  wood: { th: [-1, 0.03, 0.14, 0.36, 0.7, 1.05], spec: 0.1, pow: 10 }, glove: { th: [-1, 0, 0.12, 0.36, 0.72, 1.02], spec: 0.1, pow: 10 }, bone: { th: [-1, 0, 0.08, 0.25, 0.5, 0.8] }, glow: { th: [-1, -1, -1, 0.06, 0.3, 0.62] },
};
const AX = [[0, 1, 0], [1, 0, 0], [0, 0, 1]], AR = [[1, 0, 0], [0, 0, 1], [0, 1, 0]], SIDE = [-1, 1];                       // a lathe's axis laid along f; along r (also: a slab laid flat)
const mod = (a, n) => ((a % n) + n) % n, plus = (...F) => (p, q) => { let d = 0; for (const f of F) { const t = f && f(p, q); if (typeof t === 'number') d += t; else if (t) return t; } return d; };
/** Painted places: [f0, f1, u0, u1, what]. what: steps up or down, or { r, d, s }. */
const deco = (...L) => (p, q) => { for (const [a, b, e, g, v] of L) if (p[0] >= a && p[0] < b && p[1] >= e && p[1] < g) return typeof v === 'function' ? v(p, q) : v; return 0; };
const ribs = (step, w, d = -1, ax = 0, off = 0) => (p) => (mod(p[ax] - off, step) < w ? d : 0);
/** Pixel lettering on the flank of a part. */
const stencil = (rows, f0, u1, key, z = 1) => (p) => { if (Math.abs(p[2]) < 0.8) return 0; const i = Math.floor((p[0] - f0) / z), j = Math.floor((u1 - p[1]) / z), k = rows[j]?.[i]; return (k && key[k]) || 0; };
const PALM = ['.#.#..', '.#.#.#', '#####.', '.####.', '..##..'], WHITE = { '#': { r: 'snow', s: 6 } };

function kit(c, a, hands) {
  const T = a.v, fire = a.clip === 'fire' ? a.i + 1 : 0, B = (R, prims, o = {}) => c.body(R, prims, { k: 0.3, ...o, st: ST[o.st] || o.st || ST.paint });
  const G = {
    c, T, fire, hands, body: B,
    box: (R, f0, f1, u0, u1, h, o = {}) => B(R, [c.box([(f0 + f1) / 2, (u0 + u1) / 2, o.r || 0], [(f1 - f0) / 2, (u1 - u0) / 2, h], o.e ?? 0.6, o.m || I3)], o),
    slab: (R, P, h, o = {}) => B(R, [c.slab([o.f || 0, o.u || 0, o.r || 0], P, h, o.e ?? 0.6, o.m || I3)], o),
    /** Turned on a lathe along the barrel: [[f, radius] ...]. */
    turned: (R, P, u, o = {}) => B(R, [c.lathe([0, u, o.r || 0], P, AX)], { st: 'iron', ...o }),
    tube: (R, f0, f1, u, r, o = {}) => B(R, [c.lathe([0, u, o.r || 0], [[f0, r], [f1, o.r1 ?? r]], AX)], { st: 'iron', ...o }),
    disc: (R, f, u, rr, h, o = {}) => B(R, [c.lathe([f, u, o.r || 0], [[-h, rr * 0.94], [-h * 0.5, rr], [h * 0.5, rr], [h, rr * 0.94]], AR)], { st: 'iron', ...o }),
    ring: (R, f, u, rr, w, o = {}) => B(R, [c.ring([f, u, o.r || 0], rr, w, o.m || AX, o.fl ?? 1)], { st: 'iron', ...o }),
    rope: (R, P, r, o = {}) => B(R, c.rope(P, r), o), ball: (R, p, r, o = {}) => B(R, [c.ball(p, r)], o), egg: (R, p, q, o = {}) => B(R, [c.egg(p, q, o.m || I3)], o),
    glow: (R, prims, o = {}) => B(R, prims, { st: 'glow', ao: 0, shade: 0, rim: 0, ghost: true, ...o }), lamp: (f0, f1, u, r, w = 0.55, o = {}) => G.glow('$glow', [c.bar([f0, u, r], [f1, u, r], w)], o),
    dot: (p, px, s = 2.4) => c.dots(p, px, s), rivets: (L, R = 'steel') => { for (const [f, u, r] of L) for (const s of SIDE) c.dots([f, u, r * s], [[0, 0, R, 6], [0, 1, R, 1]], 1.6); },
    /** A gloved fist round something. s: which arm; up: the grip stands upright (fingers stacked) instead of lying along the gun. */
    fist(f, u, r, s, up = false, back = [-6.2, -2.4, 3.2]) {
      if (!hands) return; back = [back[0] * 0.72, back[1] * 0.9, back[2] * 0.72]; const fr = up ? (p) => mod(p[1] - u + 0.2, 1.55) : (p) => mod(p[0] - f + 0.4, 1.6);
      B('$d', c.rope([[f - 0.8, u - 0.3, r + s * 0.5], [f + back[0] * 0.55, u + back[1] * 0.5, r + s * back[2] * 0.6], [f + back[0], u + back[1], r + s * back[2]]], [1.5, 1.8, 2]), { k: 1, st: 'glove', d: -1, tone: (p) => (mod(p[0] * 0.8 + p[1], 2.6) < 0.6 ? -1 : 0) });
      B('$c', [c.egg([f, u, r], up ? [2.7, 3, 3.2] : [3.2, 2.5, 3.4])], { st: 'glove', tone: (p) => (fr(p) < 0.42 && (up ? p[0] > f - 0.6 : p[1] < u + 1.2) ? -2 : 0) });
      B('$c', [c.bar([f - 1.2, u + (up ? 2.4 : 1.4), r + s * 1.9], [f + 1.6, u + (up ? 2.7 : 2), r + s * 2.1], 0.95, 0.8)], { st: 'glove' }); B('$d', [c.ring([f - 1.9, u - 0.7, r + s * 0.9], 1.4, 0.8, mmul(turn(0, 20, 0), AX))], { st: 'glove' });
    },
    grip: (R = 'char', o = {}) => G.slab(R, [[1.7, 1.2], [-1.7, 1.2], [-3.4, -5.2], [0, -5.8]], 1.15, { st: 'black', tone: (p) => (mod(p[1], 1.6) < 0.5 ? -1 : 0), ...o }), guard: (f = 1.6) => { G.rope('gun', [[f, -0.2, 0], [f + 0.8, -2.2, 0], [f + 3.4, -2.2, 0], [f + 4.2, 0, 0]], 0.5, { st: 'iron' }); G.fist(-0.3, -2.2, 0.5, 1, true, [-6.2, -2, 3]); },
    /** A telescope: f0..f1 at height u, radius r; its lens is lit. */
    scope(f0, f1, u, r, R = 'char') {
      const m = (f0 + f1) / 2, L = f1 - f0; G.box('gun', m - L * 0.22, m - L * 0.22 + 1.4, u - r - 2.2, u, 0.9, { st: 'iron' }); G.box('gun', m + L * 0.14, m + L * 0.14 + 1.4, u - r - 2.2, u, 0.9, { st: 'iron' });
      G.turned(R, [[f0, r * 0.95], [f0 + L * 0.2, r], [f0 + L * 0.28, r * 0.66], [f0 + L * 0.62, r * 0.66], [f0 + L * 0.74, r * 1.12], [f1, r * 1.22]], u, { st: 'black', tone: plus(deco([f1 - 1.3, f1 - 0.5, -9, 99, { r: '$b', d: 1 }]), ribs(L * 0.5, 0.5, -1, 0, f0 + 1)) }); G.tube('gun', m - 0.9, m + 0.9, u, r * 0.92); G.ball('brass', [m, u + r * 1.02, 0], 0.8, { st: 'iron' }); G.ball('brass', [m, u, r * 1.05], 0.7, { st: 'iron' });
      G.glow('$glow', [c.ball([f1 - 0.2, u, 0], r * 0.8)], { tone: (p) => (p[1] > u + r * 0.2 && p[2] < 0 ? { s: 6 } : 0) }); G.glow('$glow', [c.ball([f0 + 0.2, u, 0], r * 0.6)], { d: -1 });
    },
    /** A slotted muzzle brake; the slots burn while it fires. */
    brake(f0, f1, u, r, R = 'gun', o = {}) { G.turned(R, [[f0, r * 0.8], [f0 + 0.8, r], [f1 - 0.4, r], [f1, r * 0.82]], u, { tone: (p) => (mod(p[0] - f0 - 0.9, 2) < 0.95 && Math.abs(p[1] - u) < r * 0.62 && p[0] > f0 + 0.8 && p[0] < f1 - 0.7 ? (fire ? { r: '$glow', s: fire === 1 ? 6 : 4 } : { d: -3 }) : 0), ...o }); G.ball('ink', [f1 + 0.1, u, o.r || 0], r * 0.55, { st: 'black', rim: 0 }); },
    /** A blade-like fin or feather from a root, sweeping back. */
    fin: (R, f, u, r, len, w, s, o = {}) => G.slab(R, [[0, -w], [len * 0.55, -w * 0.9], [len, 0.1], [len * 0.7, w * 0.8], [0, w]], o.h ?? 0.5, { f, u, r, m: mmul(turn(180 - s * (o.out ?? 24), 0, 0), turn(0, o.lift ?? 24, 0)), e: 0.3, ...o }),
  };
  return G;
}

// ---- the sixteen. INFO below says where each one's muzzle is
const GUNS = {
  /** Handshaker: the soldier's honest assault rifle, with the outfit's white glove stencilled on the stock. */
  rifle(G) {
    const { c, T, fire } = G, b = -[0, 3.2, 1.4][fire];
    G.slab('$a', [[-3.6, 5.8], [-13, 6.4], [-14.6, 5.2], [-14.6, -2.8], [-11.6, -3], [-7.6, 0.6], [-3.6, 0.2]], 1.6, { e: 0.8, tone: plus(stencil(PALM, -13.6, 5.2, WHITE, 1.15), deco([-5.4, -4.6, -9, 9, -2])) }); G.box('char', -15.9, -14.2, -3, 5.4, 1.75, { st: 'black', tone: ribs(1.7, 0.6, -1, 1) });
    G.slab('$b', [[2.4, 1], [6.8, 1], [8, -4], [9.6, -8], [5, -9], [3.4, -4.4]], 1.35, { e: 0.5, tone: (p) => (p[1] < -7.4 ? { r: 'gun' } : mod(p[1] + p[0] * 0.24, 1.9) < 0.55 ? -1 : 0) }); G.grip(); G.guard();
    G.slab('gun', [[-4.4, 0], [-4.4, 5.6], [-2, 6.4], [9.6, 6.4], [9.6, 0.4], [7, -0.4], [2, -0.4]], 2.15, { st: 'iron', tone: deco([0.6, 4.6, 3, 4.8, fire ? { r: 'ink', s: 0 } : { r: 'steel', d: 1 }], [-3.4, 0, 2.2, 3, -2], [-4, 9, 0.6, 1.5, { r: '$a' }]) }); G.box('steel', 0.4 + b, 2 + b, 3.4, 4.6, 3.3, { st: 'iron', e: 0.4 });
    G.box('$a', 9.2, 20.4, 0.8, 6.2, 2.35, { e: 1.1, tone: (p) => (Math.abs(p[2]) > 1.2 && p[1] > 2.6 && p[1] < 4.6 && mod(p[0] - 10.6, 3.1) < 1.7 && p[0] > 10.4 && p[0] < 19.4 ? (fire && T ? { r: '$glow', s: 5 } : { r: 'ink', s: 1 }) : p[0] > 19.4 ? { r: '$b' } : 0) });
    G.box('gun', -2.4, 19, 6.2, 7.3, 1.05, { st: 'iron', e: 0.3, tone: ribs(1.8, 0.8, -2) }); G.tube('gun', 20, 27.4, 3.5, 1.1, { tone: ribs(3.4, 0.7, -1) }); G.brake(26.4, 31, 3.5, 1.75, T ? '$b' : 'steel'); G.slab('gun', [[17, 7], [19.4, 7], [18.6, 10], [17.6, 10]], 0.5, { st: 'iron', e: 0.2 });
    if (!T) { G.box('char', 2, 5.6, 7, 11, 1.7, { st: 'black', e: 0.7 }); G.glow('$glow', [c.box([5.5, 9.4, 0], [0.5, 1.2, 1.1], 0.3)]); } else G.scope(-3, 9.6, 10.6, 1.75);
    if (T) { G.slab('char', [[13, 1], [16, 1], [15.2, -4.4], [13.2, -4.4]], 1, { st: 'black', tone: ribs(1.5, 0.5, -1, 1) }); for (const s of SIDE) G.lamp(-1.6, 8.4, 5.3, s * 2.05, 0.5); G.box('gun', 14.6, 19.4, 1.4, 3.2, 1.1, { r: 3, st: 'iron' }); G.glow('$glow', [c.ball([19.5, 2.3, 3], 0.8)]); }
    if (T > 1) { for (const s of SIDE) { G.slab('gold', [[8, 1.4], [23, 1.4], [28.4, 0], [23, -1.2], [8, -1.2]], 0.5, { u: 3.6, r: s * 3.5, st: 'iron', e: 0.3, tone: (p) => (Math.abs(p[1] - 3.6) < 0.55 ? { r: '$glow', s: 5 } : 0) }); G.fin('gold', -9, 5.4, s * 1.6, 8, 1.5, s, { st: 'iron', lift: 30, out: 26 }); G.fin('$b', -7, 4, s * 1.8, 6, 1.2, s, { lift: 8, out: 34 }); } G.glow('$glow', [c.ring([24, 3.5, 0], 2.7, 0.55, AX)]); G.ring('gold', 21.6, 3.5, 2.4, 0.6); G.disc('gold', 6, -6.4, 3.6, 1.9, { tone: (p) => { const d = Math.hypot(p[0] - 6, p[1] + 6.4); return d < 1.3 ? { r: '$glow', s: 5 } : d > 2.2 && d < 2.8 ? -2 : 0; } }); }
    G.fist(14.8, T ? -2.6 : 0.2, -0.6, -1, T > 0, [-7, -2.6, 3.4]);
  },
  /** Door Knocker: two fat barrels, a walnut pump, and a brass lion's ring that raps when it goes off. */
  shotgun(G) {
    const { c, T, fire } = G, p0 = -[0, 4.4, 2][fire], q = T > 1 ? 1.75 : 1.65, dub = T > 1 ? [[1.7, 5.6], [1.7, 2.3]] : [[1.75, 4]];
    G.slab('wood', [[-3, 5.2], [-9, 4.6], [-14.4, 4.4], [-14.8, -3.6], [-11.6, -3.6], [-6, 0.2], [-3, 0]], 1.7, { st: 'wood', e: 1, tone: (p) => (noise(p[0] * 0.28, p[1] * 1.1, 3) > 0.62 ? -1 : noise(p[0] * 0.3, p[1], 9) > 0.7 ? 1 : 0) }); G.box('brass', -16, -14.4, -4, 4.6, 1.9, { st: 'iron', tone: ribs(2.6, 0.7, -2, 1) }); G.grip('wood', { st: 'wood' }); G.guard();
    G.slab('$a', [[-4, 0], [-4, 5], [-1, 6.6], [7.6, 6.6], [7.6, -0.4], [2, -0.6]], 2.5, { e: 0.8, tone: deco([-3, 7, 0.4, 1.2, { r: '$b' }], [2, 5.4, 3.6, 5.2, fire ? { r: 'ink', s: 0 } : { r: 'brass' }], [-2.4, -1.4, 2, 5, -2]) });
    for (const [r, u] of dub) for (const s of SIDE) { G.tube('gun', 7, 28, u, q, { r: s * r, tone: ribs(7, 0.8, -2, 0, 2) }); G.ball(fire ? '$glow' : 'ink', [28, u, s * r], q * 0.66, fire ? { st: 'glow', ao: 0 } : { st: 'black', rim: 0 }); }
    const ub = dub[dub.length - 1][1]; G.turned('wood', [[11.4 + p0, 1.9], [12.4 + p0, 2.7], [18.6 + p0, 2.7], [19.6 + p0, 1.9]], ub - 2.2, { st: 'wood', tone: ribs(1.5, 0.55, -2, 0, p0) }); G.tube('steel', 8, 24, ub - 2.2, 0.8);
    G.box('brass', 24.4, 27.2, ub - 2.6, T > 1 ? 7.6 : 5.9, 3.7, { st: 'iron', e: 0.9, tone: ribs(2.8, 0.6, -2, 0, 24.2) }); G.ball('brass', [27.4, ub - 1.6, 0], T > 1 ? 2.8 : 2.1, { st: 'iron', tone: (p) => (Math.abs(p[2]) > 0.7 && Math.abs(p[2]) < 1.5 && Math.abs(p[1] - ub + 1.2) < 0.5 ? { r: 'ink', s: 0 } : 0) });
    G.body(T > 1 ? 'gold' : 'brass', [c.ring([28 + [0, 2.2, 0.8][fire], ub - 4.6, 0], 2.6, 0.75, mmul(turn(0, [0, 46, 20][fire], 0), AX))], { st: 'iron' }); G.box('brass', 26, 27.4, 5.8, T > 1 ? 9.2 : 7.4, 0.5, { st: 'iron', e: 0.2 });
    for (const s of SIDE) for (let i = 0; i < 4; i++) { const f = -1.2 + i * 2.1; G.body('crimson', [c.bar([f, 2.2, s * 2.9], [f, 4.8, s * 2.9], 0.85)], { k: 0, tone: (p) => (p[1] < 2.6 ? { r: 'brass', d: 1 } : 0) }); }
    if (T) { G.box('$a', 9, 22, dub[0][1] + 1, dub[0][1] + 2.5, 2.6, { e: 0.7, tone: (p) => (Math.abs(p[2]) < 1.5 && mod(p[0] - 10, 2.6) < 1.3 ? { r: 'ink', s: 1 } : p[0] > 21 || p[0] < 10 ? { r: '$b' } : 0) }); G.rope('leather', [[-13, 5, 0.6], [-9.6, 5.6, 0.2], [-6, 5.8, -0.4]], 1.3, { st: 'glove' }); for (let i = 0; i < 4; i++) G.body('crimson', [c.bar([-12.4 + i * 2, 5.2, -1.6], [-12.4 + i * 2, 5.4, 1.6], 0.95)], { k: 0, tone: (p) => (p[2] > 0.9 ? { r: 'brass', d: 1 } : 0) }); G.scope(-2, 5.4, 9.8, 1.3); }
    if (T > 1) { for (const s of SIDE) { G.lamp(8.4, 23.4, 4, s * 3.5, 0.6); G.slab('gold', [[-3, 1.6], [3, 2.8], [9.6, 0.4], [3, -0.6], [-3, -1.6]], 0.4, { u: 2.6, r: s * 3, st: 'iron', e: 0.2, tone: (p) => (mod(p[0] + p[1], 2.4) < 0.7 ? -2 : 0) }); G.fin('gold', 26, 6.4, s * 3, 7, 1.5, s, { st: 'iron', lift: 36, out: 38 }); G.fin('gold', 26, 4.4, s * 3.4, 6, 1.3, s, { st: 'iron', lift: 10, out: 44 }); } }
    G.fist(15.4 + p0, ub - 2.7, -0.4, -1, false, [-7, -2, 3.2]);
  },
  /** Last Word: six barrels, one drum, no arguments. */
  minigun(G) {
    const { c, T, fire } = G, U = 2.6, n = T > 1 ? 8 : 6, R = T > 1 ? 3.9 : 3.2, a0 = (fire * TAU) / n / 3 + 0.2;
    G.grip(); G.guard(1); G.box('gun', -4, 4.4, -1, 5.6, 2.2, { st: 'iron', e: 0.9, tone: deco([-3.2, -1, 1.4, 4, { r: '$b' }]) });
    if (T > 1) G.glow('$glow', [c.lathe([0, U, 0], [[14, 1.7], [36, 1.5]], AX)], { tone: ribs(2.4, 0.9, 1, 0, fire * 0.8) }); else G.tube('char', 14, 34, U, 1.3, { st: 'black' });
    for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU, u = U + Math.sin(a) * R, r = Math.cos(a) * R; G.tube('gun', 13, 38, u, 1.2, { r, tone: (p) => (p[0] > 36.6 ? { r: 'steel', d: 1 } : 0) }); G.ball(fire ? '$glow' : 'ink', [38, u, r], 0.75, fire ? { st: 'glow', ao: 0 } : { st: 'black', rim: 0 }); }
    for (const f of [21, 28.6, 35]) G.turned(f > 30 ? '$b' : 'steel', [[f, R + 0.9], [f + 0.4, R + 1.5], [f + 1.3, R + 1.5], [f + 1.7, R + 0.9]], U, { tone: (p) => (mod(Math.atan2(p[1] - U, p[2]) - a0, TAU / 6) < 0.3 ? -2 : 0) });
    G.turned('$a', [[2.4, 3.6], [3.6, 5.6], [11, 6], [13.4, 5.2], [15.4, 4.2]], U, { st: 'paint', tone: (p) => { const s = mod(Math.atan2(p[1] - U, p[2]) + 0.2, TAU / 9); return p[0] > 13.2 ? { r: '$b' } : p[0] > 5 && p[0] < 11 && s < 0.26 ? (fire && T ? { r: '$glow', s: 5 } : { r: 'ink', s: 1 }) : Math.abs(p[0] - 4.2) < 0.4 ? -2 : 0; } });
    const dr = T ? 5.6 : 4.8; for (const s of T > 1 ? SIDE : [1]) { G.body('$b', [c.lathe([5.4, U - 5.4, s * (T > 1 ? 4.4 : 0)], [[-3, dr * 0.9], [-2.4, dr], [2.4, dr], [3, dr * 0.9]], AR)], { tone: (p) => { const d = Math.hypot(p[0] - 5.4, p[1] - U + 5.4), g = mod(Math.atan2(p[1] - U + 5.4, p[0] - 5.4) + fire * 0.3, TAU / 8); return d < 1.5 ? { r: 'brass', d: 1 } : d < dr - 1.4 ? (g < 0.28 ? -2 : { r: 'gun' }) : g < 0.3 ? -1 : 0; } }); }
    for (let i = 0; i < 6; i++) { const t = i / 5, f = 7 - t * 1.4 + fire * 0.2, u = lerp(U - 2, U + 4.6, t), r = 5.4 + Math.sin(t * 3) * 1.6; G.body('brass', [c.bar([f - 1.6, u, r], [f + 1.4, u, r], 0.75)], { st: 'iron', k: 0, tone: (p) => (p[0] > f + 0.8 ? { r: 'copper' } : 0) }); }
    G.rope('gun', [[3.6, U + 5, 0], [4, U + 8.6, 0], [11, U + 8.6, 0], [11.6, U + 5, 0]], [1, 1, 1, 1], { st: 'iron' }); G.tube('char', 4.8, 10.4, U + 8.6, 1.35, { st: 'black', tone: ribs(1.5, 0.5, -1) });
    if (T) { for (const s of SIDE) { G.slab('$a', [[13, 2.4], [24, 3.2], [30, 1], [30, -1], [13, -2.4]], 0.6, { u: U + 1, r: s * (R + 2.4), e: 0.3, tone: (p) => (mod(p[0] - 14, 3.2) < 1.5 && Math.abs(p[1] - U - 1) < 1.1 && p[0] > 14 && p[0] < 28 ? { r: 'ink', s: 1 } : p[0] > 28.4 ? { r: '$b' } : 0) }); G.lamp(4.6, 11, U + 4.4, s * 4.4, 0.6); } G.box('gun', 12, 16, U + 5, U + 7.4, 1.4, { st: 'iron' }); G.glow('$glow', [c.ball([16.2, U + 6.2, 0], 0.9)]); }
    if (T > 1) { for (const s of SIDE) { G.fin('gold', 8, U + 4, s * 4.6, 12, 1.9, s, { st: 'iron', lift: 34, out: 24 }); G.fin('$b', 8, U + 2, s * 5.4, 10, 1.7, s, { lift: 14, out: 32 }); G.fin('gold', 9, U, s * 5.6, 8, 1.5, s, { st: 'iron', lift: -6, out: 38 }); } G.ring('gold', 16.6, U, 5, 0.9); G.ring('gold', 37.4, U, R + 0.9, 0.7); }
    G.fist(7.6, U + 8.4, 0, -1, false, [-7.4, -2.6, 3.6]);
  },
  /** Big Hello: a shoulder tube whose warhead is an enormous white glove. It waves. */
  rocket(G) {
    const { c, T, fire } = G, U = 5.4, off = [0, 99, -5.5][fire], z = T > 1 ? 1.16 : 1;
    G.grip(); G.guard(1); G.slab('char', [[-9, 2], [-4, 2], [-5, -2.4], [-9.4, -1.6]], 1.4, { st: 'black' });
    G.turned('$a', [[-15, 3.4], [-14, 4], [17, 4], [18, 4.9], [20.4, 5.3], [21, 4.6]], U, { st: 'paint', tone: (p) => (p[0] > 17.8 ? { r: '$b' } : p[0] > 8.6 && p[0] < 10.2 ? { r: '$b' } : p[0] > 6.6 && p[0] < 7.6 ? { r: 'snow', s: 5 } : p[0] < -12.8 ? { r: 'gun' } : Math.abs(p[0] + 2) < 0.35 || Math.abs(p[0] - 14) < 0.35 ? -2 : stencil(PALM, -9.4, U + 3, WHITE, 1.2)(p)) });
    G.turned('gun', [[-21, 5], [-20, 4.6], [-16.4, 2.8], [-14.4, 3.8]], U, { tone: ribs(1.8, 0.6, -1) }); G.glow(fire ? '$glow' : 'fire', [c.ball([-19.6, U, 0], fire ? 3.2 : 2)], { d: fire ? 0 : -3 });
    if (off < 50) { const F = (f, u, r) => [off + 20.5 + f * z, U + u * z, r * z]; G.turned('$b', [[18 + off, 2.6], [22.4 + off, 3.4 * z], [23.6 + off, 3.1 * z]], U, { st: 'paint', tone: ribs(1.6, 0.5, -1) }); const P = [c.egg(F(6, 0, 0), [4 * z, 2.7 * z, 4 * z])]; [-1.5, -0.5, 0.5, 1.5].forEach((q) => P.push(c.bar(F(7.6, 0.2, q * 2), F(12.2 - Math.abs(q) * 1.2, 0.8, q * 2.72), 1.35 * z, 1.2 * z))); P.push(c.bar(F(4.6, 1.2, -3), F(7.6, 2.6, -6.4), 1.4 * z, 1.15 * z)); G.body('snow', P, { k: 0.5, st: 'glove', tone: (p) => (p[0] < off + 24.6 && p[0] > off + 23.4 ? -1 : 0) }); for (const q of [-1.6, 0, 1.6]) G.dot(F(5.4, 2.7, q), [[0, 0, 'snow', 2], [1, 0, 'snow', 2]], 3); if (T > 1) G.glow('$glow', [c.ring(F(2.4, 0, 0), 4.4, 0.6, AX)]); }
    G.box('gun', 2, 10, U + 2, U + 6, 1.7, { r: -4.6, st: 'iron', e: 0.7, tone: deco([3, 5, -9, 99, { r: '$b' }]) }); G.glow('$glow', [c.box([10, U + 4.2, -4.6], [0.5, 1.2, 1.1], 0.3)]);
    if (T) for (const s of T > 1 ? SIDE : [0]) { const r = s * 3.4, u = U + (s ? 5 : 6.2); G.box('$b', -5, 9, u - 2.2, u + 2.2, s ? 2 : 3.4, { r, e: 1, tone: deco([-4, -3, -9, 99, -2], [7.4, 9.4, -9, 99, { r: 'gun' }], [0, 1, -9, 99, -2]) }); for (const q of s ? [0] : [-1.6, 1.6]) if (fire !== 1) G.body('crimson', [c.lathe([9 + (fire ? -1 : 0), u, r + q], [[0, 1.3], [1.6, 1.3], [4.2, 0.2]], AX)], { tone: (p) => (p[0] < 10.4 ? { r: 'snow' } : 0) }); }
    if (T) for (const s of SIDE) { G.lamp(-11, 5, U, s * 3.95, 0.6); G.fin('$b', -12, U + 1.8, s * 3, 8, 1.9, s, { lift: 26, out: 30 }); }
    if (T > 1) { for (const s of SIDE) { G.fin('gold', -10, U + 3.2, s * 2.6, 11, 1.8, s, { st: 'iron', lift: 40, out: 18 }); G.fin('gold', -11, U - 1, s * 3.6, 7, 1.6, s, { st: 'iron', lift: -6, out: 40 }); } G.ring('gold', 15.6, U, 4.5, 0.8); G.ring('gold', -13.4, U, 4.4, 0.8); G.glow('$glow', [c.ring([12.4, U, 0], 4.2, 0.6, AX)]); }
    G.fist(11.4, U - 4.4, -0.4, -1, true, [-6.6, -2.4, 3.4]);
  },
  /** Nail Biter: a pneumatic nailer that has grown a set of teeth and two wide eyes. */
  nailgun(G) {
    const { c, T, fire } = G, U = 3.4, op = [12, 26, 18][fire];
    G.grip('$b'); G.guard(1); G.rope('crimson', [[-2.6, 4.4, 0], [-7, 5.4, 1], [-9.4, 1.4, 2], [-7.4, -4.6, 1.4], [-3, -5, 0.4]], 0.85, { st: 'glove', tone: ribs(1.5, 0.6, -1, 1) });
    for (const f of T ? [4.6, 9.6] : [6.4]) G.body('brass', [c.lathe([f, -4.2, 0], [[-1.7, 3.6], [-1.2, 4.3], [1.2, 4.3], [1.7, 3.6]], AR)], { st: 'iron', tone: (p) => { const d = Math.hypot(p[0] - f, p[1] + 4.2), g = mod(Math.atan2(p[1] + 4.2, p[0] - f) + fire * 0.25, TAU / 12); return d < 1.2 ? { r: 'gun', d: 1 } : g < 0.24 ? -3 : g > 0.42 ? 1 : 0; } });
    G.box('$a', -4.4, 12, -0.4, 7.8, 3.3, { e: 1.9, tone: plus(deco([-3.4, -2.4, -9, 99, -2], [8.6, 9.6, -9, 99, -2], [-1.6, 7.8, 1, 2.4, { r: '$b' }]), (p) => (Math.abs(p[2]) > 2.4 && p[1] > 3.6 && p[1] < 5.6 && p[0] > -1.4 && p[0] < 4 && mod(p[0], 1.8) < 0.9 ? { r: 'ink', s: 1 } : 0)) });
    for (const s of SIDE) { G.ball('snow', [10, 8, s * 2.4], 2.6, { st: 'bone' }); G.ball('ink', [11.6, 8.6, s * 2.5], 1.5, { st: 'black', rim: 0 }); G.dot([12.4, 9.9, s * 2.5 - 0.4], [[0, 0, 'snow', 6]], 3); G.body('$a', [c.bar([8.6, 10.4 + (fire ? 0.7 : 0), s * 0.8], [9.6, 10.6 + (fire ? 1 : 0), s * 4.4], 0.8)], { d: -1 }); }
    const jaw = (sg, R) => { const m = turn(0, sg * op, 0), o = [11, U + sg * 0.5, 0], F = (f, u, r) => V.add(o, [m[0][0] * f + m[1][0] * u, m[0][1] * f + m[1][1] * u, r]); G.body(R, [c.box(F(4, sg * 1.2, 0), [4.8, 1.25, 2.9], 1, m)], { tone: (p) => (p[0] > 18 ? 1 : 0) }); for (const s of SIDE) for (let i = 0; i < 4; i++) G.body('bone', [c.bar(F(1.6 + i * 1.95, sg * 0.4, s * 2.3), F(1.9 + i * 1.95, -sg * 1.2, s * 2.2), 0.8, 0.15)], { st: 'bone', k: 0 }); for (const r of [-1.1, 1.1]) G.body('bone', [c.bar(F(8.4, sg * 0.4, r), F(8.6, -sg * 1.3, r), 0.85, 0.15)], { st: 'bone', k: 0 }); };
    if (T > 1) G.glow('$glow', [c.egg([14, U, 0], [3.4, 1.4, 2])]); else G.egg('crimson', [14, U, 0], [3.6, 1.1, 1.9], { st: 'glove', d: -1 }); jaw(-1, '$b'); jaw(1, '$a');
    if (fire !== 1) G.body('steel', [c.bar([14, U, 0], [20.4, U, 0], 0.7, 0.5), c.bar([14.2, U, 0], [14.8, U, 0], 1.5)], { st: 'iron', k: 0, d: 1 });
    G.turned('steel', [[-8.4, 1], [-7.6, 1.9], [-4.4, 2.1], [-3.6, 1.6]], 4.6, { tone: ribs(1.5, 0.5, -2) });
    if (T) { for (let i = 0; i < 5; i++) for (const s of T > 1 ? [-1, 0, 1] : [0]) { const f = -3 + i * 2.6, l = 5 - Math.abs(i - 2) * 0.7 - Math.abs(s) * 1.6; G.body(T > 1 ? 'gold' : 'steel', [c.bar([f, 7, s * 1.8], [f - 1.7, 7 + l, s * 3.4], 0.75, 0.3), c.ball([f - 1.8, 7.2 + l, s * 3.5], 0.95)], { st: 'iron', k: 0 }); if (T > 1) G.glow('$glow', [c.ball([f - 1.8, 7.5 + l, s * 3.5], 0.75)]); } for (const s of SIDE) G.lamp(-1.4, 7.6, 1.7, s * 3.25, 0.5); }
    G.fist(8.4, T ? 0 : -0.4, -2.4, -1, false, [-7, -2.4, 2.4]);
  },
  /** Arc Buddy: a round little welding engine with a smiling dial and a captive spark. */
  welder(G) {
    const { c, T, fire } = G, U = 3.2, P = 3.9, tip = 25;
    G.grip(); G.guard(1.4); G.turned('copper', [[-10.4, 1.4], [-9.6, 2.6], [-3.4, 2.6], [-2.4, 1.6]], -0.2 + U, { tone: ribs(2, 0.6, -2) });
    G.rope('char', [[-8, U + 2, 0], [-9, U + 6.6, 1.6], [-3, U + 8, 3.2], [2.6, U + 4.4, 3.8]], 0.95, { st: 'glove', tone: ribs(1.6, 0.5, -1) }); if (T) G.rope('crimson', [[-8, U + 1.6, -1], [-10, U + 5, -2.6], [-3.4, U + 6.6, -4], [2.6, U + 3, -4]], 0.95, { st: 'glove', tone: ribs(1.6, 0.5, -1) });
    G.turned('$a', [[-3.4, 2.8], [-2, 4.6], [5.6, 5], [8.6, 4.2], [10, 2.8]], U, { st: 'paint', tone: (p) => { const s = mod(Math.atan2(p[1] - U, p[2]), TAU / 10); return p[0] > 7.4 ? { r: '$b' } : p[0] < -1.6 ? { r: 'gun' } : Math.abs(p[0] - 5.8) < 0.35 ? -2 : p[1] < U + 1 && p[0] > 0 && p[0] < 5 && s < 0.24 ? { r: 'ink', s: 1 } : 0; } });
    G.body('brass', [c.lathe([1.8, U + 4.4, 0], [[-1, 3.6], [0.6, 3.6], [0.9, 3.2]])], { st: 'iron' }); G.body('cream', [c.lathe([1.8, U + 5.1, 0], [[-0.2, 2.9], [0.4, 2.8]])], { st: 'bone', d: 1 });
    G.dot([1.8, U + 5.7, 0], [[-2, -1, 'ink', 0], [1, -1, 'ink', 0], [-2, 1, 'crimson', 3], [-1, 1, 'crimson', 3], [0, 1, 'crimson', 3], [1, 1, 'crimson', 3]], 5);
    const arms = T > 1 ? [[P, 0], [-P, 0], [0, P * 0.95], [0, -P * 0.8]] : T ? [[P, -0.6], [-P, -0.6], [0, P]] : [[P, 0], [-P, 0]];
    for (const [r, u] of arms) { const pt = (t, k) => [lerp(8, tip, t), U + u * k, r * k]; G.rope('copper', [pt(0, 0.75), pt(0.3, 1.05), pt(0.72, 1.1), pt(1, 0.5)], [1.4, 1.2, 1.1, 0.8], { st: 'iron' }); for (let i = 0; i < 4; i++) G.body(i & 1 ? '$b' : 'snow', [c.lathe(pt(0.2 + i * 0.15, 1.07), [[-0.75, 1.7], [0, 2.1], [0.75, 1.7]], AX)]); G.glow('$glow', [c.ball(pt(1.01, 0.46), 1.15)]); }
    const R = [2.1, 3.4, 2.7][fire] + T * 0.3; G.glow('$glow', [c.ball([tip - 3.6, U, 0], R)], { tone: (p, q) => (q.nz > 0.75 ? { s: 6 } : 0) }); for (let i = 0; i < (fire ? 5 : 3); i++) { const a = i * 2.3 + fire, l = R + 2 + (i % 2); G.glow('$glow', c.rope([[tip - 3.6, U, 0], [tip - 3.6 + Math.cos(a) * l * 0.5, U + Math.sin(a) * l * 0.6 + 0.7, Math.sin(a * 1.7) * l * 0.5], [tip - 3 + Math.cos(a) * l, U + Math.sin(a) * l, Math.sin(a * 1.7) * l]], [0.55, 0.5, 0.35]), { d: 1 }); }
    if (T) for (const s of SIDE) { G.lamp(-1, 5, U + 1.4, s * 4.75, 0.6); G.body('$b', [c.lathe([1, U - 5.2, s * 2.3], [[-4.6, 1], [-3.6, 2], [3.4, 2], [4.6, 1]], AX)], { tone: deco([-1.4, 0, -99, 99, { r: 'snow' }]) }); }
    if (T > 1) { G.ring('gold', tip - 7.4, U, 5.4, 0.85); G.ring('gold', 11, U, 4.4, 1); G.glow('$glow', [c.ring([tip - 3.6, U, 0], 5.6, 0.45, turn(20, 30, 0))]); for (const s of SIDE) { G.fin('gold', 0, U + 3, s * 4, 9, 1.8, s, { st: 'iron', lift: 38, out: 28 }); G.fin('$b', 0, U + 1, s * 4.6, 7.4, 1.5, s, { lift: 12, out: 36 }); } }
    G.fist(8.8, U - 4, -0.8, -1, true, [-6.6, -2.2, 3.2]);
  },
  /** Ripsaw: a two-stroke engine with a dinner plate of teeth on the end. */
  sawgun(G) {
    const { c, T, fire } = G, U = 3, R = [8, 9, 10][T], F = 21, sp = [0, 14, 7][fire];
    G.grip('$b'); G.guard(1.2); G.rope('gun', [[-3, 5, 0], [-7.6, 6, 0], [-9, 2, 0], [-7, -3.6, 0], [-3, -5, 0]], 1.15, { st: 'iron' }); G.tube('char', -7.4, -3, 5.6, 1.5, { st: 'black', tone: ribs(1.5, 0.5, -1) });
    const blade = (u, r, d) => { const n = 14, P = []; for (let i = 0; i < n; i++) { const a = ((i / n) * 360 + d) * rad, b = (((i + 0.62) / n) * 360 + d) * rad; P.push([Math.cos(a) * r, Math.sin(a) * r], [Math.cos(b) * (r - 2), Math.sin(b) * (r - 2)]); } G.slab('steel', P, 0.6, { f: F, u, m: AR, e: 0.2, st: 'iron', tone: (p) => { const q = Math.hypot(p[0] - F, p[2]), g = mod(Math.atan2(p[2], p[0] - F) - d * rad, TAU / 5); return q > r - 2.1 ? (T > 1 ? { r: '$glow', s: 5 } : 1) : q > 2.6 && q < r - 3.4 && g < 0.5 && g > 0.16 ? { r: 'ink', s: 1 } : q < r - 2.6 && q > r - 3.2 ? -1 : 0; } }); };
    if (T) blade(U - 1.6, R - 1.2, -sp * 1.3 + 9); blade(U + 1, R, sp); G.body('brass', [c.lathe([F, U + 2, 0], [[-0.6, 2.6], [0.6, 2.4], [1.4, 1.2]])], { st: 'iron', tone: (p) => (mod(Math.atan2(p[2], p[0] - F) - sp * rad, TAU / 6) < 0.34 ? -2 : 0) });
    for (const s of SIDE) G.slab('gun', [[8, 1.3], [16, 1.5], [F + 1.4, 0.9], [F + 1.4, -0.9], [8, -1.3]], 0.9, { u: U + (s > 0 ? 3.6 : -3.4), r: s * 0.2, st: 'iron', e: 0.4, tone: ribs(4, 0.7, -2, 0, 1) });
    { const P = []; for (let i = 0; i <= 10; i++) { const a = (90 + i * 18) * rad; P.push([Math.cos(a) * (R + 1.2), Math.sin(a) * (R + 1.2)]); } G.slab('$a', P, 0.75, { f: F - 3.6, u: U + 3.2, m: AR, e: 0.4, tone: (p) => { const q = Math.hypot(p[0] - F + 3.6, p[2]); return q > R - 0.4 ? { r: '$b' } : q > R - 1.4 ? -2 : mod(Math.atan2(p[2], p[0] - F + 3.6), 0.6) < 0.16 ? -1 : 0; } }); }
    G.box('$a', -4.4, 9.4, -0.6, 6, 3.1, { e: 1.4, tone: plus(deco([-3, -2, -9, 99, -2], [-1.4, 6.4, 0.6, 1.8, { r: '$b' }]), stencil(['#.#.#.#', '#######', '.#####.'], -0.6, 5, { '#': { r: 'snow', s: 5 } })) });
    for (let i = 0; i < 3; i++) G.box('steel', 0.4 + i * 2.7, 2.4 + i * 2.7, 5.6, 9.4 + (fire === 1 && i === 1 ? 1 : fire === 2 && i !== 1 ? 0.8 : 0), 2, { st: 'iron', e: 0.5, tone: ribs(1.3, 0.55, -2, 1) }); G.box('$b', -0.6, 8.6, 9, 10.6, 1.5, { e: 0.6 });
    for (const s of T ? SIDE : [1]) { G.rope('brass', [[7, 5, s * 3.2], [4, 5.4, s * 4.8], [-3, 6.2, s * 5], [-8, 7.6, s * 5.4]], [1.1, 1.2, 1.3, 1.6], { st: 'iron', tone: ribs(2.6, 0.6, -2) }); if (T || fire) G.glow(T > 1 ? '$glow' : 'fire', c.rope([[-8.4, 7.8, s * 5.4], [-10.4 - fire * 1.4, 8.6, s * 5.6]], [1.3, 0.4])); }
    if (T) for (const s of SIDE) G.lamp(-1, 6, 3.4, s * 3.1, 0.5); if (T > 1) { G.ring('gold', 9.6, U, 3.6, 0.9); for (const s of SIDE) { G.fin('gold', 1, 8, s * 1.8, 10, 1.9, s, { st: 'iron', lift: 36, out: 24 }); G.fin('$b', 0, 6, s * 2.6, 8, 1.5, s, { lift: 12, out: 36 }); G.rope('bone', [[10, 5, s * 3], [13, 6.4, s * 5.4], [17, 7.4, s * 5]], [1.3, 1, 0.2], { st: 'bone' }); } }
    G.fist(8, T ? -1.4 : -1, -1.4, -1, false, [-6.8, -2.4, 3]);
  },
  /** Sun Jar: somebody caught a small sun, and put a lid on it. */
  plasma(G) {
    const { c, T, fire } = G, U = 2.6, claws = T > 1 ? 4 : 3, jar = (f, u, R) => {
      const pulse = [0, 0.12, 0.05][fire]; G.body('brass', [c.lathe([f, u - R * 0.8, 0], [[-1.4, R * 0.66], [-0.4, R * 0.8], [0.6, R * 0.66]])], { st: 'iron', tone: ribs(1.4, 0.4, -2, 1) });
      G.body('glass', [c.ball([f, u, 0], R)], { st: 'iron', ghost: true, shade: 0, ao: 0, tone: (p, q) => { const e = q.nz + pulse, a = Math.atan2(q.ny, q.nx), ray = Math.sin(a * 7 + fire) * 0.05; return q.nx < -0.35 && q.ny < -0.45 && q.nz < 0.72 ? { r: 'snow', s: 6 } : e > 0.94 + ray * 0.4 ? { r: '$glow', s: 6 } : e > 0.85 + ray ? { r: '$glow', s: 5 } : e > 0.74 + ray * 1.6 ? { r: '$glow', s: 3 } : e > 0.66 ? { r: 'glass', s: 1 } : { r: 'glass', s: q.nx > 0.3 ? 2 : 4 }; } });
      G.body('$b', [c.lathe([f, u + R * 0.84, 0], [[-0.8, R * 0.62], [0.8, R * 0.62], [1.4, R * 0.34]])], { tone: ribs(R * 0.4, 0.5, -1, 2) }); G.ball('brass', [f, u + R * 0.84 + 1.9, 0], 0.95, { st: 'iron' });
    };
    G.grip(); G.guard(1.4); G.turned('copper', [[-12, 1.8], [-11, 3], [-5, 3.4], [-4, 2.6]], U + 0.6, { tone: ribs(2.2, 0.7, -2) }); G.ball('brass', [-12, U + 0.6, 0], 1.6, { st: 'iron' });
    G.turned('$a', [[-4.6, 2.8], [-3.4, 3.9], [8, 4.1], [10.4, 3], [12, 2.6]], U, { st: 'paint', tone: (p) => (p[0] > 8.6 ? { r: '$b' } : p[0] < -3 ? { r: 'gun' } : p[1] < U + 0.6 && p[1] > U - 1 ? { r: 'ink', s: mod(p[0], 1.8) < 0.9 && fire ? 3 : 1 } : Math.abs(p[0] - 5.4) < 0.35 ? -2 : 0) });
    if (T) jar(-2.8, U + 5, 3.5); jar(T ? 5 : 2.6, U + (T > 1 ? 6 : 5.6), T > 1 ? 4.8 : 4.4); for (const s of SIDE) G.rope('copper', [[T ? 5 : 2, U + 3, s * 3.6], [10, U + 4.4, s * 3.8], [15, U + 2.4, s * 2.4]], 0.85, { st: 'iron' });
    G.turned('gun', [[11.6, 1.9], [17, 1.9], [18, 3.1], [19.4, 3.4]], U, { tone: ribs(1.9, 0.7, -2) }); for (let i = 0; i < claws; i++) { const a = 0.52 + (i / claws) * TAU, e = (k) => [U + Math.sin(a) * k, Math.cos(a) * k]; G.rope('$b', [[17.4, ...e(3)], [21.4, ...e(4.9)], [25.6, ...e(3.8)], [28, ...e(1.9)]], [1.3, 1.25, 1, 0.45]); }
    G.glow('$glow', [c.ball([22.4, U, 0], [2.2, 3.3, 2.7][fire])], { tone: (p, q) => (q.nz > 0.7 ? { s: 6 } : 0) });
    if (T) for (const s of SIDE) { G.lamp(-2, 7, U - 0.2, s * 3.95, 0.6); G.slab('$b', [[-4, 1.8], [3, 2.6], [3, -2.2], [-3, -1.6]], 0.6, { f: -7, u: U + 1, r: s * 3, e: 0.3 }); }
    if (T > 1) { const m = turn(20, 18, 24), m2 = turn(-30, -14, -52), O = [5, U + 6, 0]; G.body('gold', [c.ring(O, 6.6, 0.55, m)], { st: 'iron', d: 1 }); G.body('gold', [c.ring(O, 5.9, 0.5, m2)], { st: 'iron' }); G.ball('$b', V.add(O, V.mul(m[0], 6.6)), 1.3); G.glow('$glow', [c.ball(V.add(O, V.mul(m[2], -6.6)), 1.2)]); G.ring('gold', 13, U, 3, 0.8); for (const s of SIDE) { G.fin('gold', -6, U + 2.4, s * 3, 9, 1.8, s, { st: 'iron', lift: 30, out: 26 }); G.fin('gold', -7, U, s * 3.2, 7, 1.5, s, { st: 'iron', lift: 4, out: 36 }); } }
    G.fist(10.6, U - 4, -0.6, -1, true, [-6.6, -2.2, 3.4]);
  },
  /** Star Thrower: a neon rail with a throwing star on the end of it and a stack more behind. */
  shuriken(G) {
    const { c, T, fire } = G, U = 3, F = [15, 0, 8][fire], n = [4, 5, 6][T], R = [8.4, 9.6, 11][T];
    const star = (f, u, R, d, R0 = 'steel') => { const P = []; for (let i = 0; i < n; i++) { const a = ((i / n) * 360 + d) * rad, w = TAU / n; P.push([Math.cos(a) * R, Math.sin(a) * R], [Math.cos(a + w * 0.36) * R * 0.52, Math.sin(a + w * 0.36) * R * 0.52], [Math.cos(a + w * 0.66) * R * 0.4, Math.sin(a + w * 0.66) * R * 0.4]); } G.slab(R0, P, 0.65, { f, u, m: AR, e: 0.25, st: 'iron', d: 0, tone: (p) => { const x = p[0] - f, y = p[2], q = Math.hypot(x, y), g = mod(Math.atan2(y, x) - d * rad, TAU / n); return q < 1.2 ? { r: 'ink', s: 0 } : q < 2.2 ? { r: '$b' } : q > R * 0.74 ? { r: '$glow', s: 5 } : g < TAU / n / 3 ? 1 : -1; } }); };
    G.grip(); G.guard(1); G.slab('$a', [[-3, 4.4], [-10, 3.4], [-13, 1.4], [-13, -1.6], [-8, -0.4], [-3, 0]], 1.5, { e: 0.8, tone: deco([-12, -11, -9, 9, { r: '$b' }], [-6, -5.2, -9, 9, -2]) });
    G.slab('char', [[-4, -0.4], [-4, 4.6], [8, 5], [14, 3.8], [16, 2.4], [14, 1], [6, -0.6]], 2.2, { st: 'black', e: 0.8, tone: plus(deco([-3, 6, 0.8, 1.7, { r: '$a' }]), (p) => (p[0] > 7 && Math.abs(p[2]) > 1.6 && mod(p[0] - 7, 2.6) < 1.2 && p[1] > 1.4 && p[1] < 2.8 ? { r: '$glow', s: fire ? 6 : 4 } : 0)) });
    for (const s of SIDE) { G.slab('$a', [[4, 1.2], [18, 1.4], [25, 0.2], [18, -1.2], [4, -1.2]], 0.7, { u: U + 1, r: s * 3.3, e: 0.35, tone: (p) => (p[0] > 20 ? { r: '$b' } : p[1] > U + 1.7 ? 1 : 0) }); G.lamp(6, 21, U + 1, s * 4, 0.45); }
    G.body('gun', [c.lathe([0.6, U + 2, 0], [[-0.4, 5], [1, 5.2], [1.6, 4.6]])], { st: 'iron' }); for (let i = 0; i < 3 + T; i++) star(0.6, U + 4 + i * 1.5, 5.4 - (i > 2 ? 0.3 : 0), i * 11 + (fire === 1 ? 30 : 0), i & 1 ? 'gun' : 'steel'); G.body('$b', [c.lathe([0.6, U + 8.4 + T * 1.5, 0], [[-0.6, 1.9], [0.4, 1.7], [1.2, 0.7]])]);
    if (fire !== 1) star(F + (T > 1 ? 1 : 0), U + 3, R, fire * 24 + 12); if (T > 1 && fire !== 1) G.glow('$glow', [c.ring([F + 1, U + 3.4, 0], R * 0.62, 0.45)]);
    if (T) { G.scope(-9, -2, U + 5.4, 1.2); for (const s of SIDE) G.slab('$b', [[-3, 1], [2, 2.6], [7, 0.6], [2, -1], [-3, -1]], 0.5, { u: U - 0.6, r: s * 3, e: 0.3 }); } if (T > 1) for (const s of SIDE) { G.fin('gold', -4, U + 1.6, s * 2, 11, 1.7, s, { st: 'iron', lift: 24, out: 28 }); G.fin('$a', -4, U, s * 2.4, 8, 1.5, s, { lift: 4, out: 40 }); G.slab('gold', [[16, 1], [24, 1.6], [29, 0], [22, -1], [16, -1]], 0.5, { u: U + 1, r: s * 4.6, st: 'iron', e: 0.3 }); }
    G.fist(9.4, U - 3.6, -0.4, -1, false, [-7, -2.2, 3.4]);
  },
  /** Twin Whispers: one for each hand. */
  smg(G) {
    const { c, T, fire } = G;
    for (const s of SIDE) {
      const r = s * 5.8, k = (fire === 1 && s > 0) || (fire === 2 && s < 0), F = s > 0 ? 0 : 2.4, X = (f) => f + F, b = k ? -2.6 : 0;
      G.slab('$b', [[1.6, 1], [-1.6, 1], [-2.6, -6.4 - T * 2], [0.4, -6.8 - T * 2]], 1, { f: F, r, e: 0.4, tone: (p) => (p[1] < -5.4 - T * 2 ? { r: 'gun' } : mod(p[1], 1.8) < 0.6 ? -1 : 0) });
      G.slab('$a', [[-4.4, 0.6], [-4.4, 4.4], [-3, 5.6], [9.4, 5.6], [10.4, 4.2], [10.4, 1.4], [6, -0.2]], 1.9, { f: F, r, e: 0.8, tone: (p) => { const f = p[0] - F, z = Math.abs(p[2] - r); return z > 1.2 && f > 0.6 && f < 4.6 && p[1] > 3 && p[1] < 4.6 ? (k ? { r: 'ink', s: 0 } : { r: 'steel', d: 1 }) : Math.abs(f - 6.2) < 0.4 ? -2 : f > 7 && p[1] < 2.6 ? { r: 'gun' } : f < -3.4 ? { r: '$b' } : 0; } });
      G.box('gun', X(-3), X(8.6), 5.2, 6.4, 0.9, { r, st: 'iron', e: 0.3, tone: ribs(1.7, 0.7, -2) }); G.box('steel', X(1.4) + b, X(3) + b, 5.8, 8, 0.7, { r, st: 'iron', e: 0.3 });
      G.turned('char', [[X(9.6), 1.4], [X(10.6), 2.2], [X(20), 2.2], [X(20.8), 1.6]], 3.3, { r, st: 'black', tone: (p) => { const f = p[0] - F; return f > 18.4 && f < 19.4 ? { r: '$b' } : f > 11.4 && f < 17.8 && mod(f, 2.1) < 0.8 ? (T > 1 || k ? { r: '$glow', s: T > 1 ? 5 : 4 } : -2) : 0; } }); G.ball(k ? '$glow' : 'ink', [X(20.8), 3.3, r], 1.05, k ? { st: 'glow', ao: 0 } : { st: 'black', rim: 0 });
      G.rope('gun', [[X(-4), 3.4, r], [X(-9), 3.8, r], [X(-9.8), -0.4, r]], 0.7, { st: 'iron' }); G.lamp(X(-2.4), X(6), 1.5, r + s * 1.85, 0.5);
      if (T) { G.box('char', X(-1.6), X(2), 6.2, 9.6, 1.2, { r, st: 'black', e: 0.5 }); G.glow('$glow', [c.box([X(2), 8.2, r], [0.4, 0.9, 0.8], 0.3)]); G.slab('$b', [[4, 1], [8, 1], [7.4, -3.4], [5.2, -3.4]], 0.8, { f: F, r, e: 0.3 }); }
      if (T > 1) { G.fin('gold', X(-2), 4.6, r + s * 1.2, 9, 1.6, s, { st: 'iron', lift: 30, out: 20 }); G.fin('$a', X(-2), 3, r + s * 1.6, 7, 1.3, s, { lift: 10, out: 30 }); G.ring('gold', X(10.4), 3.3, 2.2, 0.7, { r }); G.slab('gold', [[9, 0.9], [17, 1.1], [22.4, 0], [17, -0.8], [9, -0.8]], 0.4, { f: F, u: 6, r, st: 'iron', e: 0.2 }); }
      G.fist(X(-0.1), -1.6, r, s, true, [-6.4, -2.2, 0.6]);
    }
  },
  /** Neon Edge: a long night-black hilt and a blade with the lights on. Its flat always turns to the eye. */
  katana(G) {
    const { c, T, fire } = G, S = [[0, 6], [-62, 30], [54, -4]][fire], f = turn(S[0], S[1], 0)[0], e = V.norm(c.S[2]), w = V.norm(V.cross(f, e)), m = [f, w, V.norm(V.cross(f, w))], P = (a, b, q = 0) => V.add(V.add(V.mul(f, a), V.mul(w, b)), V.mul(m[2], q)), cut = (R, pts, h, o) => G.body(R, [c.slab([0, 0, 0], pts, h, 0.2, m)], o), loc = (p) => [V.dot(p, f), V.dot(p, w)];
    const L = 44, W = [1.9, 2.3, 3][T], bow = (a) => -(((a - 9) / 35) ** 2) * 5, top = [], bot = []; for (let i = 0; i <= 9; i++) { const t = i / 9, a = lerp(8.6, L, t); top.push([a - (i === 9 ? 3.4 : 0), bow(a) - W * (i === 9 ? 0.7 : 1)]); bot.push([a, bow(a) + (i === 9 ? -W * 0.2 : W * (1 - t * 0.12))]); }
    cut('$glow', [...top.map(([a, b]) => [a, b - 0.2]), ...bot.map(([a, b]) => [a, b + 0.9]).reverse()], 0.35, { st: 'glow', ao: 0, shade: 0, ghost: true });
    cut('steel', [...top, ...bot.map(([a, b]) => [a, b - 0.5]).reverse()], 0.75, { st: 'iron', ao: 0, tone: (p) => { const [a, b] = loc(p), t = (b - bow(a)) / W, h = 0.1 + Math.sin(a * 0.9) * 0.22; return t > 0.62 ? { r: '$glow', s: 6 } : t > h ? { r: '$glow', s: T > 1 ? 5 : 4 } : T > 1 && t > h - 0.5 ? { r: '$glow', s: 2 } : t < -0.55 ? { r: 'gun', s: 3 } : T && mod(a, 6) < 1 && t < -0.1 ? { r: '$b', s: 5 } : { r: 'steel', s: a > L - 7 ? 6 : 5 }; } });
    G.body('$a', c.rope([P(-8.6, -0.4), P(0, 0), P(8, 0)], [1.45, 1.5, 1.55]), { st: 'glove', tone: (p) => { const [a, b] = loc(p), k = mod(a + Math.abs(b) * 1.1, 2.7); return k < 0.8 ? { r: '$b' } : k < 1.2 ? -2 : 0; } }); G.ball('gold', P(-9.2, -0.5), 1.7, { st: 'iron' });
    G.body(T ? 'gold' : 'brass', [c.lathe(P(8.4, 0), [[-0.7, 3.1 + T * 0.6], [0.7, 3.1 + T * 0.6]], [w, f, m[2]])], { st: 'iron', tone: (p) => { const q = V.sub(p, P(8.4, 0)); return mod(Math.atan2(V.dot(q, w), V.dot(q, m[2])), TAU / 6) < 0.3 ? -2 : 0; } }); G.body('gold', c.rope([P(9, 0), P(11, bow(11))], [1.7, 1.5]), { st: 'iron' });
    if (T) { const sw = fire ? 2 : 0; G.rope('$b', [P(-9.6, 0), P(-12, 1.6 + sw), P(-15, 1.2 - sw), P(-17.6, 2.8)], [0.8, 0.7, 0.8, 0.3], { st: 'glove' }); G.rope('$b', [P(-9.6, 0), P(-11.6, 3 + sw), P(-13.4, 4.4)], [0.8, 0.7, 0.3], { st: 'glove' }); }
    if (T > 1) { for (const [a, l] of [[13, 6], [17.4, 5]]) cut('gold', [[a - 3.4, bow(a) - W + 0.4], [a + 1, bow(a) - W + 0.4], [a - l * 0.7, bow(a) - W - l * 0.7]], 0.5, { st: 'iron' }); G.glow('$glow', [c.ball(P(8.6, 0, 0.6), 1.7)]); for (const a of [20, 27, 34]) G.glow('$glow', [c.ball(P(a, bow(a) - W - 1.4), 0.7)]); }
    if (G.hands) for (const [a, s] of [[0, 1], [5, -1]]) { const p = P(a, 0), bk = V.add(p, [-4.2, -2.2, s * 2]); G.body('$d', c.rope([p, V.mix(p, bk, 0.5), bk], [1.5, 1.8, 2]), { k: 1, st: 'glove', d: -1, tone: (q) => (mod(q[0] * 0.8 + q[1], 2.6) < 0.6 ? -1 : 0) }); G.body('$c', [c.egg(p, [2.6, 3, 3.1], m)], { st: 'glove', tone: (q) => (mod(loc(q)[0] - a + 0.2, 1.45) < 0.4 ? -2 : 0) }); }
  },
  /** Dragon Breath: not decorated like a dragon. Is one, mostly. */
  dragonlauncher(G) {
    const { c, T, fire } = G, U = 4.2, op = [16, 38, 26][fire], scale = (p) => { const k = Math.floor(p[0] / 1.9), a = mod(Math.atan2(p[1] - U, p[2]) + (k & 1) * 0.22, 0.44), g = mod(p[0], 1.9); return p[1] < U - 1.9 ? { r: '$b', d: g < 0.6 ? -1 : 0 } : g < 0.5 ? -1 : a < 0.12 ? -1 : g > 1.3 ? 1 : 0; };
    G.grip('$b'); G.guard(1.2); G.rope('$a', [[-9, U, 0], [-13, U - 0.4, 1], [-16.4, U + 2, 1.6], [-16, U + 6, 0.6], [-13.4, U + 7, 0]], [3.2, 2.6, 2, 1.5, 0.8], { k: 0.8, tone: scale }); G.glow(T ? '$glow' : 'fire', [c.bar([-13.4, U + 7, 0], [-11, U + 9.6, -0.6], 1.6, 0.3), c.bar([-13.4, U + 7, 0], [-14.4, U + 10.4, 0.4], 1.3, 0.2)]);
    G.body('$a', [c.egg([-3, U, 0], [8, 4.2, 4.1]), c.egg([6, U + 0.2, 0], [8, 4.3, 4.2]), c.bar([10, U + 0.4, 0], [15, U + 1.2, 0], 3.7, 3.4)], { k: 1.6, tone: scale }); for (const f of [-5, 7.6]) G.ring('brass', f, U, 3.9, 0.8);
    const H = [16, U + 1.4, 0], A = (f, u, r) => V.add(H, [f, u, r]), mu = turn(0, op * 0.45, 0), ml = turn(0, -op * 0.7, 0), up = (f, u, r) => V.add(A(-1, 0.4, 0), [mu[0][0] * f + mu[1][0] * u, mu[0][1] * f + mu[1][1] * u, r]), lo = (f, u, r) => V.add(A(-1, -1.6, 0), [ml[0][0] * f + ml[1][0] * u, ml[0][1] * f + ml[1][1] * u, r]);
    G.glow('$glow', [c.ball(A(2.4, -0.6, 0), [1.9, 3, 2.5][fire]), ...(fire ? [c.bar(A(2, -0.6, 0), A(8, -0.8, 0), 2.2, 1)] : [])]); if (!fire) G.rope('crimson', [lo(2, 0.8, 0), lo(6, 1.2, 0), lo(9.6, 0.6, 0.4)], [1.1, 1, 0.5], { st: 'glove', d: 1 });
    G.body('$b', [c.egg(lo(3.6, -0.4, 0), [6, 1.5, 2.9], ml), c.ball(lo(8.4, -0.2, 0), 1.7)], { k: 1.2 });
    G.body('$a', [c.egg(up(0.6, 1.4, 0), [4.6, 3.2, 3.9], mu), c.egg(up(5.6, 0.8, 0), [5.4, 2, 2.9], mu), c.ball(up(9.6, 1.1, 0), 2.1), ...SIDE.map((s) => c.bar(up(0.8, 3.6, s * 2.7), up(4.4, 2.6, s * 2.1), 1.3, 0.9))], { k: 1.1, tone: (p) => (mod(p[0] * 0.7 + Math.abs(p[2]) * 0.6, 1.9) < 0.35 && p[0] < 20 ? -1 : 0) });
    for (const s of SIDE) {
      for (const [f, l] of [[9.6, 2.4], [7.4, 1.7], [5.2, 1.5]]) { const e = f > 9 ? 0.6 : 0; G.body('bone', [c.bar(up(f, -0.4, s * (2.1 - e)), up(f + 0.2, -0.6 - l, s * (2 - e)), 0.75, 0.12)], { st: 'bone', k: 0 }); } G.body('bone', [c.bar(lo(8, 0.6, s * 1.5), lo(8.4, 2.8, s * 1.5), 0.7, 0.12)], { st: 'bone', k: 0 });
      G.dot(up(2.6, 2.6, s * 3.4), [[0, 0, '$glow', 6], [1, 0, '$glow', 5], [0, 1, '$glow', 4], [-1, 0, 'ink', 0], [0, -1, 'ink', 0], [1, -1, 'ink', 0]], 2.2); G.dot(up(10.6, 2.2, s * 1), [[0, 0, 'ink', 1]], 2);
      G.rope('bone', [up(-1.4, 3, s * 2.2), up(-5, 5.4, s * 3.8), up(-9 - T, 6.6, s * 4 + s * T), up(-11 - T * 2, 9, s * 3.4)], [1.5, 1.3, 0.9, 0.2], { st: 'bone', tone: ribs(1.8, 0.5, -1) }); G.rope('gold', [up(9.6, 0.4, s * 2.2), up(9, -0.6, s * 5), up(4.6, 0.6, s * 7.2)], [0.65, 0.5, 0.35], { st: 'iron', d: 1 });
      G.fin('$b', 14, U + 2, s * 3.2, 7 + T, 2, s, { lift: 14, out: 52, tone: (p) => (mod(p[1] * 1.2, 1.7) < 0.5 ? -1 : 0) }); if (T) G.fin('$b', 13, U - 0.6, s * 3.2, 5.4, 1.5, s, { lift: -16, out: 48 }); if (T > 1) G.rope('bone', [up(-1, 1, s * 3.6), up(-4, 1.4, s * 6.2), up(-7, 3.4, s * 7)], [1.2, 0.9, 0.2], { st: 'bone' });
    }
    for (let i = 0; i < 5 + T; i++) G.slab(T > 1 ? '$glow' : '$b', [[1.7, 0], [-1.6, 0], [-2.6, [2.8, 3.8, 4.6][T] - Math.abs(i - 2) * 0.4]], 0.55, { f: 11.4 - i * 3.6, u: U + 3.7, e: 0.2, ...(T > 1 ? { st: 'glow', ao: 0 } : {}) });
    if (T > 1) for (const s of SIDE) { const bone = [[3, U + 3, s * 3.6], [-1, U + 9, s * 8.4], [-9, U + 12, s * 12]], low = [[-6, U + 3, s * 4], [-11, U + 4, s * 8], [-12, U + 8, s * 11], [-9, U + 12, s * 12]], on = (L, t) => { const k = t * (L.length - 1), i = Math.min(L.length - 2, Math.floor(k)); return V.mix(L[i], L[i + 1], k - i); }; c.cloth('$b', (a, b) => { const o = V.mix(on(bone, a), on(low, a), b); o[1] -= Math.sin(b * Math.PI) * 0.6; return o; }, 14, 8, { in: '$b', st: ST.paint, tone: (p) => (Math.abs(mod(p[0] * 3, 1) - 0.5) > 0.42 ? -2 : p[1] > 0.88 ? -1 : 0) }); G.rope('$a', bone, [1.3, 1.1, 0.5], { k: 0.6 }); }
    G.fist(8.6, U - 4.4, -0.4, -1, true, [-6.6, -2.2, 3.4]);
  },
  /** Quiet Word: a very long silencer with a pistol on the end. */
  pistol(G) {
    const { c, T, fire } = G, U = 3.8, b = -[0, 3.4, 1.4][fire];
    G.slab('$a', [[2, 1.4], [-2.2, 1.4], [-3.8, -6], [-3.4, -7], [0.4, -7]], 1.5, { e: 0.6, tone: (p) => (p[1] < -5.8 ? { r: 'gun' } : mod(p[1] + p[0], 1.7) < 0.5 ? -1 : 0) }); G.guard(1.4);
    G.slab('$a', [[-3.4, 0], [-3.4, 2.6], [11, 2.6], [11, 0.8], [7, 0]], 1.9, { e: 0.6, tone: deco([8, 10.4, -9, 2, { r: '$b' }]) }); G.box('gun', -4.6 + b, 11.4 + b, 2, 6.4, 2.05, { st: 'iron', e: 0.9, tone: (p) => { const f = p[0] - b; return f < -0.8 && f > -4 && mod(f, 1.3) < 0.6 ? -2 : f > 3 && f < 6.6 && p[1] > 4.4 ? (fire ? { r: 'ink', s: 0 } : { r: 'brass' }) : Math.abs(f - 9.4) < 0.4 ? -1 : 0; } });
    if (fire === 1) G.tube('brass', 7, 11.6, U + 0.2, 1.2); G.slab('gun', [[-4.4, 2.4], [-3.4, 4.6], [-5.6, 6.8], [-6.6, 5.6]], 0.8, { st: 'iron', f: fire ? -1 : 0, e: 0.3 });
    G.turned('char', [[11.2, 1.8], [12.2, 2.6], [26.6, 2.6], [27.6, 2]], U, { st: 'black', tone: (p) => ((p[0] > 13 && p[0] < 14.4) || (p[0] > 25 && p[0] < 26) ? { r: '$b' } : T > 1 && mod(p[0] * 0.9 + Math.atan2(p[1] - U, p[2]) * 1.1, 3.4) < 1.1 && p[0] > 14.8 && p[0] < 24.6 ? { r: '$glow', s: fire ? 6 : 4 } : p[0] > 15 && p[0] < 24.4 && mod(p[0], 2.4) < 0.7 ? -1 : 0) }); G.ball(fire ? '$glow' : 'ink', [27.6, U, 0], 1.25, fire ? { st: 'glow', ao: 0 } : { st: 'black', rim: 0 });
    G.box('steel', 9.4 + b, 10.4 + b, 6.2, 7.6, 0.5, { st: 'iron', e: 0.2 }); if (!T) for (const s of SIDE) { G.box('steel', -3.8 + b, -2.8 + b, 6, 7.8, 0.45, { r: s * 1.1, st: 'iron', e: 0.2 }); G.dot([-3.8 + b, 7.6, s * 1.1], [[0, 0, '$glow', 5]], 2); }
    if (T) { G.scope(-3.4, 7.6, 9.8, 1.5); G.box('gun', 4.4, 10, -1.8, 0.2, 1.2, { st: 'iron', e: 0.4 }); G.glow('$glow', [c.ball([10, -0.8, 0], 0.85)]); for (const s of SIDE) G.lamp(-2.6, 7, 1.5, s * 1.9, 0.45); G.slab('$b', [[-3.6, -5.8], [0.8, -5.8], [2, -9.4], [-2.6, -9.4]], 1.3, { e: 0.4, tone: ribs(1.6, 0.5, -1, 1) }); }
    if (T > 1) { for (const s of SIDE) { G.slab('gold', [[-4, 1.4], [3, 0.8], [12, 1.6], [19, 0], [12, -0.9], [-4, -0.8]], 0.4, { u: U + 0.8, r: s * 2.6, st: 'iron', e: 0.2, tone: (p) => (mod(p[0] + p[1] * 1.4, 2.6) < 0.7 ? -2 : 0) }); G.fin('gold', -2, 5, s * 1.8, 8, 1.4, s, { st: 'iron', lift: 32, out: 24 }); G.fin('$b', -2, 3.6, s * 2, 6, 1.2, s, { lift: 10, out: 34 }); } G.ring('gold', 12, U, 2.6, 0.75); G.ring('gold', 26.6, U, 2.5, 0.75); }
    G.fist(0.6, -3.6, -1.7, -1, true, [-6, -1.8, 3]);
  },
  /** Long Goodbye: old wood, a wide bow, and a bolt you see coming. */
  crossbow(G) {
    const { c, T, fire } = G, cock = fire === 0 ? 1 : fire === 1 ? 0 : 0.35, W = (14 + T) * (1 - cock * 0.05);
    G.slab('wood', [[-4, 5], [-13.4, 5.4], [-15, 4], [-15, -3.4], [-11.6, -3.6], [-6.4, 0], [6, -0.6], [16, 0.4], [18.4, 2], [18, 3.6], [6, 4.2]], 1.9, { st: 'wood', e: 0.9, tone: (p) => (p[0] < -13.4 ? { r: 'brass' } : noise(p[0] * 0.24, p[1] * 1.1, 5) > 0.62 ? -1 : noise(p[0] * 0.26, p[1], 11) > 0.72 ? 1 : 0) }); G.grip('wood', { st: 'wood' }); G.guard(1.2);
    G.box('steel', -2, 18.6, 3.8, 5, 1.25, { st: 'iron', e: 0.3, tone: (p) => (Math.abs(p[2]) < 0.5 ? -3 : mod(p[0], 5) < 0.5 ? -2 : 0) }); G.box('gun', -4, 0.4, 3.6, 7, 1.7, { st: 'iron', e: 0.7, tone: ribs(1.7, 0.6, -2) });
    G.box('$b', 13.4, 18.6, 0.6, 5.6, 2.7, { e: 0.8, tone: deco([15.4, 16.4, -9, 99, -2]) }); G.body('gun', [c.ring([20.6, 2.6, 0], 2.7, 0.7, AR)], { st: 'iron' });
    const tips = []; for (const s of SIDE) {
      const P = (t) => [17 - t * t * (6.4 + cock * 3.6) + Math.sin(t * Math.PI) * 1.8, 3.6 + Math.sin(t * 3) * 0.5, s * (1.6 + t * W)], N = [0, 0.2, 0.4, 0.6, 0.8, 1].map(P); tips.push(N[5]);
      G.body('$a', c.rope(N, [2, 1.9, 1.6, 1.3, 1, 0.8]), { k: 0.8, tone: (p) => (mod(Math.abs(p[2]) - 3, 3.6) < 0.8 ? { r: '$b' } : p[1] > 4.6 ? 1 : 0) }); G.rope('brass', [N[5], V.add(N[5], [2.6, 0.6, s * 0.4])], [1, 0.3], { st: 'iron' });
      if (T) { G.body('brass', [c.lathe(V.add(N[5], [-0.4, 0, 0]), [[-0.7, 2.1], [0.7, 2.1]])], { st: 'iron', tone: (p) => (Math.hypot(p[0] - N[5][0] + 0.4, p[2] - N[5][2]) < 0.9 ? { r: 'ink', s: 1 } : 0) }); G.rope(T > 1 ? 'gold' : '$b', [0, 0.3, 0.6, 0.86].map(P).map((q) => V.add(q, [-2.6, 1.6, 0])), [1.2, 1.2, 0.9, 0.5], { k: 0.6, st: T > 1 ? 'iron' : 'paint' }); }
      if (T > 1) for (let i = 0; i < 6; i++) { const q = P(0.2 + i * 0.16), l = 8.4 - Math.abs(i - 2) * 0.8; G.body(i & 1 ? '$b' : 'gold', [c.slab(q, [[0, -1.3], [l * 0.6, -1.2], [l, 0], [l * 0.6, 1.1], [0, 1.3]], 0.35, 0.2, mmul(turn(180 - s * (26 + i * 7), 0, 0), AR))], { st: i & 1 ? 'paint' : 'iron' }); }
    }
    const nock = [lerp(9.6, -0.6, cock), 5.4, 0]; for (const t of tips) G.rope('snow', [t, nock], 0.42, { st: 'bone', ao: 0, shade: 0, ghost: true });
    if (fire !== 1) { const o = fire === 2 ? -3 : 0; G.rope(T > 1 ? '$glow' : 'cream', [[-0.4, 5.9, 0], [20 + o, 5.9, 0]], 0.65, T > 1 ? { st: 'glow', ao: 0 } : { st: 'bone' }); G.body('steel', [c.lathe([20 + o, 5.9, 0], [[-0.6, 0.6], [0, 1.9], [4.6, 0.1]], AX)], { st: 'iron', d: 1 }); for (const [u, r] of [[1.7, 0], [-0.4, 1.7], [-0.4, -1.7]]) G.rope('$b', [[0.4, 5.9 + u * 0.4, r * 0.4], [3.6, 5.9 + u * 0.4, r * 0.4], [0.2, 5.9 + u, r]], [0.6, 0.4, 0.4]); }
    if (T) { G.scope(-7.6, 3, 10, 1.6); for (const s of SIDE) G.lamp(1, 12, 1.8, s * 1.9, 0.5); G.rope('leather', [[-8, -1, 0], [-7, -5, 1], [-10.4, -5, 0.6]], 1.2, { st: 'glove' }); } if (T > 1) { G.ball('gold', [18.6, 4, 0], 2.3, { st: 'iron' }); G.glow('$glow', [c.ball([19.4, 5, 0], 1.3)]); for (const s of SIDE) G.fin('gold', -8, 5, s * 1.6, 8, 1.6, s, { st: 'iron', lift: 30 }); }
    G.fist(10, -0.6, -0.4, -1, false, [-7, -2.4, 3.4]);
  },
  /** Kingfisher: slim, patient, and blue all the way to the beak. */
  sniper(G) {
    const { c, T, fire } = G, U = 3.8, b = -[0, 3.4, 1.6][fire], F1 = 40;
    G.slab('$a', [[-3, 5.4], [-8, 4.8], [-10, 6.4], [-15, 6.2], [-16.6, 4.6], [-16.6, -3], [-13, -3.6], [-11.4, -1.2], [-7, -0.4], [-3, 0]], 1.6, { e: 0.8, tone: (p) => (p[0] > -13.2 && p[0] < -8.6 && p[1] > 0.6 && p[1] < 2.8 ? { r: 'ink', s: 0 } : p[1] < -1.6 ? { r: '$b' } : p[1] > 5.2 ? { r: 'char', d: 1 } : 0) }); G.box('char', -18, -16.2, -3.2, 4.8, 1.75, { st: 'black', tone: ribs(1.7, 0.6, -1, 1) }); G.grip(); G.guard();
    G.slab('$a', [[-4, 0], [-4, 3], [22, 3.4], [23.6, 2.4], [22, 1], [8, -0.6]], 2, { e: 0.8, tone: (p) => (p[1] < 0.9 && p[0] > 6 ? { r: '$b' } : mod(p[0] - 10, 3.4) < 1.5 && p[0] > 10 && p[0] < 21 && Math.abs(p[2]) > 1.2 && p[1] > 1.4 && p[1] < 2.6 ? { r: 'ink', s: 1 } : 0) });
    G.box('gun', -4.4, 10.4, 2.4, 6, 1.75, { st: 'iron', e: 0.7, tone: deco([1.6, 5.6, 3.4, 5.4, fire ? { r: 'ink', s: 0 } : { r: 'brass' }], [-3.4, -2.6, -9, 99, -2], [8, 8.8, -9, 99, -2]) }); G.rope('steel', [[0.4 + b, 4.4, 1.6], [0.2 + b, 4, 3.8], [-0.8 + b, 2.6, 5]], [0.8, 0.7, 1.2], { st: 'iron' });
    G.box('gun', 3, 7, -4.6, 0.4, 1.2, { st: 'iron', e: 0.5, tone: ribs(1.7, 0.6, -1, 1) });
    if (T > 1) { for (const s of SIDE) G.slab('$a', [[10, 1.6], [36, 1.2], [F1 + 2, 0], [36, -1.2], [10, -1.6]], 0.75, { u: U + 0.4, r: s * 2, e: 0.3, tone: (p) => (p[0] > 37 ? { r: 'gold', d: 1 } : mod(p[0], 5.2) < 0.7 ? { r: 'gold' } : 0) }); G.glow('$glow', [c.lathe([0, U + 0.3, 0], [[10, 1], [F1 - 1, 0.8]], AX)], { tone: ribs(3.4, 1.2, 1, 0, fire * 1.1) }); } else { G.tube('gun', 10, F1 - 3, U + 0.3, 1.15, { tone: (p) => (mod(p[0], 4.4) < 0.6 ? -2 : p[0] > 14 && Math.abs(p[1] - U - 0.3) < 0.4 ? -1 : 0) }); G.brake(F1 - 4.4, F1 + 1.6, U + 0.3, 1.95, T ? '$b' : 'steel'); }
    G.scope(-4, 11, 10.4, T ? 2.3 : 1.9, T ? '$a' : 'char'); if (T) { G.turned('$a', [[10, 1.9], [11, 2.3], [24, 2.1], [25, 1.7]], U + 0.3, { st: 'paint', tone: (p) => (T < 2 && mod(p[0] - 12, 2.8) < 1.3 && p[0] > 12 && p[0] < 24 && p[1] > U + 0.4 ? { r: 'ink', s: 1 } : p[0] > 23.6 ? { r: '$b' } : 0) }); for (const s of SIDE) G.lamp(-3, 7, 1.6, s * 1.95, 0.45); }
    for (const s of SIDE) { G.rope('gun', [[20.6, 1.4, s * 1.2], [12, -1.6, s * 2.6]], [0.75, 0.6], { st: 'iron' }); G.ball('char', [11.6, -1.7, s * 2.7], 1, { st: 'black' }); }
    if (T > 1) { for (const s of SIDE) { for (let i = 0; i < 3; i++) G.fin(i & 1 ? '$b' : '$a', -7, 5.4 - i * 1.6, s * 1.4, 12 - i * 2, 1.6, s, { lift: 26 - i * 14, out: 20 + i * 8 }); G.fin('gold', 22, U + 1, s * 2.4, 8, 1.4, s, { st: 'iron', lift: 22, out: 26 }); } G.ring('gold', 25.4, U + 0.4, 2.6, 0.7); G.glow('$glow', [c.ring([F1 - 4, U + 0.4, 0], 2.9, 0.5, AX)]); }
    G.fist(15.4, -0.6, -0.4, -1, false, [-7, -2.2, 3.6]);
  },
  /** .50 Apology: the biggest rifle anyone will sell you, with a ribbon and a card on it to say sorry. */
  fifty(G) {
    const { c, T, fire } = G, U = 4.6, b = -[0, 5, 2.4][fire], F1 = 41, M = T ? '$b' : 'steel';
    G.slab('$a', [[-4, 7.4], [-9, 7], [-17, 6.8], [-18, 5.4], [-18, -3.4], [-14.4, -4], [-9.6, 0], [-4, -0.4]], 2.1, { e: 0.9, tone: (p) => (p[0] > -15.4 && p[0] < -9.6 && p[1] > 1.4 && p[1] < 3.8 ? { r: 'ink', s: 0 } : p[1] > 5.8 && p[0] < -9 ? { r: 'char', d: 1 } : Math.abs(p[0] + 6.6) < 0.4 ? -2 : 0) }); G.box('char', -20, -17.6, -4, 6.2, 2.3, { st: 'black', tone: ribs(1.8, 0.6, -1, 1) }); G.grip(); G.guard();
    G.slab('$a', [[-5, -0.6], [-5, 6.6], [-3, 8], [12, 8], [16.6, 6.6], [16.6, 0.6], [12, -0.8]], 2.7, { e: 0.9, tone: plus(deco([1, 7, 4, 6.6, fire ? { r: 'ink', s: 0 } : { r: 'brass' }], [-4, 12, 0.6, 1.6, { r: '$b' }], [8.8, 9.6, -9, 99, -2], [-3.2, -2.4, -9, 99, -2]), (p) => (p[0] > 10.4 && p[0] < 15.6 && mod(p[0] - 10.4, 1.9) < 0.9 && p[1] > 3 && p[1] < 6 && Math.abs(p[2]) > 1.8 ? { r: 'ink', s: 1 } : 0)) });
    G.rivets([[-4, 5.4, 2.7], [8, 3, 2.7], [8, 6.4, 2.7]]); G.box('steel', 1.4 + b, 3.4 + b, 5, 6.4, 4, { st: 'iron', e: 0.5 }); G.box('$b', 3, 10, -7.4, 0, 1.9, { e: 0.6, tone: (p) => (p[1] < -6 ? { r: 'gun' } : mod(p[1], 2.2) < 0.6 ? -1 : 0) });
    G.turned('gun', [[16, 2.6], [18, 2.7], [19, 2], [F1 - 6, 1.7]], U, { tone: (p) => (p[0] > 19 && mod(p[0], 3) < 0.7 ? -2 : 0) });
    G.slab(M, [[F1 - 7, -1.6], [F1 - 6, -2.6], [F1 - 1, -2.9], [F1 + 1.4, -1.7], [F1 + 1.4, 1.7], [F1 - 1, 2.9], [F1 - 6, 2.6], [F1 - 7, 1.6]], 2.3, { u: U, st: T ? 'paint' : 'iron', e: 0.5, m: AR, tone: (p) => (mod(p[0] - F1 + 6, 2.3) < 1.1 && p[0] < F1 - 0.4 && p[0] > F1 - 6 && (Math.abs(p[2]) > 1.5 || Math.abs(p[1] - U) > 1.4) ? (fire || T > 1 ? { r: '$glow', s: fire === 1 ? 6 : 4 } : { r: 'ink', s: 1 }) : 0) }); G.ball(fire ? '$glow' : 'ink', [F1 + 1.4, U, 0], 1.3, fire ? { st: 'glow', ao: 0 } : { st: 'black', rim: 0 });
    G.scope(-5, 9.4, 12.4, T ? 2.5 : 2.2); G.rope('gun', [[11, 7.6, 0], [11.4, 10.4, 0], [15.6, 10.4, 0], [16, 7, 0]], 0.8, { st: 'iron' });
    for (const s of SIDE) { G.rope('gun', [[24, U - 1.6, s * 1.2], [13, -1.8, s * 3.6]], [0.95, 0.8], { st: 'iron' }); G.ball('char', [12.6, -2, s * 3.7], 1.3, { st: 'black' }); }
    { const f = 28.6, R = 'magenta', q = [0, 2, 1][fire]; G.ring(R, f, U, 1.9, 0.9, { st: 'glove', fl: 1.4 }); for (const s of SIDE) { G.body(R, [c.ring([f - 0.2, U + 3.6, s * 2.3], 1.35, 0.85, mmul(turn(0, 0, s * -34), AX))], { st: 'glove', d: 1 }); G.rope(R, [[f, U + 2.4, s * 0.4], [f - 1.6, U + 0.4, s * 3.2], [f - 3.2 - fire, U - 2.4, s * 3.8]], [0.8, 0.9, 0.5], { st: 'glove' }); } G.ball(R, [f, U + 2.9, 0], 1.15, { st: 'glove', d: 1 }); G.body('cream', [c.box([f - 1.4 - q, U - 4.8, 0.6], [2.5, 1.9, 1.5], 0.4, turn(8, -8 - q * 6, 0))], { st: 'bone', tone: stencil(['.....', '.#.#.', '.###.', '..#..'], f - 3.9 - q, U - 3, { '#': { r: 'crimson', s: 3 } }) }); }
    if (T) for (const s of SIDE) { G.lamp(-3.4, 8, 3, s * 2.65, 0.55); for (let i = 0; i < 3; i++) G.body('brass', [c.lathe([-13.4 + i * 2.4, 0.6, s * 2.5], [[-2.6, 0.95], [1, 0.95], [2.8, 0.15]])], { st: 'iron', tone: (p) => (p[1] > 1.8 ? { r: 'copper' } : 0) }); G.slab('$a', [[14, 1.8], [24, 1.4], [26, 0], [24, -1.4], [14, -1.8]], 0.6, { u: U + 0.4, r: s * 2.9, e: 0.3, tone: (p) => (mod(p[0], 3) < 1.3 && Math.abs(p[1] - U - 0.4) < 0.8 && p[0] < 24 ? { r: 'ink', s: 1 } : 0) }); }
    if (T > 1) { for (const f of [20, 24, 32]) { G.ring('gold', f, U, 3.5, 0.75); G.glow('$glow', [c.ring([f + 1.5, U, 0], 2.9, 0.6, AX)], { d: fire ? 1 : 0 }); } for (const s of SIDE) { G.fin('gold', -4, 7, s * 2, 11, 2, s, { st: 'iron', lift: 30, out: 22 }); G.fin('$b', -5, 5, s * 2.4, 9, 1.7, s, { lift: 12, out: 32 }); } }
    G.fist(14, -1.8, -0.8, -1, false, [-7, -2.2, 3.6]);
  },
};
/** Muzzle distance and height from the anchor, in px of the model. r: the smgs have two muzzles, one each side. */
const INFO = { rifle: [31.4, 3.5], shotgun: [29, 4], minigun: [38.6, 2.6], rocket: [33, 5.4], nailgun: [21, 3.4], welder: [26, 3.2], sawgun: [30, 4], plasma: [28.5, 2.6], shuriken: [24, 6], smg: [22, 3.3, 5.8], katana: [44, 2], dragonlauncher: [27, 5], pistol: [28, 3.8], crossbow: [25, 5.9], sniper: [42, 4.1], fifty: [43, 4.6] };
const LOOKS = { rifle: ['olive', 'sun', 'cyan'], shotgun: ['crimson', 'gold', 'fire'], minigun: ['navy', 'crimson', 'fire'], rocket: ['jade', 'crimson', 'fire'], nailgun: ['sun', 'crimson', 'acid'], welder: ['teal', 'sun', 'cyan'], sawgun: ['crimson', 'char', 'fire'], plasma: ['violet', 'teal', 'gold'], shuriken: ['violet', 'magenta', 'psy'], smg: ['violet', 'char', 'cyan'], katana: ['char', 'magenta', 'psy'], dragonlauncher: ['jade', 'gold', 'fire'], pistol: ['navy', 'gold', 'cyan'], crossbow: ['crimson', 'gold', 'toxic'], sniper: ['cyan', 'rust', 'cyan'], fifty: ['tan', 'char', 'fire'] };
const flatten = (c) => { const r = c.render; c.render = () => { const p = r(); p.dep.fill(0); return p; }; };                  // guns are never woven into a body by depth, and one value packs far smaller
/** Guns to kinds: the one in the hand and the one on a card. GUNS: { id: fn(G) }, INFO: { id: [muzzle f, u, r] }, LOOKS: { id: [$a, $b, $glow] }. */
export function gunKinds(GUNS, INFO, LOOKS, turned = []) { const KINDS = {}; for (const [id, fn] of Object.entries(GUNS)) {
  const [len, h, r] = INFO[id], [a, b, g] = LOOKS[id], look = { $a: a, $b: b, $glow: g, $c: 'leather', $d: 'cream' }, info = { len, h, ...(r ? { r } : {}) };
  KINDS[id] = { w: 150, h: 128, ox: 75, oy: 68, dirs: 24, pitch: 40, clips: { idle: 1, fire: 2 }, variants: 3, look, info, gap: 4.4, paint(c, s) { flatten(c); fn(kit(c, s, true)); } };
  KINDS[id + '_icon'] = { w: 150, h: 96, ox: 58, oy: 60, k: 1.5, views: ['s'], yaw: { s: turned.includes(id) ? 24 : 12 }, pitch: 30, clips: { idle: 1 }, variants: 3, look, info, gap: 5, paint(c, s) { flatten(c); fn(kit(c, s, false)); } };
} return KINDS; }
export { ST, AX, AR, SIDE, PALM, WHITE, plus, deco, ribs, stencil };
export default gunKinds(GUNS, INFO, LOOKS, ['crossbow', 'shuriken', 'sawgun']);
