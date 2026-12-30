// node tools/art/dressed.mjs <out.png> <tower,tower|class|all> [z=3] [dir=2]
// Towers as the game wears them, one row a tower: the four ranks bare | the last rank with each talent part alone (0n 0k 1n 1k 2n 2k) | rank 1 with all six
// and the second plinth | rank 4 with all six and the third plinth, seen from the front and with its head turned away. Painted fresh, nothing is baked.
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { NAMES } from './ramps.mjs';
import { board } from './png.mjs';
import { pool, trim } from './studio.mjs';
import { composeFrame, lutOf } from '../../src/art/hero.js';
import { CLASSES, TOWERS } from '../../src/data/arsenal.js';
const [, , out, want = 'all', z = '3', dir = '2'] = process.argv, D = {}, MOD = {}; for (const f of Object.values(JSON.parse(fs.readFileSync(new URL('packs.json', import.meta.url)))).flat().filter((q) => /^towers|\//.test(q))) { const url = pathToFileURL(path.resolve('tools/art', f)).href, d = (await import(url)).default; for (const k in d) { D[k] = d[k]; MOD[k] = url; } }
const ids = want.split(',').flatMap((w) => (w === 'all' ? Object.keys(TOWERS) : CLASSES[w] ? CLASSES[w].towers : [w])).filter((k) => D[k + '_base']), ALL = ['0n', '0k', '1n', '1k', '2n', '2k'], jobs = [], pic = (kind, v, view) => { const j = { mod: MOD[kind], kind, v, view: String(view), clip: 'idle', i: 0 }, k = jobs.findIndex((q) => q.kind === kind && q.v === v && q.view === j.view); return k >= 0 ? k : jobs.push(j) - 1; };
const rows = ids.map((id) => { const cls = TOWERS[id].cls, one = (v, parts, m, d = +dir) => { const pv = (K) => (K.variants === 4 ? v : K.variants === 2 ? v >> 1 : 0), L = (on, view) => [[`${id}_${on}`, v, 1, 0], ...(m && on === 'base' && D['mast_' + cls] ? [['mast_' + cls, m - 1, 2, 0]] : []), ...parts.map((p) => `${id}_p${p}`).filter((k) => D[k]?.info.on === on).map((k, i) => [k, pv(D[k]), 3 + i, 2])].map(([k, w, n, bias]) => ({ kind: k, i: pic(k, w, view), id: n, bias })); return { base: L('base', 'f'), head: D[id + '_head'] ? L('head', d) : null, piv: D[id + '_base'].info?.tiers?.[v].pivot }; }; return [one(0, [], 0), one(1, [], 0), one(2, [], 0), one(3, [], 0), ...ALL.map((p) => one(3, [p], 0)), one(0, ALL, 2), one(3, ALL, 3), one(3, ALL, 3, 10)]; });
const P = (await pool(jobs)).map(trim), pack = (t) => { const d = new Uint32Array(t.w * t.h); for (let i = 0; i < d.length; i++) if (t.A[i]) d[i] = ((255 << 24) | (t.Z[i] << 16) | (t.T[i] << 8) | t.R[i]) >>> 0; return d; }, X = P.map((t) => ({ w: t.w, h: t.h, ox: t.ox, oy: t.oy, x0: 0, y0: 0, W: t.w, d: pack(t) }));
const comp = (L, look) => composeFrame(L.map((l) => ({ ...X[l.i], lut: lutOf(NAMES, look, D[l.kind].look), bias: l.bias, id: l.id, soft: 1 }))), W = 84, H = 112, cells = [];
rows.flat().forEach((c) => { const look = D[c.base[0].kind].look, px = new Uint32Array(W * H), put = (p, dx, dy) => { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const q = p.px[y * p.w + x], a = x + p.ox + dx, b = y + p.oy + dy; if (q && a >= 0 && b >= 0 && a < W && b < H) px[b * W + a] = q; } }; put(comp(c.base, look), W >> 1, H - 24); if (c.head) put(comp(c.head, look), (W >> 1) + c.piv[0], H - 24 + c.piv[1]); cells.push({ w: W, h: H, px }); });
board(out, cells, { cols: 13, z: +z, pad: 2 }); const edge = [...new Set(P.map((t, i) => t.edge && jobs[i].kind).filter(Boolean))]; if (edge.length) console.log('TOUCHES THE EDGE OF ITS CELL:', edge.join(', ')); console.log(ids.join(', '), jobs.length, 'pictures');
