// Heroes and townspeople: one figure, painted from parts. Big head, small body, and very big gloved hands (this is a game about a handshake).
// A look is { skin, hair, hairC, eye, legs, helm, chest, arms, feet, cape, back } where each worn thing is { k: shape, R: ramp name, T: trim ramp name }.
// Frames: idle x4 and run x6, facing right, seen from the front ('f') or the back ('b'), armed (arms drawn in to hold the gun the renderer lays
// over them) and unarmed; then the handshake poses. Left is the mirror of right.
import { Img, C, sheet, silhouette } from '../core/px.js';
import { P, INK, NEON } from '../core/palette.js';
import { hash } from '../core/util.js';
const W = 64, H = 64, FY = 57, X = 32;
export const R_ = (n) => P[n] || P.gun;
export const HAIRS = ['Buzz', 'Spikes', 'Sweep', 'Bob', 'Ponytail', 'Long', 'Twin tails', 'Afro', 'Mohawk', 'Braids', 'Top bun', 'Curls', 'Wolf cut', 'None'];
export const HAIR_COLORS = ['hairBrown', 'hairInk', 'hairBlond', 'hairRed', 'hairPink', 'hairTeal', 'hairViolet', 'hairWhite', 'hairLime', 'hairBlue'];
export const SKINS = ['skin0', 'skin5', 'skin1', 'skin2', 'skin3', 'skin4'];
export const EYES = ['#40d0ee', '#92d03c', '#c88e58', '#b478ff', '#ff4fa3', '#ffb53c', '#5dffc0', '#ff3b4e'];
export const HELMS = ['cap', 'beret', 'tac', 'hood', 'visor', 'oni', 'bunny', 'cat', 'crown', 'horns', 'halo', 'welder', 'band', 'witch', 'bubble', 'cone', 'santa'];
export const CHESTS = ['tee', 'vest', 'hoodie', 'jacket', 'plate', 'gi', 'coat', 'mech', 'suit', 'dress', 'apron'];
export const CAPES = ['short', 'full', 'long', 'torn', 'royal', 'star', 'scarf'];
export const BACKS = ['pack', 'angel', 'bat', 'mech', 'butterfly', 'jet', 'swords', 'radio', 'teddy', 'guitar', 'shell', 'flag'];

function hairBack(im, l, hx, hy, R, sway) {
  const s = HAIRS[l.hair];
  if (s === 'Ponytail') im.part((t) => { t.limb(hx - 8, hy - 3, hx - 14 - sway, hy + 9, 3.2, 1.6, R); t.ball(hx - 9, hy - 3, 2, 2, P.crimson); }, R[0]);
  if (s === 'Long' || s === 'Wolf cut') im.part((t) => { const len = s === 'Long' ? 15 : 10; for (let i = 0; i < 4; i++) t.limb(hx - 8 + i * 4, hy + 2, hx - 11 + i * 4.4 - sway, hy + len - (i % 2) * 2, 3.4, 2, R); }, R[0]);
  if (s === 'Twin tails') im.part((t) => { t.limb(hx - 9, hy - 4, hx - 15 - sway, hy + 12, 3.6, 1.8, R); t.limb(hx + 9, hy - 5, hx + 14 - sway, hy + 11, 3.2, 1.6, R); }, R[0]);
  if (s === 'Braids') im.part((t) => { for (const q of [-9, 8]) for (let i = 0; i < 4; i++) t.ball(hx + q - sway * i * 0.3, hy + 4 + i * 3.4, 2.3, 2, R); }, R[0]);
  if (s === 'Afro') im.part((t) => t.ball(hx - 0.5, hy - 3, 13.5, 12, R, { tex: (x, y, u, v, c) => (hash(x >> 1, y >> 1, 3) > 0.78 ? R[Math.min(R.length - 1, R.indexOf(c) + 1)] : c) }), R[0]);
}

