// THE NIGHT CHEF'S SIX TOWERS, each at four ranks (a.v 0..3: src/data/ranks.js says what a rank teaches). Base clips: idle 6, fire 4 (the moment it works).
// Slots kept clear for the talent parts (chef_parts.mjs): left x -15, right x 15, front z 13, the two back corners. Bodies stay within x 12 near the ground.
import { kit, base, head, aim, mix, stripes, worn, band, sin, cos, PI, hyp, mod, turn, V, TAU, rad, hash, noise, lerp, X90, Z90, FLATM, firing, kick } from '../towerkit.mjs';
import { checks, ringChecks, candy, ringCandy, flame, steam, grains, corn, cornHeap, sausage, chilli, toastS, noodles, bowl, cook, word } from './chef_kit.mjs';
const CR = { '#': ['cream', 6] }, G = 'gold', CU = 'copper';
const bulbs = (T, L, t, r = 'sun') => L.forEach((p, i) => T.lamp(p, 1.15, r, { d: mod(i + Math.floor(t * 6), 3) === 0 ? 1 : -2 }));
/** Neon: a bent tube of light. */
const tube = (T, L, r = '$glow', R = 0.75, d = 0) => T.rope(r, L, R, { st: 'glow', ao: 0, shade: 0, d });

// ---- Street Grill: a kettle on legs; a coal heap with a rack over it; a brick range under a copper hood that drips burning fat; two chimneys and flambé pans
function grill_base(c, a) {
  const T = kit(c), v = a.v, on = firing(a), t = a.t, R = [9.4, 10.4, 11, 11.4][v], u = 19, jolt = on ? [2.4, 1.4, 0.6, 0][a.i] : 0;
  if (v < 2) { for (const [x, z] of [[-9, 7], [9, 7], [0, -9]]) T.bar('gun', [x * 0.5, 11, z * 0.5], [x, 0.8, z], 1, 1.1, { d: 1 }); T.ring(CU, [0, 4.6, 0], 6.4, 0.7, {}); if (v) for (const s of [-1, 1]) T.cyl(CU, [s * 9.6, 2.8, 7.4], 3, 0.9, { m: Z90, tone: (l) => (hyp(l[0], l[2]) < 1.2 ? { r: 'cream', d: 0 } : 0) }); }
  else { T.box('cream', [0, 5, 0], [10.6, 5, 8.4], { st: 'cloth', tone: checks(3.55, 0, 1, 'crimson', 'cream', 100) }); T.box(CU, [0, 10.4, 0], [11.2, 0.9, 9], {}); T.box(CU, [0, 0.8, 0], [11.2, 0.8, 9], {}); }
  T.lathe('crimson', [0, 0, 0], [[8, 3.4], [9.4, 6.4], [13, R - 1.4], [17, R], [u, R + 0.4]], { st: 'gloss', tone: (l) => (l[1] > u - 1.3 ? { r: CU, d: 1 } : l[1] > 10.6 && l[1] < 13.2 && mod((Math.atan2(l[2], l[0]) / TAU) * 9, 1) < 0.42 ? { r: 'fire', s: l[1] < 12 ? 5 : 4 } : 0) });
  // the coals breathe
  T.cyl('char', [0, u + 0.2, 0], R - 0.8, 0.8, { tone: (l) => { const n = noise(l[0] * 0.5 + 3, l[2] * 0.5, 3 + cos(a.ph) * 0.45), h = n + (on ? 0.24 : 0.06 * v); return h > 0.66 ? { r: 'fire', s: 5 } : h > 0.52 ? { r: 'fire', s: 4 } : h > 0.4 ? { r: 'fire', s: 2 } : { s: 1 }; } });
  if (v > 0) for (let i = 0; i < 9; i++) { const b = i * 2.4, q = R * 0.62 * Math.sqrt(i / 9); T.ball('char', [cos(b) * q, u + 2.6 - q * 0.22, sin(b) * q], 2, { tone: (l) => (l[1] < -0.2 ? { r: 'fire', s: 4 } : hash(i, 4) > 0.5 && l[1] > 0.9 ? { r: 'fire', s: 3 } : 0) }); }
  const gu = u + (v ? 12 : 2);
  if (!v) for (let z = -6; z <= 6; z += 3) { const w = Math.sqrt(R * R - z * z) - 0.4; T.bar('steel', [-w, gu, z], [w, gu, z], 0.5, 0.5, { d: -1 }); }
  else if (v < 2) { for (const s of [-1, 1]) T.rope('steel', [[s * R, u, -2], [s * (R - 0.4), gu, -3]], 0.8); for (let z = -7; z <= 2; z += 3) T.bar('steel', [-R - 1, gu, z], [R + 1, gu, z], 0.6, 0.6, { d: -1 }); }
  if (v < 2) { const S = T.sub([0, gu + 1.6 + jolt, v ? -2.4 : 0]); sausage(S, [-3.6, 0, 3], 64, 4); sausage(S, [0.4, 0, 0.6], 70, 4.4, 'red'); sausage(S, [4.4, 0, 1.6], 74, 4); if (v) { S.cyl('leather', [-8, 0, -2], 2.6, 0.9, { st: 'cloth' }); S.cyl('sun', [-8, 1.2, -2], 2.4, 0.4, { st: 'cloth' }); } }
  // the lid stands open behind it
  if (v < 2) { const q = 62 * rad, L = R + 0.6, o = v ? [0, gu + 1 + L * sin(q), -8 + L * cos(q) - 4] : [0, u + 1 + L * sin(q), -L + L * cos(q)], S = T.sub(o, turn(0, 0, -62)); S.lathe('crimson', [0, 0, 0], [[0, L], [2, L], [6, L * 0.78], [8.6, L * 0.4], [9.4, 0]], { st: 'gloss', tone: (l) => (l[1] < 0.4 ? (hyp(l[0], l[2]) > L - 1.5 ? { r: CU, s: 5 } : { r: 'char', s: hyp(l[0], l[2]) > L - 3.4 ? 2 : 1 }) : 0) }); if (v) for (const s of [-1, 1]) T.bar('gun', [s * 6, u - 4, -9.6], [s * 6, gu + 2, -10], 0.9); }
  else {
    const hu = u + 15 + v * 1.5; for (const s of [-1, 1]) T.bar(CU, [s * 10, 10, -7], [s * 10, hu + 2, -7], 1.1);
    for (let z = -5; z <= 0; z += 2.5) T.bar('steel', [-10, gu - 3, z - 2], [10, gu - 3, z - 2], 0.55, 0.55, { d: -1 }); for (const [x, r] of [[-6.4, 'rust'], [-2.2, 'red'], [2.2, 'rust'], [6.4, 'red']]) sausage(T, [x, gu - 1.2 + jolt, -3.4], 74, 3.6, r);
    T.lathe(CU, [0, hu, -5], [[0, 13], [1.8, 13], [2.4, 12.4], [9, 5.4], [11, 4.6]], { sq: 0.74, tone: mix((l) => (l[1] < 2 ? { r: G, d: 1 } : 0), (l) => (mod(Math.atan2(l[2], l[0]) * 3, 1) < 0.14 && l[1] > 2.4 ? -2 : 0)) });
    const fl = (x, h0, h1, R1) => { T.lathe(CU, [x, 0, -6], [[h0, R1], [h1, R1], [h1, R1 + 1.1], [h1 + 1.8, R1 + 1.1]], { tone: (l) => (l[1] > h1 + 1.6 && hyp(l[0], l[2]) < R1 ? { r: 'fire', s: 4 } : mod(l[1], 6) < 0.8 ? -2 : 0) }); };
    if (v < 3) { fl(0, hu + 10, hu + 21, 3.4); T.cyl(G, [0, hu + 14, -6], 4.2, 0.6); steam(T, [0, hu + 24, -6], 13, t, 3, 1.1); }
    else { for (const s of [-1, 1]) { T.rope(CU, [[s * 2, hu + 9, -6], [s * 6.4, hu + 12, -6], [s * 7.4, hu + 16, -6]], 3); fl(s * 7.6, hu + 14, hu + 32, 3); for (const q of [19, 26]) T.cyl(G, [s * 7.6, hu + q, -6], 3.9, 0.6); flame(T, [s * 7.6, hu + 34, -6], on ? 9 : 6, t + s * 0.2); } T.sub([0, hu + 8, 6]).cyl('cream', [0, 0, 0], 5.4, 0.8, { m: Z90, st: 'cloth', tone: (l) => (hyp(l[0], l[2]) > 4.2 ? { r: G, d: 1 } : { s: 5 }) }); T.stamp([0, hu + 8, 7.4], ['..#....', '..##...', '.###.#.', '.##o##.', '##oo##.', '.#oo##.', '..###..'], { '#': ['fire', 3], o: ['fire', 5] }, 7);
      for (const s of [-1, 1]) { const S = T.sub([s * 17, 21, 1]); S.bar('wood', [-s * 5, -1, -1], [-s * 1, 0, 0], 1); S.lathe(CU, [0, -1, 0], [[0, 3.8], [2.2, 5], [2.2, 4]], { tone: (l) => (l[1] > 1.4 && hyp(l[0], l[2]) < 4 ? { r: 'fire', s: 3 } : 0) }); flame(T, [s * 17, 22, 1.4], on ? 11 : 7, t + 0.4 * s); } }
    // fat drips and burns
    for (const x of v > 2 ? [-8.4, 8.4] : [8.4]) { T.rope('gold', [[x, u, 7], [x + 0.4, u - 5, 8.4]], [1, 0.7], { st: 'gloss' }); flame(T, [x, 1, 11], v > 2 ? 5 : 4.4, t + x * 0.1); }
  }
  // the owner's tea towel on its rail
  const zt = v < 2 ? R + 1 : R + 0.8, x0 = v < 2 ? -1 : -4.4, ut = 17.6; T.bar(CU, [x0 - 5, ut, zt - 1], [x0 + 5, ut, zt - 1], 0.7); T.sheet('$a', (p, w) => [x0 - 3.4 + p * 6.8, ut + 0.6 - w * (v < 2 ? 9 : 7.4), zt + 0.4 + sin(p * 7 + a.ph) * 0.4 * w], 8, 8, { st: 'cloth', d: 1, tone: (l) => (l[1] > 0.68 && l[1] < 0.84 ? { r: 'cream', d: 0 } : 0) });
  if (v > 0) for (const s of [-1, 1]) if (v < 2 || s < 0) chilli(T, [s * (R + 0.4), 16, 5], 0.72, turn(0, 0, 0));
  if (on) { for (let i = 0; i < 5; i++) { const b = (i / 5) * TAU + 0.3; flame(T, [cos(b) * R * 0.75, u + 1, sin(b) * R * 0.75], [9, 12, 8, 4][a.i], t + i * 0.3, 'fire', 4); } } else if (v > 0) for (const [x, z] of [[-6, 2], [5, 4], [0, 6]]) flame(T, [x, u + 1.6, z], 3 + v * 0.7, t + x * 0.13); else flame(T, [3, u, 6], 2.6, t);
}

