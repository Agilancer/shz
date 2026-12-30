// Drawing helpers shared by the stage and its effects: sprites that may be missing, banded light, text that pops.
import { kinds, dress, draw, at, clipLen, dirOf, flat } from '../art/atlas.js';
import { makeCanvas } from '../core/px.js';
const miss = new Set();
/** dress(), or null when that picture is not painted (yet). */
export function spr(kind, fill, v = 0, all = null) { if (!kinds[kind]) { if (!miss.has(kind)) { miss.add(kind); console.warn('no picture:', kind); } return null; } return dress(kind, fill, v, all); }
export const has = (k) => !!kinds[k];
/** Draw one frame of a clip; i runs on and wraps. o: fill, v, view, flip, all, dir, once */
export function put(g, kind, x, y, i = 0, o = {}) { const s = spr(kind, o.fill, o.v || 0, o.all); if (!s) return null; const K = s.kind, clip = o.clip || Object.keys(K.clips)[0], n = clipLen(s, clip), fr = o.once ? Math.min(n - 1, Math.max(0, i | 0)) : ((i | 0) % n + n) % n; draw(g, s, at(s, clip, o.dir !== undefined ? dirOf(s, o.dir) : o.view || 0, fr), x, y, o.flip, o.img ? flat(s, o.img) : undefined); return s; }
export const frames = (kind, clip) => { const K = kinds[kind]; return K ? K.clips[clip || Object.keys(K.clips)[0]][1] : 1; };
const L = new Map();
/** A round light in five flat bands: white (for cutting darkness) or coloured (for adding glow). */
export function light(r, color = '#ffffff', hard = 1) { r = Math.max(4, Math.round(r / 6) * 6); const key = r + color + hard; let c = L.get(key); if (c) return c; c = makeCanvas(r * 2, r * 2); const g = c.getContext('2d'); g.fillStyle = color; const n = 6; g.globalAlpha = hard / n; for (let i = 0; i < n; i++) { const q = r * (1 - (i / n) ** 1.15 * 0.98); g.beginPath(); for (let y = -Math.floor(q); y <= q; y++) { const w = Math.floor(Math.sqrt(q * q - y * y)); g.rect(r - w, r + y, w * 2, 1); } g.fill(); } L.set(key, c); if (L.size > 400) L.delete(L.keys().next().value); return c; }
export function glow(g, x, y, r, color, a = 1) { const c = light(r, color, 0.9); g.globalAlpha = a; g.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height / 2)); g.globalAlpha = 1; }
/** A dark oval under a body. */
const SH = new Map();
export function shadow(g, x, y, r, a = 0.42) { const w = Math.max(4, Math.round(r)), h = Math.max(2, Math.round(r * 0.42)), k = w + ',' + h; let c = SH.get(k); if (!c) { c = makeCanvas(w * 2 + 1, h * 2 + 1); const q = c.getContext('2d'); q.fillStyle = '#12081f'; for (let y = -h; y <= h; y++) { const l = Math.floor(w * Math.sqrt(1 - (y / (h + 0.4)) ** 2)); q.fillRect(w - l, h + y, l * 2 + 1, 1); } SH.set(k, c); } g.globalAlpha = a; g.drawImage(c, Math.round(x - w), Math.round(y - h)); g.globalAlpha = 1; }
/** A circle of whole pixels, dashed or whole. */
export function ring(g, x, y, r, color, a = 1, dash = 0, t = 0, sq = 1) { g.fillStyle = color; g.globalAlpha = a; const n = Math.max(12, Math.round(r * 5)); let lx, ly; g.beginPath(); for (let i = 0; i < n; i++) { if (dash && ((i / n) * Math.round(r / 5) * 2 + t * 3) % 2 > 1) continue; const q = (i / n) * 6.2832, X = Math.round(x + Math.cos(q) * r), Y = Math.round(y + Math.sin(q) * r * sq); if (X === lx && Y === ly) continue; lx = X; ly = Y; g.rect(X, Y, 1, 1); } g.fill(); g.globalAlpha = 1; }
/** A straight band of light: whole pixels, each covered once, so half clear stays half clear (it is what lies on the floor; line() is for strings and lightning). */
export function band(g, x0, y0, x1, y1, color, w = 1) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 1) return; g.fillStyle = color; const flat = Math.abs(dx) >= Math.abs(dy), W = Math.max(1, Math.round((w * L) / Math.abs(flat ? dx : dy))), n = Math.abs(Math.round(flat ? x1 : y1) - Math.round(flat ? x0 : y0)), a = Math.round(flat ? Math.min(x0, x1) : Math.min(y0, y1)), up = flat ? dx > 0 : dy > 0;
  // neighbours on one line are one piece, and all pieces are filled at once: thousands of single squares cost a frame
  let from = 0, was = null; g.beginPath(); for (let i = 0; i <= n; i++) { const q = (up ? i : n - i) / n, v = i < n ? Math.round((flat ? y0 + dy * q : x0 + dx * q) - W / 2) : NaN; if (v === was) continue; if (was !== null) { if (flat) g.rect(a + from, was, i - from, W); else g.rect(was, a + from, W, i - from); } from = i; was = v; } g.fill();
}
/** A pixel line. */
export function line(g, x0, y0, x1, y1, color, w = 1) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); g.fillStyle = color; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = w >> 1, st = Math.max(1, o); g.beginPath(); for (let i = 0; i <= n; i += st) g.rect(Math.round(x0 + ((x1 - x0) * i) / n) - o, Math.round(y0 + ((y1 - y0) * i) / n) - o, w, w); g.fill(); }