function hairTop(im, l, hx, hy, R, view) {
  const s = HAIRS[l.hair], n = R.length - 1, back = view === 'b';
  if (s === 'None') return;
  im.part((t) => {
    if (s === 'Buzz') { t.ball(hx, hy - 0.5, 9.8, 8.8, R, { clip: (x, y) => (back ? y < hy + 4 : y < hy - 2 - (x > hx + 3 ? 1 : 0) || x < hx - 7) }); return; }
    if (s === 'Mohawk') {
      t.ball(hx, hy, 9.6, 8.6, R.slice(0, 2), { clip: (x, y) => y < hy - 3 });
      for (let i = 0; i < 6; i++) t.poly([[hx - 9 + i * 3, hy - 6 - (i > 0 && i < 5 ? 1 : 0)], [hx - 10 + i * 3, hy - 15 + Math.abs(i - 2.5) * 1.3], [hx - 4 + i * 3, hy - 7]], (x, y) => R[y < hy - 11 ? n : y < hy - 8 ? n - 1 : 1]);
      return;
    }
    t.ball(hx - 0.5, hy - 1, 10.6, 9.8, R, { clip: (x, y) => (back ? y < hy + 6 : y < hy - 2 + (x < hx - 6 ? 7 : 0)) });
    if (back) {
      if (['Bob', 'Long', 'Wolf cut', 'Twin tails'].includes(s)) t.slab(hx - 10, hy - 2, 20, s === 'Bob' ? 11 : 9, 4, R);
      for (let i = 0; i < 4; i++) t.line(hx - 6 + i * 4, hy - 5 + (i & 1), hx - 7 + i * 4.6, hy + 3, R[1]);
    }
    const lock = (x0, y0, x1, y1, w) => t.poly([[hx + x0 - w, hy + y0], [hx + x0 + w, hy + y0], [hx + x1, hy + y1]], (x, y) => (x < hx + x0 - w * 0.2 || y < hy + y0 + 2 ? R[n - 1] : R[Math.max(1, n - 2)]));
    if (!back) {
      if (s === 'Spikes') for (const [a, b, c, d, w] of [[-8, -6, -14, -10, 3], [-5, -8, -8, -16, 3], [0, -9, 0, -18, 3], [5, -8, 9, -15, 3], [-5, -5, -4, 1, 3], [1, -5, 2, 0, 3], [6, -5, 8, -1, 2.4]]) lock(a, b, c, d, w);
      else if (s === 'Sweep') { t.poly([[hx - 9, hy - 6], [hx + 2, hy - 12], [hx + 10, hy - 6], [hx + 10, hy], [hx + 6, hy - 4], [hx - 3, hy - 2], [hx - 8, hy + 1]], (x, y) => R[y < hy - 8 ? n : y < hy - 4 ? n - 1 : n - 2]); lock(-8, -2, -10, 5, 2); }
      else if (s === 'Afro') t.ball(hx, hy - 7, 11, 5, R, { tex: (x, y, u, v, c) => (hash(x >> 1, y >> 1, 9) > 0.8 ? R[n] : c) });
      else if (s === 'Curls') for (const [a, b, r] of [[-9, -2, 3], [-8, -7, 3.6], [-3, -10, 3.8], [3, -10, 3.8], [8, -7, 3.4], [-4, -4, 3], [2, -5, 3], [7, -3, 2.4], [-10, 3, 2.6]]) t.ball(hx + a, hy + b, r, r, R);
      else {
        for (const [a, c, d, w] of [[-6, -7, 2, 2.8], [-2, -2, 1, 2.8], [3, 3, 0, 2.8], [7, 8, -1, 2.2]]) lock(a, -5, c, d - 1, w);
        if (s === 'Bob' || s === 'Wolf cut') { lock(-9, -3, -10, 8, 2.4); lock(9, -4, 10, 4, 1.6); }
        if (s === 'Long' || s === 'Twin tails') { lock(-9, -3, -9, 7, 2); lock(9, -4, 9, 5, 1.4); }
      }
    }
    if (s === 'Top bun') t.ball(hx - 1, hy - 13, 4.4, 4, R);
    t.line(hx - 6, hy - 8, hx - 2, hy - 9, R[n]); t.px(hx, hy - 9, R[n]);
  }, R[0]);
}

