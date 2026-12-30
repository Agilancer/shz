// THE MAZE: thirteen bricks that join up, the ghost cells of a piece in hand, the critical squares, and marks on the floor. All flat (flat.mjs).
// A brick cell is 32 x 46: the raised top is the first 32 rows, the front face the last 14. variant = which neighbours are part of the same piece
// (1 north, 2 east, 4 south, 8 west). A joined side has no border and the pattern runs straight across it (every pattern repeats at 32 px);
// with the south side joined there is no front face. $a = the owner's colour, on corner studs only. $glow is never used here: each brick owns its light.
import { hash, noise, clamp } from './flat.mjs';
const sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2, hyp = Math.hypot, mod = (a, n) => ((a % n) + n) % n, F = Math.floor;
const J = (v) => ({ n: !!(v & 1), e: !!(v & 2), s: !!(v & 4), w: !!(v & 8) });
/** Noise that repeats every 32 px, so that long runs have no seams. */
const wn = (x, y, k, z = 0) => { const n = 32 * k; let u = mod(x, 32) * k, v = mod(y, 32) * k; const X = F(u), Y = F(v), a = u - X, b = v - Y, s = (t) => t * t * (3 - 2 * t), g = (i, j) => hash(mod(X + i, n), mod(Y + j, n), z), m = (p, q, t) => p + (q - p) * t; return m(m(g(0, 0), g(1, 0), s(a)), m(g(0, 1), g(1, 1), s(a)), s(b)); };
const TOP = 32, H = 46;
/** Lay a brick: o.top(x, y) and o.front(x, y) give [ramp, step]; o.frame is the ramp of the band round the open sides (o.band px wide). */
function lay(p, v, o) {
  const j = J(v), R = o.frame || 'gun', bw = o.band ?? 3, fs = o.fs ?? 3;
  for (let y = 0; y < TOP; y++) for (let x = 0; x < 32; x++) { const t = o.top(x, y); p.px(x, y, t[0], t[1]); }
  o.under?.(p, j);
  // the band: lit along the north and west, a bright lip above the front, shade on the east
  const n = j.n ? 0 : 1, w = j.w ? 0 : 1, e = j.e ? 32 : 31;
  if (!j.n) for (let x = 0; x < 32; x++) for (let k = 0; k < bw; k++) p.px(x, 1 + k, R, k === 0 ? fs + 2 : k === bw - 1 ? fs - 2 : fs);
  if (!j.w) for (let y = n; y < TOP; y++) for (let k = 0; k < bw; k++) { if (!j.n && y < 1 + k) continue; p.px(1 + k, y, R, k === 0 ? fs + 1 : k === bw - 1 ? fs - 2 : fs); }
  if (!j.e) for (let y = n; y < TOP; y++) for (let k = 0; k < bw; k++) { if (!j.n && y < 1 + k) continue; p.px(30 - k, y, R, k === 0 ? fs - 2 : k === bw - 1 ? fs - 2 : fs - 1); }
  if (!j.s) for (let x = w; x < e; x++) for (let k = 0; k < bw; k++) { if (x < k + w && !j.w) continue; if (x > 30 - k && !j.e) continue; p.px(x, 31 - k, R, k === 0 ? fs + 3 : k === bw - 1 ? fs - 2 : fs + 1); }
  // rivets along the band
  if (o.rivets !== 0) { const rv = (x, y) => { p.px(x, y, R, fs + 3); p.px(x, y + 1, R, Math.max(0, fs - 3)); }; for (const k of [10, 21]) { if (!j.n) rv(k, 2); if (!j.s) rv(k, 29); if (!j.w) rv(2, k); if (!j.e) rv(29, k); } }
  if (!j.s) {
    for (let y = 0; y < 13; y++) for (let x = 0; x < 32; x++) { const t = o.front(x, y); p.px(x, 32 + y, t[0], t[1]); }
    for (let x = 0; x < 32; x++) { p.dim(x, 32, -2); p.dim(x, 33, -1); p.dim(x, 44, -1); }
    o.face?.(p, j);
    const q = o.post || R; if (!j.w) for (let y = 32; y < 45; y++) { p.px(1, y, q, fs + 1); p.px(2, y, q, fs - 1); p.px(3, y, q, Math.max(0, fs - 3)); } if (!j.e) for (let y = 32; y < 45; y++) { p.px(30, y, q, Math.max(0, fs - 3)); p.px(29, y, q, fs - 1); p.px(28, y, q, Math.max(0, fs - 3)); }
    if (!j.w) { p.px(1, 42, q, fs + 2); p.px(2, 42, q, 0); } if (!j.e) { p.px(29, 42, q, fs + 1); p.px(30, 42, q, 0); }
    for (let x = 0; x < 32; x++) p.px(x, 45, 'ink', 0);
  }
  o.deco?.(p, j);
  // owner's studs where two open sides meet
  const st = (x, y) => { p.rect(x, y, 5, 5, R, fs - 2); p.rect(x, y, 4, 4, R, fs + 1); p.rect(x + 1, y + 1, 3, 3, '$a', 3); p.px(x + 1, y + 1, '$a', 6); p.px(x + 2, y + 1, '$a', 5); p.px(x + 1, y + 2, '$a', 5); p.px(x + 3, y + 3, '$a', 2); p.px(x + 2, y + 3, '$a', 2); p.px(x + 3, y + 2, '$a', 2); };
  if (!j.n && !j.w) st(1, 1); if (!j.n && !j.e) st(26, 1); if (!j.s && !j.w) st(1, 27); if (!j.s && !j.e) st(26, 27);
  // ink on the open sides
  if (!j.n) for (let x = 0; x < 32; x++) p.px(x, 0, 'ink', 0); const bot = j.s ? TOP : H; if (!j.w) for (let y = 0; y < bot; y++) p.px(0, y, 'ink', 0); if (!j.e) for (let y = 0; y < bot; y++) p.px(31, y, 'ink', 0);
  if (!j.n && !j.w) p.px(0, 0, null); if (!j.n && !j.e) p.px(31, 0, null); if (!j.s && !j.w) p.px(0, 45, null); if (!j.s && !j.e) p.px(31, 45, null);
}
/** Running bond: returns [distance to the joint, brick number, lit edge] for stones w x h. */
const bond = (x, y, w, h, off = 0) => { const r = F(y / h), X = x + (r & 1 ? w / 2 : 0) + off, c = F(mod(X, 32) / w), a = mod(X, w), b = mod(y, h); return { a, b, id: hash(c, mod(r, 32 / h), w), r, c }; };
const G = (rows, m) => (p, x, y) => p.grid(rows, x, y, m);

