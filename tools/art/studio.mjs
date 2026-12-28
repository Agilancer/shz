// The studio: turns a painter's kinds into pictures, on every core at once. Used by look.mjs (to see work) and bake.mjs (to ship it).
// A kind: { w, h, ox, oy, k, pitch, clips: { name: frames }, variants, views, yaw, dirs, pal, look, flat, paint(c, a) }
//   views  default ['f', 'b']: seen from the front three-quarter and from behind; left is the mirror of right.   dirs: n turns it through a full circle instead (view '0' faces right, then clockwise as seen on screen)
//   flat   true: paint gets a flat picture (flat.mjs) instead of the clay modeller, and views default to ['f']
//   a      { clip, i, n, t: i / n, ph: that in radians, view, back, dir, v: variant }
import { FLIP } from '../../src/art/vmark.js';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import os from 'node:os';
import { clay } from './clay.mjs';
import { Flat } from './flat.mjs';
export const VIEWS = { f: 50, b: -48, s: 0 };
export const LOOK = { $skin: 'rot', $hair: 'hairInk', $a: 'denim', $b: 'olive', $eye: 'fire', $c: 'crimson', $d: 'tan', $glow: 'cyan' };
export const viewsOf = (D) => D.dirs ? Array.from({ length: D.dirs }, (_, i) => String(i)) : D.views || (D.flat ? ['f'] : ['f', 'b']);
/** Views 'l' and 'm' are front and back again for the game to flip: the same figure with its marks written backwards (see vmark.js). */
const TURNED = { l: 'f', m: 'b' };
export function render(D, j) { FLIP.on = !!TURNED[j.view]; try { return paint(D, FLIP.on ? { ...j, view: TURNED[j.view] } : j); } finally { FLIP.on = false; } }
function paint(D, j) {
  const n = D.clips[j.clip] || 1, dir = D.dirs ? +j.view : 0, a = { clip: j.clip, i: j.i, n, t: j.i / n, ph: (j.i / n) * Math.PI * 2, view: j.view, back: j.view === 'b', dir, v: j.v || 0 }; if (D.flat) { const p = new Flat(D.w, D.h, D.ox ?? 0, D.oy ?? 0); D.paint(p, a); return p; }
  const c = clay({ w: D.w, h: D.h, ox: D.ox, oy: D.oy, k: D.k, yaw: D.dirs ? (dir / D.dirs) * 360 : D.yaw?.[j.view] ?? VIEWS[j.view], pitch: D.pitch ?? 16, ss: D.ss, gap: D.gap, ink: D.ink }); D.paint(c, a); return c.render();
}
export function trim(p) { let x0 = p.w, y0 = p.h, x1 = -1, y1 = -1; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.A[y * p.w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < 0) return { w: 1, h: 1, ox: 0, oy: 0, R: new Uint8Array(1), T: new Uint8Array(1), A: new Uint8Array(1), Z: new Uint8Array(1), edge: false }; const w = x1 - x0 + 1, h = y1 - y0 + 1, o = { w, h, ox: x0 - p.ox, oy: y0 - p.oy, R: new Uint8Array(w * h), T: new Uint8Array(w * h), A: new Uint8Array(w * h), Z: new Uint8Array(w * h), edge: !p.flat && (x0 === 0 || y0 === 0 || x1 === p.w - 1 || y1 === p.h - 1) }; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = y * w + x, b = (y + y0) * p.w + x + x0; o.R[a] = p.R[b]; o.T[a] = p.T[b]; o.A[a] = p.A[b]; if (p.Z) o.Z[a] = p.Z[b]; } return o; }
export async function pool(jobs, each) {
  const N = Math.max(1, Math.min(jobs.length, +process.env.SHZ_CORES || os.cpus().length - 2)); let next = 0; const out = [], url = new URL(import.meta.url);
  await Promise.all(Array.from({ length: N }, () => new Promise((ok, no) => { const w = new Worker(url, { workerData: 'studio' }), go = () => { if (next >= jobs.length) { w.terminate(); ok(); return; } const k = next++; w.postMessage({ k, job: jobs[k] }); }; w.on('message', (m) => { if (m.err) { no(new Error(JSON.stringify(jobs[m.k]) + '\n' + m.err)); return; } out[m.k] = m.pic; each?.(m.k); go(); }); w.on('error', no); go(); }))); return out;
}
if (!isMainThread && workerData === 'studio') { const M = {}; parentPort.on('message', async ({ k, job }) => { try { const D = (M[job.mod] ??= (await import(job.mod)).default)[job.kind], p = render(D, job); parentPort.postMessage({ k, pic: { w: p.w, h: p.h, ox: p.ox, oy: p.oy, R: p.R, T: p.T, A: p.A, Z: p.dep ? depth8(p) : undefined, flat: !!D.flat } }); } catch (e) { parentPort.postMessage({ k, err: e.stack }); } }); }
/** Depth in one byte, half a pixel a step, 128 at the anchor: lets the game lay worn things over a body in the right order. */
const depth8 = (p) => { const Z = new Uint8Array(p.w * p.h); for (let i = 0; i < Z.length; i++) Z[i] = p.dep[i] < -1e8 ? 0 : Math.max(1, Math.min(255, Math.round(p.dep[i] * 2 + 128))); return Z; };