const HELM = {
  cap: (t, c) => { c.dome(9.6, -3); if (!c.back) { t.poly([[c.x + 1, c.y - 4], [c.x + 10, c.y - 5], [c.x + 16, c.y - 2], [c.x + 14, c.y - 1], [c.x + 2, c.y - 2]], (x, y) => c.R[y < c.y - 3 ? c.n : 1]); t.slab(c.x + 2, c.y - 9, 5, 4, 1, c.T); } else t.rect(c.x - 3, c.y - 4, 7, 1, c.R[0]); },
  beret: (t, c) => { t.ball(c.x - 2.5, c.y - 8, 12.5, 5.4, c.R); t.rect(c.x - 9, c.y - 5, 19, 2, c.R[0]); if (!c.back) t.slab(c.x + 3, c.y - 10, 4, 4, 1, c.T); },
  tac: (t, c) => { c.dome(10.4, -2); t.slab(c.x - 12, c.y - 4, 4, 8, 2, c.T); if (!c.back) { t.slab(c.x - 3, c.y - 9, 14, 5, 2, P.gun); t.slab(c.x - 1, c.y - 8, 5, 3, 1, P.cyan.slice(1)); t.slab(c.x + 5, c.y - 8, 5, 3, 1, P.cyan.slice(1)); } t.rect(c.x - 10, c.y - 3, 20, 1, c.R[0]); },
  hood: (t, c) => { t.ball(c.x - 1, c.y - 0.5, 12.6, 11.8, c.R, { clip: (x, y) => c.back || !((x - c.x - 2) ** 2 / 64 + (y - c.y - 2) ** 2 / 62 < 1) }); t.poly([[c.x - 8, c.y - 9], [c.x - 1, c.y - 15], [c.x + 5, c.y - 10]], c.R[c.n - 1]); if (!c.back) for (let a = -2.6; a < 1.4; a += 0.12) t.px(c.x + 2 + Math.cos(a) * 8.4, c.y + 2 + Math.sin(a) * 8.2, c.T[c.T.length - 2]); },
  visor: (t, c) => { t.rect(c.x - 10, c.y - 3, 21, 1, c.T[1]); if (!c.back) t.slab(c.x - 2, c.y - 2, 14, 5, 2, c.R, { tex: (x, y, q) => (y === 1 && x > 2 && x < 8 ? c.R[c.n] : q) }); else t.slab(c.x - 9, c.y - 3, 18, 3, 1, c.T); t.slab(c.x - 12, c.y - 4, 4, 7, 1, c.T); t.px(c.x - 11, c.y - 6, c.R[c.n]); t.px(c.x - 11, c.y - 7, c.R[c.n - 1]); },
  oni: (t, c) => { if (!c.back) { t.poly([[c.x - 5, c.y + 1], [c.x + 11, c.y], [c.x + 10, c.y + 7], [c.x + 4, c.y + 10], [c.x - 4, c.y + 7]], (x, y) => c.R[y < c.y + 2 ? c.n : x > c.x + 7 ? 1 : c.n - 1]); t.rect(c.x - 1, c.y + 5, 10, 1, c.R[0]); for (const q of [0, 3, 7]) t.px(c.x + q, c.y + 6, P.snow[4]); } for (const s of [-1, 1]) t.poly([[c.x + s * 6 - 2, c.y - 8], [c.x + s * 6 + 2, c.y - 8], [c.x + s * 11, c.y - 17]], (x, y) => c.T[y < c.y - 13 ? c.T.length - 1 : 2]); t.rect(c.x - 10, c.y - 6, 20, 2, c.R[1]); },
  bunny: (t, c) => { for (const [q, l] of [[-5, 0], [4, 2]]) { t.limb(c.x + q, c.y - 8, c.x + q - 2 - l + c.s, c.y - 22 + l, 3.2, 2.4, c.R); t.limb(c.x + q, c.y - 10, c.x + q - 2 - l + c.s, c.y - 20 + l, 1.3, 1, P.hairPink.slice(1)); } t.rect(c.x - 10, c.y - 7, 20, 2, c.T[2]); },
  cat: (t, c) => { for (const q of [-7, 6]) { t.poly([[c.x + q - 4, c.y - 7], [c.x + q - 1 + (q > 0 ? 2 : -2), c.y - 16], [c.x + q + 4, c.y - 8]], (x) => c.R[x < c.x + q ? c.n : c.n - 2]); t.poly([[c.x + q - 2, c.y - 8], [c.x + q - 0.5 + (q > 0 ? 1 : -1), c.y - 13], [c.x + q + 2, c.y - 8]], P.hairPink[2]); } t.rect(c.x - 10, c.y - 8, 20, 2, c.T[2]); t.slab(c.x - 13, c.y - 5, 5, 9, 2, c.T); },
  crown: (t, c) => { t.rect(c.x - 8, c.y - 9, 16, 4, c.R[c.n - 1]); for (let i = 0; i < 4; i++) t.poly([[c.x - 8 + i * 4, c.y - 9], [c.x - 6 + i * 4, c.y - 15 + (i % 3 ? 0 : 1)], [c.x - 4 + i * 4, c.y - 9]], c.R[c.n - (i & 1)]); t.rect(c.x - 8, c.y - 6, 16, 1, c.R[1]); for (const q of [-5, 0, 4]) t.px(c.x + q, c.y - 8, c.T[c.T.length - 2]); },
  horns: (t, c) => { for (const s of [-1, 1]) { t.limb(c.x + s * 7, c.y - 6, c.x + s * 13, c.y - 10, 2.6, 2, c.R); t.limb(c.x + s * 13, c.y - 10, c.x + s * 12, c.y - 18, 2, 0.8, c.R); } t.rect(c.x - 10, c.y - 7, 20, 2, c.T[1]); },
  halo: (t, c) => { for (let a = 0; a < 6.283; a += 0.06) { t.px(c.x + Math.cos(a) * 9, c.y - 15 + Math.sin(a) * 2.6 + c.s * 0.5, Math.sin(a) > 0 ? c.R[c.n] : c.R[c.n - 1]); t.px(c.x + Math.cos(a) * 9, c.y - 14 + Math.sin(a) * 2.6 + c.s * 0.5, c.R[c.n - 2]); } },
  welder: (t, c) => { c.dome(10.6, c.back ? 5 : -3); if (!c.back) { t.slab(c.x - 5, c.y - 5, 17, 14, 4, c.R); t.slab(c.x - 1, c.y - 2, 11, 5, 1, P.fire.slice(1, 5)); t.rect(c.x + 1, c.y + 6, 6, 1, c.R[0]); } },
  band: (t, c) => { t.rect(c.x - 10, c.y - 5, 20, 3, c.R[c.n - 1]); t.rect(c.x - 10, c.y - 3, 20, 1, c.R[1]); t.limb(c.x - 10, c.y - 4, c.x - 18, c.y - 2 + c.s * 2, 1.4, 1.6, c.R); t.limb(c.x - 10, c.y - 4, c.x - 16, c.y + 3 + c.s, 1.2, 1.4, c.R); if (!c.back) t.slab(c.x - 1, c.y - 6, 7, 4, 1, c.T); },
  witch: (t, c) => { t.ball(c.x, c.y - 6, 16, 3.4, c.R); t.poly([[c.x - 8, c.y - 7], [c.x - 7, c.y - 21], [c.x - 13 + c.s, c.y - 24], [c.x + 2, c.y - 18], [c.x + 8, c.y - 7]], (x) => c.R[x < c.x - 3 ? c.n - 1 : x < c.x + 3 ? c.n - 2 : 1]); t.rect(c.x - 8, c.y - 9, 16, 2, c.T[2]); if (!c.back) t.slab(c.x, c.y - 10, 4, 4, 0, P.gold); },
  bubble: (t, c) => { for (let a = 0; a < 6.283; a += 0.04) t.px(c.x + Math.cos(a) * 13, c.y - 1 + Math.sin(a) * 12.6, a > 3.2 && a < 4.6 ? P.snow[4] : c.R[c.n - 1]); for (let i = 0; i < 6; i++) t.px(c.x - 9 + i * 0.6, c.y - 6 - i, P.snow[4]); t.slab(c.x - 9, c.y + 9, 18, 4, 2, c.T); },
  cone: (t, c) => { t.poly([[c.x - 7, c.y - 7], [c.x - 1.5, c.y - 23], [c.x + 1.5, c.y - 23], [c.x + 7, c.y - 7]], (x, y) => (y > c.y - 18 && y < c.y - 13 ? P.snow : P.sun)[x < c.x - 1 ? 3 : 2]); t.slab(c.x - 10, c.y - 8, 20, 3, 1, P.sun); },
  santa: (t, c) => { t.poly([[c.x - 9, c.y - 6], [c.x - 4, c.y - 17], [c.x + 5, c.y - 18], [c.x + 9, c.y - 6]], (x) => P.crimson[x < c.x ? 3 : 2]); t.limb(c.x + 2, c.y - 16, c.x - 13 + c.s, c.y - 11, 3, 2, P.crimson); t.ball(c.x - 14 + c.s, c.y - 9, 3, 3, P.snow); t.slab(c.x - 11, c.y - 8, 22, 5, 2, P.snow); },
};
function helmet(im, g, x, y, view, s) {
  if (!g || !HELM[g.k]) return;
  const R = R_(g.R), c = { x, y, R, T: R_(g.T || 'gun'), n: R.length - 1, back: view === 'b', s };
  im.part((t) => { c.dome = (ry, cut) => t.ball(x - 0.3, y - 1.5, 11, ry, R, { clip: (px, py) => py < y + cut + (px < x - 5 ? 2 : 0) }); HELM[g.k](t, c); }, INK);
}
const coversHair = new Set(['hood', 'welder', 'tac', 'witch', 'santa']);

