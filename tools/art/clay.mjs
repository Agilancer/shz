// CLAY: the sprite modeller. A creature, gun or tower is built once as solid forms in its own space, posed, turned to any side and lit by the
// one house light, then rendered straight to indexed pixels: each pixel is (ramp, step), the colour most of its samples fell on. Nothing is
// blended, scaled or smoothed, so what comes out is hard hand-sized clusters, and any ramp can be swapped later (skins, shirts, dyes, frost).
//
// Model space, in px: [f, u, r] = forward, up, to its own right. yaw 0 faces screen right, 90 faces the eye, -90 faces away.
// Screen space: x right, y DOWN, z toward the eye. pitch tips the camera down over it.
import { RID, RN } from './ramps.mjs';
export const TAU = Math.PI * 2, rad = Math.PI / 180, H = Math.hypot;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const V = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], mix: (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], len: (a) => H(a[0], a[1], a[2]), norm: (a) => { const l = H(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] };
export const hash = (a, b = 0, c = 0) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647 ^ 0x5bd1e995)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const noise = (x, y, z = 0) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = smooth(x - X), v = smooth(y - Y), w = smooth(z - Z), g = (i, j, k) => hash(X + i, Y + j, Z + k); return lerp(lerp(lerp(g(0, 0, 0), g(1, 0, 0), u), lerp(g(0, 1, 0), g(1, 1, 0), u), v), lerp(lerp(g(0, 0, 1), g(1, 0, 1), u), lerp(g(0, 1, 1), g(1, 1, 1), u), v), w); };
const N3 = (x, y, z) => { const l = H(x, y, z); return [x / l, y / l, z / l]; };
export const LIGHT = N3(-0.44, -0.64, 0.63);
const HALF = N3(LIGHT[0], LIGHT[1], LIGHT[2] + 1), RIM = N3(0.86, 0.3, -0.42);

// ---- frames: a frame is { o: origin, m: 3 columns (its own f, u, r axes) } in model space
export const mmul = (a, b) => [0, 1, 2].map((c) => [0, 1, 2].map((r) => a[0][r] * b[c][0] + a[1][r] * b[c][1] + a[2][r] * b[c][2]));
export const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const rotF = (a) => { const c = Math.cos(a * rad), s = Math.sin(a * rad); return [[1, 0, 0], [0, c, s], [0, -s, c]]; };       // roll about forward: + drops its right side
const rotU = (a) => { const c = Math.cos(a * rad), s = Math.sin(a * rad); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; };       // turn about up: + toward its right
const rotR = (a) => { const c = Math.cos(a * rad), s = Math.sin(a * rad); return [[c, s, 0], [-s, c, 0], [0, 0, 1]]; };       // pitch: + lifts the nose
export const turn = (turnU = 0, lift = 0, roll = 0) => mmul(rotU(turnU), mmul(rotR(lift), rotF(roll)));
export const frame = (o, m = I3) => ({ o, m });
export const at = (F, p) => [0, 1, 2].map((i) => F.o[i] + F.m[0][i] * p[0] + F.m[1][i] * p[1] + F.m[2][i] * p[2]);
export const dirIn = (F, p) => [0, 1, 2].map((i) => F.m[0][i] * p[0] + F.m[1][i] * p[1] + F.m[2][i] * p[2]);
export const child = (F, p, m = I3) => ({ o: at(F, p), m: mmul(F.m, m) });
/** A frame whose f axis runs from a to b; `up` hints the u axis. */
export const along = (a, b, up = [0, 1, 0]) => { const f = V.norm(V.sub(b, a)); let r = V.cross(f, up); if (V.len(r) < 1e-3) r = V.cross(f, [1, 0, 0]); r = V.norm(r); return { o: a, m: [f, V.cross(r, f), r] }; };
/** Two bones a->?->c of lengths l1, l2; the joint bends toward `pole`. Returns the joint. */
export const ik = (a, c, l1, l2, pole) => { const d = V.sub(c, a), L = V.len(d) || 1e-6, l = Math.min(L, (l1 + l2) * 0.999), x = (l1 * l1 - l2 * l2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), f = V.mul(d, 1 / L), p = V.sub(pole, V.mul(f, V.dot(pole, f))), q = V.norm(p); return V.add(a, V.add(V.mul(f, x), V.mul(q, h))); };
export const reach = (a, c, l) => { const d = V.sub(c, a), L = V.len(d); return L <= l ? c : V.add(a, V.mul(d, l / L)); };

