// PNG in and out with nothing but Node's zlib, and a contact sheet for looking at work.
import zlib from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';
const T = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };
export function encode(w, h, px) {                                     // px: Uint32Array, little-endian RGBA
  const src = Buffer.from(px.buffer, px.byteOffset, px.byteLength), raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) { const o = y * (w * 4 + 1); raw[o] = y ? 2 : 0; for (let i = 0; i < w * 4; i++) { const v = src[y * w * 4 + i]; raw[o + 1 + i] = y ? (v - src[(y - 1) * w * 4 + i]) & 255 : v; } }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
export const save = (f, w, h, px) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, encode(w, h, px)); };
/** board(file, [{ w, h, px }...], { cols, z, bg, pad }): pictures side by side, z times larger, on one ground. */
export function board(f, L, { cols = 8, z = 3, bg = 0xff5a3e40, pad = 2, row = null } = {}) {
  const cw = Math.max(...L.map((p) => p.w)) + pad, ch = row || Math.max(...L.map((p) => p.h)) + pad, rows = Math.ceil(L.length / cols), W = cw * cols * z, H = ch * rows * z, o = new Uint32Array(W * H).fill(bg);
  L.forEach((p, i) => { const X = (i % cols) * cw + ((cw - p.w) >> 1), Y = ((i / cols) | 0) * ch + (ch - p.h); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const c = p.px[y * p.w + x]; if (!c || Y + y < 0) continue; for (let b = 0; b < z; b++) for (let a = 0; a < z; a++) o[((Y + y) * z + b) * W + (X + x) * z + a] = c; } });
  save(f, W, H, o);
}
