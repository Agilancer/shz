// The game's own lettering: a small 5x7 face for reading and a heavy display face cut from it for titles. Both are painted into canvases once per
// colour and cached, so text costs one drawImage a letter.
import { Img, C, makeCanvas, mix } from './px.js';
import { INK } from './palette.js';
const D = '0000000000|00005f0000|0007000700|147f147f14|242a7f2a12|2313086462|3649562050|0008070300|001c224100|0041221c00|2a1c7f1c2a|08083e0808|0080703000|0808080808|0000606000|2010080402|3e5149453e|00427f4000|7249494946|2141494d33|1814127f10|2745454539|3c4a494931|4121110907|3649494936|464949291e|0000140000|0040340000|0008142241|1414141414|0041221408|0201590906|3e415d594e|7c1211127c|7f49494936|3e41414122|7f4141413e|7f49494941|7f09090901|3e41415173|7f0808087f|00417f4100|2040413f01|7f08142241|7f40404040|7f021c027f|7f0408107f|3e4141413e|7f09090906|3e4151215e|7f09192946|2649494932|03017f0103|3f4040403f|1f2040201f|3f4038403f|6314081463|0304780403|6159494d43|007f414141|0204081020|004141417f|0402010204|4040404040|0003070800|2054547840|7f28444438|3844444428|384444287f|3854545418|00087e0902|18a4a49c78|7f08040478|00447d4000|2040403d00|7f10284400|00417f4000|7c04780478|7c08040478|3844444438|fc18242418|18242418fc|7c08040408|4854545424|04043f4424|3c4040207c|1c2040201c|3c4030403c|4428102844|4c9090907c|4464544c44|0008364100|0000770000|0041360800|0201020402'.split('|');
const GL = D.map((h, i) => { const c = [0, 2, 4, 6, 8].map((k) => parseInt(h.slice(k, k + 2), 16)); let a = 0, b = 4; if (i) { while (a < 4 && !c[a]) a++; while (b > a && !c[b]) b--; } else b = 2; return { cols: c.slice(a, b + 1), w: b - a + 1 }; });
const ODD = { '\u2019': 39, '\u2018': 39, '\u201c': 34, '\u201d': 34, '\u2013': 45, '\u2014': 45, '\u00d7': 120, '\u00a0': 32 }, code = (ch) => (ODD[ch] || ch.charCodeAt(0)) - 32;                // curly quotes and dashes have no letters of their own
const glyph = (ch) => GL[code(ch)] || GL[31];
export const LINE = 10;
export const textW = (s, sc = 1) => { let w = 0; for (const ch of String(s)) w += glyph(ch).w + 1; return Math.max(0, w - 1) * sc; };

const atlases = new Map();
function atlas(color) {
  let a = atlases.get(color); if (a) return a;
  const img = new Img(GL.length * 6, 9), c = C(color); GL.forEach((g, i) => g.cols.forEach((b, x) => { for (let y = 0; y < 8; y++) if (b >> y & 1) img.px(i * 6 + x, y, c); }));
  a = img.canvas(); atlases.set(color, a); return a;
}
/** Words already written once, each with its edge, on sheets of their own size: a number over a head is drawn for half a second, letter by letter that would be thirty pictures a frame. */
const words = new Map(), KEEP = 700; let tick = 0;
function word(s, color, edge, shadow) {
  const key = color + (edge || '') + '/' + (shadow || '') + s; let q = words.get(key); if (q) { q.used = ++tick; return q.c; }
  const c = makeCanvas(textW(s) + 3, 11), g = c.getContext('2d'), put = (at, X, Y) => { for (const ch of s) { const i = code(ch), n = GL[i] ? i : 31, gl = GL[n]; if (n) g.drawImage(at, n * 6, 0, gl.w, 8, X, Y, gl.w, 8); X += gl.w + 1; } };
  if (edge) { const a = atlas(edge); for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1]]) put(a, 1 + dx, 1 + dy); } else if (shadow) put(atlas(shadow), 2, 2); put(atlas(color), 1, 1);
  words.set(key, { c, used: ++tick }); if (words.size > KEEP) for (const [k] of [...words].sort((a, b) => a[1].used - b[1].used).slice(0, KEEP >> 2)) words.delete(k); return c;
}
/** Draw text at whole pixels. o: color, align (0 left, .5 middle, 1 right), shadow (colour or false), scale. Returns its width. */
export function text(g, s, x, y, o = {}) {
  s = String(s); const sc = o.scale || 1, w = textW(s, sc); if (!w) return 0; const c = word(s, o.color || '#f4ecff', o.outline, o.shadow === false ? '' : o.shadow || '#1b0f2e'); x = Math.round(x - w * (o.align || 0)); y = Math.round(y);
  g.drawImage(c, 0, 0, c.width, c.height, x - sc, y - sc, c.width * sc, c.height * sc); return w;
}
export function wrap(s, w, sc = 1) {
  const out = []; for (const para of String(s).split('\n')) { let line = ''; for (const word of para.split(' ')) { const t = line ? line + ' ' + word : word; if (textW(t, sc) > w && line) { out.push(line); line = word; } else line = t; } out.push(line); } return out;
}
export function para(g, s, x, y, w, o = {}) { const L = wrap(s, w, o.scale), lh = (o.lh || LINE) * (o.scale || 1); L.slice(0, o.max || 99).forEach((l, i) => text(g, l, x + w * (o.align || 0), y + i * lh, o)); return Math.min(L.length, o.max || 99) * lh; }

