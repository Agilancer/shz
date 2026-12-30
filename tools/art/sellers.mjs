// THE PEOPLE ON THE PACKS: whoever sells it, as they stand in Herrington Hollow (src/data/npcs.js), from the chest up. The same build as in the game:
// a wide round head that rests on the shoulders, so the chin covers the collar and there is no neck to be seen. x right, y up, z toward the eye;
// the ribbon with the name begins at y = -35. Faces look a little to the right (DX), like everybody in the game.
import { V, clamp, lerp, noise, rad } from './clay.mjs';
const sin = Math.sin, cos = Math.cos, hyp = Math.hypot, mod = (a, n) => ((a % n) + n) % n, FACE = [[1, 0, 0], [0, 0, 1], [0, -1, 0]], DX = 2, S2 = [-1, 1];
const rotM = (d) => [[cos(d * rad), sin(d * rad), 0], [-sin(d * rad), cos(d * rad), 0], [0, 0, 1]];

// ---- faces: set by hand, pixel by pixel. L lash, W white, D M B the iris from dark to light. The second eye is the first one mirrored; the shine is not.
const GAZE = {
  wide: ['..LLLLLL..', '.LLLLLLLLL', 'LLWDDDDDWL', 'L.WDDDDDDW', '..WDDDDDDW', '..WDMMMMDW', '..WDMBBMDW', '..WWDMBMDW', '...WWMMWW.'],
  keen: ['LLL.......', 'LLLLLLL...', '.LLLLLLLLL', '..WDDDDDLL', '..WDDDDDDW', '..WDMMMMDW', '..WDMBBMDW', '...WDMMDW.'],
  soft: ['...LLLLL..', '.LLLLLLLLL', 'LLLDDDDDLL', 'L.WDDDDDDW', '..WDMMMMDW', '..WDMBBMDW', '..WWDMMDW.', '...WWWWW..'],
  glad: ['...LLLL...', '..LLLLLL..', '.LLL..LLL.', 'LLL....LLL', 'LL......LL'],
};
const eyes = (k, y, kind, R, o = {}) => {
  const m = { L: ['ink', 0], W: ['snow', 6], D: [R, 1], M: [R, 3], B: [R, 5] }, A = GAZE[kind], g = o.gap ?? 5;
  for (const s of S2) { if (o.only && o.only !== s) continue; const x = s < 0 ? DX - g - 10 : DX + g; k.dots(s < 0 ? A : A.map((r) => [...r].reverse().join('')), x, y, m); if (kind === 'glad') continue; const i = x + (s < 0 ? 4 : 2); k.dots(['hh', 'hh', 'h.'], i, y + 3, { h: ['snow', 6] }); k.dots(['h'], i + 3, y + A.length - 3, { h: [R, 6] }); }
};
/** Brows: two strokes, `tilt` > 0 lowers the inner ends (determined), < 0 raises them (kind). */
const brows = (k, y, R, s, tilt = 1, o = {}) => { const g = o.gap ?? 6, n = o.n ?? 8; for (const q of S2) for (let i = 0; i < n; i++) { const x = q < 0 ? DX - g - n + i : DX + g + n - 1 - i, t = i / (n - 1), Y = y + Math.round(t * tilt - (q > 0 ? o.up || 0 : 0) * (1 - Math.abs(t - 0.4))); k.px(x, Y, R, s); if (i > 0 && (o.fat || i < n - 1)) k.px(x, Y + 1, R, s); if (o.fat && i > 1) k.px(x, Y + 2, R, Math.max(0, s - 1)); } };
const blush = (k, y, R, s) => { for (const q of S2) k.dots(['.pp.', 'pppp', '.pp.'], DX + (q < 0 ? -20 : 15), y, { p: [R, s] }); };
const MM = { L: ['crimson', 0], t: ['snow', 6], u: ['snow', 4], r: ['crimson', 3], p: ['crimson', 5], g: ['gold', 5] };
const MOUTH = {
  grin: ['LLLLLLLLLLLL', 'LttttttttttL', 'LttututuuttL', '.LrrrrrrrrL.', '..LLppppLL..', '....LLLL....'], open: ['LLLLLLLLL', 'LtttttttL', '.LrrrrrL.', '.LrpppL..'.slice(0, 9), '..LLLLL..'],
  smile: ['L.......L', '.L.....L.', '..LLLLL..'], smirk: ['.........L.', 'L.......LtL', '.LLLLLLLLL.'], small: ['L...L', '.LLL.'],
};
const mouth = (k, y, kind, x = 0) => { const A = MOUTH[kind]; k.dots(A, DX + x - (A[0].length >> 1), y, MM); };
const nose = (k, y, skin) => k.dots(['h.', '.s', 'ss'], DX, y, { h: [skin, 6], s: [skin, 2] });