// ---- Popcorn Cannon: a kettle on a barrow; a glass case and butter running down the pot; a striped bucket for a barrel over a canopy; three barrels and a crown of corn
const POT = [[0, 16.4, 13.4], [0, 30, 14.4], [0, 38, 17], [0, 44, 22]];
function pot(T, p, m, R, L, o = {}) { const S = T.sub(p, m), str = o.bucket; S.lathe(CU, [0, 0, 0], str ? [[0, R * 0.62], [1, R * 0.7], [L, R], [L, R + 0.8], [L + 1.4, R + 0.8]] : [[0, R * 0.62], [L * 0.2, R * 0.98], [L * 0.42, R], [L * 0.72, R * 0.74], [L * 0.84, R * 0.8], [L, R * 1.12], [L + 1, R * 1.12]], { st: 'gloss', tone: (l) => { const d = hyp(l[0], l[2]); return l[1] > L + 0.6 && d < R * 0.86 ? { r: 'ink', s: 1 } : str ? (l[1] > L - 0.1 || l[1] < 1.6 ? { r: G, d: 0 } : ringCandy(8)(l)) : Math.abs(l[1] - L * 0.3) < 0.7 ? { r: G, d: 1 } : 0; } }); if (!str) for (const s of [-1, 1]) S.ring(G, [s * R * 1.02, L * 0.42, 0], 1.6, 0.6, { m: Z90 }); return S; }
function popcorn_base(c, a) {
  const T = kit(c), v = a.v, on = firing(a), W = [8.6, 9.4, 10.6, 11][v], sq = on ? [-2.4, 1.2, -0.8, 0][a.i] : sin(a.ph * 2) * 0.35, m = turn(0, 0, 10), top = v ? 15 : 14.6;
  // the barrow
  T.box('cream', [0, 8.8, 0], [W, 5.6, 6.6], { st: 'cloth', tone: (l) => candy(W / 2.5, 0, W / 1.6 + W * 5)(l) }); T.box(CU, [0, 14.2, 0], [W + 0.9, 0.9, 7.4], {}); T.box(CU, [0, 3.2, 0], [W + 0.5, 0.8, 7], { d: -1 });
  for (const s of [-1, 1]) T.cyl(G, [s * (W - 0.4), 4.6, 7.8], 4.6, 0.9, { m: Z90, tone: (l) => { const d = hyp(l[0], l[2]); return d < 1.2 ? { r: 'crimson', d: 0 } : d > 3.5 ? 0 : mod(Math.atan2(l[2], l[0]) / TAU * 6, 1) < 0.3 ? 0 : { r: 'ink', s: 1 }; } });
  T.cyl('$a', [0, 9.2, 7], 3.6, 0.7, { m: Z90, st: 'cloth', tone: (l) => (hyp(l[0], l[2]) > 2.7 ? { r: G, d: 0 } : 1) }); T.stamp([0, 9.2, 8], ['.#.', '###', '.#.'], CR, 4);
  if (v) { // the glass case, full
    const h = v > 1 ? 8 : 6.6; T.box('glass', [0, top + h, -0.4], [W - 0.4, h, 6], { st: 'gloss', tone: (l, q) => { const x = Math.abs(l[0]) > W - 1.6, lv = -h * 0.1 + noise(l[0] * 0.5, 2, l[2] * 0.4) * h * 0.7; if (x || l[1] > h - 1) return { r: G, d: 0 }; if (l[1] < lv) { const n = hash(Math.floor(l[0] / 1.7) + 40, Math.floor((l[1] + (q.ny < -0.5 ? l[2] : 0)) / 1.7) + 40, 3); return n > 0.74 ? { r: 'sun', s: 4 } : { r: 'cream', s: n > 0.3 ? 5 : 4 }; } return l[0] + l[1] * 0.6 > 1 && l[0] + l[1] * 0.6 < 2.6 ? { r: 'snow', s: 5 } : { s: 2 }; } });
  }
  if (v > 1) { // the canopy
    const u = top + 16.6, w = W + 4.4; T.sheet('crimson', (p, q) => { const k = p * 2 - 1; return [k * w, u + 5 * (1 - q) - 0.5, -5 + q * 14]; }, 24, 6, { st: 'cloth', tone: (p) => (mod(p[0] * 7, 1) < 0.5 ? 0 : { r: 'cream', d: -1 }) }); T.sheet('crimson', (p, q) => [(p * 2 - 1) * w, u - 0.5 - q * (3.4 + sin(p * 7 * TAU + 1.4) * 0.8), 9 + q * 0.4], 28, 3, { st: 'cloth', tone: (p) => (mod(p[0] * 7, 1) < 0.5 ? 0 : { r: 'cream', d: -1 }) }); T.sheet('crimson', (p, q) => [(p * 2 - 1) * w, u + 5 * (1 - q), -5 - q * 6], 24, 3, { st: 'cloth', tone: (p) => (mod(p[0] * 7, 1) < 0.5 ? 0 : { r: 'cream', d: -1 }) });
    for (const s of [-1, 1]) T.bar(G, [s * (W + 2.6), 14, 6], [s * (W + 2.6), u, 6], 0.7); if (v > 2) bulbs(T, Array.from({ length: 8 }, (_, i) => [(i / 7 * 2 - 1) * (w - 1), u + 0.6, 9.8]), a.t);
  }
  const [px, pu, L] = POT[v], R = [6, 6.8, 7.6, 9][v];
  if (v > 2) for (const s of [-1, 1]) { const S = pot(T, [s * 9.8, pu - 4, 1], turn(0, -s * 26, 8), 4.6, 12.4 + (on ? [0, -1.6, 0.6, 0][a.i] : 0)); cornHeap(S, [0, 13, 0], 3.2, 2, 6, s + 4); }
  const S = pot(T, [px, pu, 0], m, R, L + sq, { bucket: v > 1 }); cornHeap(S, [0, L + sq + 0.6, 0], R * 0.72, 2.6 + v * 0.8, 9 + v * 3, v);
  if (v) for (const [b, l] of v > 1 ? [[0.5, 6], [1.15, 10], [1.8, 5], [2.5, 8]] : [[0.6, 7], [1.3, 10], [2.2, 6]]) { const r = R * (v > 1 ? 1.06 : 1.14), q = v > 1 ? R * 0.9 : R * 0.86; S.rope('gold', [[cos(b) * r, L + sq + 1.2, sin(b) * r], [cos(b) * r, L + sq - l * 0.45, sin(b) * r], [cos(b) * q, L + sq - l, sin(b) * q]], [1.2, 1.2, 1.5], { st: 'gloss', d: 1 }); }
  if (v < 2) T.box('gun', [0, top + (v ? 14 : 1), 0], [4.4, 1.2, 4.4], {}); else T.cyl(G, [0, pu, 0], R * 0.8, 1.2);
  if (v > 0) { for (const s of v > 2 ? [-1, 1] : [-1]) { const h = [0, 40, 50, 66][v]; T.bar(G, [s * (W - 1), 14, -7], [s * (W + (v > 2 ? 4 : 1)), h, -9], 0.75); T.ball(G, [s * (W + (v > 2 ? 4 : 1)), h + 1, -9], 1.4); T.pennant([s * (W + (v > 2 ? 4 : 1)), h - 1, -9], v > 2 ? 9.4 : 8 + v, 6 + v * 0.6, a.ph + s, '$a', { tail: 'point', dir: s, tone: () => 1 }); } } else { T.bar(CU, [-7, 14, -5], [-10, 33, -7], 0.7); T.pennant([-10, 32.4, -7], 7, 6, a.ph, '$a', { tail: 'point', dir: -1, tone: () => 1 }); }
  // what is in the air
  const J = on ? [[0, 5], [4, 9], [8, 13], [13, 16]][a.i] : null; if (J) for (let i = 0; i < 4 + v; i++) { const b = i * 2.1 + 0.4, q = J[0] * (0.4 + hash(i, 3) * 0.7); corn(T, [cos(b) * q * 1.1, pu + L + 4 + J[1] * (0.6 + hash(i, 5) * 0.6), sin(b) * q * 0.5 + 3], 0.95, i); } else { const t = mod(a.t * 2, 1), y = sin(t * PI) * 7; corn(T, [2.4 + t * 3 - (a.i > 2 ? 7 : 0), pu + L + 4.4 + y, 2], 0.9, a.i > 2 ? 3 : 1); }
}

