// The wardrobe: turns the baked, indexed sheets (assets/<pack>.png: red = ramp, green = step, blue = depth) into coloured sprites on demand.
//   await loadPacks(['dead', 'guns'], (done, all) => {})
//   const z = dress('shambler', { $skin: 'rot', $a: 'denim' }, 2);            // variant 2 in those colours; cached
//   draw(g, z, at(z, 'walk', 'f', 3), x, y, flip);                            // anchor on (x, y), whole pixels
//   dress(kind, fill, v, 'ice')                                               // every ramp replaced: frozen, spectral, golden
import { P } from '../core/palette.js';
import { makeCanvas } from '../core/px.js';
export const kinds = {};                                                       // name -> { name, pack, clips, views, dirs, variants, per, look, info, frames }
const packs = {}, cache = new Map();
export async function loadPacks(names, onProgress, base = 'assets/') {
  let done = 0; await Promise.all(names.map(async (n) => {
    if (!packs[n]) {
      const [meta, blob] = await Promise.all([fetch(`${base}${n}.json`).then((r) => { if (!r.ok) throw new Error(`missing art: ${n}.json`); return r.json(); }), fetch(`${base}${n}.png`).then((r) => r.blob())]);
      const bmp = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), c = makeCanvas(bmp.width, bmp.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0);
      const d = new Uint32Array(g.getImageData(0, 0, bmp.width, bmp.height).data.buffer); packs[n] = { w: bmp.width, h: bmp.height, d, ramps: meta.ramps }; bmp.close?.();
      for (const [k, m] of Object.entries(meta.kinds)) if (kinds[k]) throw new Error(`two pictures are called "${k}": in ${kinds[k].pack} and ${n}`); else kinds[k] = { name: k, pack: n, ...m, per: m.n * m.views.length };
    } onProgress?.(++done, names.length);
  }));
}
/** The raw indexed frame, for composing by hand (heroes): { w, h, ox, oy, get(x, y) -> packed or 0 }. */
export function raw(kind, frame) { const K = kinds[kind], p = packs[K.pack], o = frame * 6, F = K.frames, x0 = F[o], y0 = F[o + 1]; return { w: F[o + 2], h: F[o + 3], ox: F[o + 4], oy: F[o + 5], d: p.d, W: p.w, x0, y0, ramps: p.ramps, get(x, y) { return p.d[(y0 + y) * p.w + x0 + x]; } }; }
/** Frame number inside a kind (all variants) or inside a dressed sprite (which holds one variant). */
export const at = (s, clip, view, i) => { const K = s.kind || s, c = K.clips[clip] || K.clips[Object.keys(K.clips)[0]], v = typeof view === 'number' ? view : Math.max(0, K.views.indexOf(view)); return v * K.n + c[0] + (((i | 0) % c[1]) + c[1]) % c[1]; };
export const clipLen = (s, clip) => { const K = s.kind || s, c = K.clips[clip]; return c ? c[1] : 0; };
/** The direction view for an angle on screen (radians, y down). */
export const dirOf = (s, ang) => { const n = (s.kind || s).dirs || 1; return ((Math.round((ang / (Math.PI * 2)) * n) % n) + n) % n; };
export function dress(kind, fill = {}, v = 0, all = null) {
  const K = kinds[kind]; if (!K) throw new Error(`no sprite "${kind}"`); v %= K.variants; const key = `${kind}|${v}|${all || ''}|${Object.entries(fill).map((e) => e.join()).join(';')}`; let s = cache.get(key); if (s) { s.used = ++tick; return s; }
  const p = packs[K.pack], base = v * K.per, n = K.per, F = K.frames, lut = p.ramps.map((r) => P[all && r !== 'ink' ? all : r[0] === '$' ? fill[r] || K.look[r] || 'concrete' : r] || P.concrete), f = new Int16Array(n * 6);
  let W = 64, area = 0; for (let i = 0; i < n; i++) { const o = (base + i) * 6; W = Math.max(W, F[o + 2] + 1); area += (F[o + 2] + 1) * (F[o + 3] + 1); } W = Math.max(W, Math.ceil(Math.sqrt(area * 1.15)));
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => F[(base + b) * 6 + 3] - F[(base + a) * 6 + 3]); let x = 0, y = 0, rh = 0; for (const i of order) { const o = (base + i) * 6, w = F[o + 2], h = F[o + 3]; if (x + w > W) { x = 0; y += rh + 1; rh = 0; } f.set([x, y, w, h, F[o + 4], F[o + 5]], i * 6); x += w + 1; rh = Math.max(rh, h); }
  const H = y + rh, c = makeCanvas(W, H), g = c.getContext('2d'), id = g.createImageData(W, H), out = new Uint32Array(id.data.buffer);
  for (let i = 0; i < n; i++) { const o = (base + i) * 6, sx = F[o], sy = F[o + 1], w = F[o + 2], h = F[o + 3], dx = f[i * 6], dy = f[i * 6 + 1]; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const q = p.d[(sy + b) * p.w + sx + a]; if (q >>> 24) out[(dy + b) * W + dx + a] = lut[q & 255][(q >> 8) & 7]; } }
  g.putImageData(id, 0, 0); s = { kind: K, c, f, n, used: ++tick, key }; cache.set(key, s); if (cache.size > 420) sweep(); return s;
}
let tick = 0; const sweep = () => { const L = [...cache.values()].sort((a, b) => a.used - b.used); for (const s of L.slice(0, 80)) cache.delete(s.key); };
/** The same sprite as one flat colour (hit flash, outline, shadow). Kept on the sprite. */
export function flat(s, color = '#ffffff') { const m = (s.flats ??= {}); if (m[color]) return m[color]; const c = makeCanvas(s.c.width, s.c.height), g = c.getContext('2d'); g.drawImage(s.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); return (m[color] = c); }
/** Lay frame i with its anchor on (x, y). img: another sheet of the same layout (flat()). */
export function draw(g, s, i, x, y, flip = false, img = s.c) {
  const f = s.f, o = i * 6, w = f[o + 2], h = f[o + 3]; x = Math.round(x); y = Math.round(y);
  if (flip) { g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(img, f[o], f[o + 1], w, h, f[o + 4], f[o + 5], w, h); g.restore(); } else g.drawImage(img, f[o], f[o + 1], w, h, x + f[o + 4], y + f[o + 5], w, h);
}
/** One frame cut out as its own canvas (icons, cards). */
export function cut(s, i) { const o = i * 6, m = (s.cuts ??= {}); if (m[i]) return m[i]; const c = makeCanvas(s.f[o + 2], s.f[o + 3]); c.getContext('2d').drawImage(s.c, -s.f[o], -s.f[o + 1]); return (m[i] = c); }
/** Only the line round frame i, one pixel wide. Drawn over smoke or glass it shows who is in there. */
export function rim(g, s, i, x, y, flip, color) {
  const m = (s.rims ??= new Map()), k = i + color; let c = m.get(k); if (!c) { const p = cut(s, i), o = makeCanvas(p.width + 2, p.height + 2).getContext('2d'); for (const [a, b] of [[0, 1], [2, 1], [1, 0], [1, 2]]) o.drawImage(p, a, b); o.globalCompositeOperation = 'source-in'; o.fillStyle = color; o.fillRect(0, 0, p.width + 2, p.height + 2); o.globalCompositeOperation = 'destination-out'; o.drawImage(p, 1, 1); if (m.size > 160) m.clear(); m.set(k, (c = o.canvas)); }
  const X = s.f[i * 6 + 4] - 1, Y = s.f[i * 6 + 5] - 1; x = Math.round(x); y = Math.round(y); if (flip) { g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(c, X, Y); g.restore(); } else g.drawImage(c, x + X, y + Y);
}