function cape(im, g, tx, ty, view, sw) {
  if (!g) return;
  const R = R_(g.R), T = R_(g.T || g.R), n = R.length - 1, back = view === 'b', w0 = 6, w1 = g.k === 'long' ? 12 : 10, len = g.k === 'short' ? 11 : g.k === 'long' ? 21 : 18, cx = back ? tx : tx - 3;
  im.part((t) => {
    if (g.k === 'scarf') { t.limb(cx - 4, ty + 1, cx - 14 - sw, ty + 6, 2.2, 2.4, R); t.limb(cx - 14 - sw, ty + 6, cx - 20 - sw * 1.6, ty + 4 + sw, 2.4, 1.6, R); t.limb(cx - 4, ty, cx + (back ? 6 : 9), ty + 1, 2.4, 2.4, R); return; }
    for (let j = 0; j < len; j++) {
      const u = j / len, w = w0 + (w1 - w0) * u, dx = -sw * u * u * 3 - (back ? 0 : u * 3), x0 = Math.round(-w);
      for (let i = x0; i <= w; i++) {
        if (g.k === 'torn' && j > len - 6 && hash((i + 40) >> 1, 7) * 6 < j - len + 6) continue;
        const f = Math.sin(i * 0.75 + u * 1.5 + sw) * 0.5 + 0.5; let c = R[Math.min(n, 1 + Math.floor(f * (n - 0.4)))];
        if (j >= len - 2 && g.k !== 'torn') c = T[T.length - 2]; if (i === x0) c = R[n]; t.px(cx + i + dx, ty + j, c);
      }
    }
    if (g.k === 'royal') for (let i = -8; i <= 8; i += 2) t.ball(cx + i, ty + 1, 2.4, 2.2, P.snow);
    if (g.k === 'star') for (let i = 0; i < 10; i++) t.px(cx - 7 + hash(i, 1) * 14, ty + 4 + hash(i, 2) * 12, P.gold[4]);
  }, INK);
}