const big = new Map();
/** The display face: the small face doubled the EPX way, thickened, banded with a ramp from top to foot, inked and dropped. Cached as a canvas. */
export function title(s, R, o = {}) {
  const key = s + '|' + R.join() + '|' + (o.size || 2) + (o.drip ? 'd' : '') + (o.ink || ''); let c = big.get(key); if (c) return c;
  let im = new Img(textW(s) + 4 + s.length, 11), x = 1; for (const ch of s) { const gl = glyph(ch); gl.cols.forEach((b, i) => { for (let y = 0; y < 8; y++) if (b >> y & 1) { im.px(x + i, y + 1, 1); im.px(x + i + 1, y + 1, 1); } }); x += gl.w + 2; }
  for (let k = 1; k < (o.size || 2); k *= 2) im = im.epx();
  const pad = 3 + (o.drip ? 10 : 0), out = new Img(im.w + 6, im.h + pad + 3), top = (o.size || 2) * 1, hgt = (o.size || 2) * 8;
  for (let y = 0; y < im.h; y++) for (let q = 0; q < im.w; q++) if (im.d[y * im.w + q]) { const v = (y - top) / hgt, n = R.length; let i = n - 1 - Math.floor(v * (n - 1.2)); if (!im.get(q, y - 1)) i = n - 1; if (!im.get(q, y + 1)) i = Math.max(0, i - 1); out.px(q + 2, y + 2, R[Math.max(0, Math.min(n - 1, i))]); }
  if (o.drip) for (let q = 0; q < im.w; q++) { let b = -1; for (let y = im.h - 1; y > im.h * 0.6; y--) if (im.d[y * im.w + q]) { b = y; break; } const h = ((q * 7919 + s.length * 131) % 17); if (b > 0 && h < 3) { const l = 3 + ((q * 31) % 8); for (let y = 1; y <= l; y++) { out.px(q + 2, b + 2 + y, R[y === l ? n2(R) : 1]); if (y < l * 0.6) out.px(q + 3, b + 2 + y, R[0]); } } }
  const ink = o.ink ? C(o.ink) : INK; out.ink(ink, 0.05); const sh = new Img(out.w + 2, out.h + 2); for (let y = 0; y < out.h; y++) for (let q = 0; q < out.w; q++) if (out.d[y * out.w + q]) { sh.px(q + 1, y + 2, ink); sh.px(q, y + 1, ink); }
  sh.blit(out, 0, 0); c = sh.canvas(); big.set(key, c); return c;
}
const n2 = (R) => Math.min(2, R.length - 1);
export function drawTitle(g, s, R, x, y, o = {}) { const c = title(s, R, o); g.drawImage(c, Math.round(x - c.width * (o.align || 0)), Math.round(y)); return c.width; }
export { makeCanvas, mix };
