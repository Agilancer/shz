// A player that plays by itself: used by the balance tests and by the demo behind the title screen. It builds a maze, buys towers, and keeps its distance.
import { TILE, CLASSES, TOWERS } from '../data/arsenal.js';
import { trainCost } from './players.js';
export class Bot {
  constructor(i, o = {}) { this.i = i; this.t = 0; this.skill = o.skill ?? 1; this.fav = o.fav || null; this.a = i * 1.7; }
  /** Called every tick; returns this player's stick and buttons. */
  think(w, dt) {
    const p = w.players[this.i], I = { mx: 0, my: 0 }; this.t -= dt; if (this.t <= 0) { this.t = w.phase === 'build' ? 0.25 : 0.5; this.build(w, p); }
    const f = w.closest(p.x, p.y, 120), s = w.stash; this.a += dt * 0.35; let gx = s.px + Math.cos(this.a) * 76, gy = s.py + Math.sin(this.a) * 60; if (p.hp < p.max * 0.35) { gx = s.px; gy = s.py + 50; } let dx = gx - p.x, dy = gy - p.y; if (f) { const d = Math.hypot(f.x - p.x, f.y - p.y) || 1; if (d < 74 + f.r) { dx += ((p.x - f.x) / d) * 190; dy += ((p.y - f.y) / d) * 190; } } const l = Math.hypot(dx, dy); if (l > 14) { I.mx = dx / l; I.my = dy / l; }
    if (w.near.list(p.x, p.y, 200).length > 5) I.skill = 1; if (p.ult >= 1 && w.foes.length > 14) I.ult = 1; let g = 0; for (let q = 3; q > 0; q--) if (p.ammo[q] > 0 && (w.foes.length > [0, 5, 10, 18][q] || w.plan?.boss)) { g = q; break; } if (w.tick % 60 === 0) I.gun = g; if (w.shakeM >= 1 && w.foes.length > 10 && !w.shaking) w.act(this.i, { c: 'shake' }); if (w.shaking) { const k = w.shaking, n = Math.round(k.t / k.beat); if (n >= 0 && n < k.n && Math.abs(k.t - n * k.beat) < 0.05 && this.last !== n) { this.last = n; w.act(this.i, { c: 'mv', m: k.seq[n] }); } } else this.last = -1; return I;
  }
  build(w, p) {
    const G = w.grid, D = p.deck; if (D.hand.length && w.phase === 'build') {
      const spawns = w.map.spawns.map((s) => G.i(s.x, s.y)), now = spawns.reduce((a, i) => a + G.dist[i], 0); let best = null, bs = -1; const tiles = []; for (const s of spawns) { const P = G.path(s); for (const i of P.slice(Math.max(0, P.length - 20), P.length - 3)) tiles.push(i); } const card = D.hand[0];
      for (let k = 0; k < 26 * this.skill; k++) { const i = w.R.pick(tiles), x = (i % G.w) + w.R.int(-2, 1), y = ((i / G.w) | 0) + w.R.int(-2, 1), r = w.R.int(0, 3), T = w.test(card.s, r, x, y); if (!T.ok) continue; let v = 0; for (const q of spawns) v += G.scratch[q]; let adj = 0; for (const [a, b] of T.cells) for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (G.in(a + c, b + d) && G.b[G.i(a + c, b + d)]) adj++; const lap = T.cells.filter((q) => q[3]).length; adj -= lap * 4; const s = v - now + adj * 3 + w.R.f() * 4 - Math.hypot(x - w.stash.x, y - w.stash.y) * 0.8; if (s > bs) { bs = s; best = { c: 'place', x, y, r }; } } if (best) { w.act(this.i, best); return; } if (!this.sw && D.hand.length > 1) { this.sw = 1; w.act(this.i, { c: 'swap' }); } else { this.sw = 0; }
    }
    const kinds = this.fav || CLASSES[p.cls].towers, mine = w.towers.filter((t) => t.own === this.i); const afford = kinds.filter((k) => w.towerCost(p, k) <= p.cash), counts = {}; for (const t of mine) counts[t.k] = (counts[t.k] || 0) + 1;
    const up = mine.filter((t) => w.upgradeCost(p, t) <= p.cash).sort((a, b) => w.upgradeCost(p, a) / TOWERS[a.k].cost - w.upgradeCost(p, b) / TOWERS[b.k].cost)[0]; const wantNew = mine.length < 5 + w.wave * 0.45 && afford.length;
    if (p.gl < w.wave / 5 && trainCost(p) < p.cash * 0.4) { w.act(this.i, { c: 'train' }); return; } if (w.stash.hp < w.stash.max * 0.5 && p.cash > w.repairCost() * 1.5) { w.act(this.i, { c: 'repair' }); return; }
    if (wantNew) { const k = afford.sort((a, b) => (counts[a] || 0) - (counts[b] || 0) || TOWERS[b].cost - TOWERS[a].cost)[0], R = Math.min(TOWERS[k].range, 160); let best = null, bs = 0; const path = new Map(); for (const s of w.map.spawns) for (const i of G.path(G.i(s.x, s.y))) path.set(i, (path.get(i) || 0) + 1); for (const b of w.blocks) for (const [x, y] of b.cells) { if (G.t[G.i(x, y)]) continue; let v = w.crits.some((c) => c.x === x && c.y === y) ? 12 : 0; for (const [i, n] of path) { const d = Math.hypot((i % G.w) - x, ((i / G.w) | 0) - y) * TILE; if (d < R) v += Math.sqrt(n); } if (v > bs) { bs = v; best = [x, y]; } } if (best && bs > 5) { w.act(this.i, { c: 'tower', k, x: best[0], y: best[1] }); return; } }
    if (up) { w.act(this.i, { c: 'up', id: up.id }); return; } if (w.phase === 'build' && !p.ready && (!D.hand.length || this.tries++ > 12)) { this.tries = 0; w.act(this.i, { c: 'ready' }); }
  } tries = 0;
}