// ---- 1. the brick everyone has: dressed stone in a steel frame, brickwork in front
const stone = (x, y) => { const q = bond(x, y, 16, 8), n = wn(x, y, 0.25, 3), base = q.id > 0.72 ? 4 : q.id < 0.26 ? 2 : 3, R = q.id > 0.5 ? 'concWarm' : 'concrete'; if (q.a === 0 || q.b === 0) return ['concrete', 1]; let s = base; if (q.b === 1) s++; else if (q.a === 1 && q.b < 7) s++; else if (q.b === 7) s--; if (q.a === 15) s--; if (n > 0.76) s--; const chip = hash(F(x / 2), F(y / 2), 41); if (chip > 0.965 && q.b > 1) return ['concrete', 1]; return [R, clamp(s, 1, 5)]; };
const bricks = (x, y) => { if (y < 1) return ['gun', 2]; const q = bond(x, y - 1, 8, 4), n = q.id; if (q.a === 0 || q.b === 3) return ['brick', 0]; let s = n > 0.7 ? 4 : n < 0.24 ? 2 : 3; if (q.b === 0) s++; if (q.a === 7) s--; return [n > 0.86 ? 'concWarm' : 'brick', clamp(s, 1, 5)]; };
const brick = (p, a) => lay(p, a.v, { frame: 'gun', top: stone, front: bricks, deco(p, j) {
  // the knocks it has taken
  for (const [x, y] of [[19, 11], [20, 12], [20, 13], [21, 14], [22, 14], [23, 15]]) p.px(x, y, 'concrete', 1); for (const [x, y] of [[20, 11], [21, 13], [23, 14]]) p.dim(x, y, 1); for (const [x, y] of [[7, 21], [8, 21], [8, 22], [7, 22], [9, 22]]) p.px(x, y, 'earth', 2); p.px(9, 23, 'concrete', 5); p.px(6, 20, 'grass', 3); p.px(10, 21, 'grass', 3); p.px(9, 21, 'grass', 4);
  if (!j.s) { for (const [x, y] of [[13, 38], [14, 38], [14, 39], [15, 39]]) p.px(x, y, 'brick', 0); p.px(13, 37, 'brick', 5); p.px(20, 44, 'grass', 3); p.px(21, 43, 'grass', 4); p.px(22, 44, 'grass', 2); p.px(21, 44, 'grass', 3); }
} });

// ---- 2. barbed: one long coil of razor wire, loop leaning on loop, on an iron deck
const barbed = (p, a) => lay(p, a.v, { frame: 'olive', fs: 3, top: (x, y) => { const g = mod(x, 16) === 0 || mod(y, 16) === 0, n = wn(x, y, 0.125, 9); return g ? ['asphalt', 0] : ['asphalt', mod(x, 16) === 1 || mod(y, 16) === 1 ? 3 : n > 0.62 ? 2 : 1]; }, front: (x, y) => { const k = mod(x, 8); return k === 0 ? ['olive', 1] : k === 1 ? ['olive', 4] : y === 1 ? ['olive', 4] : ['olive', 3 - (wn(x, y, 0.25, 2) > 0.7 ? 1 : 0)]; }, deco(p, j) {
  const lo = j.w ? 0 : 3, hi = j.e ? 31 : 28, dot = (x, y, r, s) => { x = F(x); y = F(y); if (x >= lo && x <= hi) p.px(x, y, r, s); }, dim = (x, y) => { x = F(x); if (x >= lo && x <= hi) p.dim(x, y, -1); };
  const loop = (cx, cy, rx, ry, tilt) => { const at = (b) => [cx + cos(b) * rx + sin(b) * ry * tilt, cy + sin(b) * ry]; for (let k = 0; k < 80; k++) { const [x, y] = at(k / 80 * TAU); dim(x + 2, y + 2); } for (let k = 0; k < 80; k++) { const b = k / 80 * TAU, [x, y] = at(b), l = -cos(b) * 0.5 - sin(b) * 0.7; dot(x, y, 'steel', l > 0.35 ? 5 : l > -0.35 ? 4 : 2); } for (let k = 0; k < 5; k++) { const b = (k + 0.4) / 5 * TAU, [x, y] = at(b); dot(x, y, 'steel', 6); dot(x - 1, y - 1, 'steel', 5); dot(x + 1, y + 1, 'steel', 5); dot(x + 1, y - 1, 'steel', 3); } };
  for (let c = -1; c < 5; c++) loop(c * 8 + 4, 16, 5.6, 10.4, -0.16); for (const [x, y] of [[13, 25], [14, 25], [14, 26], [27, 7], [27, 8], [6, 9]]) dot(x, y, 'blood', 4); dot(13, 26, 'blood', 3);
  if (!j.s) { for (let c = 0; c < 4; c++) for (let k = 0; k < 26; k++) { const b = (k / 26) * TAU, x = F(c * 8 + 4 + cos(b) * 4.6), y = F(39 + sin(b) * 3.6); if ((x < 4 && !j.w) || (x > 27 && !j.e) || x < 0 || x > 31) continue; p.px(x, y, 'steel', sin(b) < 0 ? 5 : 3); } for (let c = 0; c < 4; c++) { const x = c * 8 + 8; if ((x > 27 && !j.e) || x > 31) continue; p.px(x, 39, 'steel', 6); p.px(x - 1, 38, 'steel', 5); p.px(x + 1, 40, 'steel', 4); p.px(x, 41, 'blood', 4); } }
} });

