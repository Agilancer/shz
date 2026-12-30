// THE TOWER PAINTER'S KIT: tones, props and marks shared by everybody who builds a tower (towers.mjs and the class files in more/).
import { V, at, frame, child, turn, along, joints, gait, torso, arm, sleeve, hand, leg, foot, skull, HP, locks, skirt, cape, swing, BUILD, noise, hash, lerp, clamp, smooth, dirIn, TAU, rad, I3 } from './kit.mjs';
import { mmul } from './clay.mjs';
const sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot, mod = (a, n) => ((a % n) + n) % n;
// ---- tones: (l, q) -> steps or { r, d, s }. l: the place on the part, from its own middle along its own axes; q: the normal on screen.
/** Machined faces: the top is held down so that its colour shows, the front is lifted out of the dark, the near edge catches the moon. */
const LIT = (l, q) => (q.ny < -0.5 ? -2 : q.ny > 0.5 ? 1 : Math.abs(q.ny) < 0.36 && q.nz > 0.88 ? 1 : 0);
/** Round forms: the crown keeps its colour instead of burning out. */
const RND = (l, q) => (q.ny < -0.6 && q.nz > 0.25 ? -1 : 0);
const CAP = { red: 4, crimson: 4, gold: 5, brass: 5, sun: 5, copper: 5, rust: 5, gun: 5, olive: 5, steel: 5, char: 5, tar: 5, $a: 5, magenta: 5 };
const mix = (...F) => { F = F.filter(Boolean); if (!F.length) return null; return (l, q) => { let d = 0, o = null; for (const f of F) { const t = typeof f === 'number' ? f : f(l, q); if (typeof t === 'number') d += t; else if (t) { if (t.d) d += t.d; o = { ...(o || {}), ...t }; } } return o ? { ...o, d } : d; }; };
const stripes = (ax, w, on, duty = 0.5, off = 0) => (l) => (mod(l[ax] + off, w) < w * duty ? on : 0);
const hazard = (w = 5, a = 'sun', b = 'char', ax = 0) => (l) => ({ r: mod(l[ax] + l[1] + 100, w) < w / 2 ? a : b });
const planks = (ax, w, seed = 0, off = 0) => (l) => { const k = Math.floor((l[ax] + off) / w), e = mod(l[ax] + off, w); return e < 0.75 ? -2 : hash(k, seed) > 0.6 ? 1 : hash(k, seed) < 0.25 ? -1 : noise(l[0] * 0.5 + k * 9, l[1] * 0.9, l[2] * 0.5) > 0.74 ? -1 : 0; };
const worn = (seed = 0, k = 0.5, hi = 0.78, lo = 0.24) => (l) => { const n = noise(l[0] * k + seed, l[1] * k + 5, l[2] * k + seed); return n > hi ? 1 : n < lo ? -1 : 0; };
const band = (ax, p, w, on) => (l) => (Math.abs(l[ax] - p) < w ? on : 0);
const front = (on) => (l, q) => (q.ny > 0.5 ? on : 0), topf = (on) => (l, q) => (q.ny < -0.5 ? on : 0);
const X90 = turn(0, -90, 0), Z90 = turn(0, 0, 90), FLATM = turn(0, 0, -90);                        // a lathe lying along x, along z; a slab lying flat
// ---- the set of tools a painter holds, working in frame F
function kit(c, F = frame([0, 0, 0])) {
  const M = (m) => (m ? mmul(F.m, m) : F.m), P = (p) => at(F, p), loc = (o, m, f) => f && ((p, q) => { const d = V.sub(p, o); return f([V.dot(d, m[0]), V.dot(d, m[1]), V.dot(d, m[2])], q); });
  const one = (r, prim, p, m, o, d) => c.body(r, Array.isArray(prim) ? prim : [prim], { st: d.st, k: 0.5, hi: CAP[r], ...o, tone: loc(P(p), M(m), mix(o.lit === 0 || (d.lit === 0 && !o.lit) ? RND : LIT, o.tone)) });
  const T = {
    c, F, P, M, sub: (p, m) => kit(c, child(F, p, m)),
    box: (r, p, h, o = {}) => one(r, c.box(P(p), h, o.e ?? 0.5, M(o.m)), p, o.m, o, { st: 'metal' }),
    lathe: (r, p, prof, o = {}) => one(r, c.lathe(P(p), prof, M(o.m), o.sq ?? 1), p, o.m, o, { st: 'metal', lit: 0 }),
    cyl: (r, p, R, h, o = {}) => { const b = Math.min(0.5, R * 0.3, h * 0.5); return one(r, c.lathe(P(p), [[-h, R - b], [-h + b, R], [h - b, R], [h, R - b]], M(o.m), o.sq ?? 1), p, o.m, o, { st: 'metal', lit: 1 }); },
    slab: (r, p, Q, h, o = {}) => one(r, c.slab(P(p), Q, h, o.e ?? 0.35, M(o.m)), p, o.m, o, { st: 'metal' }),
    ring: (r, p, R, w, o = {}) => one(r, c.ring(P(p), R, w, M(o.m), o.fl ?? 1), p, o.m, o, { st: 'metal', lit: 0 }),
    egg: (r, p, q, o = {}) => one(r, c.egg(P(p), q, M(o.m)), p, o.m, o, { st: 'metal', lit: 0 }),
    ball: (r, p, R, o = {}) => one(r, c.ball(P(p), R), p, o.m, o, { st: 'metal', lit: 0 }),
    bar: (r, p, q, r0, r1 = r0, o = {}) => one(r, c.bar(P(p), P(q), r0, r1), p, o.m, o, { st: 'metal', lit: 0 }),
    rope: (r, pts, R, o = {}) => one(r, c.rope(pts.map(P), R), pts[0], o.m, o, { st: 'leather', lit: 0 }),
    /** Several prims run together: L = [['egg', p, q, m], ['bar', p, q, r0, r1], ['ball', p, r], ['box', p, h, e, m]] */
    blob: (r, L, o = {}) => c.body(r, L.map((l) => prim(l)), { st: 'metal', k: 1.2, hi: CAP[r], ...o, cut: (o.cut || []).map((l) => prim(l)), tone: loc(P(o.at || [0, 0, 0]), M(o.m), mix(RND, o.tone)) }),
    sheet: (r, fn, nu, nv, o = {}) => c.cloth(r, (u, v) => P(fn(u, v)), nu, nv, o),
    /** A pipe along +f from p, with a dark bore and flat ends. */
    barrel: (r, p, L, R, o = {}) => { const R1 = o.r1 ?? R, bore = o.bore ?? R * 0.55, m = o.m ? mmul(o.m, X90) : X90, pr = o.prof || [[0, R], [L, R1]]; return one(r, c.lathe(P(p), pr, M(m), 1), p, m, { ...o, k: 0, tone: mix(o.tone, (l, q) => (l[1] > L - 0.5 && hyp(l[0], l[2]) < bore ? { r: o.hot || 'ink', s: o.hot ? 4 : 0 } : 0)) }, { st: 'metal', lit: 0 }); },
    gear: (r, p, R, n, h, ph = 0, o = {}) => T.slab(r, p, Array.from({ length: n * 4 }, (_, i) => { const a = ((i + 0.5) / (n * 4)) * TAU + ph, q = i % 4 < 2 ? R : R * (o.in ?? 0.76); return [cos(a) * q, sin(a) * q]; }), h, o),
    star: (r, p, R, n, h, ph = 0, o = {}) => T.slab(r, p, Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * TAU + ph, q = i & 1 ? R * (o.in ?? 0.42) : R; return [cos(a) * q, sin(a) * q]; }), h, o),
    /** Hand-set pixels. */
    dots: (p, px, sl = 2.2, o) => c.dots(P(p), px, sl, o),
    riv: (L, r = 'gun', hi = 5, lo = 1, sl = 1.6) => L.forEach((p) => c.dots(P(p), [[0, 1, r, lo], [0, 0, r, hi]], sl)),
    stamp: (p, rows, m, sl = 2.2, o) => { const w = rows[0].length >> 1, h = rows.length >> 1, L = []; rows.forEach((q, j) => [...q].forEach((ch, i) => { if (m[ch]) L.push([i - w, j - h, m[ch][0], m[ch][1]]); })); c.dots(P(p), L, sl, o); },
    lamp: (p, R = 1.3, r = '$glow', o = {}) => c.body(r, [c.ball(P(p), R)], { st: 'glow', ao: 0, shade: 0, rim: 0, ghost: true, ...o, d: (o.d || 0) - 1 }),
    /** Light painted over the finished picture (no ink round it). fn gets put(p, ramp, step, slack). */
    light: (fn) => c.after((pic) => fn((p, r, s, sl = 2.5) => { const q = c.toS(P(p)), x = Math.floor(q[0] + c.ox), y = Math.floor(q[1] + c.oy); if (x < 0 || y < 0 || x >= pic.w || y >= pic.h || pic.dep[y * pic.w + x] > q[2] + sl) return; pic.px(x, y, r, s); }, pic)),
    /** A jag of lightning from p to q. */
    bolt: (p, q, seed = 1, o = {}) => T.light((put) => { const n = o.n ?? 5, amp = o.amp ?? 2.6, L = [p]; for (let i = 1; i < n; i++) L.push(V.add(V.mix(p, q, i / n), [(hash(i, seed) - 0.5) * 2 * amp, (hash(i, seed, 2) - 0.5) * 2 * amp, (hash(i, seed, 3) - 0.5) * amp])); L.push(q); const r = o.r || '$glow'; for (const e of o.fat ? [1, 0] : [0]) for (let i = 0; i < n; i++) { const st = Math.ceil(V.len(V.sub(L[i + 1], L[i])) * 1.3); for (let k = 0; k <= st; k++) { const w = V.mix(L[i], L[i + 1], k / st); if (e) { put(V.add(w, [1, 0, 0]), r, 4, 9); put(V.add(w, [0, -1.4, 0]), r, 3, 9); } else put(w, r, 6, 9); } } }),
    // ---- props every family uses
    bag: (p, a, r = 'tan', o = {}) => T.box(r, p, o.q || [3.9, 1.9, 2.5], { e: 1.7, st: 'cloth', m: turn(a + (hash(p[0] * 7, p[2] * 5) - 0.5) * 16, (hash(p[2] * 9, p[0] * 3) - 0.5) * 8, 0), tone: mix((l, q) => (q.ny < -0.72 ? 1 : 0), (l) => (Math.abs(Math.abs(l[0]) - 3) < 0.42 ? -1 : 0)), ...o }),
    bags: (R, u, n, o = {}) => { for (let i = 0; i < n; i++) { const b = ((i + (o.off || 0)) / n) * 360; if (o.gap && Math.abs(mod(b - (o.at ?? 90) + 180, 360) - 180) < o.gap) continue; T.bag([cos(b * rad) * R, u, sin(b * rad) * R * (o.sz ?? 1)], b + 90, (i + (o.off ? 1 : 0)) % 3 === 2 ? o.r2 || 'sand' : o.r || 'tan', o); } },
    shell: (p, z = 1, o = {}) => { const m = o.m; T.lathe(o.r || 'brass', p, [[0, 1.5 * z], [5.2 * z, 1.5 * z]], { m, tone: band(1, 0.6 * z, 0.5, -2) }); T.lathe(o.tip || 'red', V.add(p, dirIn(frame([0, 0, 0], m || I3), [0, 5 * z, 0])), [[0, 1.5 * z], [1.2 * z, 1.45 * z], [3 * z, 0.8 * z], [4 * z, 0.1]], { m }); },
    crate: (p, h, r = 'olive', o = {}) => { T.box(r, p, h, { st: 'cloth', ...o, tone: mix((l) => (Math.abs(Math.abs(l[0]) - h[0]) < 1 || Math.abs(Math.abs(l[1]) - h[1]) < 0.7 ? 1 : 0), o.tone) }); },
    pennant: (p, w, h, ph, r = '$a', o = {}) => T.sheet(r, (u, v) => [p[0] + u * w * (o.dir ?? 1), p[1] - v * h * (o.tail === 'point' ? 1 - u * 0.75 : 1) - (o.tail === 'point' ? u * h * 0.38 : 0) + sin(u * 4 - ph) * u * 0.9, p[2] + sin(u * 6 - ph) * (0.4 + u * 1.7)], o.nu ?? 14, 6, { st: 'cloth', tone: o.tone, in: o.in }),
  };
  const prim = (l) => { const [k, p, a, b, e] = l; return k === 'egg' ? c.egg(P(p), a, M(b)) : k === 'bar' ? c.bar(P(p), P(a), b, e ?? b) : k === 'ball' ? c.ball(P(p), a) : k === 'box' ? c.box(P(p), a, b ?? 0.5, M(e)) : k === 'lathe' ? c.lathe(P(p), a, M(b)) : k === 'slab' ? c.slab(P(p), a, b, 0.4, M(e)) : c.ring(P(p), a, b, M(e)); };
  return T;
}
const HAND = ['....#....', '..#.#.#..', '..#.#.#.#', '..#.#.#.#', '#.#######', '#.#######', '#########', '.########', '..######.', '...####..'];
const STAR5 = ['..#..', '#####', '.###.', '#...#'], SKULL5 = ['.###.', '#o#o#', '#####', '.#o#.'], CHEV = ['#...#', '.#.#.', '..#..'];
const kick = (a, k = 3) => (a.clip === 'fire' ? [-k, -k * 0.45, -k * 0.1][Math.min(2, a.i)] : 0), firing = (a) => a.clip === 'fire';
/** A small live fire of three tongues, the same everywhere a tower burns something. t loops 0..1. */
function fire(T, p, h, t, r = 'fire') { T.light((put, pic) => { const q = T.c.toS(T.P(p)), X = q[0] + T.c.ox, Y = q[1] + T.c.oy; for (let y = 0; y < h * 1.6; y++) for (let x = -h; x <= h; x++) { const k = y / (h * 1.6), w = h * 0.62 * (1 - k) ** 0.7 * (1 + 0.24 * sin(k * 7 - t * TAU)), e = Math.abs(x + sin(k * 5 - t * TAU) * k * 1.7) / (w || 1), lick = hash(x + 40, Math.floor(y / 2 - t * 6) + 90); if (e > 1 || (k > 0.55 && lick < 0.34)) continue; pic.px(X + x, Y - y, r, clamp(Math.round(6 - e * 2.2 - k * 2.6), 2, 6)); } }); }
export { fire };
// ---- how a tower is put on the list ----------------------------------------------------------------------------------------------------------------------
// Ranks: a.v = 0 to 3 (levels 1, 3, 7, 12: src/data/ranks.js). The first painters knew three bodies, so they are handed min(v, 2); what a rank adds on top
// is in parts/<class>.mjs, GROW, painted over the body in the same picture. A painter that knows all four says o.all.
const Y0 = { f: 0 }, LK = { $a: 'cyan', $glow: 'cyan' }, still = { idle: 1 }, U = (h) => Math.round(-h * cos(45 * rad));
const three = (paint) => (c, a) => paint(c, { ...a, v: Math.min(2, a.v) });
/** Paint grow over what d already paints. */
const grow = (d, more) => { const first = d.paint; d.paint = (c, a) => { first(c, a); more(c, a); }; };
const base = (paint, clips = { idle: 6, fire: 4 }, info, o = {}) => ({ w: 76, h: 112, ox: 38, oy: 88, pitch: 45, views: ['f'], yaw: Y0, clips, variants: 4, look: LK, info, ...o, paint: o.all ? paint : three(paint) });
const head = (paint, info, o = {}) => ({ w: 104, h: 96, ox: 52, oy: 56, pitch: 45, dirs: 16, clips: { idle: 1, fire: 3 }, variants: 4, look: LK, info, ...o, paint: o.all ? paint : three(paint) });
/** The head sits u model units up; muzzle [f, u] for each rank (the last one given stands for the ranks after it). */
const aim = (u, ...m) => { const us = Array.isArray(u) ? u : [u], t = [0, 1, 2, 3].map((i) => { const [len, h] = m[Math.min(i, m.length - 1)]; return { pivot: [0, U(us[Math.min(i, us.length - 1)])], len, h }; }); return { ...t[0], tiers: t }; };
/**
 * A part: what one notable or keystone of a tower's tree bolts onto it (src/art/tower.js lays it over the body by depth). Named <tower>_p<limb><n|k>.
 * o.on: 'base' (standing still, facing the eye) or 'head' (turning, modelled facing +f with the head's own anchor); o.ranks: 1, 2 or 4 pictures over the four
 * ranks (paint gets a.v = 0; 0 or 2; 0 to 3); o.n: frames of a slow idle clip (base parts only); o.kick: how far it follows the head's recoil, in px.
 */
