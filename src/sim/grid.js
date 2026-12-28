// The square grid: what each tile is, which block stands on it, and the flow field that leads every one of the dead to the stockpile.
// Pure data and arithmetic: the same file runs in the browser, on the host and in the tests.
import { TILE } from '../data/arsenal.js';
export const BUILD = 0, NOBUILD = 1, PIT = 2, WALL = 3, LOW = 4;
const CODE = { '.': BUILD, ':': NOBUILD, '~': PIT, '#': WALL, o: LOW }, BIG = 1e9;
const D8 = [[1, 0, 10], [0, 1, 10], [-1, 0, 10], [0, -1, 10], [1, 1, 14], [-1, 1, 14], [-1, -1, 14], [1, -1, 14]];
export class Grid {
  constructor(map, stash) {
    this.w = map.w; this.h = map.h; this.n = map.w * map.h; this.c = new Uint8Array(this.n); map.cells.forEach((r, y) => [...r].forEach((ch, x) => { this.c[y * this.w + x] = CODE[ch]; }));
    this.b = new Int32Array(this.n); this.t = new Int32Array(this.n);          // block piece id and tower id on each tile (0: none)
    this.stash = stash; this.goal = [];
    if (stash) { for (let y = -1; y < 3; y++) for (let x = -1; x < 3; x++) { const i = this.i(stash.x + x, stash.y + y); if (this.c[i] === BUILD) this.c[i] = NOBUILD; } for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const i = this.i(stash.x + x, stash.y + y); this.c[i] = NOBUILD; this.goal.push(i); } }
    this.dist = new Int32Array(this.n); this.climb = new Int32Array(this.n); this.fx = new Float32Array(this.n); this.fy = new Float32Array(this.n); this.cx = new Float32Array(this.n); this.cy = new Float32Array(this.n); this.ver = 0; this.refresh();
  }
  i(x, y) { return y * this.w + x; }
  in(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  at(px, py) { const x = Math.floor(px / TILE), y = Math.floor(py / TILE); return this.in(x, y) ? y * this.w + x : -1; }
  /** Can the dead walk here? */
  walk(i) { return i >= 0 && this.c[i] < PIT && !this.b[i]; }
  solid(x, y, climb) { if (!this.in(x, y)) return true; const i = y * this.w + x; return this.c[i] >= PIT || (!climb && this.b[i] > 0); }
  buildable(x, y) { return this.in(x, y) && this.c[y * this.w + x] === BUILD && !this.b[y * this.w + x]; }
  /** Costs from the stockpile outward; `extra`: tiles to treat as filled, for trying a piece out. */
  flood(out, climb = false, extra = null) {
    out.fill(BIG); const w = this.w, B = Array.from({ length: 64 }, () => []); let n = 0, cur = 0; for (const g of this.goal) { out[g] = 0; B[0].push(g); n++; }
    while (n > 0) {
      const L = B[cur & 63]; if (!L.length) { cur++; continue; } const i = L.pop(); n--; if (out[i] !== cur) continue; const x = i % w, y = (i / w) | 0;
      for (const [dx, dy, c] of D8) {
        const X = x + dx, Y = y + dy; if (!this.in(X, Y)) continue; const j = Y * w + X; if (this.c[j] >= PIT || (!climb && (this.b[j] || (extra && extra.has(j))))) continue;
        if (dx && dy) { const a = y * w + X, b = Y * w + x; if (this.c[a] >= PIT || this.c[b] >= PIT || (!climb && (this.b[a] || this.b[b] || (extra && (extra.has(a) || extra.has(b)))))) continue; }
        const v = cur + c + (climb && this.b[j] ? 8 : 0); if (v < out[j]) { out[j] = v; B[v & 63].push(j); n++; }
      }
    } return out;
  }
  aim(dist, fx, fy) {
    const w = this.w; for (let i = 0; i < this.n; i++) { fx[i] = fy[i] = 0; const d = dist[i]; if (d >= BIG || d === 0) continue; const x = i % w, y = (i / w) | 0; let best = d, bx = 0, by = 0; for (const [dx, dy] of D8) { const X = x + dx, Y = y + dy; if (!this.in(X, Y)) continue; const v = dist[Y * w + X]; if (v >= BIG) continue; if (dx && dy && (dist[y * w + X] >= BIG || dist[Y * w + x] >= BIG)) continue; if (v < best) { best = v; bx = dx; by = dy; } } const l = Math.hypot(bx, by) || 1; fx[i] = bx / l; fy[i] = by / l; }
  }
  refresh() { this.flood(this.dist); this.aim(this.dist, this.fx, this.fy); this.flood(this.climb, true); this.aim(this.climb, this.cx, this.cy); this.ver++; }
  /** Would these tiles, filled, still leave a way for everyone in `from` (tile numbers)? */
  open(cells, from) { const s = new Set(cells); this.scratch ??= new Int32Array(this.n); this.flood(this.scratch, false, s); return from.every((i) => i < 0 || this.scratch[i] < BIG); }
  reach(i) { return i >= 0 && this.dist[i] < BIG; }
  /** The way from a tile to the stockpile, as tile numbers. */
  path(i, dist = this.dist) { const out = [i], w = this.w; for (let k = 0; k < 600 && dist[i] > 0 && dist[i] < BIG; k++) { const x = i % w, y = (i / w) | 0; let best = dist[i], q = -1; for (const [dx, dy] of D8) { const X = x + dx, Y = y + dy; if (!this.in(X, Y)) continue; const j = Y * w + X; if (dx && dy && (dist[y * w + X] >= BIG || dist[Y * w + x] >= BIG)) continue; if (dist[j] < best) { best = dist[j]; q = j; } } if (q < 0) break; out.push((i = q)); } return out; }
  /** Does a straight shot pass? Only walls stop shots. */
  los(x0, y0, x1, y1) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 10); for (let k = 1; k < n; k++) { const i = this.at(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n); if (i < 0 || this.c[i] === WALL) return false; } return true; }
  /** Push a circle out of everything it may not enter. pass(i): may it stand on tile i? Returns true if it touched something. */
  push(o, r, pass) {
    const x0 = Math.floor((o.x - r) / TILE), x1 = Math.floor((o.x + r) / TILE), y0 = Math.floor((o.y - r) / TILE), y1 = Math.floor((o.y + r) / TILE); let hit = false;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (this.in(x, y) && pass(y * this.w + x)) continue; const qx = Math.max(x * TILE, Math.min(o.x, (x + 1) * TILE)), qy = Math.max(y * TILE, Math.min(o.y, (y + 1) * TILE)), dx = o.x - qx, dy = o.y - qy, d = Math.hypot(dx, dy); if (d >= r) continue; hit = true; if (d > 0.01) { o.x = qx + (dx / d) * r; o.y = qy + (dy / d) * r; } else { const L = o.x - x * TILE, R = (x + 1) * TILE - o.x, T = o.y - y * TILE, B = (y + 1) * TILE - o.y, m = Math.min(L, R, T, B); if (m === L) o.x = x * TILE - r; else if (m === R) o.x = (x + 1) * TILE + r; else if (m === T) o.y = y * TILE - r; else o.y = (y + 1) * TILE + r; } }
    return hit;
  }
}
/** Buckets for finding who is near. Rebuilt every tick. */
export class Near {
  constructor(size = 64) { this.s = size; this.m = new Map(); this.big = 0; }
  fill(list) { this.m.clear(); this.big = 0; for (const o of list) { if (o.dead) continue; const k = (Math.floor(o.y / this.s) << 12) + Math.floor(o.x / this.s); let L = this.m.get(k); if (!L) this.m.set(k, (L = [])); L.push(o); if (o.r > this.big) this.big = o.r; } }
  /** Everyone whose body touches the circle. */
  each(x, y, r, fn) { const s = this.s, q = r + this.big, x0 = Math.floor((x - q) / s), x1 = Math.floor((x + q) / s), y0 = Math.floor((y - q) / s), y1 = Math.floor((y + q) / s); for (let b = y0; b <= y1; b++) for (let a = x0; a <= x1; a++) { const L = this.m.get((b << 12) + a); if (L) for (const o of L) if (!o.dead) { const d = (o.x - x) * (o.x - x) + (o.y - y) * (o.y - y), R = r + o.r; if (d <= R * R && fn(o, d) === false) return; } } }
  list(x, y, r) { const out = []; this.each(x, y, r, (o) => { out.push(o); }); return out; }
}