// ---- 3. powder keg: four barrels packed in a box, one fuse, very bad idea
const powder = (p, a) => lay(p, a.v, { frame: 'rust', fs: 3, top: () => ['ink', 1], front: (x, y) => { const k = mod(x, 16), u = (k - 7.5) / 8, s = [1, 2, 3, 4, 5, 5, 4, 4, 3, 3, 3, 2, 2, 1, 1, 0][k]; if (y < 2 || y > 10) return ['gun', clamp(s, 0, 5)]; if (y === 2 || y === 10) return ['wood', 0]; return Math.abs(u) > 0.98 ? ['ink', 0] : [mod(k, 4) === 3 ? 'wood' : 'crimson', clamp(s - (mod(k, 4) === 3 ? 2 : 0), 0, 5)]; }, under(p) {
  for (const cx of [8, 24]) for (const cy of [8, 24]) p.oval(cx, cy, 8, 8, 'wood', (x, y, u, v) => { const r = hyp(u, v), l = -u * 0.5 - v * 0.75; if (r > 0.9) return ['gun', l > 0.35 ? 5 : l > -0.2 ? 3 : 1]; if (r > 0.76) return ['crimson', l > 0.3 ? 5 : l > -0.3 ? 3 : 2]; if (r > 0.68) return ['wood', 0]; const st = mod(x - cx + 20, 3); return ['wood', st === 0 ? 2 : l > 0.2 ? 5 : 4]; });
}, face(p, j) { for (let c = 0; c < 4; c++) for (let y = 36; y < 41; y++) { const q = [[0, 0], [1, 0]]; void q; } for (let x = 0; x < 32; x++) for (let y = 35; y < 41; y++) { const k = mod(x, 16); if (k < 3 || k > 12) continue; const h = mod(x + y, 6) < 3; p.px(x, y, h ? 'sun' : 'char', h ? (k < 8 ? 5 : 4) : 1); } void j; }, deco(p, j) {
  // the bungs, and a fuse that ties them together
  for (const cx of [8, 24]) for (const cy of [8, 24]) { p.oval(cx, cy, 2.6, 2.6, 'ink', 0); p.oval(cx, cy, 1.6, 1.6, 'leather', 3); } const L = [[8, 8], [12, 5], [16, 9], [20, 13], [24, 8], [26, 14], [24, 24], [18, 26], [15, 21], [8, 24]]; for (let i = 0; i + 1 < L.length; i++) p.line(...L[i], ...L[i + 1], 'cream', (n) => (n % 3 === 0 ? 2 : 5)); const f = a.i; const sx = [16, 17, 18, 17][f], sy = [9, 10, 11, 10][f]; for (const [x, y, s] of [[0, 0, 6], [1, 0, 5], [-1, 0, 5], [0, -1, 5], [0, 1, 4], [f & 1 ? 2 : -2, -1, 4], [f & 1 ? -1 : 1, -2, 5], [f > 1 ? 2 : -2, 1, 3], [0, -3, 3]]) p.px(sx + x, sy + y, 'fire', s); void j;
} });

// ---- 4. tool crate: red metal boxes, every second one open: a spanner, a hammer, a screwdriver, a roll of tape
const TOOLS = ['.ss...........................ww', '.sSs.sSSSSSSSs...yyyyyrrrrr..wWw', '..sSSs......sSs..YYYYYRssssss.ww', '.ss..........sS...............ww'];
const tools = (p, a) => lay(p, a.v, { frame: 'red', fs: 3, top: (x, y) => { const k = mod(y, 32); if (k < 16) { if (k === 0) return ['ink', 1]; const e = k === 1 ? 1 : k === 15 ? -2 : 0; return ['red', clamp(3 + e + (wn(x, y, 0.25, 6) > 0.7 ? -1 : 0), 0, 6)]; } if (k === 16 || k === 31) return ['red', 1]; return mod(x, 16) === 15 ? ['gun', 2] : ['ink', k === 17 ? 0 : 1]; }, front: (x, y) => { const k = mod(x, 32); if (y === 1) return ['red', 5]; if (y > 4 && y < 8 && k > 12 && k < 19) return ['steel', y === 5 ? 5 : 3]; return ['red', y > 10 ? 1 : 3 - (wn(x, y, 0.25, 8) > 0.68 ? 1 : 0)]; }, deco(p, j) {
  // the closed lid: a handle and two latches. The open one: what is in it
  p.rect(10, 6, 12, 1, 'steel', 6); p.rect(10, 7, 12, 1, 'steel', 3); p.rect(10, 8, 12, 1, 'ink', 0); for (const x of [9, 22]) p.rect(x, 5, 1, 4, 'steel', 4); for (const x of [4, 26]) { p.rect(x, 11, 3, 3, 'brass', 4); p.px(x + 1, 12, 'ink', 0); }
  p.grid(TOOLS.map((r) => r.replace(/w/g, 'c').replace(/W/g, '.')), 0, 19, { s: ['steel', 5], S: ['steel', 4], y: ['sun', 5], Y: ['sun', 3], r: ['wood', 5], R: ['wood', 3], c: ['cyan', 4] });
  p.rect(5, 26, 13, 1, 'wood', 5); p.rect(5, 27, 13, 1, 'wood', 3); p.rect(18, 24, 5, 5, 'steel', 4); p.rect(18, 24, 5, 1, 'steel', 6); p.rect(18, 28, 5, 1, 'steel', 2);
  if (!j.s) { p.rect(12, 36, 8, 1, 'steel', 6); p.rect(12, 37, 8, 1, 'steel', 3); p.rect(3, 41, 26, 1, 'red', 5); for (const x of [5, 25]) p.rect(x, 35, 2, 3, 'brass', 4); }
} });

// ---- 5. conductor: copper plate, ceramic insulators, and a channel of light that runs to whatever it is joined to
const conductor = (p, a) => { const j = J(a.v), f = a.i; lay(p, a.v, { frame: 'copper', fs: 3, top: (x, y) => { const k = bond(x, y, 16, 16), n = wn(x, y, 0.25, 12); if (mod(x, 16) === 0 || mod(y, 16) === 0) return ['copper', 0]; let s = 3; if (mod(y, 16) === 1 || mod(x, 16) === 1) s = 4; if (mod(y, 16) === 15 || mod(x, 16) === 15) s = 1; void k; return n > 0.75 ? ['jade', 3] : ['copper', s]; }, front: (x, y) => { const k = mod(y, 3); return ['copper', clamp((k === 0 ? 5 : k === 1 ? 3 : 1) - (mod(x, 16) > 11 ? 1 : 0), 0, 6)]; }, deco(p, j) {
  const ch = (x, y, e) => { p.px(x, y, 'cyan', e); }, arm = (dx, dy, n) => { for (let k = 0; k <= n; k++) for (let q = -3; q <= 2; q++) { const x = 16 + dx * k + (dy ? q : 0) - (dx < 0 ? 1 : 0), y = 16 + dy * k + (dx ? q : 0) - (dy < 0 ? 1 : 0), e = q === -3 || q === 2; if (x < 0 || y < 0 || x > 31 || y > 31) continue; const pulse = mod(k - f * 4, 16); p.px(x, y, e ? 'gun' : 'cyan', e ? (q === -3 ? 1 : 4) : q === -2 || q === 1 ? 2 : pulse < 4 ? 6 : pulse < 7 ? 5 : 4); } }; void ch; if (j.n) arm(0, -1, 16); if (j.s) arm(0, 1, 16); if (j.w) arm(-1, 0, 16); if (j.e) arm(1, 0, 16);
  p.oval(16, 16, 7.4, 7.4, 'gun', (x, y, u, v) => (-u - v > 0.5 ? 5 : u + v > 0.5 ? 1 : 3)); p.oval(16, 16, 5.6, 5.6, 'cream', (x, y, u, v) => { const r = hyp(u, v), l = -u * 0.5 - v * 0.75; return r < 0.5 ? ['cyan', f === 0 ? 6 : r < 0.3 ? 6 : 5] : l > 0.3 ? 5 : l > -0.3 ? 4 : 2; }); for (const [x, y] of [[8, 8], [24, 8], [8, 24], [24, 24]]) { if ((x < 16 ? !j.w : !j.e) && (y < 16 ? !j.n : !j.s)) continue; p.oval(x, y, 2.6, 2.6, 'cream', 1, true); }
  const z = [[[11, 13], [9, 11], [10, 9], [7, 7]], [[20, 12], [23, 11], [22, 8], [25, 7]], [[21, 20], [22, 23], [25, 22], [26, 25]], [[12, 21], [9, 22], [10, 25], [6, 26]]][f]; for (let i = 0; i < 3; i++) p.line(...z[i], ...z[i + 1], 'cyan', 6);
  if (!j.s) { for (const x of [8, 24]) { p.rect(x - 3, 34, 6, 9, 'cream', (i, k) => clamp([4, 5, 4, 4, 3, 2][i] - (mod(k, 3) === 2 ? 2 : 0), 0, 6)); p.rect(x - 1, 37, 2, 3, 'cyan', f === (x === 8 ? 0 : 2) ? 6 : 4); } }
} }); };

