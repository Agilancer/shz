// The guns, side on, painted from slabs, then turned to 25 angles by re-drawing (never by smoothing a bitmap). The hands that hold them are
// painted on here, in the wearer's gloves, so the grip is always right. Pivot: the rear hand.
import { Img, C } from '../core/px.js';
import { P, INK, NEON } from '../core/palette.js';
const G = P.gun, S = P.steel, top = (A) => A[A.length - 1];
// Each painter draws round (x, y) = the grip, muzzle to the right. A: accent ramp, r: rarity. Returns [muzzle x, front hand x].
const GUNS = {
  rifle: (t, x, y, A, r) => { t.slab(x - 11, y - 4, 9, 6, 2, A); t.slab(x - 4, y - 5, 16, 6, 1, G); t.slab(x + 11, y - 4, 9, 3, 1, G); t.slab(x + 4, y + 1, 4, 7, 1, A); t.rect(x + 20, y - 4, 2, 3, G[4]); t.slab(x - 1, y - 8, 8, 3, 1, G); if (r > 1) t.rect(x + 1, y - 7, 5, 1, top(A)); if (r > 3) t.slab(x + 11, y - 1, 6, 3, 1, A); return [22, 13]; },
  shotgun: (t, x, y, A, r) => { t.slab(x - 12, y - 3, 10, 6, 2, P.wood); t.slab(x - 3, y - 4, 9, 6, 1, G); t.slab(x + 5, y - 5, 17, 3, 1, G); t.slab(x + 5, y - 2, 17, 3, 1, G); t.slab(x + 8, y - 2, 8, 5, 2, P.wood); if (r > 1) t.rect(x - 1, y - 3, 6, 1, top(A)); if (r > 3) t.slab(x + 19, y - 6, 4, 8, 1, A); return [23, 12]; },
  minigun: (t, x, y, A, r) => { t.slab(x - 9, y - 6, 14, 12, 4, A); t.slab(x + 4, y - 5, 4, 10, 1, G); for (const q of [-4, -1, 2]) t.slab(x + 8, y + q, 16, 2, 0, G); t.slab(x + 20, y - 5, 3, 10, 1, G); t.slab(x - 6, y - 10, 9, 4, 2, G); t.ball(x - 3, y, 3, 3, P.brass); if (r > 2) t.rect(x + 10, y - 1, 10, 1, top(A)); return [25, 6]; },
  rocket: (t, x, y, A, r) => { t.slab(x - 16, y - 7, 34, 8, 3, A); t.slab(x + 16, y - 9, 6, 12, 2, G); t.slab(x - 19, y - 8, 5, 10, 2, G); t.slab(x - 2, y - 11, 7, 4, 1, G); t.rect(x - 8, y - 5, 18, 1, top(A)); t.poly([[x + 22, y - 6], [x + 28, y - 3], [x + 22, y]], P.crimson[3]); if (r > 2) t.rect(x + 6, y - 7, 2, 8, P.sun[3]); return [26, 10]; },
  nailgun: (t, x, y, A) => { t.slab(x - 5, y - 6, 15, 8, 2, A); t.slab(x + 9, y - 4, 8, 4, 1, G); t.slab(x + 2, y + 1, 7, 8, 1, G); t.ball(x - 3, y - 7, 4, 4, P.brass); for (let i = 0; i < 3; i++) t.rect(x + 3 + i * 2, y + 3, 1, 5, S[4]); t.rect(x + 17, y - 3, 2, 1, S[4]); return [19, 11]; },
  welder: (t, x, y, A) => { t.slab(x - 7, y - 6, 13, 9, 3, G); t.slab(x + 5, y - 5, 5, 7, 1, A); t.limb(x + 9, y - 4, x + 19, y - 7, 1.6, 1.2, P.brass); t.limb(x + 9, y + 1, x + 19, y + 3, 1.6, 1.2, P.brass); t.ball(x + 19, y - 7, 2.2, 2.2, P.cyan.slice(1)); t.ball(x + 19, y + 3, 2.2, 2.2, P.cyan.slice(1)); t.slab(x - 4, y - 4, 6, 4, 1, P.cyan.slice(1)); return [21, 8]; },
  sawgun: (t, x, y, A) => { t.slab(x - 9, y - 4, 18, 7, 2, A); t.slab(x + 7, y - 6, 6, 11, 2, G); const cx = x + 18, cy = y - 1; for (let i = 0; i < 10; i++) { const a = i * 0.628; t.poly([[cx + Math.cos(a) * 6, cy + Math.sin(a) * 6], [cx + Math.cos(a + 0.35) * 9.5, cy + Math.sin(a + 0.35) * 9.5], [cx + Math.cos(a + 0.6) * 6, cy + Math.sin(a + 0.6) * 6]], S[3]); } t.ball(cx, cy, 7, 7, S); t.ball(cx, cy, 2.4, 2.4, A); return [22, 9]; },
  plasma: (t, x, y, A) => { t.slab(x - 14, y - 8, 26, 13, 4, G); t.slab(x - 8, y - 6, 14, 8, 3, A); t.ball(x - 1, y - 2, 4.4, 3.6, P.lime.slice(1)); t.poly([[x + 11, y - 8], [x + 24, y - 11], [x + 24, y - 6], [x + 12, y - 4]], G[3]); t.poly([[x + 11, y + 4], [x + 24, y + 7], [x + 24, y + 2], [x + 12, y + 1]], G[2]); t.ball(x + 17, y - 2, 4, 4, P.lime.slice(1)); return [22, 8]; },
  shuriken: (t, x, y, A) => { t.slab(x - 6, y - 4, 16, 6, 2, P.char); t.slab(x + 8, y - 3, 7, 3, 1, A); t.ball(x + 4, y - 5, 5.4, 3.4, A); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.4; t.poly([[x + 4 + Math.cos(a) * 7, y - 6 + Math.sin(a) * 4], [x + 4 + Math.cos(a + 0.8) * 3, y - 6 + Math.sin(a + 0.8) * 2], [x + 4, y - 6]], S[4]); } t.rect(x + 15, y - 2, 2, 1, C(NEON.pink)); return [17, 10]; },
  smg: (t, x, y, A) => { for (const q of [-5, 3]) { t.slab(x - 3, y + q - 1, 13, 5, 1, G); t.slab(x + 9, y + q, 6, 2, 0, G); t.rect(x - 1, y + q, 8, 1, A[A.length - 2]); t.slab(x + 2, y + q + 3, 3, 4, 0, A); } return [16, 6]; },
  katana: (t, x, y, A) => { t.limb(x - 9, y + 2, x + 3, y, 2, 2, P.char); for (let i = 0; i < 4; i++) t.px(x - 7 + i * 3, y + 1, top(A)); t.ball(x + 4, y - 0.5, 2, 4, P.gold); t.poly([[x + 5, y - 3], [x + 24, y - 7], [x + 32, y - 11], [x + 28, y - 4], [x + 6, y + 2]], (X, Y) => (Y < y - 3 - (X - x - 6) * 0.13 ? top(A) : S[4])); t.line(x + 6, y + 1, x + 28, y - 4, A[A.length - 2]); return [28, 1]; },
  dragon: (t, x, y, A) => { const n = A.length - 1; t.slab(x - 13, y - 6, 24, 10, 4, P.char); for (let i = 0; i < 4; i++) t.poly([[x - 11 + i * 6, y - 6], [x - 8 + i * 6, y - 11], [x - 5 + i * 6, y - 6]], A[n - 1]); t.poly([[x + 9, y - 8], [x + 20, y - 10], [x + 26, y - 4], [x + 16, y - 2], [x + 10, y]], (X, Y) => A[Y < y - 7 ? n : n - 1]); t.poly([[x + 10, y + 1], [x + 20, y + 1], [x + 24, y + 4], [x + 12, y + 6]], A[2]); t.rect(x + 16, y - 7, 2, 1, C(NEON.amber)); for (const q of [18, 21, 24]) t.px(x + q, y - 2, P.snow[4]); return [25, 6]; },
  pistol: (t, x, y, A, r) => { t.slab(x - 3, y - 5, 12, 5, 1, G); t.slab(x + 9, y - 5, 11, 4, 1, P.char); t.slab(x - 2, y - 1, 4, 6, 1, A); t.rect(x - 1, y - 6, 9, 1, G[4]); if (r > 1) t.rect(x + 11, y - 4, 7, 1, top(A)); return [20, 2]; },
  crossbow: (t, x, y, A) => { t.slab(x - 10, y - 3, 27, 5, 2, P.wood); t.slab(x - 3, y - 6, 8, 3, 1, G); t.limb(x + 13, y - 1, x + 7, y - 12, 1.8, 1, A); t.limb(x + 13, y - 1, x + 7, y + 10, 1.8, 1, A); t.line(x + 7, y - 12, x + 1, y - 1, S[4]); t.line(x + 7, y + 10, x + 1, y - 1, S[4]); t.line(x, y - 4, x + 20, y - 4, S[4]); t.poly([[x + 19, y - 6], [x + 24, y - 4], [x + 19, y - 2]], S[4]); return [23, 10]; },
  sniper: (t, x, y, A) => { t.slab(x - 14, y - 4, 12, 7, 2, A); t.slab(x - 4, y - 5, 16, 6, 1, G); t.slab(x + 11, y - 4, 19, 2, 0, G); t.slab(x + 27, y - 5, 5, 4, 1, G); t.slab(x - 1, y - 10, 13, 4, 2, G); t.rect(x + 11, y - 9, 1, 2, C(NEON.red)); t.line(x + 14, y - 1, x + 17, y + 5, G[3]); return [33, 11]; },
  fifty: (t, x, y, A) => { t.slab(x - 17, y - 6, 15, 10, 3, A); t.slab(x - 4, y - 7, 20, 10, 2, G); t.slab(x + 15, y - 5, 17, 4, 1, G); t.slab(x + 30, y - 7, 6, 8, 1, G); t.slab(x - 1, y - 13, 15, 5, 2, G); t.rect(x + 13, y - 12, 1, 3, C(NEON.red)); t.slab(x + 3, y + 3, 6, 7, 1, A); t.rect(x - 2, y - 5, 16, 1, top(A)); return [36, 12]; },
};
export const GUN_KINDS = Object.keys(GUNS);
const S0 = 84, PX = 34, PY = 42, N = 24;
function gunImg(kind, A, r, glove) {
  const t = new Img(S0, S0), [mz, fh] = GUNS[kind](t, PX, PY, A, r); t.ink(INK, 0.1);
  if (glove) { t.part((q) => q.ball(PX + 1, PY + 2, 3.7, 3.5, glove), INK); if (fh > 2) t.part((q) => q.ball(PX + fh, PY + 3, 3.6, 3.4, glove), INK); }
  return { t, mz };
}
const cache = new Map();
/** The gun turned to all its angles, -90 to 90 degrees. Left is a mirror. */
export function gunSheet(kind, ramp, rarity, gloveRamp) {
  const key = [kind, ramp, rarity, gloveRamp].join(); let s = cache.get(key); if (s) return s;
  const { t, mz } = gunImg(kind, P[ramp] || G, rarity, P[gloveRamp] || P.skin0), big = t.epx().epx(), all = new Img(S0 * (N + 1), S0);
  for (let i = 0; i <= N; i++) all.blit(t.rotated(-Math.PI / 2 + (i / N) * Math.PI, PX, PY, S0, big), i * S0, 0);
  s = { c: all.canvas(), size: S0, mz, n: N }; cache.set(key, s); return s;
}
export function drawGun(g, s, x, y, ang, kick = 0) {
  let a = Math.atan2(Math.sin(ang), Math.cos(ang)); const left = Math.abs(a) > Math.PI / 2; if (left) { a = Math.PI - a; a = Math.atan2(Math.sin(a), Math.cos(a)); }
  const i = Math.max(0, Math.min(s.n, Math.round(((a + Math.PI / 2) / Math.PI) * s.n))), h = s.size / 2;
  x = Math.round(x - Math.cos(ang) * kick); y = Math.round(y - Math.sin(ang) * kick);
  if (left) { g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(s.c, i * s.size, 0, s.size, s.size, -h, -h, s.size, s.size); g.restore(); } else g.drawImage(s.c, i * s.size, 0, s.size, s.size, x - h, y - h, s.size, s.size);
}
const icons = new Map();
/** The gun by itself, cropped, for cards and the HUD. */
export function gunIcon(kind, ramp, rarity = 0) {
  const key = kind + ramp + rarity; let c = icons.get(key); if (c) return c;
  const { t } = gunImg(kind, P[ramp] || G, rarity, null); let x0 = 99, y0 = 99, x1 = 0, y1 = 0;
  for (let y = 0; y < S0; y++) for (let x = 0; x < S0; x++) if (t.d[y * S0 + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const o = new Img(x1 - x0 + 1, y1 - y0 + 1); o.blit(t, -x0, -y0); c = o.canvas(); icons.set(key, c); return c;
}