// ---- bodies
/** A wide head whose chin (y - 19) hangs over the collar. No shade is thrown on it: under a hat or a fringe nobody would see the face. */
const head = (k, skin, y = 2, o = {}) => {
  const c = k.c; k.b(skin, [c.egg([0, -19, -4], [9, 8, 7])], { st: 'skin', d: -1 }); k.b(skin, [c.egg([0, y + 3, 0], [23, 20, 19]), c.egg([DX * 0.5, y - 5.6, 3], [21, 13.4, 17])], { k: 5, st: 'skin', id: 1, shade: 0, d: o.d || 0 });
  if (o.ears !== 0) for (const s of S2) k.b(skin, [c.egg([s * 22.6, y - 4, -1], [4.2, 5.6, 3])], { st: 'skin', id: 2 });
};
const trunk = (k, R, o = {}) => { const c = k.c, w = o.w ?? 31; k.b(R, [c.egg([0, -39, -8], [w, 21, 12]), ...S2.map((s) => c.ball([s * (w - 7), -31, -7], o.r ?? 10.5))], { k: 3, st: o.st || 'cloth', tone: o.tone }); };
/** Lapels and what is between them. */
const lapels = (k, R, trim, shirt) => { k.poly(shirt, [[-9, -14], [9, -14], [0, -42]], { z: 5, h: 1.4, e: 0.6, st: 'cloth' }); for (const s of S2) { k.poly(trim, [[s * 5, -12], [s * 17, -16], [s * 13.6, -33], [s * -0.4, -45]], { z: 6.4, h: 1.2, e: 0.6, st: 'metal' }); k.poly(R, [[s * 7, -11], [s * 19, -15], [s * 16, -32], [s * 2.4, -46]], { z: 7.6, h: 1.3, e: 0.8, st: 'cloth', d: 1 }); } };
/** Strands: [root, bend, tip, thick, thin]. */
const locks = (k, R, L, o = {}) => L.forEach((l, i) => { const [a, m, b, r0, r1 = 0.7] = l, P = [], q = []; for (let j = 0; j <= 7; j++) { const t = j / 7; P.push([0, 1, 2].map((n) => a[n] * (1 - t) ** 2 + 2 * m[n] * t * (1 - t) + b[n] * t * t)); q.push(lerp(r0, r1, t * t * 0.75 + t * 0.25)); } k.b(R, k.c.rope(P, q), { k: 0.8, st: 'hair', d: o.d || 0, hi: o.hi, tone: (p, z) => { const n = noise(z.nx * 3 + i * 5.3, i * 1.7, p[1] * 0.04); return n > 0.63 ? 1 : n < 0.35 ? -1 : 0; }, id: o.id ? o.id + i : undefined }); });
/** Hair that lies on the skull: strands drawn into one smooth shell. `cut(p)` true where the face looks out. */
const cap = (k, R, y, q, cut, o = {}) => k.b(R, [k.c.egg([0, y, o.z ?? -2], q)], { st: 'hair', d: o.d || 0, mask: cut, tone: (p) => { const a = Math.atan2(p[0], p[1] - y + 30) * 14, n = noise(a * 1.3, 2, 5); return n > 0.62 ? 1 : n < 0.36 ? -1 : 0; } });
const both = (L) => S2.flatMap((s) => L.map(([a, m, b, ...r]) => [[a[0] * s, a[1], a[2]], [m[0] * s, m[1], m[2]], [b[0] * s, b[1], b[2]], ...r]));