// ---- 6. coolant: pipes under rime
const coolant = (p, a) => { const f = a.i; lay(p, a.v, { frame: 'steel', fs: 3, top: (x, y) => { const n = wn(x, y, 0.25, 17) * 0.7 + wn(x, y, 0.5, 5) * 0.3; const Y = mod(y - 5, 11 - 0.34); void Y; return ['ice', n > 0.7 ? 4 : n > 0.44 ? 3 : 2]; }, front: (x, y) => ['ice', y < 5 ? 3 : 2], deco(p, j) {
  // three pipes run through, each a round bar of cold with collars and white crusts
  for (const [i, cy] of [6, 16, 26].entries()) for (let x = j.w ? 0 : 4; x < (j.e ? 32 : 28); x++) { const col = mod(x + i * 5, 16) < 3, s = [5, 6, 5, 4, 2, 1]; for (let k = 0; k < 6; k++) { const y = cy - 3 + k; p.px(x, y, col ? 'steel' : 'ghost', clamp(s[k] - (col ? 0 : 1), 0, 6)); } p.px(x, cy + 3, 'ice', 1); if (mod(x - f * 8 - i * 11, 32) < 3 && !col) { p.px(x, cy - 1, 'ghost', 6); p.px(x, cy, 'ghost', 5); } const c = wn(x, i * 9, 0.25, 21); if (c > 0.54) { const h = c > 0.74 ? 3 : 2; for (let k = 0; k < h; k++) p.px(x, cy - 3 + k, 'snow', k === h - 1 ? 4 : 6); } }
  for (const [x, y, t] of [[12, 11, 0], [22, 21, 2], [7, 21, 1], [26, 11, 3]]) { const e = mod(f + t, 4); if (e === 3) continue; p.px(x, y, 'snow', 6); if (e === 1) for (const [i, k] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.px(x + i, y + k, 'snow', 5); }
  if (!j.s) { for (let x = j.w ? 0 : 4; x < (j.e ? 32 : 28); x++) { for (let k = 0; k < 5; k++) p.px(x, 34 + k, mod(x, 16) < 3 ? 'steel' : 'ghost', [4, 5, 4, 2, 1][k]); const l = 2 + F(hash(x >> 1, 7) * 5) - (x & 1 ? 1 : 0) + (hash(x >> 1, 9) > 0.7 ? 3 : 0); for (let k = 0; k < l; k++) p.px(x, 33 + k, 'snow', x & 1 ? 4 : k === l - 1 ? 5 : 6); } }
} }); };

// ---- 7. battery: two fat cells a square, charge climbing
const battery = (p, a) => { const f = a.i; lay(p, a.v, { frame: 'gun', fs: 3, top: (x, y) => { const Y = mod(y, 16), s = [0, 2, 4, 5, 5, 4, 4, 3, 3, 3, 3, 2, 2, 2, 1, 0][Y], X = mod(x, 32); if (X < 7) return [X === 6 ? 'ink' : 'brass', clamp(s + (X === 0 ? -1 : 0), 0, 6)]; if (X > 27) return ['copper', clamp(s, 0, 6)]; return ['char', clamp(s - 1, 0, 5)]; }, front: (x, y) => { const k = mod(x, 16); return k === 0 || k === 15 || y === 1 || y === 11 ? ['ink', 0] : ['char', k === 1 || y === 2 ? 4 : 2]; }, deco(p, j) {
  for (const [i, y] of [0, 16].entries()) { p.rect(8, y + 3, 18, 10, 'ink', 0); const n = mod(f + i * 2, 4) + 1; for (let k = 0; k < 4; k++) { const on = k < n, R = 'lime'; for (let q = 0; q < 8; q++) for (let w = 0; w < 3; w++) p.px(9 + k * 4 + w + (k > 0 ? 0 : 0), y + 4 + q, on ? R : 'toxic', on ? (q < 1 ? 6 : q < 3 ? 5 : q < 6 ? 4 : 3) - (w === 2 ? 1 : 0) : 0); } p.px(3, y + 7, 'ink', 0); p.px(2, y + 7, 'ink', 0); p.px(4, y + 7, 'ink', 0); p.px(3, y + 6, 'ink', 0); p.px(3, y + 8, 'ink', 0); }
  void j; if (!j.s) for (const x of [0, 16]) { const n = mod(f + x / 16, 4) + 1; for (let k = 0; k < 4; k++) for (let q = 0; q < 6; q++) for (let w = 0; w < 2; w++) p.px(x + 3 + k * 3 + w, 35 + q, k < n ? 'lime' : 'toxic', k < n ? (q < 2 ? 5 : 4) - w : 0); }
} }); };

// ---- 8. toxin: a tank of something alive
const toxin = (p, a) => { const f = a.i; lay(p, a.v, { frame: 'plum', fs: 3, top: (x, y) => { const n = wn(x + f * 0, y, 0.125, 31), m = wn(x + sin(y * PI / 16 + f * PI / 2) * 1.6, y, 0.25, 33); const s = n * 0.6 + m * 0.5; return ['toxic', s > 0.74 ? 5 : s > 0.62 ? 4 : s > 0.42 ? 3 : 2]; }, front: (x, y) => ['toxic', y < 3 ? 4 : y < 7 ? 3 : 2], deco(p, j) {
  const B = [[9, 9, 4, 0], [22, 7, 3, 2], [16, 17, 5, 1], [7, 23, 3, 3], [25, 21, 4, 3], [13, 27, 2, 2], [28, 12, 2, 1]]; for (const [x, y, R, t] of B) { const e = mod(f + t, 4), r = [R * 0.5, R * 0.8, R, 0][e]; if (!r) { for (let k = 0; k < 6; k++) { const b = k * PI / 3; p.px(x + cos(b) * R, y + sin(b) * R, 'toxic', 6); } continue; } p.oval(x, y + 0.6, r + 0.7, r + 0.7, 'toxic', 1); p.oval(x, y, r, r, 'toxic', (i, k, u, v) => { const q = hyp(u, v), l = -u - v; return q > 0.72 ? (l > 0 ? 5 : 3) : l > 0.5 ? 5 : 4; }); p.px(x - r * 0.4, y - r * 0.4, 'toxic', 6); if (r > 2) p.px(x - r * 0.4 + 1, y - r * 0.4, 'toxic', 6); }
  // the glass over it: one long gleam
  for (let k = 0; k < 9; k++) { p.dim(22 - k, 14 + k, 1); p.dim(23 - k, 14 + k, 1); p.dim(26 - k, 14 + k, 1); }
  if (!j.s) { for (let x = 0; x < 32; x++) { const d = F(hash(x >> 1, 51) * 6); for (let k = 0; k < d; k++) p.px(x, 34 + k, 'toxic', k === d - 1 ? 5 : 4); } for (const [x, t] of [[7, 0], [15, 2], [23, 1], [27, 3]]) { const y = 43 - mod(f + t, 4) * 2.4; p.px(x, y, 'toxic', 6); p.px(x + 1, y, 'toxic', 5); p.px(x, y + 1, 'toxic', 5); p.px(x + 1, y + 1, 'toxic', 3); } for (const x of [10, 21]) for (let y = 33; y < 45; y++) { p.px(x, y, 'plum', 3); p.px(x + 1, y, 'plum', 1); } p.rect(14, 37, 5, 5, 'sun', 4); p.grid(['.#.', '###', '#.#'], 15, 38, { '#': ['ink', 0] }); }
} }); };

// ---- 9. neon: dark lacquer and lit tubing that follows the outline of the whole piece
const neon = (p, a) => { const f = a.i, on = f === 2 ? 4 : 5; lay(p, a.v, { frame: 'hairInk', fs: 3, top: (x, y) => { const q = mod(x + y, 8) === 0 || mod(x - y, 8) === 0; return ['hairInk', q ? 2 : wn(x, y, 0.25, 40) > 0.7 ? 2 : 1]; }, front: (x, y) => ['hairInk', mod(x, 8) === 0 ? 0 : y === 1 ? 3 : 1], deco(p, j) {
  const T = (x, y, R, s) => p.px(x, y, R, s), tube = (x0, y0, x1, y1, R, s) => { const h = y0 === y1; for (let k = 0; k <= (h ? x1 - x0 : y1 - y0); k++) { const x = h ? x0 + k : x0, y = h ? y0 : y0 + k; T(x + (h ? 0 : -1), y + (h ? -1 : 0), R, 2); T(x + (h ? 0 : 2), y + (h ? 2 : 0), R, 2); T(x, y, R, 6); T(x + (h ? 0 : 1), y + (h ? 1 : 0), R, s); } };
  const x0 = j.w ? 0 : 6, x1 = j.e ? 31 : 24, y0 = j.n ? 0 : 6, y1 = j.s ? 31 : 24; if (!j.n) tube(x0, 6, x1, 6, 'psy', on - 1); if (!j.s) tube(x0, 24, x1, 24, 'psy', on - 1); if (!j.w) tube(6, y0, 6, y1, 'psy', on - 1); if (!j.e) tube(24, y0, 24, y1, 'psy', on - 1);
  // the sign in the middle: a blade in cyan, one stroke of which is failing
  const c = f === 1 ? 3 : 5; const S = ['.......#..', '......##..', '.....##...', '....##..#.', '...##..##.', '..##..##..', '.##..##...', '.#..##....', '...##.....', '..##......', '..#.......']; S.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '#') { T(11 + x, 11 + y + 1, 'cyan', 1); } })); S.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '#') T(11 + x, 10 + y, 'cyan', x + y > 11 ? c : 6); }));
  if (!j.s) { const a0 = j.w ? 0 : 5, a1 = j.e ? 31 : 26; for (let x = a0; x <= a1; x++) { T(x, 36, 'cyan', 2); T(x, 37, 'cyan', mod(x - f * 8, 32) < 5 ? 6 : 5); T(x, 38, 'cyan', 4); T(x, 39, 'cyan', 1); T(x, 41, 'psy', on); T(x, 42, 'psy', 2); } for (const x of [8, 23]) { p.rect(x, 35, 2, 9, 'gun', 3); p.px(x, 35, 'gun', 5); } }
} }); };

