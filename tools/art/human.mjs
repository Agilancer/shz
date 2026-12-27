// THE FIGURE: a jointed body for everything that stands on two legs. joints(S, P) turns a build and a pose into frames; the builders below lay
// flesh, cloth and boots over them. All measures are px. A build S: hip (height), torso, neck, head (radius), sh (half shoulders), hw (half hips),
// ua, fa (arm bones), th, sn (leg bones). A pose P: root [f,u,r], lean, twist, roll, hips, head [turn, lift, roll], hl/hr (hands, from the
// shoulder, in the chest's frame) or HL/HR (in model space), fl/fr (ankles on the ground, model space), tl/tr (toe pitch), el/er (elbow poles).
import { V, at, frame, child, turn, along, ik, reach, clamp, lerp, noise, hash, rad, dirIn, I3 } from './clay.mjs';
export const BUILD = { hip: 21, torso: 16, neck: 2.5, head: 8, sh: 7.2, hw: 3.4, ua: 9, fa: 8.5, th: 10.5, sn: 10.5, ank: 2.2 };
export function joints(S, P) {
  const root = P.root || [0, 0, 0], lean = P.lean || 0, pel = frame([root[0], S.hip + root[1], root[2]], turn(P.hips || 0, -lean * 0.35, P.roll || 0));
  const waist = child(pel, [0, S.torso * 0.3, 0], turn((P.twist || 0) * 0.5, -lean * 0.35, 0)), chest = child(waist, [0, S.torso * 0.32, 0], turn((P.twist || 0) * 0.5, -lean * 0.3, -(P.roll || 0) * 0.6)), neck = child(chest, [0, S.torso * 0.4, 0]);
  const h = P.head || [0, 0, 0], head = child(neck, [S.fwd ?? 1, S.neck + S.head * 0.82, 0], turn(h[0], (h[1] || 0) + lean * (S.level ?? 0.75), h[2] || 0));
  const J = { S, P, pel, waist, chest, neck, head };
  for (const [k, s] of [['l', -1], ['r', 1]]) {
    const sh = at(chest, [0, S.torso * 0.3 + (P['shr' + k] || 0), s * S.sh]), H0 = P['H' + k.toUpperCase()], h1 = H0 || at(chest, V.add([0, S.torso * 0.3, s * S.sh], P['h' + k] || [2, -S.ua - S.fa + 2, s * 2])), hd = reach(sh, h1, (S.ua + S.fa) * 0.995), pole = P['e' + k] || dirIn(chest, [-0.7, -0.6, s * 0.6]), el = ik(sh, hd, S.ua, S.fa, pole);
    const hp = at(pel, [0, -0.5, s * S.hw]), f0 = P['f' + k] || [0, 0, s * S.hw], an = reach(hp, [f0[0], f0[1] + S.ank, f0[2]], (S.th + S.sn) * 0.998), kn = ik(hp, an, S.th, S.sn, P['k' + k] || [1, 0.05, s * (S.knees ?? 0.18)]);
    J[k] = { s, sh, el, hd, hp, kn, an, arm: along(el, hd, dirIn(chest, [0.2, 1, 0])), up: along(sh, el, dirIn(chest, [0.2, 1, 0])), foot: frame(an, turn((P['tu' + k] || 0) + s * (S.toes ?? 12) + (P.hips || 0), P['t' + k] || 0)), shin: along(kn, an, [1, 0, 0]), thigh: along(hp, kn, [1, 0, 0]) };
  }
  return J;
}
// ---- surfaces
/** Cloth folds: hard dark creases and lit ridges running where the cloth pulls. */
export const folds = (sx = 0.5, sy = 0.16, sz = 0.5, seed = 0, amt = 1) => (p) => { const n = noise(p[0] * sx + seed * 7.1, p[1] * sy + seed, p[2] * sz + seed * 3.3); return n > 0.72 ? amt : n < 0.27 ? -amt : 0; };
export const blotch = (k, seed, lo = 0.26, hi = 0.8) => (p) => { const n = noise(p[0] * k + seed, p[1] * k, p[2] * k + seed); return n < lo ? -1 : n > hi ? 1 : 0; };
export const all = (...F) => (p, q) => { let d = 0; for (const f of F) { const t = f && f(p, q); if (typeof t === 'number') d += t; else if (t) return t; } return d; };
/** Blood in the cloth or on the skin: hard-edged stains round a point. */
export const stain = (c, r, ramp = 'blood', seed = 1, s = null) => (p) => { const d = Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) / r; return d < 0.45 + noise(p[0] * 0.8 + seed, p[1] * 0.45, p[2] * 0.8) * 0.75 ? { r: ramp, ...(s === null ? {} : { s }) } : 0; };