// ---- stuffs: where along the light each of the seven steps begins, and how it shines
export const STUFF = {
  cloth: { th: [0.07, 0.19, 0.34, 0.53, 0.74, 0.93] }, skin: { th: [0.06, 0.16, 0.31, 0.51, 0.75, 0.94], spec: 0.1, pow: 10 }, wet: { th: [0.07, 0.18, 0.34, 0.54, 0.76, 0.92], spec: 0.4, pow: 24 },
  hair: { th: [0.06, 0.17, 0.33, 0.53, 0.74, 0.9], spec: 0.16, pow: 8 }, metal: { th: [0.09, 0.23, 0.4, 0.57, 0.73, 0.88], spec: 0.5, pow: 14 }, gloss: { th: [0.07, 0.2, 0.36, 0.55, 0.75, 0.9], spec: 0.55, pow: 30 },
  bone: { th: [0.05, 0.14, 0.27, 0.45, 0.67, 0.9] }, leather: { th: [0.08, 0.2, 0.37, 0.57, 0.79, 0.95], spec: 0.18, pow: 12 }, glow: { th: [-1, -1, 0.02, 0.12, 0.3, 0.55] }, dark: { th: [0.1, 0.26, 0.46, 0.68, 0.88, 1.1], spec: 0.3, pow: 20 },
};

function edge2(P, x, y) { let d = 1e9, s = 1; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const A = P[i], B = P[j], ex = B[0] - A[0], ey = B[1] - A[1], wx = x - A[0], wy = y - A[1], t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1e-6)), bx = wx - ex * t, by = wy - ey * t; d = Math.min(d, bx * bx + by * by); const c1 = y >= A[1], c2 = y < B[1], c3 = ex * wy > ey * wx; if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s; } return s * Math.sqrt(d); }

