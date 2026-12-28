// node tools/art/look.mjs <module> <out.png> <kind[:variant],...|all> [clip+clip=walk] [frames=0,2,4] [z=3] [$slot=ramp,...]
// A quick look at a painter's work, rendered in parallel and trimmed tight: one row a kind, front views then back views (or its directions).
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { rgba } from './ramps.mjs';
import { board } from './png.mjs';
import { pool, viewsOf, trim, LOOK } from './studio.mjs';
const [, , mod, out, kinds, clip = 'walk', fr = '0,2,4', z = '3', skins = ''] = process.argv, url = pathToFileURL(path.resolve(mod)).href, D = (await import(url)).default, jobs = [], t0 = Date.now(), F = fr.split(',').map(Number), rows = [];
for (const kv of kinds === 'all' ? Object.keys(D) : kinds.split(',')) { const [kind, v] = kv.split(':'), d = D[kind]; if (!d) throw new Error('no kind ' + kind); const seen = new Set(), row = []; for (const cl of clip.split('+')) { const c = d.clips[cl] ? cl : Object.keys(d.clips)[0]; if (seen.has(c)) continue; seen.add(c); for (const view of viewsOf(d)) for (const i of F) { const j = { mod: url, kind, v: +v || 0, clip: c, i, view }; if (i < d.clips[c]) { row.push(jobs.length); jobs.push(j); } } } rows.push(row); }
const P = await pool(jobs), S = Object.fromEntries(skins.split(',').filter(Boolean).map((s) => s.split('='))), I = P.map((p, i) => { const t = trim(p); return { ...t, px: rgba(t, { ...LOOK, ...(D[jobs[i].kind].look || {}), ...S }) }; });
// lay rows out by width, wrapping at about 1500 / z
const W = Math.floor(1500 / +z), lines = [[]]; let x = 0; for (const r of rows) for (const k of r) { const w = I[k].w + 6; if (x + w > W) { lines.push([]); x = 0; } lines.at(-1).push(I[k]); x += w; }
const H = lines.map((l) => Math.max(...l.map((p) => p.h)) + 6), th = H.reduce((a, b) => a + b, 0), sheet = { w: W, h: th, px: new Uint32Array(W * th).fill(0xff5a3e40) }; let y = 0; lines.forEach((l, i) => { let X = 3; for (const p of l) { for (let b = 0; b < p.h; b++) for (let a = 0; a < p.w; a++) { const c = p.px[b * p.w + a]; if (c) sheet.px[(y + H[i] - 3 - p.h + b) * W + X + a] = c; } X += p.w + 6; } y += H[i]; });
board(out, [sheet], { cols: 1, z: +z, pad: 0 }); console.log(I.length, 'pictures,', ((Date.now() - t0) / 1000).toFixed(1), 's,', W * z, 'x', th * z);