const BACK = {
  pack: (t, c) => { t.slab(c.x - 8, c.y - 1, c.back ? 16 : 10, 15, 3, c.R); t.slab(c.x - 6, c.y + 6, c.back ? 12 : 7, 6, 2, c.T); t.slab(c.x - 7, c.y - 4, c.back ? 14 : 9, 4, 2, P.tan); },
  angel: (t, c) => { for (const s of [-1, 1]) { c.wing(t, s, [[2, 4], [9, -9], [19, -13], [23, -6], [20, 1], [22, 4], [16, 7], [17, 11], [10, 11], [5, 10]], true); for (const [a, b, d, e] of [[8, -3, 20, -7], [7, 1, 19, 1], [6, 5, 15, 6]]) t.line(c.x + s * a, c.y + b - c.fl, c.x + s * d, c.y + e - c.fl, c.R[1]); } },
  bat: (t, c) => { for (const s of [-1, 1]) { c.wing(t, s, [[2, 3], [10, -12], [14, -15], [22, -7], [24, 4], [19, 0], [17, 8], [12, 2], [9, 10], [5, 7]]); t.line(c.x + s * 2, c.y + 3, c.x + s * 13, c.y - 14 - c.fl, c.R[c.n]); t.line(c.x + s * 13, c.y - 13 - c.fl, c.x + s * 23, c.y + 3 - c.fl, c.R[c.n]); t.line(c.x + s * 13, c.y - 13 - c.fl, c.x + s * 16, c.y + 6 - c.fl, c.R[1]); } },
  mech: (t, c) => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = -0.9 + i * 0.55, l = 20 - i * 3; t.limb(c.x + s * 3, c.y + 4, c.x + s * (3 + Math.cos(a) * l), c.y + 4 + Math.sin(a) * l - c.fl, 2.4, 1.2, c.R); t.line(c.x + s * (6 + Math.cos(a) * 4), c.y + 4 + Math.sin(a) * 6 - c.fl * 0.5, c.x + s * (3 + Math.cos(a) * l * 0.95), c.y + 4 + Math.sin(a) * l * 0.95 - c.fl, c.T[c.T.length - 1]); } t.slab(c.x - 4, c.y, 8, 9, 2, P.gun); },
  butterfly: (t, c) => { for (const s of [-1, 1]) { t.ball(c.x + s * 11, c.y - 5 - c.fl, 10, 9, c.R); t.ball(c.x + s * 9, c.y + 8 - c.fl * 0.5, 7, 6, c.T); t.ball(c.x + s * 13, c.y - 6 - c.fl, 4, 3.4, P.snow.slice(1)); t.ball(c.x + s * 10, c.y + 8 - c.fl * 0.5, 2.4, 2, P.gold.slice(1)); } },
  jet: (t, c) => { for (const s of c.back ? [-1, 1] : [-1, 0.4]) { const x = c.x + s * 5; t.slab(x - 3, c.y - 2, 7, 14, 3, c.R); t.slab(x - 2, c.y + 11, 5, 3, 1, P.gun); t.poly([[x - 2, c.y + 14], [x + 3, c.y + 14], [x + 0.5, c.y + 19 + c.s * 2]], (px, y) => P.fire[y < c.y + 16 ? 5 : 3]); } },
  swords: (t, c) => { for (const s of [-1, 1]) { t.limb(c.x - s * 8, c.y + 11, c.x + s * 9, c.y - 10, 1.8, 1.4, P.char); t.limb(c.x + s * 9, c.y - 10, c.x + s * 14, c.y - 16, 1.6, 1.6, c.R); t.ball(c.x + s * 9, c.y - 10, 3, 2.4, P.gold); } },
  radio: (t, c) => { t.slab(c.x - 7, c.y - 2, c.back ? 14 : 9, 15, 2, c.R); t.line(c.x - 5, c.y - 2, c.x - 7 + c.s, c.y - 24, P.gun[4]); t.px(c.x - 7 + c.s, c.y - 25, C(NEON.red)); t.slab(c.x - 5, c.y + 1, c.back ? 10 : 6, 4, 0, P.lime.slice(1)); },
  teddy: (t, c) => { t.ball(c.x, c.y + 7, 7, 7, c.R); t.ball(c.x, c.y - 2, 6, 5.6, c.R); for (const s of [-1, 1]) { t.ball(c.x + s * 5, c.y - 6, 2.4, 2.4, c.R); t.ball(c.x + s * 7, c.y + 6, 2.6, 2.6, c.R); } if (c.back) { t.px(c.x - 2, c.y - 3, INK); t.px(c.x + 2, c.y - 3, INK); t.ball(c.x, c.y - 0.5, 2, 1.6, P.cream.slice(2)); t.px(c.x, c.y - 1, INK); } },
  guitar: (t, c) => { t.limb(c.x + 7, c.y + 12, c.x - 8, c.y - 15, 1.6, 1.4, P.wood); t.ball(c.x + 5, c.y + 7, 6.4, 6, c.R); t.ball(c.x + 1, c.y + 1, 4.6, 4.4, c.R); t.ball(c.x + 4, c.y + 6, 2, 2, P.char); t.slab(c.x - 11, c.y - 19, 5, 6, 1, P.wood); },
  shell: (t, c) => { t.ball(c.x, c.y + 6, c.back ? 11 : 8, 11, c.R, { tex: (x, y, u, v, q) => ((Math.abs(((u * 3 + 9) % 1.4) - 0.7) < 0.12 || Math.abs(((v * 3 + 9) % 1.4) - 0.7) < 0.12) ? c.R[1] : q) }); },
  flag: (t, c) => { t.line(c.x - 4, c.y + 10, c.x - 6, c.y - 24, P.wood[3], 2); for (let i = 0; i < 18; i++) for (let j = 0; j < 10; j++) { const w = Math.sin(i * 0.5 + c.s * 2); t.px(c.x - 7 - i, c.y - 23 + j + w * 1.5, (j > 3 && j < 6 ? c.T : c.R)[Math.min(3, 2 + (w > 0 ? 1 : 0))]); } },
};
function backpiece(im, g, tx, ty, view, s) {
  if (!g || !BACK[g.k]) return;
  const R = R_(g.R), n = R.length - 1, back = view === 'b', c = { x: back ? tx : tx - 5, y: ty, R, T: R_(g.T || 'gun'), n, back, s, fl: s * 1.6 };
  c.wing = (t, q, pts, fe) => t.poly(pts.map(([x, y]) => [c.x + q * x, ty + y - (x > 6 ? c.fl : 0)]), (x, y) => R[Math.max(1, Math.min(n, n - Math.floor((Math.abs(x - c.x) / 22) * 1.2 + (y - ty + 8) / 16) - (fe && (Math.abs(x - c.x) + (y >> 1)) % 5 === 0 ? 1 : 0)))]);
  im.part((t) => BACK[g.k](t, c), INK);
}

