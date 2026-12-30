// What a tower does now and then on top of its own work: the tricks it learns at its ranks (data/ranks.js). And the few things that outlast the moment
// they were done in: noodles that tie bodies together, fuses that burn down, and whoever is being pulled back along the way they came.
import { TAU } from '../core/util.js';
import { ev, hurt, apply, after, shoot, lob } from './combat.js';
import { pick } from './towers.js';
const near = (w, t, r) => w.near.list(t.px, t.py, r);
/** Each trick: (w, t, q, f) with q the lines from ranks.js and f somebody in reach. */
const DO = {
  /** Shots all round. */
  ring(w, t, q) { const v = q.v || 300, R = t.range * (q.r || 1); for (let i = 0; i < q.c; i++) shoot(w, { k: q.k, x: t.px, y: t.py - 12, sx: t.px, sy: t.py, a: (i / q.c) * TAU + (w.time % 1), v, dmg: t.dmg * q.f, p: t.own, tw: t, el: q.el, pierce: q.pierce || 0, life: R / v, w: q.w || 5 }); ev(w, 'nova', t.px, t.py, 30, 'small'); },
  /** More shells, each a step farther up the way they come. */
  walk(w, t, q, f) { for (let i = 0; i < q.c; i++) { const to = w.backAlong(f, 40 * (i + 1)); if (to) lob(w, { k: t.D.shot, x: t.px, y: t.py - 18, tx: to[0], ty: to[1], T: 0.8 + i * 0.22, dmg: t.dmg * q.f, r: q.splash * t.area, p: t.own, tw: t, el: 'fire', knock: 30 }); } },
  /** Something extra, thrown at somebody. */
  spit(w, t, q, f) { const n = q.c || 1, a0 = Math.atan2(f.y - t.py, f.x - t.px); for (let i = 0; i < n; i++) { const a = a0 + (n > 1 ? (i / (n - 1) - 0.5) * (q.fan || 0.5) : 0); shoot(w, { k: q.k, x: t.px + Math.cos(a) * 12, y: t.py - 12 + Math.sin(a) * 10, sx: t.px, sy: t.py, a, v: q.v, dmg: t.dmg * q.f, p: t.own, tw: t, el: q.el, pierce: q.pierce || 0, hop: q.hop || 0, home: q.home || 0, r: (q.splash || 0) * t.area, trail: q.trail || 0, w: q.w || 6, life: (t.range * (q.r || 1) * 1.15) / q.v, spin: 1 }); } },
  /** Everybody near, at once. */
  nova(w, t, q) { const R = t.range * (q.r || 1); ev(w, 'nova', t.px, t.py, Math.round(R), q.look || q.el || 'fire'); for (const g of near(w, t, R)) { hurt(w, g, t.dmg * q.f, { p: t.own, t, el: q.el === 'phys' ? '' : q.el, x: t.px, y: t.py, knock: q.knock || 0 }); if (!g.dead) { if (q.el) apply(w, g, q.el, t.dmg * q.f * 0.5, t.S, { p: t.own, t }); after(w, { p: t.own, kind: 'splash' }, g, t.dmg, t.S, t); } } },
  /** Something for the wounds of whoever is nearest. */
  supply(w, t) { w.drops.push({ id: w.uid(), k: 'heart', v: 1, x: t.px, y: t.py + 18, t: 25, vz: 150, z: 20, pull: true }); },
  /** The towers round it (or it alone) work at double speed. */
  hurry(w, t, q) { for (const o of q.self ? [t] : w.towers) if (o === t || Math.hypot(o.px - t.px, o.py - t.py) <= t.range) { o.hurT = q.t; ev(w, 'hurry', o.id, q.t); } },
  /** Lightning out of the sky. */
  sky(w, t, q) { const L = near(w, t, t.range * (q.r || 1)); for (let i = 0; i < q.c && L.length; i++) { const g = L.splice(w.R.int(0, L.length - 1), 1)[0]; ev(w, 'bolt', Math.round(g.x), Math.round(g.y)); hurt(w, g, t.dmg * q.f, { p: t.own, t, el: 'shock' }); if (!g.dead) apply(w, g, 'shock', t.dmg * q.f, t.S, { p: t.own, t }); } },
  /** Everybody stands still. */
  zero(w, t, q) { ev(w, 'nova', t.px, t.py, Math.round(t.range), 'ice'); for (const g of near(w, t, t.range)) if (!g.noChill && !(g.fury > 0.4)) { g.frozen = Math.max(g.frozen, q.t * (g.boss ? 0.3 : 1)); g.chill = 0; g.frozeBy = { p: t.own, t }; } },
  /** A heap of things thrown at a crowd. */
  bomb(w, t, q) { const f = w.crowd(t.px, t.py, t.range * (q.r || 1), 60); if (f) for (let i = 0; i < q.c; i++) { const s = i ? 46 : 0; lob(w, { k: q.k, x: t.px, y: t.py - 20, tx: f.x + f.vx * 0.6 + w.R.range(-s, s), ty: f.y + f.vy * 0.6 + w.R.range(-s, s), T: 0.7 + i * 0.03, dmg: t.dmg * q.f, r: q.splash * t.area, p: t.own, tw: t, el: q.el || 'phys', knock: 70, pic: q.c > 3 ? 'pop' : '', small: q.c > 3 }); } },
  cloud(w, t, q, f) { w.zones.push({ id: w.uid(), k: 'cloud', x: f.x, y: f.y, r: q.r * t.area, t: q.t, dmg: t.dmg * q.f, el: 'poison', p: t.own, tw: t, tick: 0.1 }); },
  /** The whole flock comes down. */
  flock(w, t, q) { const L = near(w, t, t.range * (q.r || 1)).slice(0, q.c); ev(w, 'flock', t.id, L.map((g) => [Math.round(g.x), Math.round(g.y - g.r)])); for (const g of L) { hurt(w, g, t.dmg * q.f, { p: t.own, t }); if (!g.dead) after(w, { p: t.own }, g, t.dmg, t.S, t); } },
  puddle(w, t, q, f) { w.zones.push({ id: w.uid(), k: 'fire', x: f.x + f.vx * 0.3, y: f.y + f.vy * 0.3, r: q.r * t.area, t: q.t, dmg: t.dmg * q.f, el: q.el, p: t.own, tw: t, tick: 0.1 }); },
  /** One great beam through all of them. */
  beam(w, t, q, f) { const a = Math.atan2(f.y - t.py, f.x - t.px), len = w.rayLen(t.px, t.py, a, t.range * 1.5); ev(w, 'beam', t.px, t.py, +a.toFixed(3), Math.round(len), 'show'); w.inLine(t.px, t.py, a, len, 16, (g) => { hurt(w, g, t.dmg * q.f, { p: t.own, t, el: 'shock', x: t.px, y: t.py }); if (!g.dead) after(w, { p: t.own }, g, t.dmg, t.S, t); }); },
};
const IDLE = { supply: 1, hurry: 1 };                                             // these need nobody in reach, only a fight going on
export function stepTricks(w, t, dt) {
  const L = t.sp; for (let i = 0; i < L.length; i++) {
    const q = L[i], c = ((t.trk ??= {})[q.do + i] ??= { t: q.s ? q.s * 0.5 : 0, s: t.shots || 0 }); if (q.n) { if ((t.shots || 0) === c.s) continue; c.s = t.shots; if (c.s % q.n) continue; } else if ((c.t -= dt) > 0) continue;
    const R = t.range * (q.do === 'cloud' || q.do === 'puddle' ? 1 : q.r || 1), f = IDLE[q.do] ? (w.foes.length ? 1 : null) : (t.tar && !t.tar.dead && t.tar.hp ? t.tar : null) || pick(w, t, { los: false, r: R, min: 0 }); if (!f) { c.t = 0.25; continue; } c.t = q.s || 0; DO[q.do](w, t, q, f); if (q.s) t.kick = 0.12;
  }
}
// ---- blades that never come home
export const BLADES = { r: 46, turn: 2.6 };
/** Where the guardian blades of t are at this moment: the game and the picture ask the same question. */
export const blades = (t, time) => Array.from({ length: t.X?.guard || 0 }, (_, i) => { const a = time * BLADES.turn + (i / t.X.guard) * TAU + t.id; return [t.px + Math.cos(a) * BLADES.r, t.py + Math.sin(a) * BLADES.r * 0.86]; });
export function stepGuard(w, t, dt) { if ((t.gd = (t.gd || 0) - dt) > 0) return; t.gd = 0.1; for (const [x, y] of blades(t, w.time)) w.near.each(x, y, 10, (f) => { if (f.cutAt > w.time) return; f.cutAt = w.time + 0.35; hurt(w, f, t.dmg * 0.5, { p: t.own, t, quiet: 1, x: t.px, y: t.py }); if (!f.dead) after(w, { p: t.own }, f, t.dmg * 0.5, t.S, t); }); }
// ---- what goes on after the moment has passed
/** Tie these together for a while: whoever hurts one hurts them all (combat.js, hurt). */
export function knot(w, L, o) { const k = { id: w.uid(), L, ...o }; for (const f of L) f.tie = k; w.knots.push(k); ev(w, 'tie', L.map((f) => f.id), o.t); return k; }
/** In t seconds, do this. */
export const later = (w, t, go) => { w.fuses.push({ t, go }); };
/** Send somebody back the way they came, along the way itself. */
export function rewind(w, f, dist, T = 0.7) { const P = w.trailBack(f, dist); if (!P.length) return false; f.drag = { P: [[f.x, f.y], ...P], t: 0, T }; f.act = null; return true; }
export function stepLater(w, dt) {
  if (w.fuses.length) { const L = w.fuses; w.fuses = []; for (const q of L) if ((q.t -= dt) <= 0) q.go(); else w.fuses.push(q); }
  for (const k of w.knots) { k.t -= dt; k.L = k.L.filter((f) => !f.dead); if (k.t > 0 && k.L.length > 1) continue; k.t = 0; for (const f of k.L) if (f.tie === k) f.tie = null; if (k.reel && k.L.length > 1) { const x = k.L.reduce((a, f) => a + f.x, 0) / k.L.length, y = k.L.reduce((a, f) => a + f.y, 0) / k.L.length; for (const f of k.L) { f.kx += (x - f.x) * 6; f.ky += (y - f.y) * 6; } ev(w, 'nova', Math.round(x), Math.round(y), 40, 'small'); } } if (w.knots.length) w.knots = w.knots.filter((k) => k.t > 0);
  for (const f of w.foes) { const D = f.drag; if (!D) continue; D.t += dt; const n = D.P.length - 1, u = Math.min(0.9999, D.t / D.T) * n, i = u | 0, k = u - i, a = D.P[i], b = D.P[i + 1]; f.x = a[0] + (b[0] - a[0]) * k; f.y = a[1] + (b[1] - a[1]) * k; f.held = 0.1; if (D.t >= D.T) { f.drag = null; f.held = 0; } }
}