// ---- Open Fridge: the door stands open to the eye; a freezer on top with icicles; double doors and a hopper of cubes; an ice crown and a snow fan
const FOOD = (S, x, u, z, i) => { const k = i % 7; if (k === 0) { S.lathe('snow', [x, u, z], [[0, 1.5], [4, 1.5], [5.2, 0.7], [6.4, 0.7]], {}); S.cyl('cyan', [x, u + 6.4, z], 0.9, 0.5); } else if (k === 1) S.ball('red', [x, u + 1.8, z], 1.9, { st: 'gloss' }); else if (k === 2) S.slab('sun', [x, u + 1.6, z], [[-2.4, -1.6], [2.6, -1.6], [-2.4, 1.8]], 1.5, { st: 'cloth', tone: (l) => (hash(Math.floor(l[0]), Math.floor(l[1]), 2) > 0.7 ? -2 : 0) }); else if (k === 3) S.egg('lime', [x, u + 1.9, z], [2.2, 1.9, 2.2], { st: 'cloth', tone: (l) => (noise(l[0], l[1], l[2]) > 0.6 ? -1 : 0) }); else if (k === 4) { S.lathe('toxic', [x, u, z], [[0, 1.3], [3.4, 1.3], [4.6, 0.6], [6.6, 0.6]], { st: 'gloss' }); } else if (k === 5) S.box('crimson', [x, u + 1.7, z], [1.7, 1.7, 1.4], { st: 'cloth', tone: band(1, 0, 0.5, { r: 'cream', d: 0 }) }); else S.egg('rust', [x, u + 1.6, z], [2.8, 1.6, 1.8], { st: 'gloss' }); };
function fridge_base(c, a) {
  const T = kit(c), v = a.v, on = firing(a), W = [8, 8.4, 11.6, 12][v], H = [35, 38, 40, 42][v], x0 = [3.6, 3.4, 0, 0][v], D = 6.6, z0 = -2, zf = z0 + D, sw = on ? [16, 24, 12, 4][a.i] : sin(a.ph) * 1.6, S = T.sub([x0, 0, z0]), n = 3, lo = 5, hi = H - 2.4;
  const EN = 'cream', sh = (i) => lo + ((hi - lo) / n) * i;
  // the shell, hollow, and the cold in it
  S.blob(EN, [['box', [0, H / 2 + 1, 0], [W, H / 2, D], 2.2]], { k: 0, st: 'gloss', at: [0, 0, 0], cut: [['box', [0, (lo + hi) / 2, 5], [W - 2, (hi - lo) / 2, D + 2.4], 0.6]], tone: (l) => { const inn = Math.abs(l[0]) < W - 1.4 && l[1] > lo - 0.6 && l[1] < hi + 0.6 && l[2] < D - 0.7; if (inn && l[2] > -D + 1) return on ? { r: 'snow', s: 6 } : { r: 'ice', s: l[2] < -D + 3 ? 5 : Math.abs(l[0]) > W - 2.6 ? 4 : 5 }; if (l[2] > D - 1 && l[1] < 4) return checks(2.4, 0, 1, 'crimson', 'cream', 50)(l); return l[2] > D - 0.8 && Math.abs(l[0]) < W - 1.4 && l[1] > lo - 1 && l[1] < hi + 1 ? { r: 'steel', d: 1 } : 0; } });
  for (let i = 0; i < n; i++) { if (i) S.box('ice', [0, sh(i), 0.4], [W - 2.2, 0.55, D - 1.6], { d: 1, st: 'gloss' }); const m = v > 1 ? 5 : 3; for (let k = 0; k < m; k++) FOOD(S, (k - (m - 1) / 2) * 4.2 + (hash(i, k) - 0.5), sh(i) + 0.4, 0.6 + (k & 1) * 1.6, i * 3 + k * 2 + (i & 1)); }
  for (const s of [-1, 1]) for (const z of [-4, 4]) S.cyl(CU, [s * (W - 2), 0.8, z], 1.4, 0.8);
  // doors: hung on the front corners, their shelves toward the light
  const door = (s, w, u0, u1, open) => { const K = T.sub([x0 + s * (W - 0.4), 0, zf + 0.6], turn(s < 0 ? open : 180 - open, 0, 0)), q = s < 0 ? -1 : 1, h = (u1 - u0) / 2, m = (u0 + u1) / 2; K.box(EN, [w, m, 0], [w, h, 1.5], { e: 1.3, st: 'gloss', tone: (l) => (l[2] * q > 0.8 && Math.abs(l[0]) < w - 1.2 && Math.abs(l[1]) < h - 1.6 ? { r: 'ice', s: on ? 6 : 5 } : 0) }); for (const y of h > 10 ? [u0 + 3, m + 1] : [u0 + 2.4]) { K.box('ice', [w, y + 1.2, q * 2.8], [w - 1.6, 1.4, 1.2], { st: 'gloss', d: 0 }); for (let k = 0; k < 3; k++) K.lathe(['snow', 'crimson', 'sun', 'toxic'][(k + (y > m ? 2 : 0)) % 4], [2.6 + k * (w * 2 - 5) / 2, y + 1, q * 2.8], [[0, 1.2], [5, 1.2], [6.4, 0.6], [7.6, 0.6]], { st: 'gloss' }); } K.bar('$a', [w * 2 - 1.6, m - 4, -q * 2.8], [w * 2 - 1.6, m + 4, -q * 2.8], 0.9); };
  const op = 142 + sw; if (v < 2) door(-1, W - 0.6, 4, H - 1, op); else { door(-1, 6.6, 4, H, op); door(1, 6.6, 4, H, op); }
  // rank 2: the freezer, white with rime
  let top = H + 1; if (v === 1 || v > 1) { const h = [0, 5.4, 4.6, 5][v]; T.box(EN, [x0, H + 1.6 + h, z0], [W + 0.4, h, D + 0.4], { e: 2, st: 'gloss' }); T.bar('$a', [x0 - W * 0.6, H + 2 + h, zf + 1.4], [x0 - W * 0.6 + (v > 1 ? W * 1.2 : 4), H + 2 + h, zf + 1.4], 0.9); T.stamp([x0 + (v > 1 ? 0 : 3.4), H + 4 + h, zf + 1], ['#.#.#', '.###.', '##.##', '.###.', '#.#.#'], { '#': ['ice', 3] }, 4); top = H + 1.6 + h * 2;
    T.blob('snow', Array.from({ length: 7 }, (_, i) => ['egg', [x0 + (i / 6 * 2 - 1) * (W - 1), top + 0.6 + (i & 1) * 0.8, z0 + (hash(i, 3) - 0.3) * 4], [3.2, 2 + hash(i) * 1, 5.4]]), { k: 1.4, st: 'cloth' }); for (let i = 0; i < 6 + v; i++) { const x = x0 + ((i + 0.3) / (6 + v) * 2 - 1) * W + 1; T.lathe('ice', [x, top + 0.4, zf + 0.9], [[0, 1.3], [-(3 + hash(i, 7) * 5), 0.15]].reverse(), { st: 'gloss', d: 1 }); } }
  if (v === 0) { T.blob('ice', [['egg', [x0 + 3, top + 0.6, z0 + 1], [4, 1.2, 4]]], { st: 'cloth', d: 1 }); for (const x of [2, 5, 7]) T.lathe('ice', [x0 + x, top, zf + 0.5], [[-3 - (x & 1) * 1.6, 0.15], [0, 1]], { st: 'gloss', d: 1 }); T.box('$a', [x0 - 2.4, top + 2.2, z0], [3, 2.2, 2.6], { st: 'cloth', tone: band(0, 0, 0.6, { r: 'cream', d: 0 }) }); }
  // rank 3: more cubes than it can hold
  const cube = (p, s, i) => T.box('ice', p, [s, s, s], { e: 0.6, st: 'gloss', d: 1, m: turn(hash(i) * 80, (hash(i, 2) - 0.5) * 50, (hash(i, 3) - 0.5) * 40), tone: (l) => (l[0] + l[1] > s * 0.7 ? { r: 'snow', d: 0 } : 0) });
  if (v > 1) for (let i = 0; i < 12; i++) { const q = Math.sqrt((i + 0.5) / 12), b = i * 2.4; cube([x0 + cos(b) * 10 * q, top + 3 + (1 - q) * 8, z0 + 1 + sin(b) * 4.6 * q], 2.5, i); }
  if (v === 2) T.pennant([x0 + 0, top + 24, z0 - 3], 11, 7, a.ph, '$a', { tail: 'point', tone: () => 1 }), T.bar(CU, [x0, top, z0 - 3], [x0, top + 25, z0 - 3], 0.8);
  if (v > 2) { const u = top + 19, R = 8.6; for (let i = 0; i < 9; i++) { const b = lerp(-0.12, 1.12, i / 8) * PI, L = 9 + (i & 1 ? 0 : 5) + (i === 4 ? 3 : 0); T.lathe('ice', [cos(b) * R * 0.8, u + sin(b) * R * 0.8, z0 - 3], [[0, 2.2], [L * 0.5, 1.9], [L, 0.1]], { m: turn(0, b / rad - 90, 0), st: 'gloss', d: 1, tone: (l) => (l[0] < -0.3 ? { r: 'snow', d: 0 } : 0) }); } T.bar(CU, [0, top - 2, z0 - 1], [0, u - 6, z0 - 1], 2.4); T.cyl('ink', [0, u, z0 - 1], R - 0.6, 1.6, { m: Z90, tone: () => ({ r: 'ice', s: 1 }) }); const sp = (on ? a.i * 0.6 : a.t * TAU / 4) * 1; for (let k = 0; k < 4; k++) { const b = k * PI / 2 + sp; T.slab('snow', [cos(b) * 3.8, u + sin(b) * 3.8, z0 + 1.4], [[-3.6, -1.6], [3, -2.4], [3.4, 1], [-3, 0.8]], 0.5, { m: turn(0, b / rad, 0) }); } T.ring(CU, [0, u, z0 + 1], R, 1.3, { m: Z90 }); T.cyl(G, [0, u, z0 + 2.6], 1.9, 0.8, { m: Z90 }); for (const s of [-1, 1]) { T.bar(CU, [s * 11, top - 1, z0 - 3], [s * 15, top + 17, z0 - 5], 0.8); T.pennant([s * 15, top + 16.4, z0 - 5], 9, 7, a.ph + s, '$a', { tail: 'point', dir: s, tone: () => 1 }); } }
  // cold rolls out over the sill
  const L = []; for (let i = 0; i < (on ? 14 : 5 + v * 2); i++) { const q = mod(a.t + hash(i, 1), 1), x = x0 + (hash(i, 2) * 2 - 1) * W * (0.7 + q * 0.6), e = on ? 1 : 0.55; L.push([x, lerp(H * hash(i, 4), 3, q * 0.7), zf + 1 + q * 12 * e, i & 1 ? 'snow' : 'ice', 6]); } grains(T, L);
}

