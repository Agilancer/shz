// The pixel toolkit: every picture in the game is painted by code, one whole pixel at a time, into an Img (a plain
// RGBA buffer), then handed to the canvas once. Shapes are shaded by a real light, but the light is only ever allowed to
// choose a step of a hand-made colour ramp, so the result is flat clusters with hard edges, never a gradient.
// The house light ("Bruised Neon", docs/STYLE_GUIDE.md): cold moon from the upper left, neon bounce from the lower right.
import { clamp, TAU } from './util.js';

export const C = (hex) => { let h = hex.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16), a = h.length >= 8 ? parseInt(h.slice(6, 8), 16) : 255; return ((a << 24) | (b << 16) | (g << 8) | r) >>> 0; };
export const css = (c) => `#${[c & 255, (c >> 8) & 255, (c >> 16) & 255].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
export const rgba = (c, a) => `rgba(${c & 255},${(c >> 8) & 255},${(c >> 16) & 255},${a})`;
export const mix = (a, b, t) => {
  const m = (s) => { const x = (a >>> s) & 255, y = (b >>> s) & 255; return Math.round(x + (y - x) * t) & 255; };
  return ((m(24) << 24) | (m(16) << 16) | (m(8) << 8) | m(0)) >>> 0;
};
const L = [-0.56, -0.68, 0.47];           // the moon
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
export const tone = (r, v) => r[clamp(Math.floor(clamp(v, 0, 0.9999) * r.length), 0, r.length - 1)];

export class Img {
  constructor(w, h) { this.w = w | 0; this.h = h | 0; this.d = new Uint32Array(this.w * this.h); }
  in(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0; }
  px(x, y, c) { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; return this; }
  over(x, y, c, t) { x |= 0; y |= 0; if (this.in(x, y)) { const o = this.d[y * this.w + x]; this.d[y * this.w + x] = o >>> 24 ? (mix(o, c, t) | 0xff000000) >>> 0 : c; } return this; }
  rect(x, y, w, h, c) { x = Math.round(x); y = Math.round(y); const x1 = Math.min(this.w, x + Math.round(w)), y1 = Math.min(this.h, y + Math.round(h)); for (let j = Math.max(0, y); j < y1; j++) for (let i = Math.max(0, x); i < x1; i++) this.d[j * this.w + i] = c; return this; }
  fill(x, y, w, h, fn) { const x1 = Math.min(this.w, x + w), y1 = Math.min(this.h, y + h); for (let j = Math.max(0, y); j < y1; j++) for (let i = Math.max(0, x); i < x1; i++) { const c = fn(i, j); if (c) this.d[j * this.w + i] = c; } return this; }
  line(x0, y0, x1, y1, c, w = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (let n = 0; n < 4000; n++) { if (w > 1) this.rect(x0 - (w >> 1), y0 - (w >> 1), w, w, c); else this.px(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
    return this;
  }
  poly(pts, c) {
    let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const f = typeof c === 'function' ? c : null;
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(this.h - 1, Math.ceil(y1)); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + ((yc - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.round(xs[k])); x < Math.min(this.w, Math.round(xs[k + 1])); x++) { const q = f ? f(x, y) : c; if (q) this.d[y * this.w + x] = q; }
    }
    return this;
  }
  /** A ball: an ellipse lit as a solid. o.rim: the neon bounce on the lower right. o.flat: how much the light is flattened. */
  ball(cx, cy, rx, ry, R, o = {}) {
    const k = o.k ?? 1, b = o.b ?? 0;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, d = u * u + v * v; if (d > 1) continue;
      if (o.clip && !o.clip(x, y, u, v)) continue;
      const z = Math.sqrt(1 - d), l = (u * L[0] + v * L[1] + z * L[2]) * k + b;
      let c = tone(R, 0.52 + l * 0.5);
      if (o.rim && d > (o.rimAt ?? 0.6) && u * 0.8 + v * 0.42 > 0.6) c = o.rim;
      if (o.tex) c = o.tex(x, y, u, v, c, l) || c;
      this.px(x, y, c);
    }
    return this;
  }
  /** A limb: a tapered capsule lit across its width. */
  limb(x0, y0, x1, y1, r0, r1, R, o = {}) {
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1, len = Math.sqrt(len2), nx = -dy / len, ny = dx / len;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
      const px = x + 0.5 - x0, py = y + 0.5 - y0, t = clamp((px * dx + py * dy) / len2), r = r0 + (r1 - r0) * t, qx = px - dx * t, qy = py - dy * t, d = Math.hypot(qx, qy); if (d > r) continue;
      const s = (qx * nx + qy * ny) / r, z = Math.sqrt(Math.max(0, 1 - (d / r) * (d / r))), l = (qx / r) * L[0] + (qy / r) * L[1] + z * L[2];
      let c = tone(R, 0.5 + l * 0.52 + (o.b || 0));
      if (o.rim && d / r > 0.55 && (qx * 0.8 + qy * 0.42) / r > 0.55) c = o.rim;
      if (o.tex) c = o.tex(x, y, t, s, c) || c;
      this.px(x, y, c);
    }
    return this;
  }
  /** A slab: a rounded box with a lit top edge, a body, and a shaded right and bottom. */
  slab(x, y, w, h, r, R, o = {}) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); const n = R.length;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const cx = i < r ? r - i - 0.5 : i >= w - r ? i - (w - r) + 0.5 : 0, cy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      if (r && cx * cx + cy * cy > r * r) continue;
      let v = 0.62 - (j / h) * 0.24 - (i / w) * 0.16;
      if (j < 1 + (h > 9) || i === 0) v += 0.26; if (i >= w - 1 - (w > 9)) v -= 0.24; if (j >= h - 1 - (h > 7)) v -= 0.26;
      let c = R[clamp(Math.floor(v * n), 0, n - 1)];
      if (o.rim && i === w - 1 && j > h * 0.3) c = o.rim;
      if (o.tex) c = o.tex(i, j, c, v) || c;
      this.px(x + i, y + j, c);
    }
    return this;
  }
  /** Rows of characters as pixels: m maps a character to a colour; '.' and ' ' are clear. */
  grid(rows, x, y, m, flip = false) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = m[r[i]]; if (c) this.px(x + (flip ? r.length - 1 - i : i), y + j, c); } }); return this; }
  /** Paint a part on its own sheet, then lay it over with a thin line of its own dark where it crosses what is under it. */
  part(fn, line = null) {
    const t = new Img(this.w, this.h); fn(t); const w = this.w, h = this.h, A = t.d, D = this.d;
    if (line) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (A[i] || !D[i]) continue; if ((x && A[i - 1]) || (x < w - 1 && A[i + 1]) || (y && A[i - w]) || (y < h - 1 && A[i + w])) D[i] = line; }
    for (let i = 0; i < A.length; i++) if (A[i]) D[i] = A[i];
    return this;
  }
  /** The outer line: plum ink, warmed a little by whatever it borders; lighter where the moon strikes. */
  ink(c, t = 0.22) {
    const s = new Uint32Array(this.d), w = this.w, h = this.h;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (s[i]) continue; const n = (y < h - 1 && s[i + w]) || (x < w - 1 && s[i + 1]) || (x && s[i - 1]) || (y && s[i - w]); if (n) this.d[i] = (mix(c, n, t) | 0xff000000) >>> 0; }
    return this;
  }
  blit(src, dx, dy, o = {}) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) { const c = src.d[y * src.w + (o.flip ? src.w - 1 - x : x)]; if (!c) continue; const X = dx + x, Y = dy + y; if (!this.in(X, Y)) continue; if (o.under && this.d[Y * this.w + X]) continue; this.d[Y * this.w + X] = o.map ? o.map(c, x, y) : c; }
    return this;
  }
  map(fn) { for (let i = 0; i < this.d.length; i++) if (this.d[i]) this.d[i] = fn(this.d[i], i % this.w, (i / this.w) | 0); return this; }
  flipX() { const o = new Img(this.w, this.h); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) o.d[y * this.w + x] = this.d[y * this.w + this.w - 1 - x]; return o; }
  /** Doubled the EPX way, so diagonals stay smooth: the first half of a clean rotation. */
  epx() {
    const o = new Img(this.w * 2, this.h * 2);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const p = this.get(x, y), a = this.get(x, y - 1), b = this.get(x + 1, y), c = this.get(x - 1, y), d = this.get(x, y + 1), i = y * 2 * o.w + x * 2;
      o.d[i] = c === a && c !== d && a !== b ? a : p; o.d[i + 1] = a === b && a !== c && b !== d ? b : p;
      o.d[i + o.w] = d === c && d !== b && c !== a ? c : p; o.d[i + o.w + 1] = b === d && b !== a && d !== c ? d : p;
    }
    return o;
  }
  /** This picture turned by `a` about (ox, oy), re-drawn on whole pixels (never a smoothed bitmap). */
  rotated(a, ox, oy, size, big = null) {
    const s = big || this.epx().epx(), o = new Img(size, size), h = size / 2, ca = Math.cos(-a), sa = Math.sin(-a);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const u = x + 0.5 - h, v = y + 0.5 - h, X = Math.floor((u * ca - v * sa + ox) * 4), Y = Math.floor((u * sa + v * ca + oy) * 4); const c = s.get(X, Y); if (c) o.d[y * size + x] = c; }
    return o;
  }
  canvas() {
    const c = makeCanvas(this.w, this.h), g = c.getContext('2d'), id = g.createImageData(this.w, this.h);
    new Uint32Array(id.data.buffer).set(this.d); g.putImageData(id, 0, 0); return c;
  }
}
export function makeCanvas(w, h) {
  if (typeof document === 'undefined') return new OffscreenCanvas(Math.max(1, w), Math.max(1, h));
  const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c;
}
/** Several Imgs in a row as one canvas sheet: { c, w, h, n }. */
export function sheet(imgs) {
  const w = imgs[0].w, h = imgs[0].h, all = new Img(w * imgs.length, h);
  imgs.forEach((im, i) => { for (let y = 0; y < h; y++) all.d.set(im.d.subarray(y * w, y * w + w), y * all.w + i * w); });
  return { c: all.canvas(), w, h, n: imgs.length };
}
/** The same sheet as one flat colour (hit flashes, freezes, elite auras). */
export function silhouette(sh, color) {
  const c = makeCanvas(sh.c.width, sh.c.height), g = c.getContext('2d'); g.drawImage(sh.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); return { ...sh, c };
}
/** A soft round light, dithered to rings so it still looks drawn. */
export function glow(r, color, steps = 7) {
  const s = r * 2, c = makeCanvas(s, s), g = c.getContext('2d'), id = g.createImageData(s, s), col = C(color), R = col & 255, G = (col >> 8) & 255, B = (col >> 16) & 255;
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const d = Math.hypot(x + 0.5 - r, y + 0.5 - r) / r; if (d >= 1) continue; const f = Math.pow(1 - d, 1.8) * steps, q = Math.floor(f + bayer(x, y) * 0.9) / steps, i = (y * s + x) * 4; id.data[i] = R; id.data[i + 1] = G; id.data[i + 2] = B; id.data[i + 3] = clamp(q) * 255; }
  g.putImageData(id, 0, 0); return c;
}
export { TAU };