// ---- 10. smoke: round grilles that never stop breathing
const smoke = (p, a) => { const f = a.i; lay(p, a.v, { frame: 'char', fs: 3, top: (x, y) => { const k = mod(x, 16) === 0 || mod(y, 16) === 0; return ['navy', k ? 1 : wn(x, y, 0.25, 50) > 0.6 ? 3 : 2]; }, front: (x, y) => { const k = mod(y, 4); return ['char', k === 0 ? 4 : k === 1 ? 2 : 0]; }, deco(p, j) {
  for (const [cx, cy, i] of [[8, 8, 0], [24, 8, 1], [8, 24, 2], [24, 24, 3]]) { p.oval(cx, cy, 6.6, 6.6, 'char', (x, y, u, v) => (-u - v > 0.4 ? 5 : u + v > 0.5 ? 1 : 3)); p.oval(cx, cy, 5, 5, 'ink', (x, y) => (mod(y - cy, 3) === 0 ? ['char', 3] : ['ink', 0])); void i; }
  // breath: lobes run together into one soft body, bright where the moon is
  const cloud = (L, d = 0) => { for (let y = 0; y < (j.s ? 32 : 45); y++) for (let x = 0; x < 32; x++) { let best = 9, bu = 0, bv = 0; for (const [cx, cy, r] of L) { if (r <= 0) continue; const u = (x + 0.5 - cx) / r, v = (y + 0.5 - cy) / (r * 0.8), q = u * u + v * v; if (q < best) { best = q; bu = u; bv = v; } } if (best > 1) continue; const l = -bu * 0.55 - bv * 0.8; p.px(x, y, 'hairWhite', clamp((l > 0.5 ? 4 : l > -0.1 ? 3 : l > -0.6 ? 2 : 1) - d, 0, 5)); } };
  for (const [cx, cy, t] of [[8, 8, 0], [24, 8, 2], [8, 24, 1], [24, 24, 3]]) { const e = mod(f + t, 4); if (e === 3) { cloud([[cx + 5, cy - 6, 1.6], [cx + 1, cy - 7, 1.2]], 1); continue; } cloud([[cx + e * 1.4 - 1, cy + 1 - e * 2.6, 2.2 + e * 0.5], [cx + 2.6 + e * 0.8, cy - e * 2, 1.7 + e * 0.4], [cx - 2.4 + e * 0.6, cy - 0.6 - e * 1.6, 1.5 + (e === 1 ? 0.6 : 0)]], e > 1 ? 1 : 0); }
  if (!j.s) for (const [x, t] of [[7, 0], [16, 2], [25, 1]]) { const e = mod(f + t, 4); cloud([[x + e, 42.5 - e, 2.4 - e * 0.3], [x + 3 + e, 43 - e * 0.6, 1.8 - e * 0.2], [x - 2.4 + e, 43.4, 1.6 - e * 0.3]], e > 1 ? 1 : 0); }
} }); };