// ---- Noodle Bar: a giant bowl on a counter; noodles pulled high; a stall with lanterns under the bowl; two pairs of sticks and a great double knot
const BOWLU = [10.6, 14, 29, 30], BOWLR = [10.6, 11.8, 13, 14.4];
function noodle_base(c, a) {
  const T = kit(c), v = a.v, on = firing(a), R = BOWLR[v], bu = BOWLU[v], lift = on ? [-5, 4, 6, 2][a.i] : sin(a.ph) * 1.6, ph = a.ph, stall = v > 1;
  if (!stall) { const h = bu / 2; T.box('wood', [0, h, 0], [11.4, h, 7.4], { st: 'cloth', tone: mix((l) => (l[2] > 6.6 && l[1] > -h + 1.4 ? checks(2.85, 0, 1, 'crimson', 'cream', 100)(l) : 0)) }); T.box(CU, [0, bu - 0.6, 0], [12.4, 0.8, 8.4], {}); if (v) for (const s of [-1, 1]) { T.bar('wood', [s * 12, 0, 6.6], [s * 12, 25, 6.6], 0.9, 0.9, { st: 'cloth' }); lamp(T, [s * 14.4, 21, 7.4], 2.6, a.ph + s); T.bar('wood', [s * 11, 24.6, 6.6], [s * 16, 24.6, 7.4], 0.7); } }
  else {
    // the stall: a warm hole with a counter, posts, curtains, and a roof strong enough for the bowl
    T.box('wood', [0, 12, -6], [11, 12, 1], { st: 'cloth', tone: (l) => ({ r: 'sun', s: Math.abs(l[0]) > 9 ? 2 : l[1] > 4 ? 3 : 2 }) }); for (let i = 0; i < 4; i++) T.lathe(['cream', 'jade', 'crimson', 'cream'][i], [-7.4 + i * 5, 12, -3.6], [[0, 1.5], [3.4, 1.7], [4.6, 0.7], [6, 0.7]], { st: 'gloss' });
    T.box('wood', [0, 5, 2.6], [12, 5, 4.4], { st: 'cloth', tone: (l) => (l[2] > 3.8 ? checks(3, 0, 1, 'crimson', 'cream', 100)(l) : 0) }); T.box(CU, [0, 10.4, 2.8], [12.8, 0.8, 5.2], {}); bowl(T, [-5, 11, 4.4], 2.9, { r: 'snow', rim: 'cyan', n: 6 }); bowl(T, [3, 11, 4.4], 2.9, { r: 'snow', rim: 'cyan', n: 6 });
    for (const s of [-1, 1]) T.bar(v > 2 ? G : 'wood', [s * 12, 0, 6.6], [s * 12, 26, 6.6], 1.1, 1.1, { st: 'cloth' }); T.box(CU, [0, 26.4, 0], [15, 1.3, 9], { tone: (l) => (mod(l[0] + 100, 4) < 0.8 ? -2 : 0) }); T.box('crimson', [0, 28.2, 0], [12, 1, 7], {});
    for (let i = 0; i < 4; i++) T.sheet('$a', (p, w) => [-10.6 + i * 5.4 + p * 5, 25.2 - w * (7 + (i & 1)), 7.6 + sin(p * 4 + w * 2 + ph + i) * 0.6 * w], 5, 6, { st: 'cloth', d: 1, tone: (l) => (l[1] > 0.84 ? { r: 'cream', d: 0 } : 0) });
    for (const s of [-1, 1]) { const lr = v > 2 ? 4 : 3.2; lamp(T, [s * 16.4, 25 - lr * 1.6, 7.4], lr, ph + s, v > 2); T.bar(G, [s * 16.4, 25, 7.4], [s * 14, 26.6, 7], 0.6); if (v > 2) { T.rope(G, [[s * 14, 27, -8], [s * 18, 29, -8], [s * 19, 34, -8]], [1.3, 1.1, 0.4]); T.rope(G, [[s * 14, 27, 7], [s * 18, 28, 8], [s * 19.4, 32, 8]], [1.3, 1.1, 0.4]); } }
    for (const x of [-6, 0, 6]) flame(T, [x, 29, 8.4], 3.4, a.t + x * 0.1, 'fire', 2);
  }
  // the bowl
  const h = bowl(T, [0, bu, 0], R, { ph: a.ph }), su = bu + h; const S = T.sub([0, su, 0]);
  S.egg('snow', [-R * 0.5, 0.8, 3.4], [2.9, 1.7, 2.3], { st: 'gloss', tone: (l) => (l[1] > 0.5 && hyp(l[0], l[2]) < 1.5 ? { r: 'fire', s: 4 } : 0) }); S.cyl('snow', [R * 0.44, 0.9, R * 0.5], 2.5, 0.6, { st: 'cloth', m: turn(0, 0, 18), tone: (l) => (hyp(l[0], l[2]) < 1.5 && hyp(l[0], l[2]) > 0.5 ? { r: 'psy', s: 4 } : 0) }); S.box('jade', [R * 0.62, 2, -R * 0.36], [2.4, 3.2, 0.5], { m: turn(-24, 8, 0), d: -1, st: 'cloth' }); for (let i = 0; i < 8; i++) grains(S, [[cos(i * 2.4) * R * 0.6 * hash(i, 2), 0.6, sin(i * 2.4) * R * 0.66, 'lime', 5]]);
  for (let i = 0; i < 5; i++) { const b = i * 1.3 + 0.4; S.ring('sun', [cos(b) * R * 0.4, 0.3, sin(b) * R * 0.34], R * 0.28, 0.75, { st: 'cloth', d: i & 1 ? -1 : 0 }); }
  if (v > 0) for (const [b, l] of [[1.1, 6], [2.2, 8], [0.5, 5]]) T.rope('sun', [[cos(b) * R * 0.7, su + 0.6, sin(b) * R * 0.7], [cos(b) * (R + 0.8), su + 0.8, sin(b) * (R + 0.8)], [cos(b) * (R + 0.8), su - l, sin(b) * (R + 0.6)]], [0.9, 0.9, 0.8], { st: 'cloth' });
  // the sticks and what they pull out of it
  const hu = su + [17, 23, 21, 26][v] + lift, stick = (s, p, q) => { for (const k of [-1, 1]) T.bar(k > 0 ? 'crimson' : 'wood', [p[0] + k * 1.2, p[1] + k * 0.6, p[2] + 2.4], [q[0] + k * 3, q[1] + k * 1.6, q[2]], 0.9, 1.2, { st: 'gloss', tone: (l) => (hyp(l[0], l[1]) > hyp(q[0] - p[0], q[1] - p[1]) * 0.8 ? { r: G, d: 0 } : 0) }); };
  if (v < 3) { noodles(T, [0.4, hu, 1], [0, su, 1], [6, 7.4, 9][v], [5, 6, 7][v], ph, { fan: 1.3 }); noodles(T, [0.4, hu + 1, 2.4], [3, hu - 8 - v, 4], 4.4, 3, ph + 1, { fan: 1 }); stick(1, [0, hu, 0], [18, hu + 13, -5]); }
  else { noodles(T, [0, hu - 3, 1], [0, su, 1], 9, 7, ph, { fan: 1.4 }); // the double knot
    const w = sin(ph) * 0.6; for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const e = 1 - k * 0.2; T.rope(k & 1 ? 'gold' : 'sun', [[s * 1.4, hu, 2 + k * 0.4], [s * 7 * e, hu + 6.4 * e + w, 1 + k * 0.7], [s * 13.6 * e, hu + 6 * e + w, 1 + k * 0.7], [s * 15 * e, hu + 0.6, 1.4 + k * 0.7], [s * 11 * e, hu - 3.6 * e, 2 + k * 0.7], [s * 1.4, hu - 0.6, 2.4 + k * 0.4]], [1.1, 1.3, 1.4, 1.4, 1.2, 1.1], { st: 'cloth', shade: 0, d: 1 }); } T.blob('sun', [['ball', [0, hu, 3.4], 3.4]], { st: 'cloth', d: 1, tone: stripes(0, 1.8, -2, 0.4) }); for (const s of [-1, 1]) { T.rope(G, [[s * 2, hu - 2, 3], [s * 7, hu - 8, 4], [s * 9 + sin(ph) * 0.8, hu - 15, 5]], [1.2, 1.1, 0.8], { st: 'cloth' }); stick(s, [s * 8, hu + 5, 0], [s * 20, hu + 17, -5]); } }
  steam(T, [-R * 0.6, su + 2, 0], 14 + v * 2, a.t, 3, 1.1); if (v) steam(T, [R * 0.7, su + 2, -2], 12 + v * 2, a.t + 0.4, 2, 1);
  if (v < 2) { const x = -15; if (!v) { T.bar('wood', [-10, 9, -7], [-11, 36, -9], 0.8); T.pennant([-11, 35, -9], 8, 8, ph, '$a', { dir: 1, tone: (l) => (l[1] > 0.8 ? { r: 'cream', d: 0 } : 0) }); } else T.sheet('$a', (p, w) => [-11 + p * 22, 25 - w * (4 + sin(p * PI * 4) * 0.8), 7 + sin(p * 9 + ph) * 0.3], 24, 4, { st: 'cloth', tone: (l) => (l[1] > 0.76 ? { r: 'cream', d: 0 } : 0) }); void x; }
}
function lamp(T, p, R, ph, rich) { T.lathe('fire', p, [[-R, R * 0.6], [-R * 0.6, R * 0.94], [0, R * 1.06], [R * 0.6, R * 0.94], [R, R * 0.6]], { st: 'cloth', tone: (l) => ({ s: hyp(l[0] + R * 0.2, l[1] - R * 0.1) < R * 0.55 ? 5 : l[0] > R * 0.6 ? 3 : 4 }) }); for (const s of [-1, 1]) T.cyl(rich ? G : 'char', [p[0], p[1] + s * R * 1.1, p[2]], R * 0.66, 0.6); T.rope('crimson', [[p[0], p[1] - R * 1.2, p[2]], [p[0] + sin(ph) * 0.8, p[1] - R * 1.2 - 3, p[2]]], [0.7, 0.4], { st: 'cloth' }); }