const part = (paint, o = {}) => { const { on = 'base', ranks = 1, n = 1, kick: kk = 3, info, ...r } = o, B = on === 'head' ? { w: 104, h: 96, ox: 52, oy: 56, dirs: 16 } : { w: 92, h: 124, ox: 46, oy: 96, views: ['f'], yaw: Y0 }; return { ...B, pitch: 45, clips: { idle: on === 'head' ? 1 : n }, variants: ranks, look: LK, ...r, info: { on, ranks, kick: on === 'head' ? kk : 0, ...info }, paint: (c, a) => paint(c, { ...a, v: ranks === 2 ? a.v * 2 : a.v }) }; };
/** What stands round the foot of a tower whose owner knows it well: three grades. Named mast_<class>. */
const plinth = (paint, o = {}) => ({ w: 92, h: 124, ox: 46, oy: 96, pitch: 45, views: ['f'], yaw: Y0, clips: { idle: 1 }, variants: 3, look: LK, ...o, paint });
export { base, head, aim, grow, part, plinth, still, LK, Y0, U };
export { sin, cos, PI, hyp, mod, LIT, RND, CAP, mix, stripes, hazard, planks, worn, band, front, topf, X90, Z90, FLATM, kit, HAND, STAR5, SKULL5, CHEV, kick, firing };
export { V, at, frame, child, turn, along, joints, gait, torso, arm, sleeve, hand, leg, foot, skull, HP, locks, skirt, cape, swing, BUILD, noise, hash, lerp, clamp, smooth, dirIn, TAU, rad, I3 };
