// node tools/bake.mjs [pack ...] : paints every sprite and packs it into assets/<pack>.png + assets/<pack>.json (all packs if none is named).
// The PNG is not a picture to look at: red is the ramp, green the step, blue the depth. src/art/atlas.js turns it into colour in the browser.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { NAMES } from './art/ramps.mjs';
import { save } from './art/png.mjs';
import { pool, viewsOf, trim } from './art/studio.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), PACKS = JSON.parse(fs.readFileSync(path.join(root, 'tools/art/packs.json'), 'utf8')), want = process.argv.slice(2).filter((a) => a[0] !== '-');
for (const n of want) if (!PACKS[n]) throw new Error(`no pack "${n}"; there are: ${Object.keys(PACKS).join(', ')}`);
const names = (want.length ? want : Object.keys(PACKS)).filter((n) => PACKS[n].every((f) => fs.existsSync(path.join(root, 'tools/art', f)) || !console.log(`skipping ${n}: ${f} is not painted yet`)));
const jobs = [], meta = {}, t0 = Date.now();
for (const pack of names) { meta[pack] = {}; for (const f of PACKS[pack]) { const mod = pathToFileURL(path.join(root, 'tools/art', f)).href, D = (await import(mod)).default; for (const [kind, d] of Object.entries(D)) { const views = viewsOf(d), V = d.variants || 1, m = (meta[pack][kind] = { clips: {}, views, dirs: d.dirs || 0, variants: V, n: 0, look: d.look || {}, info: d.info || undefined, frames: [] }); for (const [c, n] of Object.entries(d.clips)) { m.clips[c] = [m.n, n]; m.n += n; } for (let v = 0; v < V; v++) for (const view of views) for (const [c, n] of Object.entries(d.clips)) for (let i = 0; i < n; i++) { jobs.push({ mod, kind, v, view, clip: c, i, pack }); } } } }
let done = 0; const pics = await pool(jobs, () => { if (++done % 400 === 0) console.log(`${done} / ${jobs.length}  ${((Date.now() - t0) / 1000).toFixed(0)} s`); });
fs.mkdirSync(path.join(root, 'assets'), { recursive: true }); let clipped = new Set();
for (const pack of names) {
  const L = []; jobs.forEach((j, i) => { if (j.pack !== pack) return; const t = trim(pics[i]); if (t.edge) clipped.add(`${j.kind} ${j.clip} ${j.view}`); const key = `${t.w}x${t.h}:` + Buffer.from(t.R).toString('latin1') + Buffer.from(t.T).toString('latin1'); L.push({ j, t, key }); });
  const uniq = new Map(); for (const l of L) if (!uniq.has(l.key)) uniq.set(l.key, l); const U = [...uniq.values()].sort((a, b) => b.t.h - a.t.h || b.t.w - a.t.w), area = U.reduce((s, l) => s + (l.t.w + 1) * (l.t.h + 1), 0), W = Math.min(4096, Math.max(256, Math.max(...U.map((l) => l.t.w)) + 1, Math.ceil(Math.sqrt(area * 1.04) / 64) * 64)); let x = 0, y = 0, rh = 0;
  for (const l of U) { if (x + l.t.w > W) { x = 0; y += rh + 1; rh = 0; } l.x = x; l.y = y; x += l.t.w + 1; rh = Math.max(rh, l.t.h); } const H = y + rh, px = new Uint32Array(W * H);
  for (const l of U) for (let b = 0; b < l.t.h; b++) for (let a = 0; a < l.t.w; a++) { const k = b * l.t.w + a; if (l.t.A[k]) px[(l.y + b) * W + l.x + a] = ((255 << 24) | (l.t.Z[k] << 16) | (l.t.T[k] << 8) | l.t.R[k]) >>> 0; }
  for (const l of L) { const u = uniq.get(l.key); meta[pack][l.j.kind].frames.push([u.x, u.y, l.t.w, l.t.h, l.t.ox, l.t.oy]); }
  for (const m of Object.values(meta[pack])) m.frames = m.frames.flat();
  save(path.join(root, `assets/${pack}.png`), W, H, px); fs.writeFileSync(path.join(root, `assets/${pack}.json`), JSON.stringify({ ramps: NAMES, w: W, h: H, kinds: meta[pack] })); console.log(`${pack}: ${L.length} frames, ${W}x${H}, ${(fs.statSync(path.join(root, `assets/${pack}.png`)).size / 1024).toFixed(0)} KB`);
}
if (clipped.size) console.log('TOUCHES THE EDGE OF ITS CELL (make w/h bigger):', [...clipped].slice(0, 30).join(', ')); console.log(`${jobs.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