// ---- 11. scope: a range finder drawn on black glass
const scope = (p, a) => { const f = a.i; lay(p, a.v, { frame: 'tar', fs: 4, top: (x, y) => ['tar', mod(x, 8) === 0 || mod(y, 8) === 0 ? 3 : 1], front: (x, y) => ['tar', y < 2 ? 4 : 2], deco(p, j) {
  const R = 'toxic', c = 15.5; p.oval(16, 16, 12, 12, 'tar', 0); for (let k = 0; k < 90; k++) { const b = (k / 90) * TAU, q = mod(F(k / 90 * 8) - f * 2, 8) < 2; p.px(c + cos(b) * 11 + 0.5, c + sin(b) * 11 + 0.5, R, q ? 6 : 4); if (mod(k, 90 / 4) > 5 && mod(k, 90 / 4) < 18) p.px(c + cos(b) * 6.4 + 0.5, c + sin(b) * 6.4 + 0.5, R, 3); } for (let k = 3; k < 14; k++) { const s = k > 9 ? 5 : 4; for (const [x, y] of [[k, 0], [-k, 0], [0, k], [0, -k]]) { p.px(16 + x, 16 + y, R, s); if (mod(k, 3) === 0) { if (x) p.px(16 + x, 17 + y, R, 3); else p.px(17 + x, 16 + y, R, 3); } } } p.px(16, 16, 'red', 5); if (f < 2) { p.px(15, 16, 'red', 4); p.px(17, 16, 'red', 4); p.px(16, 15, 'red', 4); p.px(16, 17, 'red', 4); } p.px(9, 9, 'glass', 6); p.px(10, 8, 'glass', 5); p.px(8, 10, 'glass', 4);
  if (!j.s) { for (let x = j.w ? 0 : 5; x < (j.e ? 32 : 27); x++) { const t = mod(x, 4) === 0; p.px(x, 42, R, t ? 5 : 2); if (t) { p.px(x, 41, R, 4); if (mod(x, 8) === 0) { p.px(x, 40, R, 4); p.px(x, 39, R, 3); } } } p.oval(16, 38, 4.4, 4.4, 'gun', (x, y, u, v) => (-u - v > 0 ? 5 : 2)); p.oval(16, 38, 3.2, 3.2, R, (x, y, u, v) => (-u - v > 0.7 ? 6 : u + v > 0.3 ? 4 : 2)); p.px(15, 37, 'snow', 6); }
} }); };

// ---- 12. bounty: a wanted poster, nailed to money
const bounty = (p, a) => { const f = a.i; lay(p, a.v, { frame: 'gold', fs: 3, top: (x, y) => { const k = mod(y, 8), c = mod(x + (F(y / 8) & 1 ? 16 : 0), 32); if (k === 0 || c === 0) return ['wood', 0]; return ['wood', (k === 1 ? 4 : 3) - (wn(x * 1, y * 4, 0.25, 60) > 0.62 ? 1 : 0)]; }, front: (x, y) => { const r = F((y - 1) / 4), k = mod(y - 1, 4), c = mod(x + (r & 1 ? 5 : 0), 10); if (y < 1) return ['wood', 1]; return c === 9 || k === 3 ? ['gold', 0] : ['gold', k === 0 ? 5 : c === 0 ? 5 : c > 6 ? 2 : 3]; }, deco(p, j) {
  // the poster, curled at one corner
  p.rect(9, 6, 16, 22, 'ink', 1); p.rect(8, 5, 16, 22, 'cream', (i, k) => (i === 0 || k === 0 ? 6 : i === 15 || k === 21 ? 3 : wn(i, k, 0.25, 61) > 0.74 ? 4 : 5)); p.rect(20, 24, 4, 3, 'cream', 2); p.px(23, 26, null); p.px(23, 26, 'wood', 1); p.px(22, 26, 'wood', 1); p.px(23, 25, 'wood', 1); p.px(20, 24, 'cream', 6); p.px(21, 24, 'cream', 6); for (const [x, w] of [[10, 2], [13, 1], [15, 2], [18, 1], [20, 2]]) { p.rect(x, 7, w, 2, 'blood', 3); }
  p.grid(['.#####.', '#######', '#oo#oo#', '#oo#oo#', '###o###', '.#####.', '.#o#o#.'], 12, 11, { '#': ['earth', 2], o: ['cream', 6] }); const D = ['.#.', '###', '#..', '###', '..#', '###', '.#.']; p.grid(D, 11, 19, { '#': ['grass', 3] }); p.rect(15, 20, 7, 1, 'earth', 2); p.rect(15, 22, 6, 1, 'earth', 3); p.rect(15, 24, 4, 1, 'earth', 3); for (const [x, y] of [[9, 6], [22, 6]]) { p.px(x, y, 'gold', 6); p.px(x + 1, y, 'gold', 3); p.px(x, y + 1, 'gold', 2); }
  for (const [x, y] of [[5, 14], [26, 22], [27, 12], [4, 24]]) { if ((x < 5 && !j.w) || (x > 26 && !j.e)) continue; p.oval(x, y, 2.4, 2.4, 'gold', (i, k, u, v) => (-u - v > 0.3 ? 5 : u + v > 0.6 ? 1 : 3)); p.px(x, y, 'gold', 6); } const g = [[26, 21], [5, 13], [9, 38], [21, 34]][f]; for (const [x, y, s] of [[0, 0, 6], [1, 0, 6], [-1, 0, 6], [0, 1, 6], [0, -1, 6], [2, 0, 5], [-2, 0, 5], [0, 2, 5], [0, -2, 5]]) if (!(j.s && g[1] > 31)) p.px(g[0] + x, g[1] + y, 'gold', s);
} }); };