/** clay({ w, h, ox, oy, yaw, pitch }): a cell of w x h whose ground point is (ox, oy). */
export function clay(o) {
  const W = o.w, HH = o.h, ox = o.ox ?? W / 2, oy = o.oy ?? HH - 6, yaw = (o.yaw ?? 40) * rad, pit = (o.pitch ?? 14) * rad, K = o.k ?? 1;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit);
  // rows: screen = S * model
  const S = [[cy, 0, -sy], [sy * sp, -cp, cy * sp], [sy * cp, sp, cy * cp]].map((r) => r.map((v) => v * K));
  const toS = (p) => [S[0][0] * p[0] + S[0][1] * p[1] + S[0][2] * p[2], S[1][0] * p[0] + S[1][1] * p[1] + S[1][2] * p[2], S[2][0] * p[0] + S[2][1] * p[1] + S[2][2] * p[2]];
  const toM = (x, y, z) => { const k = 1 / (K * K); return [(S[0][0] * x + S[1][0] * y + S[2][0] * z) * k, (S[0][1] * x + S[1][1] * y + S[2][1] * z) * k, (S[0][2] * x + S[1][2] * y + S[2][2] * z) * k]; };
  const B = [], D = [], after = [];
  // a prim's inverse: rows that take a screen offset into its own axes
  const inv = (m) => m.map((c) => { const s = toS(c); return [s[0] / K, s[1] / K, s[2] / K]; });
  const mk = {
    ball: (c, r) => { const s = toS(c); r *= K; return { c: s, b: r, d: (x, y, z) => H(x - s[0], y - s[1], z - s[2]) - r }; },
    egg: (c, q, m = I3) => { const s = toS(c), M = inv(m), [a, b, e] = q.map((v) => v * K), mn = Math.min(a, b, e); return { c: s, b: Math.max(a, b, e), M, q: [a, b, e], d: (x, y, z) => { x -= s[0]; y -= s[1]; z -= s[2]; const u = (M[0][0] * x + M[0][1] * y + M[0][2] * z) / a, v = (M[1][0] * x + M[1][1] * y + M[1][2] * z) / b, w = (M[2][0] * x + M[2][1] * y + M[2][2] * z) / e, k0 = H(u, v, w), k1 = H(u / a, v / b, w / e); return k1 < 1e-6 ? -mn : (k0 * (k0 - 1)) / k1; } }; },
    bar: (p, q, r0, r1 = r0) => { const a = toS(p), b = toS(q), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = dx * dx + dy * dy + dz * dz || 1e-6; r0 *= K; r1 *= K; return { c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], b: Math.sqrt(l) / 2 + Math.max(r0, r1), d: (x, y, z) => { x -= a[0]; y -= a[1]; z -= a[2]; const t = clamp((x * dx + y * dy + z * dz) / l); return H(x - dx * t, y - dy * t, z - dz * t) - r0 - (r1 - r0) * t; } }; },
    box: (c, q, e = 0.6, m = I3) => { const s = toS(c), M = inv(m), a = q[0] * K - e, b = q[1] * K - e, g = q[2] * K - e; return { c: s, b: H(q[0], q[1], q[2]) * K, d: (x, y, z) => { x -= s[0]; y -= s[1]; z -= s[2]; const u = Math.abs(M[0][0] * x + M[0][1] * y + M[0][2] * z) - a, v = Math.abs(M[1][0] * x + M[1][1] * y + M[1][2] * z) - b, w = Math.abs(M[2][0] * x + M[2][1] * y + M[2][2] * z) - g; return H(Math.max(u, 0), Math.max(v, 0), Math.max(w, 0)) + Math.min(Math.max(u, v, w), 0) - e; } }; },
    // an outline [[f, u] ...] in the frame's own f-u plane, 2h thick along r
    slab: (c, P, h, e = 0.5, m = I3) => { const s = toS(c), M = inv(m), Q = P.map(([a, b]) => [a * K, b * K]); h *= K; let R = 0; for (const p of Q) R = Math.max(R, H(p[0], p[1])); return { c: s, b: H(R, h), d: (x, y, z) => { x -= s[0]; y -= s[1]; z -= s[2]; const u = M[0][0] * x + M[0][1] * y + M[0][2] * z, v = M[1][0] * x + M[1][1] * y + M[1][2] * z, w = M[2][0] * x + M[2][1] * y + M[2][2] * z, d = edge2(Q, u, v) + e, g = Math.abs(w) - h + e; return Math.min(Math.max(d, g), 0) + H(Math.max(d, 0), Math.max(g, 0)) - e; } }; },
    // a profile [[u, radius] ...] turned about the frame's u axis; k squashes it along r
    lathe: (c, prof, m = I3, k = 1) => { const s = toS(c), M = inv(m), Q = [[0, prof[0][0] * K], ...prof.map(([u, r]) => [r * K, u * K]), [0, prof[prof.length - 1][0] * K]]; let R = 0; for (const p of Q) R = Math.max(R, H(p[0], p[1])); return { c: s, b: R, d: (x, y, z) => { x -= s[0]; y -= s[1]; z -= s[2]; const u = M[0][0] * x + M[0][1] * y + M[0][2] * z, v = M[1][0] * x + M[1][1] * y + M[1][2] * z, w = M[2][0] * x + M[2][1] * y + M[2][2] * z; return edge2(Q, H(u, w / k), v) * Math.min(1, k); } }; },
    ring: (c, r, w, m = I3, fl = 1) => { const s = toS(c), M = inv(m); r *= K; w *= K; return { c: s, b: r + w * Math.max(1, fl), d: (x, y, z) => { x -= s[0]; y -= s[1]; z -= s[2]; const u = M[0][0] * x + M[0][1] * y + M[0][2] * z, v = M[1][0] * x + M[1][1] * y + M[1][2] * z, g = M[2][0] * x + M[2][1] * y + M[2][2] * z; return H(H(u, g) - r, v / fl) * Math.min(1, fl) - w * Math.min(1, fl); } }; },
  };
  const api = {
    W, H: HH, ox, oy, S, toS, toM, B, K,
    ...mk,
    rope: (pts, r) => pts.slice(1).map((p, i) => mk.bar(pts[i], p, Array.isArray(r) ? r[i] : r, Array.isArray(r) ? r[i + 1] : r)),
    /** body(ramp, prims, { k: how softly they run together, cut: prims carved out, ck, st: stuff, tone, d: steps up or down, id, lo, hi, ghost: throws no shade, mute: hides and shades but leaves no pixels, mask(p): true where it is torn away }) */
    body(ramp, F, q = {}) {
      F = F.flat(9).filter(Boolean); if (!F.length) return null; const k = (q.k ?? 1.2) * K, cut = (q.cut || []).flat(9), ck = (q.ck ?? 0.6) * K;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of F) { x0 = Math.min(x0, p.c[0] - p.b); x1 = Math.max(x1, p.c[0] + p.b); y0 = Math.min(y0, p.c[1] - p.b); y1 = Math.max(y1, p.c[1] + p.b); z0 = Math.min(z0, p.c[2] - p.b); z1 = Math.max(z1, p.c[2] + p.b); }
      const c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]; let r = 0; for (const p of F) r = Math.max(r, H(p.c[0] - c[0], p.c[1] - c[1], p.c[2] - c[2]) + p.b);
      const n = F.length, d = (x, y, z) => {
        let v = 1e9; for (let i = 0; i < n; i++) { const p = F[i], far = H(x - p.c[0], y - p.c[1], z - p.c[2]) - p.b; if (far > v + k && far > 0) continue; const e = p.d(x, y, z); if (k > 0) { const h = Math.max(k - Math.abs(v - e), 0) / k; v = Math.min(v, e) - h * h * k * 0.25; } else if (e < v) v = e; }
        for (let i = 0; i < cut.length; i++) { const e = -cut[i].d(x, y, z), h = ck > 0 ? Math.max(ck - Math.abs(v - e), 0) / ck : 0; v = Math.max(v, e) + h * h * ck * 0.25; }
        return v;
      };
      const st = typeof q.st === 'string' ? STUFF[q.st] : q.st || STUFF.cloth, b = { ...q, ramp: RID(ramp), st, c, r: r + 0.6, box: [x0, x1, y0, y1, z0, z1], dist: d, id: q.id ?? B.length + 1000, n: B.length };
      B.push(b); return b;
    },
    /** cloth(ramp, (u, v) -> model point, nu, nv, opts): a sheet with no thickness, lit from both sides (capes, skirts, wings, banners). in: the ramp of its back; flip: the sheet's outer side is the other one. */
    cloth(ramp, fn, nu, nv, q = {}) {
      const G = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = fn(i / nu, j / nv); G.push(toS(p)); }
      const st = typeof q.st === 'string' ? STUFF[q.st] : q.st || STUFF.cloth, b = { ...q, ramp: RID(ramp), back: RID(q.in || ramp), st, G, nu, nv, id: q.id ?? B.length + 1000, n: B.length, mesh: true }; B.push(b); return b;
    },
    /** dots(model point, [[dx, dy, ramp, step] ...], slack): hand-set pixels at a place on the model, if it can be seen there. */
    dots(p, px, slack = 2.2, q = {}) { D.push({ p: toS(p), px, slack, ...q }); },
    /** paint(fn): last touches straight on the finished picture. */
    after(fn) { after.push(fn); },
    render() { return render(api, D, after, o); },
  };
  return api;
}