const CHEST = {
  tee: (t, x, y, R, T, n, g) => { t.poly([[x - 2, y], [x + 5, y], [x + 1.5, y + 3]], R[1]); if (g.T) t.slab(x - 2, y + 4, 6, 5, 1, T); },
  vest: (t, x, y, R, T) => { t.slab(x - 6, y + 1, 14, 9, 2, T); for (const q of [-5, 0, 4]) t.slab(x + q, y + 6, 4, 4, 1, R); t.rect(x - 4, y + 3, 5, 2, P.sun[3]); },
  hoodie: (t, x, y, R) => { t.poly([[x - 5, y], [x + 7, y], [x + 2, y + 5]], R[1]); t.slab(x - 4, y + 7, 11, 4, 1, R); for (const q of [-1, 4]) { t.px(x + q, y + 4, P.snow[4]); t.px(x + q, y + 5, P.snow[3]); } },
  jacket: (t, x, y, R, T, n) => { t.poly([[x - 2, y], [x + 6, y], [x + 3, y + 11], [x + 1, y + 11]], T[T.length - 2]); t.line(x - 2, y, x + 1, y + 7, R[n]); t.line(x + 6, y, x + 3, y + 7, R[0]); t.rect(x - 6, y + 5, 3, 1, T[T.length - 1]); },
  plate: (t, x, y, R, T) => { t.slab(x - 7, y, 15, 8, 3, T); t.line(x + 1, y + 1, x + 1, y + 7, T[1]); t.ball(x + 1, y + 4, 2.4, 2.4, R.slice(1)); t.rect(x - 6, y + 9, 13, 1, T[2]); },
  gi: (t, x, y, R, T) => { const a = T[T.length - 1], b = T[T.length - 2]; t.line(x - 5, y, x + 4, y + 9, a); t.line(x - 4, y, x + 5, y + 9, b); t.line(x + 6, y, x, y + 6, b); t.rect(x - 7, y + 9, 15, 3, T[1]); t.rect(x, y + 9, 3, 6, T[2]); },
  mech: (t, x, y, R, T, n) => { t.slab(x - 7, y, 15, 10, 3, T); t.slab(x - 2, y + 2, 7, 5, 2, R); t.rect(x, y + 4, 3, 1, P.snow[4]); for (const q of [-6, 6]) t.rect(x + q, y + 2, 1, 6, R[n]); },
  dress: (t, x, y, R, T, n) => { t.poly([[x - 8, y + 9], [x + 8, y + 9], [x + 12, y + 18], [x - 12, y + 18]], (px, py) => (py > y + 16 ? T[T.length - 2] : R[px < x - 4 ? n - 1 : px < x + 4 ? n - 2 : 1])); t.rect(x - 7, y + 9, 14, 2, T[2]); },
  apron: (t, x, y, R, T) => { t.poly([[x - 4, y + 1], [x + 6, y + 1], [x + 7, y + 16], [x - 6, y + 16]], (px) => T[px < x - 2 ? T.length - 1 : T.length - 2]); t.rect(x - 3, y + 8, 7, 3, T[1]); },
  suit: (t, x, y, R, T, n) => { t.poly([[x - 1, y], [x + 5, y], [x + 2, y + 8]], P.snow[3]); t.rect(x + 2, y + 1, 1, 7, T[2]); t.line(x - 2, y, x + 1, y + 8, R[n]); },
};
CHEST.coat = CHEST.jacket;
function torso(im, l, x, y, view) {
  const g = l.chest || { k: 'tee', R: 'cream' }, R = R_(g.R), T = R_(g.T || 'gun'), n = R.length - 1, back = view === 'b';
  im.part((t) => {
    if (g.k === 'coat') t.poly([[x - 8, y + 8], [x + 8, y + 8], [x + 10, y + 17], [x + 3, y + 15], [x - 1, y + 18], [x - 10, y + 16]], (px) => R[px < x - 5 ? n - 1 : px < x + 2 ? n - 2 : 1]);
    t.slab(x - 8, y, 16, 13, 4, R); t.rect(x - 7, y + 11, 14, 2, P.leather[1]);
    if (back) { if (['vest', 'plate', 'mech'].includes(g.k)) t.slab(x - 5, y + 2, 10, 7, 2, T); else t.line(x, y + 2, x, y + 9, R[1]); if (g.k === 'dress') CHEST.dress(t, x, y, R, T, n, g); return; }
    t.rect(x, y + 11, 3, 2, P.brass[3]); (CHEST[g.k] || CHEST.tee)(t, x, y, R, T, n, g);
  }, INK);
}
function hand(t, x, y, g, skin, r = 3.7) {
  const R = g ? R_(g.R) : skin, n = R.length - 1; if (g?.k === 'boxing') r += 1.2;
  t.ball(x, y, r, r * 0.95, R);
  if (g?.k === 'gauntlet' || g?.k === 'cyber') t.ball(x - 0.5, y - 2, r + 0.4, 2, R_(g.T || 'gun')); if (g?.k === 'cyber') t.px(x, y, C(NEON.cyan));
  if (g?.k === 'claw') for (const q of [-2, 0, 2]) t.line(x + q, y + 2, x + q + 1, y + 6, P.steel[4]); if (g?.k === 'boxing') t.px(x - 2, y - 2, R[n]);
}

