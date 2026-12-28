// FLAT: hand-laid indexed pixels for what faces the eye square on: floors, blocks, walls, signs, cards, icons. Same ramps and steps as clay.
import { RID, NAMES } from './ramps.mjs';
import { noise, hash, clamp, lerp } from './clay.mjs';
import { ink } from './clay.mjs';
export { noise, hash, clamp, lerp };
export class Flat {
  constructor(w, h, ox = 0, oy = 0) { this.w = w; this.h = h; this.ox = ox; this.oy = oy; this.R = new Uint8Array(w * h); this.T = new Uint8Array(w * h); this.A = new Uint8Array(w * h); }
  px(x, y, r, s) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this; const k = y * this.w + x; if (r === null) { this.A[k] = 0; return this; } this.R[k] = RID(r); this.T[k] = clamp(Math.round(s), 0, 6); this.A[k] = 1; return this; }
  get(x, y) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null; const k = y * this.w + x; return this.A[k] ? [NAMES[this.R[k]], this.T[k]] : null; }
  /** Shift the step of what is already there. */
  dim(x, y, d) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this; const k = y * this.w + x; if (this.A[k]) this.T[k] = clamp(this.T[k] + d, 0, 6); return this; }
  dimRect(x, y, w, h, d) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.dim(x + i, y + j, d); return this; }
  /** fn: undefined for a flat step, or (i, j, u, v) -> step | [ramp, step] | null */
  rect(x, y, w, h, r, s) { x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.put(x + i, y + j, r, s, i, j, i / w, j / h); return this; }
  put(X, Y, r, s, ...q) { if (typeof s === 'function') { const t = s(...q); if (t === null || t === undefined) return; if (Array.isArray(t)) this.px(X, Y, t[0], t[1]); else this.px(X, Y, r, t); } else this.px(X, Y, r, s); }
  line(x0, y0, x1, y1, r, s, w = 1) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy, n = 0; for (;;) { for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) this.put(x0 + a - (w >> 1), y0 + b - (w >> 1), r, s, n, 0, 0, 0); n++; if ((x0 === x1 && y0 === y1) || n > 4000) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } return this; }
  poly(P, r, s) { let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9; for (const p of P) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); } for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) { const yc = y + 0.5, xs = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + ((yc - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); } xs.sort((p, q) => p - q); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) this.put(x, y, r, s, x - Math.floor(x0), y - Math.floor(y0), (x - x0) / (x1 - x0 || 1), (y - y0) / (y1 - y0 || 1)); } return this; }
  /** An ellipse; s may be a function of (i, j, u, v) with u, v in -1..1. lit: shade it as a ball. */
  oval(cx, cy, rx, ry, r, s, lit = false) { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, d = u * u + v * v; if (d > 1) continue; if (lit) { const l = -u * 0.44 - v * 0.64 + Math.sqrt(1 - d) * 0.63; this.px(x, y, r, clamp(Math.floor(1 + l * 5.6 + (typeof s === 'number' ? s : 0)), 0, 6)); } else this.put(x, y, r, s, x, y, u, v); } return this; }
  ring(cx, cy, r0, r1, r, s, sq = 1) { return this.oval(cx, cy, r1, r1 * sq, r, (x, y, u, v) => (Math.hypot(u, v) * r1 < r0 ? null : typeof s === 'function' ? s(x, y, u, v) : s)); }
  /** A bevelled plate: lit top and left, shaded bottom and right. */
  plate(x, y, w, h, r, s, o = {}) { const c = o.c ?? 1; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (Math.min(i, w - 1 - i) + Math.min(j, h - 1 - j) < c) continue; let d = 0; if (j === 0 || i === 0) d = 1.6; else if (j === h - 1 || i === w - 1) d = -1.6; if (j === 0 && i === 0) d = 2; if (o.tex) d += o.tex(i, j) || 0; this.px(x + i, y + j, r, s + d); } return this; }
  /** Rows of characters; m maps one to [ramp, step]. */
  grid(rows, x, y, m) { rows.forEach((q, j) => [...q].forEach((ch, i) => { const c = m[ch]; if (c) this.px(x + i, y + j, c[0], c[1]); })); return this; }
  blit(p, dx, dy, o = {}) { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const k = y * p.w + x; if (!p.A[k]) continue; const X = dx + (o.flip ? p.w - 1 - x : x), Y = dy + y; if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) continue; const q = Y * this.w + X; this.R[q] = p.R[k]; this.T[q] = clamp(p.T[k] + (o.d || 0), 0, 6); this.A[q] = 1; } return this; }
  ink() { ink(this); return this; }
}