function render(c, D, after, o) {
  const { W, H: HH, ox, oy, B } = c, SS = o.ss ?? 3, N = W * HH, R = new Uint8Array(N), T = new Uint8Array(N), A = new Uint8Array(N), dep = new Float32Array(N).fill(-1e9), id = new Int32Array(N).fill(-1), SW = W * SS;
  const zb = new Float32Array(SW * HH * SS).fill(-1e9), ib = new Int16Array(SW * HH * SS).fill(-1), solids = B.filter((b) => !b.mesh), casters = solids.filter((b) => !b.ghost);
  const nrm = new Float32Array(SW * HH * SS * 3), uv = new Float32Array(SW * HH * SS * 2), bs = new Uint8Array(SW * HH * SS);
  // solids: march each over its own patch
  for (const b of solids) {
    const x0 = Math.max(0, Math.floor((b.box[0] + ox) * SS)), x1 = Math.min(SW - 1, Math.ceil((b.box[1] + ox) * SS)), y0 = Math.max(0, Math.floor((b.box[2] + oy) * SS)), y1 = Math.min(HH * SS - 1, Math.ceil((b.box[3] + oy) * SS));
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const x = (i + 0.5) / SS - ox, y = (j + 0.5) / SS - oy, q = b.r * b.r - (x - b.c[0]) ** 2 - (y - b.c[1]) ** 2; if (q <= 0) continue; const e = Math.sqrt(q), k = j * SW + i; let z = Math.min(b.c[2] + e, b.box[5] + 0.5); const zn = Math.max(b.c[2] - e, b.box[4] - 0.5, zb[k]); let hit = false;
      for (let s = 0; s < 70 && z > zn; s++) { const d = b.dist(x, y, z); if (d < 0.05) { if (b.mask && b.mask(c.toM(x, y, z))) { z -= 0.7; continue; } hit = true; break; } z -= Math.max(0.06, d * 0.88); }
      if (hit && z > zb[k]) { zb[k] = z; ib[k] = b.n; }
    }
  }
  // sheets: two triangles a cell, smooth normals
  for (const b of B) {
    if (!b.mesh) continue; const { G, nu, nv } = b, w = nu + 1, NN = G.map((p, k) => { const i = k % w, j = (k / w) | 0, a = G[j * w + Math.min(nu, i + 1)], e = G[j * w + Math.max(0, i - 1)], f = G[Math.min(nv, j + 1) * w + i], g = G[Math.max(0, j - 1) * w + i]; return V.norm(V.cross(V.sub(a, e), V.sub(f, g))); });
    const tri = (p, q, r) => {
      const a = G[p], e = G[q], f = G[r], ax = (a[0] + ox) * SS, ay = (a[1] + oy) * SS, bx = (e[0] + ox) * SS, by = (e[1] + oy) * SS, cx = (f[0] + ox) * SS, cyy = (f[1] + oy) * SS, ar = (bx - ax) * (cyy - ay) - (cx - ax) * (by - ay); if (Math.abs(ar) < 1e-6) return;
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(SW - 1, Math.ceil(Math.max(ax, bx, cx))), y0 = Math.max(0, Math.floor(Math.min(ay, by, cyy))), y1 = Math.min(HH * SS - 1, Math.ceil(Math.max(ay, by, cyy)));
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
        const x = i + 0.5, y = j + 0.5, w1 = ((x - ax) * (cyy - ay) - (cx - ax) * (y - ay)) / ar, w2 = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / ar, w0 = 1 - w1 - w2; if (w0 < -0.001 || w1 < -0.001 || w2 < -0.001) continue;
        const z = a[2] * w0 + e[2] * w1 + f[2] * w2, k = j * SW + i; if (z <= zb[k]) continue; const u = ((p % w) * w0 + (q % w) * w1 + (r % w) * w2) / nu, v = (((p / w) | 0) * w0 + ((q / w) | 0) * w1 + ((r / w) | 0) * w2) / nv; if (b.hole && b.hole(u, v)) continue;
        const n = V.norm([0, 1, 2].map((s) => NN[p][s] * w0 + NN[q][s] * w1 + NN[r][s] * w2)), neg = n[2] < 0, back = b.flip ? !neg : neg, m = neg ? -1 : 1; zb[k] = z; ib[k] = b.n; nrm[k * 3] = n[0] * m; nrm[k * 3 + 1] = n[1] * m; nrm[k * 3 + 2] = n[2] * m; uv[k * 2] = u; uv[k * 2 + 1] = v; bs[k] = back ? 1 : 0;
      }
    };
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * w + i; tri(k, k + 1, k + w); tri(k + 1, k + w + 1, k + w); }
  }
  const world = (x, y, z, skip) => { let d = 6; for (const b of casters) { if (b.id === skip) continue; const e = H(x - b.c[0], y - b.c[1], z - b.c[2]) - b.r; if (e > d) continue; d = Math.min(d, b.dist(x, y, z)); } return d; };
  const mute = new Set(B.filter((b) => b.mute).map((b) => b.id)), cr = new Int32Array(SS * SS), cn = new Int32Array(SS * SS), cz = new Float32Array(SS * SS), cb = new Int32Array(SS * SS);
  for (let Y = 0; Y < HH; Y++) for (let X = 0; X < W; X++) {
    let n = 0, tot = 0, ao = -1, sh = 1;
    for (let s = 0; s < SS * SS; s++) {
      const k = (Y * SS + ((s / SS) | 0)) * SW + X * SS + (s % SS); if (ib[k] < 0) continue; const b = B[ib[k]], x = X + ((s % SS) + 0.5) / SS - ox, y = Y + (((s / SS) | 0) + 0.5) / SS - oy, z = zb[k]; let nx, ny, nz;
      if (b.mesh) { nx = nrm[k * 3]; ny = nrm[k * 3 + 1]; nz = nrm[k * 3 + 2]; } else { const E = 0.3; nx = b.dist(x + E, y, z) - b.dist(x - E, y, z); ny = b.dist(x, y + E, z) - b.dist(x, y - E, z); nz = b.dist(x, y, z + E) - b.dist(x, y, z - E); const l = H(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; }
      if (ao < 0) { ao = 1; if (b.ao !== 0) for (const [q, w] of [[1.1, 0.3], [2.8, 0.24]]) ao -= w * clamp((q - world(x + nx * q, y + ny * q, z + nz * q, b.mesh ? b.id : -1)) / q); ao = clamp(ao, 0.25, 1); if (b.shade !== 0) { let t = 1.4; for (let i = 0; i < 9 && t < 22; i++) { const d = world(x + nx * 0.6 + LIGHT[0] * t, y + ny * 0.6 + LIGHT[1] * t, z + nz * 0.6 + LIGHT[2] * t, b.mesh ? b.id : -1); if (d < 0.12) { sh = 0; break; } sh = Math.min(sh, (3 * d) / t); t += Math.max(0.9, d); } } }
      const nl = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]; let v = clamp(nl * 0.8 + 0.22) * ao * (0.6 + 0.4 * sh); if (b.st.spec) v += b.st.spec * Math.pow(Math.max(0, nx * HALF[0] + ny * HALF[1] + nz * HALF[2]), b.st.pow) * sh;
      let r = b.mesh && bs[k] ? b.back : b.ramp, d = b.d || 0, th = b.st.th, set = -1;
      if (b.tone) { const p = b.mesh ? [uv[k * 2], uv[k * 2 + 1], bs[k]] : c.toM(x, y, z), t = b.tone(p, { nx, ny, nz, v, ao, x, y, z }); if (typeof t === 'number') d += t; else if (t) { if (t.r) r = RID(t.r); if (t.st) th = STUFF[t.st].th; if (t.d) d += t.d; if (t.s !== undefined) set = t.s; } }
      let i = 0; while (i < 6 && v > th[i]) i++; if (nx * RIM[0] + ny * RIM[1] + nz * RIM[2] > 0.72 && b.rim !== 0) i += 1; i = set >= 0 ? set : clamp(Math.round(i + d), b.lo ?? 0, b.hi ?? 6);
      tot++; const code = r * 8 + i; let e = 0; while (e < n && (cr[e] !== code || cb[e] !== b.id)) e++; if (e === n) { cr[n] = code; cn[n] = 0; cb[n] = b.id; cz[n] = -1e9; n++; } cn[e]++; if (z > cz[e]) cz[e] = z;
    }
    if (tot < SS * SS * 0.45) continue; let m = 0; for (let e = 1; e < n; e++) if (cn[e] > cn[m] || (cn[e] === cn[m] && cz[e] > cz[m])) m = e; const k = Y * W + X; dep[k] = cz[m]; id[k] = cb[m]; if (mute.has(cb[m])) continue; R[k] = cr[m] >> 3; T[k] = cr[m] & 7; A[k] = 1;
  }
  // lone pixels join their neighbours: no noise, only clusters
  { const t = T.slice(), r = R.slice(); for (let Y = 1; Y < HH - 1; Y++) for (let X = 1; X < W - 1; X++) { const k = Y * W + X; if (!A[k]) continue; let same = 0, best = -1, bn = 0; for (const e of [1, -1, W, -W]) { const q = k + e; if (!A[q] || id[q] !== id[k]) continue; if (t[q] === t[k] && r[q] === r[k]) same++; let m = 0; for (const g of [1, -1, W, -W]) if (A[k + g] && t[k + g] === t[q] && r[k + g] === r[q]) m++; if (m > bn) { bn = m; best = q; } } if (!same && bn >= 3 && !(B.find((b) => b.id === id[k]) || {}).keep) { T[k] = t[best]; R[k] = r[best]; } } }
  // a line where one form passes before another: the one behind goes down its own ramp
  { const gap = o.gap ?? 3.6, t = T.slice(); for (let Y = 0; Y < HH; Y++) for (let X = 0; X < W; X++) { const k = Y * W + X; if (!A[k]) continue; let n = 0; for (const [dx, dy, w] of [[1, 0, 3], [-1, 0, 2], [0, 1, 2], [0, -1, 3]]) { const x = X + dx, y = Y + dy; if (x < 0 || y < 0 || x >= W || y >= HH) continue; const q = y * W + x; if ((A[q] || mute.size) && ((id[q] !== id[k] && dep[q] - dep[k] > 0.9) || dep[q] - dep[k] > gap)) n = Math.max(n, w); } if (n) T[k] = Math.max(0, t[k] - n); } }
  const pic = { w: W, h: HH, R, T, A, dep, id, ox, oy, get: (x, y) => (x >= 0 && y >= 0 && x < W && y < HH && A[y * W + x] ? [R[y * W + x], T[y * W + x]] : null), px(x, y, r, s, force = true) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= HH) return pic; const k = y * W + x; if (!force && !A[k]) return pic; if (r === null) { A[k] = 0; return pic; } R[k] = RID(r); T[k] = s; A[k] = 1; return pic; } };
  for (const d of D) { const X = Math.floor(d.p[0] + ox), Y = Math.floor(d.p[1] + oy); if (X < 0 || Y < 0 || X >= W || Y >= HH || dep[Y * W + X] > d.p[2] + d.slack) continue; for (const [a, b, r, s] of d.px) { const x = X + a, y = Y + b; if (x < 0 || y < 0 || x >= W || y >= HH) continue; const k = y * W + x; if ((A[k] || d.free) && dep[k] <= d.p[2] + d.slack + 1.5) { R[k] = RID(r); T[k] = s; A[k] = 1; dep[k] = Math.max(dep[k], d.p[2]); } } }
  if (o.ink !== false) ink(pic);
  for (const fn of after) fn(pic);
  return pic;
}
/** The outer line: plum ink below and right; on the moonlit side the form's own darkest step, so the edge breathes. */
export function ink(p) {
  const { w, h, R, T, A } = p, a = A.slice(), I = RID('ink'); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x; if (a[k]) continue; const dn = y < h - 1 && a[k + w] ? k + w : 0, rt = x < w - 1 && a[k + 1] ? k + 1 : 0, lf = x && a[k - 1] ? k - 1 : 0, up = y && a[k - w] ? k - w : 0; if (!dn && !rt && !lf && !up) continue; A[k] = 1; if ((dn || rt) && !up && !lf) { const q = dn || rt; R[k] = R[q]; T[k] = 0; } else { R[k] = I; T[k] = 0; } } return p;
}
export { RID, RN };