function paint(l, view, o) {
  const im = new Img(W, H), back = view === 'b', skin = P[l.skin] || P.skin0, hr = P[l.hairC] || P.hairBrown, legsR = R_(l.legs || 'denim'), ft = l.feet || { k: 'shoe', R: 'char' }, FR = R_(ft.R), arm = l.arms;
  const sleeve = l.chest && l.chest.k !== 'vest' ? R_(l.chest.R) : skin, bob = o.bob || 0, tx = X + (o.lean || 0), ty = FY - 22 + bob, hx = tx + (back ? 0 : 1), hy = ty - 9 + (o.nod || 0), sw = o.sway || 0, A = o.armed, arms = o.arms;
  if (!back) { backpiece(im, l.back, tx, ty + 1, view, sw); cape(im, l.cape, tx, ty + 1, view, sw); }
  hairBack(im, l, hx, hy, hr, sw);
  const leg = (sx, [fx, fy]) => im.part((t) => {
    const x = sx + fx, y = FY - fy; t.limb(sx, FY - 11 + bob, x, y - 3, 3.1, 2.5, legsR); t.slab(x - 3, y - 5, back ? 6 : 8, 5, 2, FR);
    if (ft.k === 'boot' || ft.k === 'jet') t.slab(x - 3, y - 8, 6, 4, 1, FR); if (ft.k === 'sneaker') t.rect(x - 2, y - 1, back ? 4 : 7, 1, P.snow[4]);
    if (ft.k === 'jet') { t.rect(x - 2, y, 4, 1, C(NEON.cyan)); t.px(x, y - 6, C(NEON.cyan)); } if (ft.k === 'plate') t.slab(x - 3, y - 9, 6, 5, 2, R_(ft.T || 'steel'));
  }, INK);
  const armP = (side) => {
    const s = side ? 1 : -1, sx = tx + s * 7, sy = ty + 3;
    im.part((t) => { if (A) { t.limb(sx, sy, tx + s * 5 + 3, ty + 8, 2.8, 2.4, sleeve); return; } const ex = tx + arms[side][0], ey = ty + arms[side][1], mx = (sx + ex) / 2 + s, my = (sy + ey) / 2; t.limb(sx, sy, mx, my, 2.8, 2.3, sleeve); t.limb(mx, my, ex, ey, 2.2, 2, arm ? R_(arm.R) : skin); hand(t, ex, ey, arm, skin); }, INK);
  };
  armP(1); leg(X + 3.4, o.r); leg(X - 3.4, o.l); torso(im, l, tx, ty, view); armP(0);
  if (back) { cape(im, l.cape, tx, ty + 1, view, sw); backpiece(im, l.back, tx, ty + 1, view, sw); }
  im.part((t) => { t.ball(hx, hy, 9.6, 8.8, skin); if (!back) { t.ball(hx + 1, hy + 4, 7.6, 5, skin, { b: -0.05 }); t.ball(hx - 8.6, hy + 2, 2, 2.4, skin); } }, INK);
  if (!back) {
    const ey = hy + 1, iris = C(l.eye || EYES[0]), white = P.snow[4];
    for (const [q, w] of [[hx - 1, 3], [hx + 5, 2]]) { if (o.blink) { im.rect(q, ey + 2, w, 1, skin[0]); continue; } im.rect(q, ey - 1, w, 5, INK); im.rect(q, ey + 2, w, 2, iris); im.px(q, ey - 1, white); im.px(q, ey, white); im.px(q + w - 1, ey + 3, P.snow[3]); }
    const br = l.hair === 13 ? skin[1] : hr[1]; im.rect(hx - 2, ey - 3, 4, 1, br); im.rect(hx + 5, ey - 3, 3, 1, br); for (const q of [-4, -3, 7]) im.px(hx + q, ey + 5, P.hairPink[2]);
    if (o.mouth === 'grin') { im.rect(hx + 1, ey + 5, 5, 2, P.crimson[1]); im.rect(hx + 1, ey + 5, 5, 1, white); } else im.rect(hx + 2, ey + 6, 3, 1, skin[1]);
    if (l.beard) { im.part((t) => { t.ball(hx + 1.5, hy + 8, 7.6, l.beard > 1 ? 7 : 4.4, hr, { clip: (x, y) => y > hy + 5 }); t.rect(hx, hy + 5, 8, 2, hr[2]); }, hr[0]); im.rect(hx + 3, hy + 7, 3, 1, P.crimson[1]); }
    if (l.glasses) { const G = C(l.glasses); for (const [q, w] of [[hx - 2, 5], [hx + 4, 4]]) { im.rect(q, ey - 1, w, 5, INK); im.rect(q + 1, ey, w - 2, 3, G); im.px(q + 1, ey, white); } im.rect(hx - 6, ey, 4, 1, INK); }
    if (l.veil) im.part((t) => t.poly([[hx - 7, hy + 4], [hx + 10, hy + 4], [hx + 8, hy + 10], [hx + 2, hy + 13], [hx - 5, hy + 10]], (x, y) => P.violet[((x + y) & 3) ? 2 : 3]), INK);
  }
  if (back || !(l.helm && coversHair.has(l.helm.k))) hairTop(im, l, hx, hy, hr, view); else hairTop(im, { hair: 0 }, hx, hy + 1, hr, view);
  helmet(im, l.helm, hx, hy, view, sw * 0.6);
  return im.ink(INK, 0.16);
}
const run = (i, armed) => { const a = (i / 6) * 6.283, s = Math.sin(a), c = Math.cos(a); return { armed, bob: [-1, 0, 1, -1, 0, 1][i], lean: 1, l: [c * 5, Math.max(0, s) * 4], r: [-c * 5, Math.max(0, -s) * 4], sway: 1.4 + Math.sin(a * 2) * 0.5, arms: [[-9 - c * 5, 9 - Math.abs(c)], [9 + c * 5, 9 - Math.abs(c)]] }; };
const idle = (i, armed) => ({ armed, bob: [0, 0, 1, 1][i], l: [0, 0], r: [0, 0], sway: [0, 0.25, 0.5, 0.25][i], nod: [0, 0, 0, 0.6][i], arms: [[-10, 11], [10, 11]] });
const POSES = {
  hi: { bob: -1, l: [-1, 0], r: [1, 0], sway: 0.6, arms: [[-10, 9], [13, -9]], mouth: 'grin' }, fwd: { bob: 0, l: [-2, 0], r: [3, 0], lean: 1, sway: 0.3, arms: [[-9, 10], [17, 4]], mouth: 'grin' },
  low: { bob: 2, l: [-2, 0], r: [3, 0], lean: 2, sway: 0.4, arms: [[-10, 8], [15, 12]], mouth: 'grin' }, cheer: { bob: -2, l: [-2, 1], r: [2, 1], sway: 1, arms: [[-13, -8], [13, -8]], mouth: 'grin' },
  blink: { bob: 0, l: [0, 0], r: [0, 0], sway: 0.1, arms: [[-10, 11], [10, 11]], blink: true },
};
/** Where each clip starts in the sheet: f/b armed, u/v unarmed (front, back), then the poses. */
export const HF = { fIdle: 0, fRun: 4, bIdle: 10, bRun: 14, uIdle: 20, uRun: 24, vIdle: 30, vRun: 34, hi: 40, fwd: 41, low: 42, cheer: 43, blink: 44, down: 45 };
const cache = new Map();
export function heroSheet(look) {
  const key = JSON.stringify(look); let s = cache.get(key); if (s) return s;
  const F = [];
  for (const armed of [true, false]) for (const v of ['f', 'b']) { for (let i = 0; i < 4; i++) F.push(paint(look, v, idle(i, armed))); for (let i = 0; i < 6; i++) F.push(paint(look, v, run(i, armed))); }
  for (const k of ['hi', 'fwd', 'low', 'cheer', 'blink']) F.push(paint(look, 'f', POSES[k]));
  F.push(paint(look, 'f', { ...POSES.blink, arms: [[-12, 4], [12, 4]] }).rotated(-1.5708, 32, 40, 64));
  s = sheet(F); cache.set(key, s); if (cache.size > 80) cache.delete(cache.keys().next().value); return s;
}
export const heroWhite = (s) => s.white || (s.white = silhouette(s, '#ffffff'));
export const HERO_CELL = { w: W, h: H, fx: X, fy: FY };