// ---- Turbo Toaster: a turntable that grows from a plate to a cake stand to a gilded pedestal; the head throws toast out of its nose
const PIV = [10, 13, 17, 20];
function toaster_base(c, a) {
  const T = kit(c), v = a.v, u = PIV[v]; T.cyl('cream', [0, 1.6, 0], [9.6, 10.6, 11.4, 12][v], 1.6, { st: 'gloss' }); T.lathe(CU, [0, 3, 0], [[0, 9], [1, 8.4], [1.4, 8]], {});
  T.lathe('cream', [0, 4, 0], [[0, 8], [u - 7.4, 7.4 + v * 0.4]], { st: 'cloth', tone: ringChecks(9, 3.2) }); T.cyl(CU, [0, u - 2.6, 0], 9 + v * 0.7, 0.9); T.cyl('gun', [0, u - 1.2, 0], 6.4 + v * 0.6, 0.8);
  T.ring('$a', [0, u - 3.8, 0], 8.4 + v * 0.7, 1, { st: 'cloth' });
  if (v > 0) for (let i = 0; i < 8; i++) { const b = (i / 8) * TAU + 0.2; T.lamp([cos(b) * (10 + v * 0.7), 3.6, sin(b) * (10 + v * 0.7)], 1.1, 'sun', { d: mod(i + a.i, 3) ? -2 : 1 }); }
  if (v > 1) for (let i = 0; i < 4; i++) { const b = (i / 4) * TAU + PI / 4; for (let k = 0; k < 5; k++) T.ring(CU, [cos(b) * 11, 3.6 + k * 2.1, sin(b) * 10], 1.8, 0.7, {}); T.cyl(G, [cos(b) * 11, 14.4, sin(b) * 10], 2.6, 0.8); }
  if (v > 2) for (const s of [-1, 1]) { T.bar(G, [s * 11, 4, -9], [s * 15, 34, -11], 0.9); T.ball(G, [s * 15, 35, -11], 1.6); T.sheet('$a', (p, w) => [s * (15 + p * 8), 33 - w * 14 - p, -11 + sin(w * 4 + a.ph + p * 2) * w * 1.2], 8, 12, { st: 'cloth', flip: s < 0, tone: (l) => (l[0] > 0.84 || l[1] > 0.88 ? { r: G, d: 0 } : hyp(l[0] - 0.5, (l[1] - 0.45) * 1.7) < 0.24 ? { r: 'cream', d: 0 } : 0) }); }
  else { const h = [31, 36, 40][v]; T.bar(CU, [-9, 3, -8], [-11, h, -9], 0.75); T.ball(G, [-11, h + 0.8, -9], 1.3); T.pennant([-11, h - 0.6, -9], 8 + v, 6 + v * 0.6, a.ph, '$a', { tail: 'point', dir: -1, tone: () => 1 }); }
}
function toaster_head(c, a) {
  const v = a.v, K = kit(c), T = K.sub([kick(a, 3), 0, 0]), on = firing(a), L = [8.4, 9.4, 9.6, 10.6][v], H = [6.6, 7, 7.4, 8.2][v], W = [5.6, 6, 10.6, 11.4][v], u = H + 1.8, pop = on ? [0, 99, 5][a.i] : 0; K.cyl(CU, [0, 0.6, 0], 5.4, 1); 
  const Q = (v > 1 ? [-0.72, -0.24, 0.24, 0.72] : [-0.5, 0.5]).map((z) => [z * W * 1.02, 0]), sh = H * 0.72;
  // the body: enamel and copper, round in the back, slots in the nose
  T.blob('cream', [['box', [0, u, 0], [L, H, W], 3]], { k: 0, st: 'gloss', hi: 5, at: [0, u, 0], tone: (l, q) => { if (l[0] > L - 1) { for (const [z, y] of Q) if (Math.abs(l[2] - z) < 1.7 && Math.abs(l[1] - y) < sh) return { r: 'fire', s: on ? 6 : v > 2 ? 5 : 4 }; return { r: CU, d: 1 }; } if (l[0] < -L + 2.4) return { r: CU, d: 0 }; if (l[1] < -H + 2.6) return { r: 'crimson', d: 1 }; if (l[1] > H - 0.8 && Math.abs(l[2]) < W - 3 && mod(l[2] + W, W / (v > 1 ? 2 : 1)) < 1) return -2; return Math.abs(l[1] + H * 0.2) < 0.9 && Math.abs(l[2]) > W - 1.2 ? { r: 'crimson', d: 0 } : Math.abs(l[0] - L + 2) < 0.6 ? -2 : 0; } });
  for (const s of [-1, 1]) { T.box('$a', [-1, u - H + 1.2, s * (W + 0.3)], [L * 0.6, 0.9, 0.5], { st: 'cloth' }); T.box('ink', [-L * 0.2, u, s * (W + 0.1)], [L * 0.5, 0.7, 0.3], {}); T.cyl(G, [L * 0.44, u - 0.4, s * (W + 0.4)], 1.7, 0.6, { m: Z90, tone: (l) => (l[0] > 0 && Math.abs(l[2]) < 0.5 ? { r: 'crimson', s: 3 } : 0) }); T.box('crimson', [on ? -L * 0.5 : L * 0.12, u + 0.2, s * (W + 1.4)], [1.6, 1, 1.4], { st: 'gloss' }); }
  // the toast
  // the first one is the kind everybody has at home: two slices looking out of the top
  if (v < 2) for (const s of [-1, 1]) { T.box('ink', [-1, u + H, s * W * 0.42], [L * 0.62, 0.5, 1.5], {}); toastS(T, [-1, u + H + (on ? [7, 5, 2][a.i] ?? 1 : 1), s * W * 0.42], 1.05, undefined, { h: 1, crust: 'rust', r: 'tan' }); }
  if (pop < 50) for (const [z, y] of Q) toastS(T, [L + 2.4 - pop, u + y, z], 1.1, turn(0, 0, 0), { h: 1, crust: v > 2 ? 'fire' : 'rust', r: v > 2 ? 'leather' : 'tan' });
  if (v > 0) { const r = v > 2 ? G : CU; for (const s of [-1, 1]) { T.rope(r, [[-L + 1, u + H * 0.5, s * W * 0.7], [-L - 3, u + H * 0.8, s * W * 0.8], [-L - 4.4, u + H * 1.5, s * W * 0.9]], [1.8, 1.8, 2.1]); T.cyl(r, [-L - 4.6, u + H * 1.6, s * W * 0.9], 2.7, 0.8, { m: turn(0, 14, 0), tone: (l) => (l[1] > 0.4 && hyp(l[0], l[2]) < 1.6 ? { r: v > 2 ? 'fire' : 'ink', s: v > 2 ? 5 : 1 } : 0) }); if (v > 2) flame(T, [-L - 4.6, u + H * 1.7, s * W * 0.9], on ? 7 : 4.6, 0.3 + s * 0.2 + a.i * 0.3); } if (v < 3) T.slab(G, [-1, u + H, 0], [[-5, 0], [5, 0], [1, 2.6], [-6, 4.4]], 0.7, {}); }
  if (v > 1) for (const s of [-1, 1]) T.rope(CU, [[-6, u + H * 0.9, s * W * 0.52], [0, u + H + 3, s * W * 0.52], [6, u + H * 0.9, s * W * 0.52]], 1.1);
  if (v > 2) { T.box('char', [-0.4, u + H, 0], [6.4, 0.7, W * 0.66], { st: 'cloth', d: -1 }); for (let i = 0; i < 3; i++) T.bar('fire', [-4.6 + i * 4.2, u + H + 0.8, -W * 0.54], [-4.6 + i * 4.2, u + H + 0.8, W * 0.54], 0.9, 0.9, { st: 'glow', ao: 0, shade: 0 }); for (const s of [-1, 1]) T.slab(G, [2, u + 1, s * (W + 1.2)], [[-9, 4.6], [-3, 1.6], [L - 1, 0.6], [L - 1, -0.6], [-4, -1]], 0.6, {}); }
  if (on && a.i < 2) grains(T, Q.flatMap(([z, y], i) => [[L + 5 + i, u + y + 2, z + 1, 'sun', 6], [L + 7, u + y - 2, z - 1, 'fire', 5]]));
}