// ---- 13. marked: somebody has painted a death's head on it, in a hurry
const marked = (p, a) => lay(p, a.v, { frame: 'tar', fs: 4, top: (x, y) => { const s = stone(x, y); return [s[0] === 'concWarm' ? 'plum' : 'tar', clamp(s[1] - (s[0] === 'concWarm' ? 1 : 0), 0, 4)]; }, front: (x, y) => { const s = bricks(x, y); return [s[0] === 'brick' ? 'tar' : s[0] === 'concWarm' ? 'plum' : s[0], clamp(s[1], 0, 4)]; }, deco(p, j) {
  const S = ['.....#######.....', '...###########...', '..#############..', '.###############.', '.###############.', '.##...#####...##.', '.#.....###.....#.', '.#.....###.....#.', '.##...##.##...##.', '..#####...#####..', '...####...####...', '....#########....', '....#.##.##.#....', '....#.##.##.#....', '.....#######.....']; S.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '#') return; const X = 8 + x, Y = 6 + y, n = hash(X, Y, 71); if (n > 0.95) return; p.px(X, Y, 'red', n > 0.8 ? 2 : y < 4 || x < 5 ? 4 : 3); })); for (const [x, y, l] of [[12, 21, 5], [16, 21, 8], [21, 21, 4], [9, 15, 4]]) for (let k = 0; k < l && y + k < 31; k++) p.px(x, y + k, 'red', k === l - 1 ? 4 : 3); for (const [x, y] of [[5, 5], [27, 24], [26, 8], [6, 26], [25, 9]]) p.px(x, y, 'red', 3);
  if (!j.s) { for (const [x, l] of [[8, 7], [12, 4], [16, 11], [17, 6], [22, 8]]) for (let k = 0; k < l; k++) p.px(x, 33 + k, 'red', k === l - 1 ? 5 : 3); for (let k = 0; k < 6; k++) { p.px(23 + k * 0 + (k % 3), 36 + k, 'red', 2); } }
} });

// ---- a piece in hand: brackets that say yes, a cross that says no
function ghostOk(p) {
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const d = Math.min(x, y, 31 - x, 31 - y), cx = Math.min(x, 31 - x), cy = Math.min(y, 31 - y), arm = cx < 10 && cy < 10; if (d < 3 && arm) p.px(x, y, 'lime', d === 0 ? 2 : d === 1 ? 5 : 4); else if (d === 1 && mod(x + y, 4) < 2) p.px(x, y, 'lime', 3); }
  const T = [[9, 16], [14, 21], [23, 11]]; for (const [w, s, o] of [[5, 1, 1], [3, 5, 0]]) { p.line(T[0][0], T[0][1] + o, T[1][0], T[1][1] + o, 'lime', s, w); p.line(T[1][0], T[1][1] + o, T[2][0], T[2][1] + o, 'lime', s, w); } p.line(9, 15, 14, 20, 'lime', 6); p.line(14, 20, 23, 10, 'lime', 6);
}
function ghostNo(p) {
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const d = Math.min(x, y, 31 - x, 31 - y); if (d < 3) { const h = mod(x + y, 8) < 4; if (d === 0) p.px(x, y, 'red', 1); else if (h) p.px(x, y, 'red', d === 1 ? 5 : 3); else p.px(x, y, 'red', 1); } }
  for (const [w, s, o] of [[6, 0, 1], [4, 4, 0]]) { p.line(9, 9 + o, 22, 22 + o, 'red', s, w); p.line(22, 9 + o, 9, 22 + o, 'red', s, w); } p.line(8, 7, 21, 20, 'red', 6); p.line(21, 7, 16, 12, 'red', 6);
}