// ---- flesh and cloth over the joints
export function torso(c, J, R, o = {}) {
  const S = J.S, g = o.grow || 0, w = (o.w ?? S.sh) + g, d = (o.d ?? S.sh * 0.72) + g, C = J.chest, W = J.waist, L = J.pel, F = [];
  F.push(c.egg(at(C, [0.2, S.torso * 0.08, 0]), [d, S.torso * 0.34 + g, w * 0.98], C.m), c.egg(at(W, [o.belly ? o.belly * 0.4 : 0, S.torso * 0.02, 0]), [d * 0.86 + (o.belly || 0), S.torso * 0.3 + g, w * 0.78 + (o.belly || 0) * 0.6], W.m), c.egg(at(L, [0, 0, 0]), [d * 0.88, S.torso * 0.2 + g, S.hw + 2.4 + g], L.m));
  F.push(c.bar(at(C, [-0.6, S.torso * 0.3, -w * 0.72]), at(C, [-0.6, S.torso * 0.3, w * 0.72]), 2.1 + g * 0.8));
  if (o.pecs) for (const s of [-1, 1]) F.push(c.egg(at(C, [d * 0.62, S.torso * 0.16, s * w * 0.42]), [d * 0.42, S.torso * 0.15, w * 0.42], C.m));
  return c.body(R, F, { k: o.k ?? 2.4, st: o.st || 'cloth', id: o.id, tone: o.tone, mask: o.mask, d: o.dd, cut: o.cut });
}
export const neckOf = (c, J, R, r = 2.4) => c.body(R, [c.bar(at(J.neck, [-0.8, -2, 0]), at(J.head, [-J.S.head * 0.25, -J.S.head * 0.5, 0]), r + 0.3, r)], { st: 'skin' });
export function arm(c, J, k, R, o = {}) {
  const A = J[k], r = o.r ?? 2.3, m = o.muscle ?? 0.5, u = A.up, f = A.arm, S = J.S, F = [];
  F.push(c.bar(A.sh, A.el, r * 1.05, r * 0.86), c.egg(at(u, [S.ua * 0.05, 0.3, 0]), [r * 1.35 + m * 0.4, r * 1.2 + m * 0.3, r * 1.2 + m * 0.3], u.m));
  if (m > 0.6) F.push(c.egg(at(u, [S.ua * 0.55, r * 0.35, 0]), [S.ua * 0.3, r * 0.9 + m * 0.35, r * 0.95 + m * 0.3], u.m), c.egg(at(u, [S.ua * 0.6, -r * 0.35, 0]), [S.ua * 0.3, r * 0.85 + m * 0.3, r * 0.85 + m * 0.2], u.m));
  F.push(c.bar(A.el, A.hd, r * 0.86, r * 0.66), c.egg(at(f, [S.fa * 0.3, 0, 0]), [S.fa * 0.34, r * 0.98 + m * 0.3, r * 0.98 + m * 0.3], f.m));
  return c.body(R, F, { k: o.k ?? 1.1, st: o.st || 'skin', tone: o.tone, mask: o.mask, id: o.id });
}
/** Sleeve: cloth on the arm from the shoulder, ending at `to` (0..2: 1 is the elbow), torn if `rag`. */
export function sleeve(c, J, k, R, o = {}) {
  const A = J[k], S = J.S, r = (o.r ?? 2.3) + (o.grow ?? 0.8), to = o.to ?? 1.9, F = [c.egg(at(A.up, [0.4, 0.2, 0]), [r * 1.35, r * 1.25, r * 1.25], A.up.m), c.bar(A.sh, to >= 1 ? A.el : V.mix(A.sh, A.el, to), r * 1.08, r)];
  if (to > 1) F.push(c.bar(A.el, V.mix(A.el, A.hd, to - 1), r, r * (o.flare ?? 0.95)));
  const end = to > 1 ? V.mix(A.el, A.hd, to - 1) : V.mix(A.sh, A.el, to), ax = (to > 1 ? A.arm : A.up).m[0];
  return c.body(R, F, { k: 1.3, st: o.st || 'cloth', id: o.id, tone: all(o.tone, o.cuff ? (p) => (V.dot(V.sub(p, end), ax) > -1.3 ? { r: o.cuff } : 0) : null), mask: (p) => { const a = V.dot(V.sub(p, end), ax); return a > (o.rag ? -noise(p[0] * 0.9, p[1] * 0.9, p[2] * 0.9 + 5) * 3.4 : 0) && (to > 1 || V.dot(V.sub(p, A.sh), ax) > 1); } });
}
/** A hand at the end of an arm. curl 0 open .. 1 fist; claws adds nails. */
export function hand(c, J, k, R, o = {}) {
  const A = J[k], s = A.s, z = o.z ?? 1, curl = o.curl ?? 0.3, F = child(frame(A.hd, A.arm.m), [0, 0, 0], turn(0, o.lift ?? 0, (o.turn ?? 0) * s)), P = [c.egg(at(F, [1.5 * z, 0, 0]), [2.2 * z, 1.25 * z, 1.9 * z], F.m), c.ball(A.hd, 1.35 * z)], N = [], n = o.n ?? 4;
  for (let i = 0; i < n; i++) { const r = (i - (n - 1) / 2) * (3.3 / Math.max(1, n - 1)) * z, a = -curl * 62 * rad + (o.spread ?? 0) * (hash(i, s + 3) - 0.5), l = (2.5 - Math.abs(i - (n - 1) / 2) * 0.35) * z, k0 = at(F, [3 * z, 0, r]), q = [Math.cos(a) * l, Math.sin(a) * l, r * 0.16], k1 = at(F, [3 * z + q[0], q[1], r + q[2]]), b = a - curl * 80 * rad, k2 = at(F, [3 * z + q[0] + Math.cos(b) * l * 0.8, q[1] + Math.sin(b) * l * 0.8, r + q[2] * 2]); P.push(c.bar(k0, k1, 0.82 * z, 0.74 * z), c.bar(k1, k2, 0.74 * z, 0.55 * z)); if (o.claws) N.push(c.bar(k2, at(F, [3 * z + q[0] + Math.cos(b) * l * 0.8 + Math.cos(b - 0.5) * o.claws, q[1] + Math.sin(b) * l * 0.8 + Math.sin(b - 0.5) * o.claws, r + q[2] * 2]), 0.6 * z, 0.2)); }
  P.push(c.bar(at(F, [0.9 * z, -0.3, -s * 1.5 * z]), at(F, [3.2 * z, -1.2 * z * (0.5 + curl), -s * (2.7 - curl) * z]), 0.85 * z, 0.62 * z));
  const b = c.body(R, P, { k: 0.5, st: o.st || 'skin', tone: o.tone, id: o.id }); if (N.length) c.body('bone', N, { k: 0, st: 'bone' }); return b;
}
export function leg(c, J, k, R, o = {}) {
  const A = J[k], r = o.r ?? 3, g = o.grow || 0, S = J.S, m = o.muscle ?? 0.4, F = [c.bar(A.hp, A.kn, r * 1.16 + g, r * 0.84 + g), c.egg(at(A.thigh, [S.th * 0.32, 0.2, 0]), [S.th * 0.4, r * 1.2 + g, r * 1.14 + g + m * 0.3], A.thigh.m), c.bar(A.kn, A.an, r * 0.84 + g, r * 0.6 + g * (o.flare ?? 1)), c.egg(at(A.shin, [S.sn * 0.3, -0.7, 0]), [S.sn * 0.3, r * 0.9 + g + m * 0.3, r * 0.85 + g], A.shin.m)];
  return c.body(R, F, { k: 1.4, st: o.st || 'cloth', tone: o.tone, mask: o.to ? (p) => { const e = V.dot(V.sub(p, V.mix(A.kn, A.an, o.to)), A.shin.m[0]); return e > -noise(p[0] * 0.8, 3, p[2] * 0.8 + 9) * (o.rag ?? 0) && V.dot(V.sub(p, A.kn), A.shin.m[0]) > 0; } : null, id: o.id, d: o.dd });
}
export function foot(c, J, k, R, o = {}) {
  const A = J[k], F = A.foot, z = o.z ?? 1, h = J.S.ank;
  if (o.bare) { const P = [c.bar(at(F, [-1.4 * z, -h * 0.35, 0]), at(F, [2.8 * z, -h * 0.5, 0]), 1.7 * z, 1.3 * z), c.ball(at(F, [-0.2, 0.2, 0]), 1.6 * z)]; for (let i = -1; i <= 1; i++) P.push(c.bar(at(F, [2.8 * z, -h * 0.6, i * 1.1 * z]), at(F, [4.7 * z, -h * 0.72, i * 1.35 * z]), 0.8 * z, 0.6 * z)); return c.body(R, P, { k: 0.7, st: 'skin', tone: o.tone }); }
  const P = [c.egg(at(F, [-0.6 * z, -0.1, 0]), [2.4 * z, h * 0.95, 2.1 * z], F.m), c.egg(at(F, [2.3 * z, -h * 0.25, 0]), [3 * z, h * 0.72, 2.05 * z], F.m)]; if (o.shaft) P.push(c.bar(A.an, V.mix(A.an, A.kn, o.shaft), 2.3 * z, 2.7 * z));
  const b = c.body(R, P, { k: 1, st: o.st || 'leather', tone: o.tone }); c.body(o.sole || 'char', [c.box(at(F, [1.2 * z, -h * 0.82, 0]), [3.9 * z, h * 0.22, 2 * z], 0.5, F.m)], { st: 'dark' }); return b;
}
/** A head of r px at the head frame: brow, cheeks, jaw, nose, sockets, mouth, ears. */
export function skull(c, J, R, o = {}) {
  const F = J.head, r = o.r ?? J.S.head, e = (f, u, q) => at(F, [f * r, u * r, q * r]), P = [c.egg(e(-0.06, 0.16, 0), [r * 1.0, r * 0.96, r * 0.9], F.m), c.egg(e(0.34, -0.42 - (o.jaw || 0) * 0.08, 0), [r * 0.62, r * (0.5 + (o.jaw || 0) * 0.12), r * 0.6], F.m)];
  P.push(c.bar(e(0.8, 0.2, -0.42), e(0.8, 0.2, 0.42), r * 0.2)); for (const s of [-1, 1]) P.push(c.egg(e(0.62, -0.16, s * 0.52), [r * 0.26, r * 0.2, r * 0.24], F.m)); if (o.nose !== 0) P.push(c.egg(e(0.98, -0.08, 0), [r * (o.nose ?? 0.15), r * 0.18, r * 0.12], F.m)); if (o.chin) P.push(c.egg(e(0.62, -0.84, 0), [r * 0.26, r * 0.2, r * 0.3], F.m));
  const cut = []; if (o.sockets !== 0) for (const s of [-1, 1]) cut.push(c.egg(e(1.0, 0.03, s * 0.38), [r * 0.26, r * 0.17, r * 0.22], F.m)); if (o.mouth) cut.push(c.egg(e(0.98, -0.56, 0), [r * 0.34, r * o.mouth, r * 0.36], F.m));
  const b = c.body(R, P, { k: r * 0.24, ck: 0.4, cut, st: o.st || 'skin', tone: o.tone, id: o.id });
  if (o.ears !== 0) for (const s of [-1, 1]) { if (o.oneEar === s) continue; c.body(R, [c.egg(e(-0.06, 0.02, s * 0.92), [r * 0.2, r * 0.27, r * 0.1], F.m)], { st: 'skin', id: b.id, k: 0.5 }); }
  return b;
}
export const HP = (J, f, u, q) => { const r = J.S.head; return at(J.head, [f * r, u * r, q * r]); };
/** Hair as locks: each a tapered rope that starts on the skull and is lit along its strands. L: [[from], [mid], [to], r0, r1] in head radii. */
export function locks(c, J, R, L, o = {}) {
  const r = J.S.head, F = J.head, e = (p) => at(F, [p[0] * r, p[1] * r, p[2] * r]);
  return L.map((l, i) => { const a = e(l[0]), m = e(l[1]), b = e(l[2]), pts = [0, 0.25, 0.5, 0.75, 1].map((t) => V.add(V.add(V.mul(a, (1 - t) ** 2), V.mul(m, 2 * t * (1 - t))), V.mul(b, t * t))), r0 = l[3] * r, r1 = (l[4] ?? 0.05) * r, rs = [0, 0.25, 0.5, 0.75, 1].map((t) => lerp(r0, r1, t * t * 0.7 + t * 0.3)); return c.body(R, c.rope(pts, rs), { k: 0.8, st: o.st || 'hair', id: o.id ? o.id + i : undefined, tone: strands(o.f ?? 1.7, i + (o.seed || 0)) }); });
}
export const strands = (f = 1.7, seed = 0) => (p, q) => { const n = noise(q.nx * f * 2.2 + seed * 5.3, seed * 1.7, p[1] * 0.05); return n > 0.66 ? 1 : n < 0.36 ? -1 : 0; };
/** Two-legged walk: phase a (radians), stride st, lift h. Returns both ankles and the body's bob, sway and turns. */
export function gait(a, st, h, hw, o = {}) {
  const foot = (q) => { const t = ((q / (Math.PI * 2)) % 1 + 1) % 1, duty = o.duty ?? 0.58; if (t < duty) return [st * (1 - (2 * t) / duty), 0, 0]; const k = (t - duty) / (1 - duty); return [st * (-1 + 2 * (k * k * (3 - 2 * k))), Math.sin(k * Math.PI) * h, Math.sin(k * Math.PI) * (k < 0.5 ? -30 : 12)]; };
  const l = foot(a), r = foot(a + Math.PI); return { fl: [l[0], l[1], -hw], fr: [r[0], r[1], hw], tl: l[2], tr: r[2], bob: -Math.abs(Math.cos(a)) * (o.bob ?? 1.2), sway: Math.sin(a) * (o.sway ?? 1), hips: Math.cos(a) * (o.turn ?? 10), c: Math.cos(a), s: Math.sin(a) };
}
export { at, V, frame, child, turn, along, clamp, lerp, noise, hash, rad, I3 };