// ---- Lunch Counter: a counter, two stools and a bell; a copper coffee urn; a neon sign and a pie case; an awning and a great golden cloche on the roof
const EAT = word('EAT'), sign = (T, p, w, h, r, o = {}) => { T.box(o.back || 'ink', p, [w, h, 0.8], { tone: (l) => (Math.abs(l[0]) > w - 1.2 || Math.abs(l[1]) > h - 1.2 ? { r: o.rim || G, d: 0 } : { s: 1 }) }); T.stamp([p[0], p[1] - (o.dy || 0), p[2] + 1.2], o.rows || EAT, { '#': [r, 6] }, 5); };
function diner_base(c, a) {
  const T = kit(c), v = a.v, on = firing(a), hit = on ? [0, 2.6, 1.2, 0.4][a.i] : 0, W = 11.6, cu = 14;
  T.box('cream', [0, cu / 2, -1], [W, cu / 2, 4.4], { st: 'cloth', tone: (l) => (l[2] > 3.6 ? (l[1] < -5.4 ? { r: CU, d: 0 } : checks(3.3, 0, 1, 'crimson', 'cream', 99.2)(l)) : 0) }); T.box(CU, [0, cu + 0.6, -0.4], [W + 1.2, 1, 5.8], { tone: (l, q) => (q.ny < -0.5 ? { r: 'cream', d: -1 } : 0) });
  const st = v > 2 ? [-8, 0, 8] : [-6, 6]; for (const x of st) { T.cyl(CU, [x, 0.7, 9.4], 2.6, 0.6); T.bar(CU, [x, 1, 9.4], [x, 6, 9.4], 0.9); T.cyl(CU, [x, 6.6, 9.4], 3.7, 0.7); T.cyl('$a', [x, 8, 9.4], 3.5, 1, { st: 'gloss' }); }
  // the bell that starts it all
  const bx = v > 1 ? 7.6 : 6.6, B = T.sub([bx, cu + 1.6, 1.4], turn(0, 0, 0)); B.cyl('wood', [0, 0.5, 0], 3.4, 0.6); B.lathe(G, [0, 1.2 + hit * 0.5, 0], [[0, 3.6], [0.9, 3.4], [2.6, 2.4], [3.4, 0.8], [4.4, 0.7]], { st: 'gloss' }); if (on && a.i < 3) T.light((put) => { for (let k = 0; k < 7; k++) { const b = (0.06 + k / 6.8) * PI, r = 6.4 + a.i * 2; for (let q = 0; q < 3; q++) put([bx + cos(b) * (r + q), cu + 4 + sin(b) * (r + q), 4], G, 6 - q, 40); } });
  // today's plate
  T.cyl('snow', [-0.4, cu + 2, 2], 3.7, 0.5, { st: 'gloss' }); if (on) { T.lathe('tan', [-0.4, cu + 2.4, 2], [[0, 2.7], [1, 2.9]], { st: 'cloth' }); T.cyl('lime', [-0.4, cu + 3.8, 2], 3, 0.4, { st: 'cloth' }); T.cyl('rust', [-0.4, cu + 4.6, 2], 2.7, 0.6, { st: 'cloth' }); T.lathe('sand', [-0.4, cu + 5.2, 2], [[0, 2.9], [1.4, 2.5], [2.4, 1]], { st: 'cloth' }); } T.lathe(CU, [-0.4, cu + 2.6 + (on ? [3, 8, 8, 4][a.i] : 0), 2 - (on ? 1 : 0)], [[0, 3.4], [1.4, 3.2], [3, 2], [3.6, 0.7], [4.8, 0.8]], { st: 'gloss' });
  if (v < 1) { T.lathe('glass', [-7.4, cu + 1.6, 1], [[0, 2.6], [2.6, 3], [4.4, 1.6], [6, 1.9]], { st: 'gloss', tone: (l) => (l[1] < 3.4 ? { r: 'leather', d: 0 } : 0) }); T.bar('ink', [-10, cu + 5.4, 1.4], [-10, cu + 3, 1.4], 0.8); }
  else { // the urn
    const x = -7, k = v > 1 ? 1.12 : 1, z = -1.4; T.lathe(CU, [x, cu + 1.4, z], [[0, 3.4 * k], [1.4, 4.4 * k], [12 * k, 4.4 * k], [14 * k, 3.6 * k], [16.4 * k, 1.8 * k], [17 * k, 0.6]], { st: 'gloss', tone: (l) => (Math.abs(l[1] - 11 * k) < 0.6 || Math.abs(l[1] - 2) < 0.5 ? { r: G, d: 0 } : 0) }); T.ball(G, [x, cu + 19.4 * k, z], 1.4); T.cyl('cream', [x, cu + 8.4, z + 4.4 * k], 1.9, 0.5, { m: Z90, tone: (l) => (l[0] > 0 && Math.abs(l[2] + l[0] * 0.6) < 0.5 ? { r: 'crimson', s: 3 } : 0) }); T.bar(G, [x, cu + 4.4, z + 4], [x, cu + 4.4, z + 7], 0.8); T.lathe('snow', [x, cu + 1.4, z + 6.4], [[0, 1.3], [2, 1.6]], { st: 'gloss', tone: (l) => (l[1] > 1.8 && hyp(l[0], l[2]) < 1.1 ? { r: 'leather', s: 1 } : 0) }); steam(T, [x, cu + 21 * k, z], 11, a.t, 3, 1); }
  if (v === 0) { T.bar(CU, [-10, cu, -5], [-10, 33, -6.4], 0.8); T.bar(CU, [4, cu, -5], [4, 33, -6.4], 0.8); sign(T, [-3, 33, -6], 9, 5, 'fire', { back: 'ink', rim: '$a' }); }
  if (v === 1) { T.bar(CU, [-1, cu, -5], [-1, 38, -6.4], 0.9); T.bar(CU, [10, cu, -5], [10, 38, -6.4], 0.9); sign(T, [4.4, 38, -6], 9.4, 5.6, 'fire', { rim: '$a' }); bulbs(T, [[-3.4, 43, -5], [1, 43.4, -5], [5.4, 43.4, -5], [9.8, 43.4, -5]], a.t);
    // a parasol for whoever has to wait for the coffee
    T.bar('cream', [-13, 2, 2], [-14, 42, 0], 0.9, 0.9, { st: 'cloth' }); T.lathe('crimson', [-14, 36, 0], [[0, 10.4], [1.2, 10], [4, 6.4], [6.4, 1.9], [7.2, 0.6]], { st: 'cloth', d: 1, tone: (l) => (mod(Math.atan2(l[2], l[0]) / (TAU / 10), 2) < 1 ? { r: 'cream', d: 1 } : 0) }); T.ball(G, [-14, 44, 0], 1.3); }
  if (v > 1) {
    const ru = v > 2 ? 39 : 0; for (const s of [-1, 1]) T.bar(CU, [s * 11, cu, -5], [s * 11, v > 2 ? 44 : 50, -6], 1.1);
    // pie under glass
    T.cyl('tan', [1.4, cu + 5, -3], 3.4, 1, { st: 'cloth' }); T.cyl('crimson', [1.4, cu + 6.2, -3], 2.8, 0.5, { st: 'gloss' });
    if (v === 2) { T.box('jade', [4, 28, -6], [6.4, 6, 0.8], { d: -2, tone: (l) => (Math.abs(l[0]) > 5.4 || Math.abs(l[1]) > 5 ? { r: 'wood', d: 3 } : { s: 1 }) }); T.stamp([4, 28, -5], ['###.##.', '.......', '##.####', '.......', '####.#.'], CR, 4); sign(T, [0, 45, -5.4], 13, 6.4, 'fire', { rim: '$a', rows: EAT, dy: 1.6 }); T.slab(G, [0, 55, -5.4], [[-3, 3], [3, 3], [3, 0], [6, 0], [0, -6], [-6, 0], [-3, 0]], 0.8, { tone: () => ({ s: a.i & 1 ? 6 : 4 }) }); bulbs(T, Array.from({ length: 6 }, (_, i) => [(i / 5 * 2 - 1) * 12.4, 51.8, -4.6]), a.t); }
    else {
      T.box('sun', [0, 30, -7], [10.4, 8, 0.6], { st: 'cloth', tone: (l) => ({ s: Math.abs(l[0]) > 9 ? 2 : 3 }) }); T.box('jade', [5, 29.4, -6], [5, 5, 0.6], { tone: (l) => (Math.abs(l[0]) > 4 || Math.abs(l[1]) > 4 ? { r: 'wood', d: 1 } : { s: 1 }) }); T.stamp([5, 29.4, -5], ['##.##', '.....', '###.#', '.....', '##.##'], CR, 4);
      // the awning
      const w = 16.4, str = (p) => (mod(p[0] * 7, 1) < 0.5 ? { r: 'crimson', d: 0 } : { r: 'cream', d: -1 }); T.sheet('crimson', (p, q) => [(p * 2 - 1) * w, 45 - q * 7, -6 + q * 14], 28, 6, { st: 'cloth', tone: str }); T.sheet('crimson', (p, q) => [(p * 2 - 1) * w, 38 - q * (3.4 + sin(p * 7 * TAU + 1.4) * 0.9), 8.2], 28, 3, { st: 'cloth', tone: str }); T.box(CU, [0, 45.4, -7], [w, 1.2, 2], {}); for (const s of [-1, 1]) T.bar(G, [s * 14.6, 0, 6.6], [s * 15, 38, 7.4], 0.8);
      sign(T, [0, 53, -6], 14, 5.8, 'fire', { rim: '$a', rows: word('OPEN') }); bulbs(T, Array.from({ length: 8 }, (_, i) => [(i / 7 * 2 - 1) * 15, 46.6, -4.6]), a.t);
      // the cloche of all cloches, and rays behind it
      const C = T.sub([0, 69 + hit, -6]); for (let k = 0; k < 7; k++) { const b = (0.05 + (k / 6) * 0.9) * PI, L = k & 1 ? 16 : 19.4; T.slab(k & 1 ? 'crimson' : G, [0, 70, -9], [[9, -1.4], [L, -2.4], [L + 1.6, 0], [L, 2.4], [9, 1.4]], 0.6, { m: turn(0, b / rad, 0) }); } C.cyl(G, [0, 0, 0], 11.4, 0.9, { st: 'gloss' }); C.lathe(G, [0, 1, 0], [[0, 9.6], [2.4, 9.4], [6, 7.6], [9, 4], [10.4, 1.4], [11, 1]], { st: 'gloss', tone: (l) => (Math.abs(l[1] - 1.6) < 0.8 ? { r: CU, d: -1 } : 0) }); C.ball(G, [0, 13.4, 0], 2);
    }
  }
}

const LK = { look: { $a: 'crimson', $glow: 'fire' } }, up = (...L) => ({ eye: L.map((u) => Math.round(u * 0.707)) }), O = { all: true, ...LK }, CL = { idle: 6, fire: 4 };
const AIM = { ...aim(PIV, [15, 8.4], [16, 8.8], [16, 9.2], [17, 10]), eye: PIV.map((u, i) => Math.round((u + [8.4, 8.8, 9.2, 10][i]) * 0.707)) };
export default {
  grill_base: base(grill_base, CL, up(22, 24, 24, 24), O), popcorn_base: base(popcorn_base, CL, up(32, 47, 57, 69), O), fridge_base: base(fridge_base, CL, up(16, 18, 19, 20), O), noodle_base: base(noodle_base, CL, up(21, 25, 41, 43), O),
  toaster_base: base(toaster_base, CL, AIM, O), toaster_head: head(toaster_head, AIM, O), diner_base: base(diner_base, CL, up(20, 20, 20, 20), O),
};
export { PIV, BOWLU, BOWLR };
