// WHAT THE HEADLINER SENDS OUT, AND STANDS ON: notes, waves of sound, records, columns of stage fire, confetti, a circle of light on the floor; and the
// three bricks: a woofer, a strobe, a piece of stage. All flat (flat.mjs). Anchors and directions as in fx.mjs, bricks as in blocks.mjs.
import { fl, dir, scan, outline, at, LX, LY } from '../fx.mjs';
import { lay, wn, B } from '../blocks.mjs';
import { hash, noise, clamp, lerp } from '../flat.mjs';
const sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2, hyp = Math.hypot, F = Math.floor, mod = (a, n) => ((a % n) + n) % n;
// ---- a note: a fat head (or two), a stem, a flag. It rocks from side to side as it flies
const inEgg = (x, y, cx, cy, a, b, t) => { const c = cos(t), s = sin(t), u = (x - cx) * c + (y - cy) * s, v = -(x - cx) * s + (y - cy) * c; return (u / a) ** 2 + (v / b) ** 2 <= 1; };
function note(p, a) {
  const t = [-0.26, 0, 0.26, 0][a.i], hop = [0, -1, 0, 1][a.i], C = cos(t), S = sin(t), two = a.v === 1, R = two ? 'cyan' : 'gold', heads = two ? [[-5.4, 5.6], [4.6, 3.8]] : [[-2.4, 5.4]];
  const inside = (x, y) => { for (const [hx, hy] of heads) { if (inEgg(x, y, hx, hy, 4.3, 3.2, -0.4)) return 1; if (x > hx + 1.9 && x < hx + 4.3 && y < hy && y > (two ? -9 - (x - 0) * 0.16 : -9.4)) return 2; } if (two) { const k = -9.2 - x * 0.12; if (x > -3.6 && x < 8.9 && y > k && y < k + 4) return 2; } else { const q = x - 1.4; if (q > 0 && q < 7 && y > -9.6 + q * 0.95 && y < -4.6 + q * 0.62) return 2; } return 0; };
  scan(p, (x, y) => { y -= hop + (two ? 0.9 : 0.5); const X = x * C + y * S, Y = -x * S + y * C, k = inside(X, Y); if (!k) return null; const up = !inside(X - 1.1, Y - 1.1), dn = !inside(X + 1.1, Y + 1.1); return [R, up ? 6 : dn ? 3 : k === 1 ? 5 : 4]; }); outline(p);
}
// ---- a wave of sound: three arcs, one inside the other, thick in the middle and thin at the tips
const wave = (Z) => (p, a) => {
  const b = (a.dir / 16) * TAU, C = cos(b), S = sin(b), i = a.i, hit = (x, y) => {
    const f = x * C + y * S, r = -x * S + y * C; for (let k = 0; k < 3; k++) { const R = Z * [0.98, 0.72, 0.46][k] + (i === 1 ? Z * 0.03 : 0), cf = -Z * 0.42, d = hyp(f - cf, r), an = Math.abs(Math.atan2(r, f - cf)), top = [0.86, 0.8, 0.72][k] + (i === 2 ? 0.05 : 0), w = Z * [0.15, 0.125, 0.105][k] * (1 - (an / top) ** 2.6 * 0.72) * (i === k ? 1.24 : 1); if (an > top) continue; const e = (d - R) / w; if (Math.abs(e) < 0.5) return [k, e, an / top]; } return null; };
  scan(p, (x, y) => { const h = hit(x, y); if (!h) return null; const [k, e, q] = h, lit = i === k; return e > 0.14 && q < 0.8 ? [lit ? 'snow' : '$glow', 6] : e > -0.2 ? ['$glow', lit ? 6 : 5 - (k >> 1)] : ['$glow', 3 - (k >> 1)]; }); outline(p, '$glow', 0);
};
// ---- a single, thrown flat: the label turns, the shine does not
function record(p, a) {
  const t = (a.i / 4) * PI, sq = 0.9; scan(p, (x, y) => { const Y = y / sq, r = hyp(x, Y), b = Math.atan2(Y, x); if (r > 15) return null; const l = (x * LX + Y * LY) / (r || 1); if (r > 13.8) return ['$glow', l > 0.2 ? 6 : l > -0.5 ? 4 : 2]; if (r < 1.5) return ['ink', 0]; if (r < 5.6) { const q = mod(b + t, PI) < PI * 0.5; return [q ? 'gold' : 'magenta', l > 0 ? 5 : 4]; } if (r < 6.6) return ['ink', 0]; const g = Math.abs(mod(b - 0.75 + PI / 2, PI) - PI / 2); return ['tar', g < 0.2 ? 6 : g < 0.42 ? 4 : mod(r, 2.4) < 0.9 ? 1 : 3]; }); outline(p);
}
// ---- a column of stage fire: a jet out of the floor, a full pillar, then it lets go and is gone. The anchor is the ground
function jet(p, a) {
  const i = a.i, top = [16, 48, 76, 84, 82, 78, 76, 74][i], bot = [0, 0, 0, 0, 0, 12, 34, 56][i], W = [7, 7.4, 8.6, 9.6, 10, 9, 7, 4.4][i], ph = i * 2.1;
  scan(p, (x, y, X, Y) => {
    const h = -y; if (h < bot || h > top) return null; const k = h / top, u = h - bot, foot = bot ? clamp(u / 9) ** 0.6 : clamp(0.62 + h / 30), head = clamp((1 - k) * 2.6) ** 0.62, sw = sin(h * 0.13 - ph) * k * 3.4 + sin(h * 0.31 - ph * 1.6) * k * 1.4, w = W * foot * head * (1 + 0.2 * sin(h * 0.42 - ph * 2.4) + 0.1 * sin(h * 0.9 - ph * 3)), e = Math.abs(x - sw) / (w || 0.1);
    if (e > 1) return null; const n = noise(x * 0.22 + 9, h * 0.13 - i * 1.7, 3); if ((k > 0.62 || (bot && u < 12)) && n < (k > 0.62 ? (k - 0.62) * 1.5 : 0.36 - u * 0.03)) return null; const heat = 6.7 - e * 2.9 - k * 1.5 - (i > 4 ? (i - 4) * 0.62 : 0) + (n - 0.5) * 1.3; return ['fire', clamp(F(heat), 1, 6)];
  });
  // sparks thrown clear, two pixels each so that they are not dust
  if (i > 0) for (let k = 0; k < 9; k++) { const q = mod(hash(k, 4) + i * 0.13, 1), s = k & 1 ? 1 : -1, x = s * (7 + q * 8 + hash(k, 5) * 2), y = -(14 + hash(k, 6) * 46 + q * 20); if (q > 0.85 || y < -84) continue; at(p, x, y, 'fire', q < 0.5 ? 6 : 4); at(p, x, y + 1, 'fire', q < 0.5 ? 5 : 3); }
  // the flash on the boards
  if (i < 5) scan(p, (x, y) => { const d = hyp(x, (y - 1) / 0.34) / [13, 16, 15, 13, 10][i]; return d > 1 || y < -3 ? null : d < 0.5 ? ['fire', 6] : ['fire', d < 0.78 ? 5 : 4]; });
}
// ---- confetti: a pop, a cloud of paper, and then it only falls. Every piece tumbles: wide, thin, wide
function confetti(p, a) {
  const i = a.i, t = (i + 0.6) / 6, e = 1 - (1 - t) ** 2.4, RR = ['cyan', 'gold', 'magenta', 'lime', 'snow']; if (i === 0) scan(p, (x, y) => { const m = Math.min(Math.abs(x), Math.abs(y)), M = Math.max(Math.abs(x), Math.abs(y)); return m * 2.2 + M < 9 ? ['snow', 6] : m * 2.2 + M < 12 ? ['gold', 5] : null; });
  for (let k = 0; k < 30; k++) { const b = k * 2.39996, q = Math.sqrt((k + 0.5) / 30), x = F(cos(b) * 20.4 * q * e + sin(k + i) * 1.2), y = F(sin(b) * 18 * q * e + t * t * 7 - 2), f = mod(k + i, 4), r = RR[k % 5]; if (i > 3 && hash(k, 8) < (i - 3) * 0.26) continue; const P = f === 0 ? [[0, 0, 5], [1, 0, 5], [0, 1, 4], [1, 1, 4], [2, 0, 6], [2, 1, 4]] : f === 1 ? [[0, 0, 6], [1, 1, 4], [1, 0, 5], [2, 1, 4]] : f === 2 ? [[0, 0, 6], [0, 1, 5], [0, 2, 3]] : [[0, 1, 5], [1, 0, 6], [1, 1, 4], [2, 0, 4]]; for (const [u, v, s] of P) at(p, x + u, y + v, r, s); }
}
/** A circle of light on the floor: a hard edge, and the hot middle a little toward the lamp. */
const spotlight = (p) => scan(p, (x, y) => { const d = hyp(x / 21, y / 11), h = hyp((x + 2) / 12, (y + 1) / 5.6); return d > 1 ? null : d > 0.93 ? ['$glow', 6] : h < 1 ? ['$glow', 6] : d > 0.84 ? ['$glow', 4] : ['$glow', 5]; });
/** A bad noise: a jagged ring that jumps about. */
const noiseX = (p, a) => { const R = [5.6, 9, 11.4, 12.6][a.i], w = [6, 4.4, 3, 1.8][a.i]; scan(p, (x, y) => { const b = Math.atan2(y, x), k = Math.abs(mod(b / TAU * 9 + a.i * 0.4, 1) - 0.5) * 2, r = hyp(x, y) - (k - 0.5) * 5; return Math.abs(r - R) > w / 2 ? null : ['$glow', r > R ? 6 : r > R - w * 0.3 ? 5 : 3]; }); };
// ==== THE BRICKS ========================================================================================================================================
/** The front of a flight case: black boards, two chrome lines, a latch. */
const caseFront = (x, y) => { const k = mod(x, 16); return y === 2 || y === 10 ? ['steel', 4] : y === 3 || y === 11 ? ['char', 0] : k > 5 && k < 10 && y > 4 && y < 9 ? ['steel', y === 5 ? 6 : y === 8 ? 2 : k === 6 ? 5 : 3] : ['char', wn(x, y, 0.25, 5) > 0.62 ? 3 : 2]; };
/** A cone in the top of every cell, thrown out on the first frame and swinging back over the other three. */
const woofer = (p, a) => { const out = [2, 1, 0, 1][a.i]; lay(p, a.v, { frame: 'char', fs: 3, top: (x, y) => ['char', mod(x + y, 4) === 0 ? 3 : mod(x - y, 4) === 0 ? 1 : 2], front: caseFront, under(q) {
  q.oval(16, 16, 13, 13, 'steel', (x, y, u, v) => { const r = hyp(u, v) * 13, l = -u * 0.55 - v * 0.75, R1 = 11.4 + (out > 1 ? 0.4 : 0), cap = 3.6 + out * 0.9; if (r > R1) return ['steel', l > 0.3 ? 6 : l > -0.3 ? 4 : 2]; if (r > 9.4) return ['ink', r > 10.4 ? 0 : l > 0.2 ? 2 : 1]; if (r < cap) return ['cyan', l > 0.1 ? 6 : out > 1 ? 6 : l > -0.12 ? 5 : 4]; if (r < cap + 1) return ['ink', 0]; return ['cyan', clamp(Math.round(2 - l * 2.2 + out * 0.5), 1, 4)]; });
}, deco(q) { for (const [x, y] of [[6, 6], [25, 6], [6, 25], [25, 25]]) { q.px(x, y, 'steel', 6); q.px(x + 1, y, 'steel', 4); q.px(x, y + 1, 'steel', 3); } } }); };
/** Four lamp panels under a grille. On the third frame it goes off in your face. */
const strobe = (p, a) => { const on = a.i === 2, dim = a.i === 3; lay(p, a.v, { frame: 'steel', fs: 3, top: (x, y) => { const u = mod(x, 16), v = mod(y, 16); if (u < 2 || v < 2) return ['ink', u === 1 || v === 1 ? 2 : 0]; const d = hyp(u - 8.5, v - 8.5), g = mod(u, 4) === 1; return on ? ['snow', g ? 5 : 6] : ['tile', clamp((d < 2.6 ? 7 : d < 5 ? 5 : d < 6.4 ? 4 : 3) - (g ? 1 : 0) - (u === 15 || v === 15 ? 1 : 0) + (dim ? 1 : 0) - (dim ? 0 : 1), 2, 6)]; }, front: (x, y) => { const k = mod(x, 8); return y < 2 ? ['steel', 4] : y > 3 && y < 10 && k > 1 && k < 7 ? (on ? ['snow', 6] : ['tile', y === 4 ? 5 : k === 2 ? 4 : 3]) : ['steel', y > 10 ? 1 : 2]; }, deco(q, j) { if (on) for (const [x, y] of [[8, 8], [24, 8], [8, 24], [24, 24]]) for (const [u, v] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) q.px(x + u, y + v, 'sun', 6); void j; } }); };
/** Black boards with a chrome lip; the little lamps along the open edges chase each other. */
const stage = (p, a) => lay(p, a.v, { frame: 'steel', fs: 3, band: 2, rivets: 0, top: (x, y) => { const v = mod(y, 8), k = F(y / 8), c = mod(x + k * 13, 32); return v === 0 || c === 0 ? ['ink', 1] : ['tar', clamp((v === 1 ? 3 : 2) + (hash(k, F((x + k * 13) / 32) & 0, 3) > 0.6 ? 1 : 0), 1, 4)]; }, front: (x, y) => { const k = mod(x, 8); return y < 2 ? ['steel', 5] : k < 1 ? ['magenta', 1] : ['magenta', clamp((k < 3 ? 4 : k < 5 ? 3 : 2) - (y > 9 ? 1 : 0), 1, 4)]; }, deco(q, j) {
  const lamp = (x, y, k) => { const on = mod(k + a.i, 4) === 0, near = mod(k + a.i, 4) === 1; q.px(x, y, 'gold', on ? 6 : near ? 4 : 2); q.px(x + 1, y, 'gold', on ? 6 : near ? 4 : 2); q.px(x, y + 1, 'gold', on ? 5 : near ? 3 : 1); q.px(x + 1, y + 1, 'gold', on ? 5 : near ? 3 : 1); };
  // chalk crosses where people are meant to stand
  for (const [u, s] of [[-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0]]) { q.px(16 + u, 12 + u + s, 'cyan', 5); q.px(16 - u, 12 + u + s, 'cyan', 5); }
  for (let k = 0; k < 4; k++) { const c = 4 + k * 8; if (!j.n && (k || j.w) && (k < 3 || j.e)) lamp(c - 1, 4, k); if (!j.w && k && (k < 3 || j.s)) lamp(4, c - 1, 4 - k); if (!j.e && k && (k < 3 || j.s)) lamp(26, c - 1, k); if (!j.s && (k || j.w) && (k < 3 || j.e)) lamp(c - 1, 37, k); }
} });
const N1 = { look: { $glow: 'cyan', $a: 'cyan' } };
export default {
  blk_woofer: B(woofer, 4), blk_strobe: B(strobe, 4), blk_stage: B(stage, 4),
  note: fl(note, 4, 26, 26, { variants: 2 }), soundwave: dir(wave(33), 72, 3, N1), soundwave_s: dir(wave(20), 44, 3, N1), record: fl(record, 4, 34, 34, N1), jet: fl(jet, 8, 40, 96, { oy: 88 }), confetti: fl(confetti, 6, 48), spotlight: fl(spotlight, 1, 44, 24, N1), noise_x: fl(noiseX, 4, 34, 34, { look: { $glow: 'magenta' } }),
};