/** T: tools of cards.mjs: hand, hf, starP, curve. */
export const sellers = (T) => {
  const { hand, hf, starP, curve } = T, spark = (k, x, y, r, R = 'sun', z = 26) => k.poly(R, starP(4, r * 1.5, r * 0.36), { x, y, z, h: 0.8, e: 0.3, st: 'glow' });
  const star = (k, R, x, y, r, z) => k.poly(R, starP(5, r, r * 0.5), { x, y, z, h: 1.8, e: 1, st: 'metal' });
  const mohawk = (k, y) => { cap(k, 'hairPink', y + 3.4, [23.8, 20.8, 19.6], (p) => p[1] < y + 6 || (Math.abs(p[0]) < 12 && p[2] > 0) || (p[2] > 9 && p[1] < y + 11), { d: -1, z: -1 }); locks(k, 'hairPink', [[[0, y + 17, -4], [3, y + 40, -4], [13, y + 45, -2], 11, 1.5], [[-6, y + 16, 4], [-14, y + 34, 5], [-5, y + 44, 2], 8.6, 1.2], [[7, y + 16, 4], [16, y + 29, 5], [16, y + 38, 2], 7.6, 1], [[0, y + 17, 9], [-3, y + 32, 14], [5, y + 41, 8], 9, 1.2], [[-5, y + 17, 12], [-12, y + 25, 16], [-10, y + 32, 10], 6, 0.9], [[6, y + 17, 12], [12, y + 23, 17], [13, y + 29, 11], 5.6, 0.9], [[-2, y + 18, 15], [6, y + 20, 23], [9, y + 9, 20], 5.4, 0.8], [[-3, y + 18, 15], [-9, y + 17, 22], [-8, y + 10, 20], 4.4, 0.8]], { id: 920 }); };
  const bobHair = (k, y, top) => { const c = k.c; k.b('hairBrown', [c.egg([0, y - 1, -9], [28, 21, 13])], { st: 'hair', d: -1 }); if (top) cap(k, 'hairBrown', y + 4, [25.4, 22.4, 21], (p) => p[1] < y + 7 && p[2] > 2, {}); locks(k, 'hairBrown', [...both([[[16, y + 14, 9], [29, y + 8, 9], [23, y - 15, 8], 7.4, 2.4], [[13, y + 16, 14], [25, y + 9, 17], [21, y - 6, 15], 5.4, 1.4]]), ...(top ? [[[4, y + 22, 12], [-14, y + 24, 23], [-19, y + 6, 17], 6.4, 1], [[4, y + 22, 13], [-5, y + 23, 26], [-9, y + 7, 21], 6, 1], [[5, y + 22, 13], [9, y + 22, 26], [5, y + 8, 22], 5.4, 0.9], [[4, y + 22, 12], [19, y + 22, 22], [18, y + 6, 17], 6.2, 1], [[2, y + 24, 2], [-2, y + 36, 4], [-13, y + 33, 4], 3.4, 0.8], [[3, y + 24, 1], [7, y + 35, 3], [13, y + 31, 3], 2.8, 0.7]] : [[[-6, y + 14, 16], [-13, y + 12, 24], [-15, y + 5, 19], 4.6, 0.9], [[4, y + 14, 16], [0, y + 12, 26], [-5, y + 7, 22], 4.4, 0.9], [[8, y + 14, 16], [15, y + 12, 24], [16, y + 5, 19], 4.6, 0.9]])], { id: 940 }); };
  const glasses = (k, y) => { const c = k.c; k.b('gold', [c.ring([DX - 10, y, 22], 8.8, 1.15, FACE), c.ring([DX + 10, y, 22], 8.8, 1.15, FACE), c.bar([DX - 2, y + 2, 23.4], [DX + 2, y + 2, 23.4], 1)], { k: 0, st: 'metal' }); for (const s of S2) k.dots(['..w', '.w.', 'w..'], DX + s * 10 + 2, -y + 2, { w: ['snow', 6] }); };
  const P = {
    // the smith: bald, red beard to the belt, steel fists, and something loud under one arm
    garrick(k, c) {
      trunk(k, 'char', { w: 34, r: 12 }); for (const s of S2) k.b('leather', [c.bar([s * 13, -17, 4], [s * 22, -22, 1], 3.4)], { st: 'leather' }); head(k, 'skin1', 9);
      for (const s of S2) k.b('gold', [c.ring([s * 24, -2, 2], 2.4, 0.9, FACE)], { st: 'metal' });
      const L = []; for (let i = 0; i < 17; i++) { const u = (i / 16) * 2 - 1, a = 1 - u * u, z = 15 * Math.sqrt(Math.max(0, 1 - u * u * 0.8)); L.push([[u * 22, 7 - a * 8, z], [u * 29, -13, z + 6], [u * 15 + (i % 2) * 2, -26 - a * 13 - (i % 3) * 2, z + 1], 5, 1]); } locks(k, 'hairRed', L, { id: 900, d: -1, hi: 4 });   /* a beard, never the colour of a cheek */
      k.b('skin1', [c.egg([DX, 1.4, 22], [4.6, 3.8, 4])], { st: 'skin', d: 0 }); locks(k, 'hairRed', both([[[1, -2.4, 23], [11, -1, 28], [21, -11, 20], 5, 0.9]]), { id: 890, hi: 4 });
      eyes(k, -13, 'keen', 'leather'); brows(k, -17, 'hairRed', 2, 3, { fat: 1, n: 9, up: 2 }); k.dots(['LLLLLLLLL', 'LttgtttuL', '.LLLLLLL.'], DX - 4, 5, MM); k.dots(['ss.', '.ss', '..s', '..ss'], 14, -22, { s: ['skin1', 5] });
      // the cannon: a barrel, three bands, a bell with embers in it
      const a = [22, -44, 13], b = [33, 24, 27], q = (t) => V.add(a, V.mul(V.sub(b, a), t)); k.cyl('steel', q(0), q(0.9), 7.4, 6.4, { st: 'metal' }); for (const t of [0.3, 0.62]) k.cyl('brass', q(t), q(t + 0.07), 8.6, 8.4, { st: 'metal' }); k.cyl('brass', q(0.82), q(0.99), 7, 11, { st: 'metal' }); k.cyl('ink', q(0.985), q(1), 9, 9, { st: 'dark' }); k.cyl('fire', q(1), q(1.008), 6, 5, { st: 'glow' });
      for (const [x, y, r] of [[30, 38, 2.2], [37, 33, 1.7], [26, 32, 1.4]]) k.ball('fire', x, y, 28, r, { st: 'glow' });
      hand(c, hf([33, -34, 22], [-0.35, 1, 0.1], [0.25, 0, 1]), { R: 'steel', st: 'metal', cuff: 'brass', cuffSt: 'metal', curl: [0.8, 0.86, 0.86, 0.8], s: 1, z: 2, thumb: [0.9, 1, -0.6] });
      hand(c, hf([-31, -30, 18], [0.1, 1, 0.12], [0, 0, 1]), { R: 'steel', st: 'metal', cuff: 'brass', cuffSt: 'metal', curl: [0.98, 1, 1, 0.98], s: -1, z: 2.3, thumb: [0.5, 0.9, -0.9], id: 760 }); for (let i = 0; i < 3; i++) k.ball('fire', -37.6 + i * 5.6, -12.4 + (i === 1 ? 1 : 0), 27, 1.5, { st: 'glow' });
    },
    // the boxer: one glove in your face, one in reserve. For the Drip Pack the same person, dressed up
    stevie(k, c, drip) {
      if (drip) {
        for (const s of S2) for (let i = 0; i < 6; i++) { const a = (104 - i * 21) * rad, l = 42 - i * 4; k.egg('snow', s * (9 + cos(a) * l * 0.6), -7 + sin(a) * l * 0.6, -18 + i, [l * 0.54, 5.2, 2.4], { rot: s > 0 ? a / rad : 180 - a / rad, st: 'cloth' }); }
        trunk(k, 'violet', { w: 33 }); head(k, 'skin3', 1, { d: 1 }); mohawk(k, -2);
        // crown, shades, fur, chain
        k.b('gold', [c.lathe([0, 15, 1], [[-3, 22.6], [3, 23.6]])], { st: 'metal', k: 0 }); for (let i = -2; i <= 2; i++) k.poly('gold', [[-4.6, -4], [4.6, -4], [0, i ? 9 : 12]], { x: i * 9.6, y: 20 - Math.abs(i) * 0.6, z: 22 - i * i * 3, h: 1.6, e: 0.8, st: 'metal' }); for (let i = -2; i <= 2; i++) k.ball(['red', 'cyan', 'red', 'cyan', 'red'][i + 2], i * 9.6, 15.4, 25 - i * i * 2.8, 2.2, { st: 'gloss' }); k.ball('cyan', 0, 33, 22, 2.4);
        k.b('ink', [c.box([DX - 10, -0.6, 20], [9.6, 6.4, 2.6], 2.4), c.box([DX + 10, -0.6, 20], [9.6, 6.4, 2.6], 2.4), c.box([DX, 2.6, 21], [4, 1.6, 2], 0.6)], { k: 0, st: 'gloss', d: 1 }); k.b('gold', [c.bar([-20, 5.6, 19], [DX + 20, 5.6, 19], 1.2)], { st: 'metal' }); for (const s of S2) k.dots(['..ww.', '.ww.w', 'ww.w.', 'w.w..'], DX + s * 10 - 5, -3, { w: ['cyan', 5] });
        for (const s of S2) k.b('gold', [c.ring([s * 24, -8, 2], 3, 1, FACE)], { st: 'metal' }); k.b('snow', [-27, -19.6, -11.6, -3.6, 4.6, 12.6, 20.6, 28].map((x, i) => c.ball([x, -19 - (1 - (x / 28) ** 2) * 4 - (i & 1), 8 + (1 - (x / 28) ** 2) * 8], 6.6)), { k: 0.6, st: 'cloth' });
        for (let i = 0; i <= 8; i++) { const t = i / 4 - 1; k.b('gold', [c.ring([t * 14, -22 - (1 - t * t) * 8, 20], 2.1, 0.95, FACE)], { st: 'metal' }); } star(k, 'gold', 0, -32, 7.6, 25); brows(k, -9, 'hairPink', 2, 1, { n: 7, up: 1 }); mouth(k, 9, 'grin', 1); k.dots(['g'], DX + 3, 10, MM);
        hand(c, hf([-31, -33, 22], [-0.06, 1, 0], [0, 0, -1]), { R: 'skin3', st: 'skin', cuff: 'gold', cuffSt: 'metal', curl: [0.04, 0.04, 1, 1], s: 1, z: 1.8, thumb: [0.1, 0.7, 1], spread: 0.34, id: 760 }); return;
      }
      trunk(k, 'magenta', { w: 32 }); k.b('magenta', [c.egg([0, -21, 0], [17, 8, 12])], { st: 'cloth' }); k.b('snow', c.rope([[-15, -14, 8], [-9, -19, 13], [0, -21, 15], [9, -19, 13], [15, -14, 8]], 2.3), { st: 'cloth', k: 0.6 }); head(k, 'skin3', 1); mohawk(k, 1);
      eyes(k, -5, 'wide', 'cyan'); brows(k, -9, 'hairPink', 2, 3, { fat: 1, up: 1 }); nose(k, 4, 'skin3'); mouth(k, 8, 'grin'); k.dots(['g'], DX - 2, 9, MM); for (const s of S2) k.b('gold', [c.ring([s * 24, -8, 2], 2.4, 0.9, FACE)], { st: 'metal' }); k.dots(['.ccc.', 'cckcc', '.ccc.'], 17, 5, { c: ['cream', 5], k: ['cream', 3] });
      const glove = (x, y, z, r, s) => { k.b('red', [c.egg([x, y, z], [r, r * 0.95, r * 0.86]), c.egg([x - s * r * 0.2, y - r * 0.5, z - 1], [r * 0.8, r * 0.7, r * 0.7])], { k: 3, st: 'gloss' }); k.b('red', [c.egg([x - s * r * 0.72, y - r * 0.1, z + r * 0.42], [r * 0.4, r * 0.56, r * 0.42], rotM(s * 14))], { st: 'gloss', k: 1 }); };
      k.b('skin3', [c.bar([27, -33, -2], [38, -30, 4], 8, 7), c.bar([39, -30, 6], [34, -10, 8], 7, 6)], { k: 2.6, st: 'skin' }); k.b('gold', [c.lathe([34, -10, 8], [[-3.4, 8], [3.4, 8.6]], rotM(10))], { st: 'gloss' }); glove(32, 1, 10, 11.4, 1); k.cyl('gold', [-37, -40, 14], [-32, -31, 22], 11, 12, { st: 'gloss' }); glove(-27, -20, 30, 16.4, -1);
    },
    // the curator: bob, gold glasses, plum coat. With a hard hat and bricks, or with goggles and a wrench
    jamie(k, c, works) {
      trunk(k, 'plum'); lapels(k, 'plum', 'gold', 'cream'); bobHair(k, 1, works); head(k, 'skin0', 1, { ears: 0, d: 1 });
      if (!works) { k.b('sun', [c.egg([0, 13, -1], [27, 23, 24])], { mask: (p) => p[1] < 13.6, st: 'gloss' }); k.b('sun', [c.egg([0, 13.4, 5], [30, 3.4, 25])], { d: -1, st: 'gloss' }); k.b('sun', [c.box([0, 25, 3], [4.6, 13, 18], 3.4)], { d: 1, st: 'gloss', mask: (p) => p[1] < 16 }); for (const s of S2) k.b('sun', [c.box([s * 13, 22, 3], [2, 10, 16], 1.6)], { d: 0, st: 'gloss', mask: (p) => p[1] < 16 }); k.disc('plum', 0, 23, 6.6, { z: 21.4, h: 1.4, e: 0.6 }); star(k, 'gold', 0, 23, 5, 23.4); }
      else { k.b('leather', [c.lathe([0, 16, 0], [[-2.6, 25.4], [2.6, 24.6]])], { k: 0, st: 'leather' }); for (const s of S2) { k.b('brass', [c.ring([DX * 0.5 + s * 10, 18, 24], 7.6, 2.1, FACE)], { st: 'metal' }); k.egg('toxic', DX * 0.5 + s * 10, 18, 23.4, [6.2, 6.2, 2.4]); k.dots(['.ww', 'ww.', 'w..'], DX * 0.5 + s * 10 - 4, -22, { w: ['snow', 6] }); } k.b('brass', [c.bar([-1.4, 18, 25], [3.4, 18, 25], 1.4)], { st: 'metal' }); }
      eyes(k, -5, 'wide', 'violet'); glasses(k, 0); nose(k, 5, 'skin0'); mouth(k, 9, works ? 'smirk' : 'open'); blush(k, 7, 'crimson', 5); if (!works) brows(k, -10, 'hairBrown', 2, -1, { n: 7 });
      if (!works) {
        const B = (x, y, z, d = 0) => k.box('brick', x, y, z, [9.6, 5, 7], { e: 1, st: 'cloth', d: 1 + d, tone: (p) => (hyp(mod(p[0] - x + 40, 7) - 3.5, mod(p[1] - y + 40, 5.4) - 2.7) < 0.9 ? -1 : 0) }); for (const [x, y, d] of [[-20.4, -35, 0], [0, -35, 0], [20.4, -35, 0], [-10.4, -24.4, 0], [10, -24.4, 0]]) B(x, y, 22, d); k.b('cream', [c.box([0, -29.7, 21], [30, 0.9, 6], 0.3)], { st: 'cloth', d: -1 });
        for (const s of S2) { k.b('plum', [c.bar([s * 31, -40, 10], [s * 31, -33, 18], 7.4, 6.6)], { st: 'cloth' }); k.b('gold', [c.bar([s * 30.6, -31.4, 19], [s * 30, -30, 20.4], 6.2, 6)], { st: 'metal' }); k.b('skin0', [c.egg([s * 27, -27, 25], [5.6, 6, 5])], { st: 'skin' }); for (let i = 0; i < 4; i++) k.b('skin0', [c.bar([s * 26, -23.6 - i * 3, 29], [s * 19.4, -24 - i * 3, 30.4], 1.9, 1.7)], { st: 'skin' }); }
        k.poly('steel', [[0, 20], [8.6, 3], [6.4, -3], [-6.4, -3], [-8.6, 3]], { x: 35, y: 10, z: 24, h: 1.4, e: 1, st: 'metal', tone: (p) => (p[0] > 35 ? 1 : -1) }); k.rod('gun', [35, 8, 25], [35, 1, 25], 1.8, 1.8, { st: 'metal' }); k.rod('red', [35, 1, 25], [33, -14, 25], 3.2, 3.8, { st: 'gloss' }); k.b('brass', [c.bar([35, 1.4, 25], [34.8, -0.4, 25], 3.8)], { st: 'metal' });
      } else { wrench(k, -32, -8); turret(k, 27, -26); spark(k, -14, 37, 2.4); spark(k, 37, 12, 2.4); }
    },
    // the veiled one: hair to the waist, a jewel on the brow, a light in the hand
    lily(k, c) {
      k.b('hairViolet', [c.egg([0, -4, -12], [32, 36, 12])], { st: 'hair', d: -2, tone: (p) => (noise(p[0] * 0.3, p[1] * 0.04, 3) > 0.6 ? 1 : 0) }); trunk(k, 'navy', { w: 33, tone: (p) => (hyp(mod(p[0] + 41, 11) - 5, mod(p[1] + 44 + (Math.floor((p[0] + 41) / 11) & 1) * 5, 10) - 5) < 1.2 ? { r: 'gold', s: 5 } : 0) }); k.poly('violet', [[-13, -14], [13, -14], [18, -44], [-18, -44]], { z: 4, h: 2, e: 1.4, st: 'cloth' }); k.b('gold', c.rope([[-24, -19, 3], [-10, -27, 8], [0, -30, 9], [10, -27, 8], [24, -19, 3]], 1.7), { st: 'metal', k: 0.4 }); k.poly('cyan', [[0, 5], [4, 0], [0, -6], [-4, 0]], { y: -31, z: 11, h: 2, e: 1.6 });
      head(k, 'skin5', 4, { ears: 0 }); cap(k, 'hairViolet', 8, [26, 23.4, 21], (p) => p[1] < 12 && p[2] > 2, {});
      locks(k, 'hairViolet', [...both([[[14, 20, 10], [33, 10, 11], [25, -38, 13], 8.4, 3], [[11, 22, 14], [27, 13, 18], [23, -22, 17], 6, 1.4]]), [[1, 29, 11], [-17, 28, 21], [-20, 6, 17], 6.4, 1], [[1, 29, 12], [-9, 28, 26], [-11, 9, 21], 6, 1], [[1, 29, 13], [1, 28, 27], [-1, 10, 22], 5.6, 1], [[1, 29, 12], [10, 28, 26], [9, 9, 21], 6, 1], [[1, 29, 11], [19, 27, 21], [20, 6, 17], 6.4, 1]], { id: 970 });
      // the veil: pleats from the bridge of the nose, coins along the edge
      const edge = (x) => -1.6 - (x / 21) ** 2 * 0.5; k.b('violet', [c.egg([DX * 0.5, -6, 4], [22, 15, 19]), c.box([0, -18, 10], [16, 9, 8], 5)], { k: 4, st: 'cloth', d: 1, mask: (p) => p[1] > edge(p[0]) || p[1] < -26.4 + Math.abs(sin(p[0] * 0.42)) * 2.6, tone: (p) => { const q = sin(p[0] * 0.8 + sin(p[1] * 0.16) * 0.7); return q > 0.45 ? 1 : q < -0.55 ? -1 : 0; } }); for (let i = -5; i <= 5; i++) k.disc('gold', DX * 0.5 + i * 4, edge(i * 4) - 0.6, 1.9, { z: 24.6 - i * i * 0.55, st: 'metal' });
      eyes(k, -9, 'soft', 'magenta'); for (const s of S2) k.dots(s < 0 ? ['L..', '.L.'] : ['..L', '.L.'], DX + (s < 0 ? -17 : 15), -9, { L: ['ink', 0] }); brows(k, -13, 'hairViolet', 1, -1, { n: 7 });
      k.b('gold', c.rope([[-19, 20, 16], [-8, 17.6, 25], [1, 16, 27], [10, 17.6, 25], [19, 20, 16]], 1), { st: 'metal', k: 0.2 }); k.poly('cyan', [[0, 5.4], [3.8, 0], [0, -5.4], [-3.8, 0]], { x: 1, y: 14.4, z: 27.6, h: 2, e: 1.6 });
      hand(c, hf([32, -36, 20], [0.02, 1, 0.1], [0, 0, -1]), { R: 'skin5', st: 'skin', cuff: 'gold', cuffSt: 'metal', curl: [0.34, 0.22, 0.2, 0.3], s: -1, z: 1.75, thumb: [1.1, 0.8, 0.1], spread: 0.34 }); k.ball('plasma', 33, 1, 24, 9.4, { st: 'gloss', d: 1 }); k.poly('psy', curve([[0, 11], [1.4, 6.6], [5.4, 3.4], [7.6, -2.4], [6, -7.6], [0, -10], [-6, -7.6], [-7.6, -2.4], [-5, 0.8], [-3.6, 4.4], [-1.6, 3.4], [-1.4, 7.4]], 4).map(([a, b]) => [a * 0.62, b * 0.62]), { x: 33, y: 1.4, z: 34, h: 1.6, e: 1.2, st: 'glow' }); for (const [x, y, r] of [[-36, 22, 3], [-38, -6, 2.2], [38, 20, 2.6], [25, 36, 2], [-26, 37, 2.2]]) spark(k, x, y, r);
    },
    // the gem cutter: golden band, a moustache one could hang a coat on, a glass in one eye
    zafir(k, c) {
      trunk(k, 'teal'); lapels(k, 'teal', 'gold', 'cream'); k.b('hairInk', [c.egg([0, 2, -9], [26, 20, 13])], { st: 'hair', d: -1 }); head(k, 'skin2', 2, { d: -1 }); cap(k, 'hairInk', 7, [25, 22, 20.6], (p) => p[1] < 13 && p[2] > 1, {});
      locks(k, 'hairInk', [...both([[[17, 11, 9], [26, 5, 9], [23, -8, 8], 5.4, 1.4]]), [[-12, 21, 12], [2, 33, 18], [20, 20, 13], 7, 1.4], [[-14, 20, 9], [-8, 35, 11], [12, 30, 8], 7.4, 1.6], [[-6, 25, 0], [4, 41, 2], [16, 34, 2], 6, 1.4], [[2, 26, -2], [14, 38, 0], [22, 27, 0], 5.4, 1.2]], { id: 980 });
      k.b('sun', [c.lathe([0, 13.4, 0], [[-3.4, 24.6], [3.4, 24]])], { k: 0, st: 'cloth', tone: (p) => (mod(p[0] + p[1] * 1.6 + 60, 9) < 1.4 ? -1 : 0) }); locks(k, 'sun', [[[-23, 14, 2], [-34, 18, 4], [-38, 4, 4], 4, 1.8], [[-23, 12, 3], [-31, 8, 5], [-32, -6, 5], 3.6, 1.6]], { id: 1100 }); k.egg('sun', -24.6, 13.4, 4, [4, 4.6, 4], { st: 'cloth' }); k.poly('cyan', [[-6, 4], [6, 4], [7.6, 0], [0, -6.4], [-7.6, 0]], { x: DX, y: 13.6, z: 25, h: 2, e: 1.8 });
      eyes(k, -5, 'keen', 'sun', { only: -1 }); k.b('gold', [c.lathe([DX + 10, 0, 20], [[-1, 9], [0, 10.2], [5, 9.4], [6.4, 8]], FACE)], { st: 'metal', k: 0 }); k.disc('ice', DX + 10, 0, 8, { z: 26.4, h: 0.8, e: 0.6, d: 1 }); k.dots(['.LLLLLLLLL.', 'LLLLLLLLLLL', 'WWDDDDDDDWW', 'WDDMMMMMDDW', 'WDMMBBBMMDW', 'WDMMBBBMMDW', 'WWDMMMMMDWW', '.WWDDDDDWW.', '...WWWWW...'], DX + 5, -5, { L: ['ink', 0], W: ['snow', 6], D: ['sun', 1], M: ['sun', 3], B: ['sun', 5] }); k.dots(['hh', 'hh'], DX + 7, -2, { h: ['snow', 6] }); k.dots(['g', 'g', 'g', '.', 'g'], DX + 19, 6, { g: ['gold', 4] }); brows(k, -9, 'hairInk', 1, 2, { fat: 1 }); k.b('skin2', [c.egg([DX, -4.4, 22], [3.6, 3, 3.4])], { st: 'skin', d: -1 });
      locks(k, 'hairInk', both([[[1, -7.4, 23], [12, -15, 27], [21, -9, 21], 4.6, 2], [[18, -11, 22], [27, -9, 21], [23, -1, 21], 2.2, 0.8]]), { id: 990, d: 1 }); mouth(k, 12, 'small');
      hand(c, hf([-29, -37, 20], [-0.02, 1, 0.1], [0, 0, 1]), { R: 'sun', cuff: 'cyan', cuffSt: 'metal', curl: [0.3, 0.24, 0.24, 0.34], s: -1, z: 1.9, thumb: [1, 1, -0.4], spread: 0.2 });
    },
    // the animal keeper: red ponytail, tan hoodie, both arms full, and somebody on her head
    rowena(k, c) {
      trunk(k, 'tan'); k.b('tan', [c.egg([0, -17, -9], [25, 9, 9])], { st: 'cloth', d: -1 }); locks(k, 'hairRed', [[[-12, 24, -4], [-37, 40, -2], [-36, -2, 0], 9, 1.6], [[-12, 22, -3], [-30, 30, 2], [-29, 2, 3], 7, 1.2], [[-13, 25, -6], [-44, 34, -6], [-41, 8, -4], 6, 1]], { id: 1020 }); head(k, 'skin0', 4); cap(k, 'hairRed', 8.6, [25.4, 22.4, 21], (p) => p[1] < 13 && p[2] > 1, {});
      k.b('jade', [c.ring([-17, 25, -1], 6, 2.8, rotM(48))], { st: 'cloth' }); locks(k, 'hairRed', [...both([[[16, 15, 10], [27, 8, 11], [23, -12, 10], 5.6, 1]]), [[2, 28, 12], [-17, 27, 22], [-20, 8, 17], 6.4, 1], [[2, 28, 13], [-7, 28, 27], [-11, 11, 22], 6, 0.9], [[3, 28, 13], [7, 27, 27], [2, 12, 23], 5.6, 0.9], [[3, 28, 12], [19, 26, 22], [20, 8, 17], 6.4, 1]], { id: 1000 });
      eyes(k, -7, 'wide', 'jade'); brows(k, -11, 'hairRed', 1, -1, { n: 7 }); nose(k, 3, 'skin0'); mouth(k, 6, 'open'); blush(k, 4, 'crimson', 5); for (const x of [-15, -12, 17, 20]) k.dots(['f', '.'], DX + x - 1, 3 + (x & 1), { f: ['skin0', 2] });
      // a slime, housebroken
      k.b('toxic', [c.egg([9, 32, 14], [11, 8, 9]), c.egg([9, 27.6, 14], [13, 4, 10])], { k: 3, st: 'gloss' }); k.dots(['kk...kk', 'kw...kw', 'kk...kk'], 6, -34, { k: ['ink', 0], w: ['snow', 6] }); k.dots(['k..k', '.kk.'], 8, -31, { k: ['toxic', 0] });
      // a cat that disapproves
      for (const s of S2) { k.poly('char', [[-25 + s * 12.4, -11], [-25 + s * 12, 0], [-25 + s * 2, -7]], { z: 20, h: 3, e: 1.4, st: 'cloth', d: 1 }); k.poly('hairPink', [[-25 + s * 10.4, -9], [-25 + s * 10.6, -3.6], [-25 + s * 5, -7]], { z: 22.6, h: 1, e: 0.4, st: 'cloth' }); } k.b('char', [c.egg([-25, -20, 21], [15.4, 13, 11])], { st: 'cloth', d: 1, tone: (p) => (p[1] > -14 && Math.abs(mod(p[0] + 25 + 40, 5) - 2.5) < 0.9 && Math.abs(p[0] + 25) < 7 ? -1 : 0) }); k.b('snow', [c.egg([-24.4, -25, 30], [6, 4, 4])], { st: 'cloth' });
      for (const x of [-34, -24]) k.dots(['LLLLLLL', 'yyyLyyy', '.yyLyy.', '..yyy..'], x, 15, { L: ['ink', 0], y: ['acid', 5] }); k.dots(['ppp', '.p.'], -26, 21, { p: ['hairPink', 3] }); k.dots(['.LLL.', 'L...L'], -27, 24, { L: ['ink', 0] }); for (const [x, y] of [[-40, 22], [-40, 25], [-15, 22], [-15, 25]]) k.dots(['www'], x, y, { w: ['snow', 5] });
      // a dog that does not
      k.b('snow', [c.egg([24, -20, 21], [14.4, 13, 11]), c.egg([24, -25.6, 30], [8.4, 6.6, 6])], { k: 3, st: 'cloth', tone: (p) => (Math.abs(p[0] - 24.6) > 4 && p[1] > -23.6 ? { r: 'rust' } : 0) }); for (const s of S2) k.egg('rust', 24 + s * 14, -21, 25, [5, 11, 3.6], { rot: s * 16, st: 'cloth', d: -1 }); k.b('ink', [c.egg([24, -21, 36], [3.4, 2.6, 2.4])], { st: 'gloss', d: 1 });
      for (const x of [15, 28]) k.dots(['.kkk.', 'kwwkk', 'kwkkk', 'kkkkk', '.kkk.'], x, 13, { k: ['ink', 0], w: ['snow', 6] }); k.dots(['LL.L.LL', '..LLL..', '..rrr..', '..rpr..', '...r...'], 21, 25, { L: ['ink', 0], r: ['red', 3], p: ['red', 5] });
    },
  };
  const wrench = (k, x, y) => { const c = k.c; k.b('steel', [c.bar([x, y - 24, 15], [x, y + 20, 15], 4.4), c.lathe([x, y + 28, 15], [[-3.6, 10.4], [-2.4, 12], [2.4, 12], [3.6, 10.4]], FACE)], { k: 2.4, st: 'metal', cut: [c.box([x, y + 37, 15], [4.6, 11, 9], 0.6)] }); k.b('plum', [c.bar([x - 1, y - 34, 10], [x, y - 25, 15], 8, 7.4)], { st: 'cloth' }); k.b('gold', [c.bar([x, y - 23.6, 15], [x, y - 22, 15.6], 7, 6.8)], { st: 'metal' }); k.b('skin0', [c.egg([x + 1, y - 12, 17], [7, 8, 6.4])], { st: 'skin' }); for (let i = 0; i < 4; i++) k.b('skin0', [c.bar([x + 6, y - 6 - i * 4.2, 21], [x - 4.6, y - 6.8 - i * 4.2, 23], 2.3, 2)], { st: 'skin' }); };
  const turret = (k, x, y) => { const c = k.c; k.b('gun', [c.box([x, y - 10, 22], [13, 6, 9], 2)], { st: 'metal' }); k.b('sun', [c.box([x, y + 5, 22], [12, 10, 9], 4.4)], { st: 'gloss' }); k.b('gun', [c.lathe([x - 3, y + 4, 30], [[0, 5.4], [8, 4.8], [8.6, 6.4], [13, 6.4]], FACE)], { st: 'metal', k: 0 }); k.disc('ink', x - 3, y + 4, 4, { z: 44, h: 0.6, e: 0.2 }); k.ball('red', x + 7, y + 9, 31, 2.6, { st: 'glow' }); k.rod('gun', [x + 6, y + 14, 22], [x + 9, y + 23, 22], 1.1, 1, { st: 'metal' }); k.ball('red', x + 9, y + 24, 22, 2.4, { st: 'glow' }); };
  return P;
};