// ---- critical squares: light standing on the floor. One emblem each, and a frame of its own shape
const seg = (x, y, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)); return hyp(x - ax - dx * t, y - ay - dy * t); };
const arrowIn = (u, v, ax, ay, bx, by, w, hd) => { const L = hyp(bx - ax, by - ay), c = (bx - ax) / L, s = (by - ay) / L, f = (u - ax) * c + (v - ay) * s, r = Math.abs(-(u - ax) * s + (v - ay) * c); return (f > 0 && f < L - hd + 1 && r < w) || (f >= L - hd && f < L && r < (L - f) * 1.05); };
const EMB = {
  rate: (u, v) => [-7, -0.5, 6].some((o) => { const d = u - o + Math.abs(v) * 0.72; return d > -2.6 && d < 1.7 && Math.abs(v) < 7.6; }),
  range: (u, v) => { const r = hyp(u, v), k = Math.max(Math.abs(u), Math.abs(v)), m = Math.min(Math.abs(u), Math.abs(v)); return r < 2.2 || (r > 4.4 && r < 6.3 && m > 1.6) || (k > 7 && k < 11 && m < (11 - k) * 1.1); },
  crit: (u, v) => { const r = hyp(u, v), b = mod(Math.atan2(v, u) + PI / 8, PI / 4) - PI / 8, big = mod(Math.round(Math.atan2(v, u) / (PI / 4)), 2) === 0; return r < (big ? 11 : 7.4) * (1 - Math.abs(b) / (PI / 8) * 0.62) && !(r < 1.6); },
  multi: (u, v) => arrowIn(u, v, 0, 9, 0, -10.6, 1.5, 5) || arrowIn(u, v, -0.6, 7.4, -9, -5.4, 1.4, 5) || arrowIn(u, v, 0.6, 7.4, 9, -5.4, 1.4, 5) || seg(u, v, 0, 7, 0, 10) < 1.8,
  damage: (u, v) => { const f = (u - v) * 0.7071, r = Math.abs(u + v) * 0.7071; return (f > -3 && f < 12.6 && r < Math.min(2.5, (12.6 - f) * 0.8)) || (f > -5.4 && f <= -3 && r < 6.2) || (f > -10.4 && f <= -5.4 && r < 1.5) || (hyp(f + 10.8, r) < 2.4); },
};
const CR = { rate: 'gold', range: 'ghost', crit: 'psy', multi: 'plasma', damage: 'fire' };
function crit(id) { const fn = EMB[id], R = CR[id], x0 = 4, y0 = 4, w = 24, E = Array.from({ length: 24 }, (_, y) => Array.from({ length: 24 }, (_, x) => (fn(x - 11.5, y - 11.5) ? '#' : '.')).join('')); return (p, a) => {
  const f = a.i, pu = [0, 0, 1, 1, 2, 2, 1, 1][f]; // the frame: bright corners, and a spark running round it
  const per = []; for (let x = 1; x < 31; x++) per.push([x, 1]); for (let y = 2; y < 31; y++) per.push([30, y]); for (let x = 29; x > 0; x--) per.push([x, 30]); for (let y = 29; y > 1; y--) per.push([1, y]); per.forEach(([x, y], k) => { const c = Math.min(x - 1, 30 - x) + Math.min(y - 1, 30 - y); if (c < 1) return; const run = mod(k - f * 7.25, 58) < 7, cor = c < 8; p.px(x, y, R, run ? 6 : cor ? 5 : 2); if (cor || run) { const ix = x === 1 ? 2 : x === 30 ? 29 : x, iy = y === 1 ? 2 : y === 30 ? 29 : y; p.px(ix, iy, R, run ? 5 : 3); } });
  for (let k = 0; k < 4; k++) { const d = 4 + (pu >> 1); const [sx, sy] = [[1, 1], [-1, 1], [1, -1], [-1, -1]][k], X = sx > 0 ? d : 31 - d, Y = sy > 0 ? d : 31 - d; for (let q = 0; q < 4; q++) { p.px(X + sx * q, Y, R, 3); p.px(X, Y + sy * q, R, 3); } }
  E.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '#') return; const e = (i, k) => E[y + k]?.[x + i] === '#'; p.px(x0 + x + 1, y0 + y + 1, R, 1); void e; })); E.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '#') return; const up = E[y - 1]?.[x] !== '#' || E[y][x - 1] !== '#', dn = E[y + 1]?.[x] !== '#' || E[y][x + 1] !== '#', sh = mod(x + y - f * 5, 40) < 4; p.px(x0 + x, y0 + y, R, sh ? 6 : up ? 6 : dn ? 3 : 4 + (pu > 1 ? 1 : 0)); }));
  // motes going up
  for (let k = 0; k < 5; k++) { const t = mod(f / 8 + k * 0.23, 1), x = 5 + F(hash(k, w) * 22), y = 27 - t * 22; if (t < 0.8 && !p.get(x, y)) p.px(x, y, R, t < 0.5 ? 6 : 4); }
}; }
// ---- where they will come from: a cracked ring in the floor with teeth of light. The middle is left dark for the number
function spawn(p, a) {
  const f = a.i, c = 24, pu = [4, 5, 6, 5, 4, 3][f];
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const u = x + 0.5 - c, v = y + 0.5 - c, r = hyp(u, v), b = Math.atan2(v, u), n = noise(x * 0.35, y * 0.35, 3) * 2.4, l = (-u - v) / (r || 1); if (r > 22.4 + n * 0.4) continue; const seg = mod(b / TAU * 12 + 0.25, 1), haz = mod(b / TAU * 24 + r * 0.05, 1) < 0.5;
    if (r > 20) p.px(x, y, 'asphalt', l > 0.6 ? 5 : l < -0.6 ? 1 : 3); else if (r > 16) p.px(x, y, haz ? 'red' : 'ink', haz ? (r > 19 ? 2 : l > 0.5 ? 4 : 3) : 1); else if (r > 15) p.px(x, y, 'ink', 0); else if (r > 12.6 && seg < 0.72) { const e = mod(F(b / TAU * 12 + 0.25) - f * 2, 12) < 4; p.px(x, y, 'fire', e ? 5 : pu > 4 ? 3 : 2); } else p.px(x, y, r < 10.4 ? 'ink' : 'asphalt', r < 10.4 ? (r < 9.4 ? 1 : 0) : 1); }
  for (let k = 0; k < 4; k++) { const b = k * PI / 2 + PI / 4; for (let q = 0; q < 5; q++) for (let w = -q; w <= q; w++) { const r = 11 + q * 1.1; if (Math.abs(w) < q - 1) continue; p.px(c + cos(b) * r - sin(b) * w * 0.8, c + sin(b) * r + cos(b) * w * 0.8, 'fire', pu); } }
  for (const [x, y, L] of [[5, 13, [[-1, 0], [-1, -1], [-2, -1], [-3, -2]]], [40, 38, [[1, 0], [1, 1], [2, 1], [3, 2], [3, 3]]], [36, 6, [[0, -1], [1, -2], [1, -3]]], [10, 40, [[0, 1], [-1, 2], [-1, 3]]]]) for (const [i, k] of L) p.px(x + i, y + k, 'fire', 3);
}
function arrow(p, a) {
  const b = (a.dir / 8) * TAU, C = cos(b), S = sin(b), c = 10; for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) { const X = x + 0.5 - c, Y = y + 0.5 - c, f = X * C + Y * S, r = Math.abs(-X * S + Y * C), chev = (o) => f + r * 0.95 - o; let s = -1; for (const [o, k] of [[6.4, 0], [0.8, 1]]) { const d = chev(o); if (r < 7.2 && d < 0.8 && d > -3.4) s = Math.max(s, d > -0.6 ? 6 - k : d > -2.2 ? 5 - k : 2); } if (s >= 0) p.px(x, y, '$glow', s); }
}
const B = (paint, n = 1) => ({ flat: true, w: 32, h: H, ox: 0, oy: 0, variants: 16, clips: { idle: n }, look: { $a: 'cyan' }, paint }), sq = (paint, n, w = 32, o = {}) => ({ flat: true, w, h: w, ox: o.c ? w / 2 : 0, oy: o.c ? w / 2 : 0, clips: { idle: n }, paint, ...o });
export { lay, J, wn, B };
export default {
  blk_brick: B(brick), blk_barbed: B(barbed), blk_powder: B(powder, 4), blk_tools: B(tools), blk_conductor: B(conductor, 4), blk_coolant: B(coolant, 4), blk_battery: B(battery, 4), blk_toxin: B(toxin, 4), blk_neon: B(neon, 4), blk_smoke: B(smoke, 4), blk_scope: B(scope, 4), blk_bounty: B(bounty, 4), blk_marked: B(marked),
  ghost_ok: sq(ghostOk, 1), ghost_no: sq(ghostNo, 1), crit_rate: sq(crit('rate'), 8), crit_range: sq(crit('range'), 8), crit_crit: sq(crit('crit'), 8), crit_multi: sq(crit('multi'), 8), crit_damage: sq(crit('damage'), 8),
  spawn_mark: sq(spawn, 6, 48, { c: 1 }), path_arrow: sq(arrow, 1, 20, { c: 1, dirs: 8, look: { $glow: 'sun' } }),
};
