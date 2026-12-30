// THE WITCH'S PROPS: what her towers, their parts and her creatures share. Everything stands in the kit's own space: x right, u up, z toward the eye.
import { kit, fire, sin, cos, PI, hyp, mod, mix, stripes, planks, worn, band, X90, Z90, FLATM, turn, V, TAU, rad, lerp, clamp, noise, hash } from '../towerkit.mjs';
export const CL = { st: 'cloth' }, BREW = ['fire', 'ice', 'toxic'];
/** Old wood: long dark streaks, a pale edge here and there. */
export const bark = (s = 0) => (l) => { const n = noise(l[0] * 0.9 + s, l[1] * 0.2, l[2] * 0.9 + s); return n > 0.7 ? 1 : n < 0.3 ? -1 : 0; };
/** A crooked post from p to q: no two of hers are straight. */
export const post = (T, p, q, r = 1.5, o = {}) => { const n = o.n ?? 4, s = o.s ?? p[0], L = Array.from({ length: n + 1 }, (_, i) => (i && i < n ? V.add(V.mix(p, q, i / n), [(hash(i, s * 3) - 0.5) * (o.j ?? 2.6), 0, (hash(i, s * 5, 2) - 0.5) * (o.j ?? 2.6) * 0.6]) : V.mix(p, q, i / n))); T.rope(o.r || 'wood', L, L.map((_, i) => lerp(r, r * (o.thin ?? 0.72), i / n)), { ...CL, tone: bark(s), d: o.d || 0 }); };
/** Where the eyes and the grin are cut into a pumpkin. lit: there is a candle in it. */
export const face = (R, sq, lit, o = {}) => (l) => {
  if (l[2] < R * 0.16) return 0; const x = l[0] / R, y = l[1] / (R * sq), ax = Math.abs(x), I = (k) => (lit ? { r: o.fr || 'fire', s: k } : { r: 'ink', s: 1 }), ey = y - 0.1; if (ey > 0 && ey < 0.5 && Math.abs(ax - 0.4) < 0.27 * (1 - ey / 0.52)) return I(ey > 0.22 ? 5 : 6);
  if (R > 8 && y > -0.12 && y < 0.06 && ax < 0.11 * (1 - (y + 0.12) / 0.2)) return I(5);
  const w = o.grin ?? 0.76, my = y + 0.44 - x * x * 0.62, h = 0.25 * (1 - (ax / w) ** 4); if (ax < w && Math.abs(my) < h) { if ((my > 0.02 && Math.abs(ax - 0.24) < 0.085) || (my < -0.02 && ax < 0.09) || (my < 0 && Math.abs(ax - 0.5) < 0.07)) return 0; return I(Math.abs(my) > h * 0.7 ? 5 : 6); } return 0;
};
/** A pumpkin in ribs. o: yaw, tilt, face, lit, sq, r, stem, grin. */
export function jack(T, p, R, o = {}) {
  const S = T.sub(p, o.m || turn(o.yaw || 0, 0, o.tilt ?? -26)), sq = o.sq ?? 0.84, n = 8, r = o.r || 'fire', F = o.face === 0 ? null : face(R, sq, o.lit, o), rib = (l) => { const b = Math.abs(mod((Math.atan2(l[0], l[2]) / TAU) * n + 0.5, 1) - 0.5); return b > 0.38 ? -1 : 0; }, tone = (l, q) => (F && F(l, q)) || rib(l), st = { st: 'skin', hi: 4, ao: o.ao };
  if (R < 5) S.egg(r, [0, 0, 0], [R, R * sq, R], { ...st, tone }); else S.blob(r, [['egg', [0, 0, 0], [R * 0.8, R * sq * 0.86, R * 0.8]], ...Array.from({ length: n }, (_, i) => { const b = (i / n) * TAU; return ['egg', [sin(b) * R * 0.46, 0, cos(b) * R * 0.46], [R * 0.56, R * sq, R * 0.56]]; })], { ...st, k: R * 0.08, tone });
  const h = R * sq * 0.86; if (o.stem !== 0) S.rope('jade', [[0, h, 0], [R * 0.06, h + R * 0.3, -R * 0.06], [R * 0.3, h + R * 0.52, 0]], [Math.max(1, R * 0.2), Math.max(0.8, R * 0.14), Math.max(0.6, R * 0.1)], { ...CL }); return S;
}
/** A candle with its drips. Its flame is painted last, so put it where nothing stands before it. */
export function candle(T, p, h, r = 1.6, t = 0, o = {}) { T.lathe(o.r || 'cream', p, [[0, r * 1.7], [0.7, r * 1.2], [h - 0.7, r], [h, r * 0.8]], { st: 'bone', tone: (l) => { const d = noise(Math.atan2(l[2], l[0]) * 2.4 + 9, p[0]) * h; return h - l[1] < d * 0.8 ? 1 : 0; } }); if (o.f !== 0) fire(T, [p[0], p[1] + h + 0.8, p[2]], o.f ?? 3, t + p[0] * 0.13, o.fl || 'fire'); }
/** Her hat: wide, tall, and tired at the tip. */
export function hat(T, p, R, h, o = {}) { const S = T.sub(p, o.m || turn(0, 0, 0)), r = o.r || 'plum', b = o.bend ?? 2; S.lathe(r, [0, 0, 0], [[-0.6, R], [0.4, R * 1.02], [1.1, R * 0.62]], { ...CL, d: 1, tone: (l) => (hyp(l[0], l[2]) > R * 0.86 ? 1 : 0) }); S.rope(r, [[0, 0.6, 0], [0.2, h * 0.4, -0.3], [b * 0.8, h * 0.76, -0.4], [b * 2.4, h, 0.4]], [R * 0.6, R * 0.4, R * 0.24, 0.6], { ...CL, d: 1 }); S.lathe(o.band || '$a', [0, 0.8, 0], [[0, R * 0.66], [Math.max(1.4, h * 0.14), R * 0.6]], CL); if (R > 4.4) S.stamp([0, 1.4 + h * 0.06, R * 0.64], ['###', '#.#', '###'], { '#': ['gold', 5] }, 4); return S; }
/** A black pot; brew is what is in it: one ramp, or null for all three at once. Returns the height of the brew. */
export function pot(T, p, R, o = {}) {
  const H = R * 1.3, S = T.sub(p), ph = o.ph || 0, B = o.brew; S.lathe('tar', [0, 0, 0], [[0, R * 0.5], [R * 0.2, R * 0.86], [R * 0.6, R * 1.02], [R * 0.96, R * 0.9], [R * 1.08, R * 0.8], [R * 1.16, R * 0.94], [H, R * 0.96], [H, R * 0.78], [H - 1, R * 0.76]], { st: 'metal', d: 1, tone: (l, q) => {
    const r = hyp(l[0], l[2]), b = Math.atan2(l[2], l[0]); if (q.ny < -0.4 && r < R * 0.79 && l[1] > H * 0.8) { const k = mod((b / TAU) * 3 + (r / R) * 0.9 + sin(ph) * 0.09 + 0.2, 3), n = noise(l[0] * 0.5 + cos(ph), l[2] * 0.5 + sin(ph), 3), e = k % 1; return { r: B || BREW[Math.floor(k)], s: r > R * 0.7 ? 3 : (!B && e < 0.14) || n > 0.64 ? 5 : 4 }; }
    return o.trim && (l[1] > R * 1.12 || Math.abs(l[1] - R * 0.56) < R * 0.08) ? { r: o.trim, d: 0 } : 0; } });
  if (R > 5) for (const s of [-1, 1]) S.ring(o.trim || 'gun', [s * R * 0.98, R * 0.82, 0], R * 0.22, Math.max(0.6, R * 0.07), { m: Z90 }); return p[1] + H - 1;
}
/** Bubbles that swell and go on a round of brew. */
export const bubbles = (T, p, R, t, n = 5, o = {}) => { for (let i = 0; i < n; i++) { const b = i * 2.4 + 0.5, k = mod(t + i * 0.37, 1), r = R * (o.z ?? 0.2) * (0.5 + k); if (k > 0.84) continue; T.ball(o.r || BREW[i % 3], [p[0] + cos(b) * R * 0.52, p[1] + r * 0.4 + k * (o.up ?? 0.6), p[2] + sin(b) * R * 0.5], r, { st: 'gloss', d: 1 }); } };
/** A line with little flags on it, sagging from p to q. */
export const bunting = (T, p, q, n, o = {}) => { const at = (t) => V.add(V.mix(p, q, t), [0, -sin(t * PI) * (o.sag ?? 3), 0]); T.rope('leather', Array.from({ length: 7 }, (_, i) => at(i / 6)), 0.5, CL); for (let i = 0; i < n; i++) { const w = at((i + 0.5) / n); T.slab((o.R || ['$a', 'sun', 'plum'])[i % 3], [w[0], w[1] - 1.8, w[2] + 0.4], [[-1.9, 1.6], [1.9, 1.6], [0, -2.8]], 0.4, { ...CL, d: 1 }); } };
/** A small bird of hers, looking along its own +x. fl: wings up 1 .. down -1, or none when it sits. */
export function crow(T, p, yaw, z = 1, o = {}) {
  const S = T.sub(p, turn(yaw, o.nose || 0, 0)), K = { ...CL, d: 1, k: 1.2 * z }, q = (L) => L.map((v) => v * z); S.blob('hairInk', [['egg', [0, 0, 0], q([4, 2.5, 2.5])], ['ball', q([3.2, 2.5, 0]), 2.2 * z], ['bar', q([-3, 0, 0]), q([-7.4, -1, 0]), 1.6 * z, 0.8 * z]], K); S.lathe('sun', q([5, 2.4, 0]), [[0, 1.1 * z], [3 * z, 0.2]], { m: X90, st: 'bone' }); for (const s of [-1, 1]) S.dots(q([4.4, 3, s * 1.6]), [[0, 0, '$glow', 6]], 2);
  if (o.fl === undefined) { for (const s of [-1, 1]) S.egg('hairInk', q([-1.6, 0.3, s * 2]), q([4, 1.8, 0.9]), { ...CL, d: 2 }); return S; }
  for (const s of [-1, 1]) S.sheet('hairInk', (u, w) => { const L = 11 * z, up = o.fl * (0.9 + u * 0.3); return [(1.8 - w * 5.4 * (1 - u * 0.45) - u * 2.4 - (w > 0.7 ? sin(u * 16) * 0.8 : 0)) * z, 0.8 * z + sin(up) * u * L, s * (1.2 * z + cos(up) * u * L)]; }, 12, 5, { ...CL, d: 1, flip: s < 0 }); return S;
}
/** A black cat, sitting, looking at you. o: ph (tail), hiss 0..1, blink. z: size. */
export function cat(T, p, z, o = {}) {
  const S = T.sub(p), h = o.hiss || 0, q = (x, u, w) => [x * z, u * z, w * z], R = 'hairInk', K = { ...CL, d: 0, hi: 5, tone: (l, n) => (n.ny < -0.3 && n.nx < -0.1 ? 1 : 0) }, up = h * 2.4, w = sin(o.ph || 0);
  S.blob(R, [['egg', q(0, 5.4 + up, -1.4), q(6.4, 5.6, 5.4)], ['egg', q(0, 9.4 + up, 1), q(4.6, 6, 4.2)], ...[-1, 1].map((s) => ['bar', q(s * 2.4, 8 + up, 3), q(s * (2.4 + h), 1, 5.6), 1.7 * z, 1.5 * z]), ...[-1, 1].map((s) => ['egg', q(s * 5, 1.8, 1), q(2.6, 1.9, 4)])], { ...K, k: 2 * z });
  const tail = h ? [q(4, 5, -4), q(9, 11, -5), q(10, 20, -5), q(8.6, 28, -5)] : [q(4.6, 2.4, -2), q(10, 2.6, 0), q(13 + w * 0.6, 7, 0.6), q(11.4 + w * 2.4, 12, 0.6), q(13.6 + w * 3.2, 16, 0.4)]; S.rope(R, tail, tail.map((_, i) => (h ? [2, 3, 2.8, 1] : [1.9, 1.9, 1.8, 1.7, 1])[i] * z), { ...K, k: 1.4 });
  const H = S.sub(q(0, 17 + up * 0.8, 2.4 + h), turn(0, 0, -26)), e = (x, u, w2) => [x * z, u * z, w2 * z]; H.blob(R, [['egg', [0, 0, 0], e(6.4, 5.2, 5)], ['egg', e(0, -1.8, 2.6), e(3.4, 2.4, 3)]], { ...K, k: 1.4 }); for (const s of [-1, 1]) { H.slab(R, e(s * 4, 4, -0.4), [[-2.6 * z, -1.6 * z], [2.6 * z, -1.6 * z], [s * (1.6 + h * 2) * z, (4.4 - h * 1.6) * z]], 1.1 * z, { ...K, e: 0.5 }); H.dots(e(s * 4.2, 4.6, 1), [[0, 0, 'magenta', 3], [0, -1, 'magenta', 4]], 3); }
  const g = o.eye || '$glow'; for (const s of [-1, 1]) H.stamp(e(s * 2.7, 0.8, 5), o.blink ? ['...', '###', '...'] : h ? ['#..', '##.', '###'].map((r) => (s < 0 ? r : [...r].reverse().join(''))) : ['.#.', '#k#', '#k#', '.#.'], { '#': [g, h ? 6 : 5], k: ['ink', 0] }, 4); if (h) { H.stamp(e(0, -2.6, 5.4), ['wkkkw', 'kcccw', '.ccc.', 'w...w'], { w: ['snow', 6], k: ['ink', 0], c: ['crimson', 4] }, 5); } else H.stamp(e(0, -1.4, 5.8), ['.#.', '...'], { '#': ['magenta', 5] }, 4);
  T.light((put) => { for (const s of [-1, 1]) for (const [i, k] of [[0, 0], [1, 1]]) for (let j = 0; j < 4; j++) put([p[0] + s * (5 + j) * z, p[1] + (16.4 + up * 0.8 - k * 1.8 + j * (i ? -0.2 : 0.4)) * z, p[2] + 6.6 * z], 'hairInk', 5, 6); }); return H;
}
/** A grand piano, lid up, seen from above. Its middle is the anchor. o.trim: gold edges. */
export function grand(T, p, z, o = {}) {
  const S = T.sub(p, o.m || turn(o.yaw || 0, 0, 0)), G = o.trim || 'gold', q = (L) => L.map(([x, y]) => [x * z, y * z]), body = [[-9, -5], [9, -5], [9, 1], [6.4, 3], [4, 6], [-1, 7.6], [-7, 7.6], [-9, 5]], R = o.r || 'char', L = { st: 'gloss' };
  S.slab(R, [0, 0, 0], q(body), 2.2 * z, { ...L, m: FLATM, tone: (l, n) => (n.ny < -0.4 ? (Math.abs(l[0]) < 7.6 * z && l[1] > -2.6 * z ? { r: 'gold', s: mod(l[0] + 40, 2.4 * z) < 0.9 * z ? 2 : 4 } : 0) : Math.abs(l[2]) < 0.6 * z ? { r: G, d: 0 } : 0) }); const lid = [[-9, 0], [9, 0], [9, 4], [7, 6.6], [4.4, 11], [-0.6, 14], [-6, 14], [-9, 11]]; S.slab(G, [0, 2.4 * z, -3.4 * z], q(lid), 0.7 * z, { m: turn(0, 0, -16) }); S.slab(R, [0, 3 * z, -2.8 * z], q(lid.map(([x, y]) => [x * 0.84, 0.8 + y * 0.86])), 0.7 * z, { ...L, m: turn(0, 0, -16), tone: (l) => (Math.abs(l[0] - l[1] * 0.5 + 3 * z) < 0.9 * z ? 2 : 0) });
  S.box(R, [0, -0.6 * z, 6.6 * z], [9 * z, 1.5 * z, 2.2 * z], L); S.box('snow', [0, 1.1 * z, 6.8 * z], [7.6 * z, 0.7 * z, 1.7 * z], { st: 'bone', lit: 0, tone: (l, n) => (n.ny < -0.3 && l[2] < 0.5 * z && mod(l[0] + 30, 2.4 * z) < 1.1 * z ? { r: 'ink', s: 0 } : 0) }); for (const [x, w] of [[-7, 5], [7, 5], [-3, -8]]) S.lathe(R, [x * z, -7 * z, w * z], [[0, 0.8 * z], [1.2 * z, 0.7 * z], [5 * z, 1.4 * z]], L); return S;
}
/** The rope and hook something hangs from. top: where it is tied; p: the thing's own top. */
export const hang = (T, top, p, w = 5) => { T.bar('tan', top, V.add(p, [0, 5, 0]), 0.6, 0.6, CL); for (const s of [-1, 1]) T.bar('tan', V.add(p, [0, 5, 0]), V.add(p, [s * w, 0, 0]), 0.55, 0.55, CL); T.ring('gold', V.add(p, [0, 5.6, 0]), 1.1, 0.5, { m: Z90 }); };
/** Somebody under a sheet. o: ph, arms, sad, r. The hem hangs over p. */
export function boo(T, p, z, o = {}) {
  const S = T.sub(p, turn(o.yaw || 0, 0, -14)), ph = o.ph || 0, q = (x, u, w) => [x * z, u * z, w * z]; S.blob(o.r || 'snow', [['ball', q(0, 9, 0), 5.4 * z], ['bar', q(0, 8, 0), q(sin(ph) * 0.6, 2, 0), 5.2 * z, 5 * z], ...[-1, 1].map((s, i) => ['bar', q(s * 4, 6, 1), o.hands ? q(...o.hands[i]) : q(s * 7.6, (o.arms ?? 8) + sin(ph + s) * 0.8, 3.4), 1.8 * z, 1.4 * z])], { ...CL, k: 1.6 * z, d: o.d || 0, mask: o.mask, cut: [-2, -1, 0, 1].map((i) => ['ball', q(i * 3.4 + 1.6, -2.2, i === -2 || i === 1 ? 1.6 : 4), 2.5 * z]) });
  const e = o.brow ? ['#....#', '##..##', '##..##', '......', '#....#', '.####.'] : z > 1.4 ? ['##..##', '##..##', '##..##', '......', '#....#', '.####.'] : o.smile ? ['##.##', '##.##', '.....', '#...#', '.###.'] : z > 0.8 ? ['##.##', '##.##', '##.##', '.....', '.###.', '..#..'] : ['#.#', '#.#', '...', '.#.']; S.stamp(q(0, 8.6, 5), e, { '#': ['ink', 1] }, 5); if (z > 0.8) for (const s of [-1, 1]) S.dots(q(s * 3.6, 7, 5), [[0, 0, 'hairPink', 4], [s, 0, 'hairPink', 4]], 4); return S;
}
/** A headstone. w, h: half its width, its height. */
export function stone(T, p, w, h, o = {}) {
  const S = T.sub(p, o.m || turn(0, o.lean || 0, -6)), n = 7, top = Array.from({ length: n }, (_, i) => { const b = (i / (n - 1)) * PI; return [cos(b) * w, h - w * 0.8 + sin(b) * w * 0.8]; }), P = o.P || [[w, 0], ...top, [-w, 0]]; S.slab('tile', [0, 0, 0], P, 1.6, { ...CL, d: 1, tone: (l) => { const m = noise(l[0] * 0.5 + p[0], l[1] * 0.4, 4); return l[1] < h * 0.34 * m * 1.6 ? { r: 'jade', d: 0 } : m > 0.74 ? -1 : 0; } }); if (o.w) S.stamp([0, h * 0.62, 2], o.w, { '#': ['ink', 1], o: ['tile', 5] }, 4); return S;
}
export const RIP = ['##..#.##.', '#.#.#.#.#', '##..#.##.', '#.#.#.#..', '#.#.#.#..'];
/** Pickets, never quite even. */
export const fence = (T, p, q, n, h, o = {}) => { for (let i = 0; i < n; i++) { const w = V.mix(p, q, n > 1 ? i / (n - 1) : 0), k = h * (0.86 + hash(i, h, p[0]) * 0.28); T.slab(o.r || 'wood', w, [[-1.1, 0], [1.1, 0], [1.1, k - 1.2], [0, k], [-1.1, k - 1.2]], 0.5, { ...CL, d: o.d ?? 1, m: turn(o.yaw || 0, (hash(i, 7, h) - 0.5) * 12, 0) }); } for (const u of [0.34, 0.7]) T.bar(o.r || 'wood', V.add(p, [0, h * u, -0.6]), V.add(q, [0, h * u, -0.6]), 0.6, 0.6, { ...CL, d: o.d ?? 1 }); };
/** A lantern on a hook. */
export const lantern = (T, p, z = 1, r = 'fire', o = {}) => { T.box(o.r || 'tar', p, [2 * z, 2.6 * z, 2 * z], { st: 'metal', d: 1, tone: (l) => (Math.abs(l[1]) < 1.8 * z && Math.abs(l[0]) < 1.3 * z ? { r, s: l[1] < 0 ? 6 : 5 } : 0) }); T.lathe(o.r || 'tar', V.add(p, [0, 2.6 * z, 0]), [[0, 2.6 * z], [1.8 * z, 0.6]], { d: 1 }); };
/** A tuft of straw from p along d. */
export const straw = (T, p, d, n, len, sp = 0.5, o = {}) => { for (let i = 0; i < n; i++) { const j = [(hash(i, p[0], 1) - 0.5) * sp, (hash(i, p[0], 2) - 0.5) * sp, (hash(i, p[0], 3) - 0.5) * sp], q = V.norm(V.add(V.norm(d), j)); T.bar(o.r || 'brass', p, V.add(p, V.mul(q, len * (0.7 + hash(i, 5) * 0.5))), 0.8, 0.4, { ...CL, d: i & 1 ? 1 : 0 }); } };
export const moonShape = (R, k = 0.62) => { const L = []; for (let i = 0; i <= 12; i++) { const b = lerp(0.62, 2 * PI - 0.62, i / 12); L.push([cos(b) * R, sin(b) * R]); } for (let i = 10; i > 0; i--) { const b = lerp(0.62, 2 * PI - 0.62, i / 11); L.push([cos(b) * R * k + R * 0.42, sin(b) * R * k]); } return L; };
