// How the enemy walks, bites, shoots, screams and wards; and the bosses' tricks.
import { TILE } from '../data/arsenal.js';
import { TAU, clamp, angDiff, turnTo } from '../core/util.js';
import { ev, hurt, hitPlayer, hitUnit, shoot, lob, stepBody, slow, chill, stun, apply, blast, mark } from './combat.js';
const BIG = 1e9;
/** Where the flow field wants a body at (x, y) to go: the four nearest tiles blended, so nobody walks in steps. */
function flow(w, f, fx, fy) {
  const G = w.grid, gx = f.x / TILE - 0.5, gy = f.y / TILE - 0.5, x0 = Math.floor(gx), y0 = Math.floor(gy), ax = gx - x0, ay = gy - y0; let X = 0, Y = 0;
  for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) { const x = x0 + a, y = y0 + b; if (!G.in(x, y)) continue; const i = y * G.w + x, k = (a ? ax : 1 - ax) * (b ? ay : 1 - ay); X += fx[i] * k; Y += fy[i] * k; } const l = Math.hypot(X, Y); return l > 0.12 ? [X / l, Y / l] : null;
}
const ACT = { atk: [0.62, 0.34], shot: [0.7, 0.36], cast: [0.9, 0.5] };
const begin = (f, k, tar, T) => { const A = ACT[k]; f.act = { k, t: 0, T: T || A[0], hit: (T || A[0]) * (A[1] / A[0]), tar, done: false }; };
export function stepFoes(w, dt0) {
  const G = w.grid, st = w.stash, dt = dt0 * w.foeTime, lures = w.units.filter((u) => u.lure), blockers = w.units.filter((u) => !u.ghost && !u.lure);
  for (const f of w.foes) {
    if (f.dead) continue; const F = f.F, k = stepBody(w, f, dt); if (f.dead) continue; f.age += dt; const fr = Math.exp(-dt0 * 7); f.kx *= fr; f.ky *= fr; let mx = 0, my = 0; const mv = F.move, air = mv === 'fly' || mv === 'float', D = mv === 'climb' ? G.climb : G.dist, i = G.at(f.x, f.y);
    if (i !== f.ti) { f.ti = i; if (i >= 0) w.traffic[i] = (w.traffic[i] || 0) + 1; f.brk = 0; } f.way = air ? Math.hypot(st.px - f.x, st.py - f.y) / 3.2 : i >= 0 && D[i] < BIG ? D[i] : 5000; if ((f.brk -= dt) <= 0 && i >= 0) { f.brk = 0.25; const L = w.adj.get(i); if (L && !air) for (const b of L) bricks(w, f, b); }
    if (f.drag || f.dance > 0) { f.act = f.volley = null; f.mov = 0; if (f.drag) { f.vx = f.vy = 0; } else settle(w, f, 0, 0, dt0, air, mv); continue; }   // wound back like a record, or dancing
    if (f.frog > 0 || f.fear > 0) {                                           // a frog hops on, harmless; the frightened run back the way they came
      f.act = f.volley = null; f.mov = 0; let v = [0, 0]; if (k > 0) { v = air ? [Math.cos(Math.atan2(st.py - f.y, st.px - f.x)), Math.sin(Math.atan2(st.py - f.y, st.px - f.x))] : (mv === 'climb' ? flow(w, f, G.cx, G.cy) : flow(w, f, G.fx, G.fy)) || [0, 0]; const hop = f.frog > 0 ? (Math.sin(f.age * 9 + f.id) > 0.1 ? 0.9 : 0) : -1.15, s = f.spd * k * hop; v = [v[0] * s, v[1] * s]; if (s) { f.dir = turnTo(f.dir, Math.atan2(v[1], v[0]), dt * 10); f.mov = 1; f.walk += Math.abs(s) * dt; } } settle(w, f, v[0], v[1], dt0, air, mv, dt); continue;
    }
    if (f.boss && k > 0) bossMind(w, f, dt); const ds = Math.hypot(st.px - f.x, st.py - f.y); f.cd -= dt; f.mov = 0;
    if (f.act) {                                                              // in the middle of a blow
      const A = f.act; A.t += dt * (k > 0 ? 1 : 0); if (!A.done && A.t >= A.hit) { A.done = true; land(w, f, A); } if (A.t >= A.T) f.act = null; if (f.act && f.act.k !== 'shot' && !f.keep) { settle(w, f, 0, 0, dt0, air, mv); continue; } if (f.act?.k === 'shot' && F.move !== 'fly') { settle(w, f, 0, 0, dt0, air, mv); continue; }
    }
    if (k > 0 && !f.busy) {
      // who is in the way?
      let tar = null, td = 1e9; if (F.dmg) for (const p of w.players) if (p.on && !p.down && !(p.unseen > 0)) { const d = Math.hypot(p.x - f.x, p.y - f.y); if (d < f.r + 19 && d < td) { td = d; tar = p; } } if (!(f.fury > 0.4)) for (const u of blockers) { const d = Math.hypot(u.x - f.x, u.y - f.y); if (d < f.r + u.r + 8 && d < td && mv !== 'fly') { td = d; tar = u; } } if (!(f.fury > 0.4)) for (const u of lures) { const d = Math.hypot(u.x - f.x, u.y - f.y); if (d < f.r + 20 && d < td) { td = d; tar = u; } }
      if (ds < 40 + f.r * 0.6) { f.dir = Math.atan2(st.py - f.y, st.px - f.x); if (f.cd <= 0) { begin(f, 'atk', 'stash'); f.cd = 1.1; } settle(w, f, 0, 0, dt0, air, mv); continue; }
      if (tar && f.cd <= 0 && !(F.heavy && tar.hp === undefined)) { f.dir = Math.atan2(tar.y - f.y, tar.x - f.x); begin(f, 'atk', tar); f.cd = f.boss ? 1.6 : 1; } const held = tar && tar.k; if (held && !f.boss) { settle(w, f, 0, 0, dt0, air, mv); continue; }
      if (F.shoot && f.cd <= 0 && !f.act) { const S = F.shoot, p = w.nearPlayer(f.x, f.y, S.range, true) || (mv === 'fly' || f.fury > 0.4 ? null : w.nearUnit(f.x, f.y, S.range * 0.8)); if (p && G.los(f.x, f.y, p.x, p.y)) { f.dir = Math.atan2(p.y - f.y, p.x - f.x); begin(f, 'shot', p, S.burst > 6 ? 1.5 : 0.7); f.cd = S.cd * w.R.range(0.9, 1.2); } }
      if (F.scream && (f.sc = (f.sc ?? 3) - dt) <= 0) { f.sc = F.scream.cd; begin(f, 'cast', null); } if (F.heal && (f.sc = (f.sc ?? 2) - dt) <= 0) { f.sc = F.heal.cd; begin(f, 'cast', null); } if (F.ward && (f.wd = (f.wd || 0) - dt) <= 0) { f.wd = 0.5; w.near.each(f.x, f.y, F.ward.r, (g) => { if (g !== f && !g.boss) { g.ward = 0.7; g.wardK = F.ward.k; } }); } if (F.blink && (f.bl = (f.bl ?? 4) - dt) <= 0) { f.bl = F.blink; const d = clamp(ds - 60, 0, 90), a = Math.atan2(st.py - f.y, st.px - f.x) + w.R.range(-0.7, 0.7); ev(w, 'fblink', Math.round(f.x), Math.round(f.y)); f.x += Math.cos(a) * d; f.y += Math.sin(a) * d; ev(w, 'fblink', Math.round(f.x), Math.round(f.y)); }
      // the way there
      let v = null; for (const u of lures) if (!f.boss && !(f.fury > 0.4) && Math.hypot(u.x - f.x, u.y - f.y) < u.lure && G.los(f.x, f.y, u.x, u.y)) { const a = Math.atan2(u.y - f.y, u.x - f.x); v = [Math.cos(a), Math.sin(a)]; }
      if (!v) { if (air) { const a = Math.atan2(st.py - f.y, st.px - f.x) + Math.sin(f.age * 1.3 + f.id) * 0.35; v = [Math.cos(a), Math.sin(a)]; } else { v = mv === 'climb' ? flow(w, f, G.cx, G.cy) : flow(w, f, G.fx, G.fy); if (!v || D[i] >= BIG) { const c = w.exitFrom(f, D); v = c ? [Math.cos(c), Math.sin(c)] : [0, 0]; f.lost = 0.3; } } }
      const s = f.spd * k * (mv === 'float' && i >= 0 && G.b[i] ? 0.45 : 1) * (mv === 'climb' && i >= 0 && G.b[i] ? 0.7 : 1) * (f.boost || 1); mx = v[0] * s; my = v[1] * s; f.dir = turnTo(f.dir, Math.atan2(my, mx), dt * 7); f.mov = 1; f.walk += s * dt;
    }
    settle(w, f, mx, my, dt0, air, mv, dt);
  }
  w.foes = w.foes.filter((f) => !f.dead);
}
function settle(w, f, mx, my, dt, air, mv, fdt = dt) {
  const G = w.grid; w.near.each(f.x, f.y, f.r * 0.8, (g) => { if (g === f || g.boss || (g.F.move === 'fly') !== (f.F.move === 'fly')) return; const dx = f.x - g.x, dy = f.y - g.y, d = Math.hypot(dx, dy), m = (f.r + g.r) * 0.78; if (d < m && d > 0.01) { const p = ((m - d) / m) * 46 * dt * (g.r / (f.r + g.r)) * 2; f.x += (dx / d) * p; f.y += (dy / d) * p; } });
  const x = f.x, y = f.y; f.vx = mx; f.vy = my; f.x += mx * fdt + f.kx * dt; f.y += my * fdt + f.ky * dt; if (air) { f.x = clamp(f.x, 8, G.w * TILE - 8); f.y = clamp(f.y, 8, G.h * TILE - 8); return; } f.x = clamp(f.x, -TILE, (G.w + 1) * TILE); f.y = clamp(f.y, -TILE, (G.h + 1) * TILE); if (f.lost > 0) { f.lost -= dt; return; } if (f.held > 0) return; const climb = mv === 'climb'; G.push(f, Math.min(f.r, 12), (i) => G.c[i] < 2 && (climb || !G.b[i])); if (f.mov) { f.sx = (f.sx || 0) * 0.98 + (f.x - x); f.sy = (f.sy || 0) * 0.98 + (f.y - y); if (f.age > 2 && Math.hypot(f.sx, f.sy) < f.spd * dt * 6) { f.stuck = (f.stuck || 0) + dt; if (f.stuck > 1.2) { f.stuck = 0; f.lost = 0.35; } } else f.stuck = 0; }
}
function bricks(w, f, b) {
  const k = 1 + 0.3 * (b.lv - 1) + (w.players[b.own]?.S.brick || 0), by = { p: b.own, quiet: 1 }, m = w.brickK, S = w.players[b.own]?.S, calm = !(f.fury > 0.4); switch (b.b) {
    case 'salt': slow(f, 0.3 * k, 0.5); hurt(w, f, 2 * k * m * 0.25, by); break; case 'chilli': apply(w, f, 'fire', 5 * k * m, S, { p: b.own }); break; case 'rune': f.rune = { p: b.own, t: w.time + 0.7, k: 0.33 * Math.min(2, k) }; break;
    case 'grease': if (calm && !(f.slip > w.time) && w.R.chance(0.16 * k)) { f.slip = w.time + 3; stun(w, f, 0.9); ev(w, 'slip', Math.round(f.x), Math.round(f.y)); } break; case 'strobe': if (calm && !(f.dazz > w.time) && w.R.chance(0.12 * k)) { f.dazz = w.time + 2.5; stun(w, f, 0.6); ev(w, 'strobe', b.id); } break;
    case 'barbed': slow(f, 0.2, 0.5); hurt(w, f, 5 * k * m * 0.25, by); break; case 'toxin': apply(w, f, 'poison', 4 * k * m, w.players[b.own]?.S, { p: b.own }); break; case 'coolant': chill(w, f, 0.045 * k, { p: b.own }); break; case 'marked': mark(f, 0.15 * k, 3); break; case 'bounty': f.bounty = 0.4 * k; f.bountyT = 1; break;
    case 'powder': if (!f.pk?.has(b.id)) { (f.pk ??= new Set()).add(b.id); if (b.wait > 0) break; b.n = (b.n || 0) + 1 + (f.boss ? 5 : 0); if (b.n >= 14) { b.n = 0; b.wait = 9; for (const [x, y] of b.cells) blast(w, x * TILE + 16, y * TILE + 16, 60, 85 * k * m, { p: b.own, el: 'fire', knock: 90 }); } } break; }
}
function land(w, f, A) {
  const F = f.F, dk = w.dmgK * (f.elite ? 1.3 : 1); if (A.k === 'atk') {
    if (A.tar === 'stash') { const b = (f.boss ? F.bite * 0.22 : F.bite) * w.biteK; w.stash.hp -= b; w.stash.hitT = 0.3; ev(w, 'bite', Math.round(f.x), Math.round(f.y), +b.toFixed(1)); return; } const T = A.tar; if (F.slam || f.boss) { const R = F.slam || f.r + 30; ev(w, 'slam', Math.round(f.x + Math.cos(f.dir) * f.r), Math.round(f.y + Math.sin(f.dir) * f.r), R); for (const p of w.players) if (!p.down && Math.hypot(p.x - f.x, p.y - f.y) < R + f.r * 0.5) hitPlayer(w, p, F.dmg * dk, f, { knock: 260 }); for (const u of w.units) if (!u.ghost && Math.hypot(u.x - f.x, u.y - f.y) < R + f.r * 0.5) hitUnit(w, u, F.dmg * dk); return; }
    if (T.spec) { if (!T.down && Math.hypot(T.x - f.x, T.y - f.y) < f.r + 26) { hitPlayer(w, T, F.dmg * dk, f, { knock: 60 }); if (f.regen) f.hp = Math.min(f.max, f.hp + f.max * 0.1); if (f.F.noChill) T.slowT = 1.5; } } else if (!T.dead) { hitUnit(w, T, F.dmg * dk); if (T.thorn) hurt(w, f, T.thorn, { p: T.own, t: T.tw }); }
  } else if (A.k === 'shot') { const S = F.shoot, p = A.tar; if (S.burst) f.volley = { n: S.burst, gap: S.gap || 0.09, t: 0, tar: p, S }; else one(w, f, S, p, dk); } else if (F.scream) { ev(w, 'scream', Math.round(f.x), Math.round(f.y), F.scream.r); w.near.each(f.x, f.y, F.scream.r, (g) => { if (g !== f) { g.haste = F.scream.t; g.hasteK = F.scream.haste; } }); } else if (F.heal) { ev(w, 'mend', Math.round(f.x), Math.round(f.y), F.heal.r); w.near.each(f.x, f.y, F.heal.r, (g) => { if (!g.boss) g.hp = Math.min(g.max, g.hp + g.max * F.heal.k); }); if (w.graves.length && w.R.chance(0.5)) { const q = w.graves.shift(); const g = w.addFoe('shambler', q.x, q.y, { hp: 0.7, cash: 0.2 }); g.rise = 0.8; g.stun = 0.8; ev(w, 'rise', Math.round(q.x), Math.round(q.y)); } }
}
function one(w, f, S, p, dk, sp = S.spread || 0.04) { const x = f.x + Math.cos(f.dir) * f.r, y = f.y - f.r - (f.F.move === 'fly' ? 26 : 4) + Math.sin(f.dir) * f.r * 0.6, a = Math.atan2((p.y ?? 0) - 12 - y, p.x - x) + w.R.range(-sp, sp); shoot(w, { k: S.shot, foe: 1, x, y, sx: x, sy: y, a, v: S.spd, dmg: S.dmg * dk, life: (S.range * 1.7) / S.spd, home: S.home || 0, src: f, tax: S.tax, big: S.big, ghost: f.F.move === 'fly' ? 1 : 0 }); ev(w, 'ffire', f.id, S.shot, Math.round(x), Math.round(y), +a.toFixed(2)); }
/** Bursts run on after the blow that began them. */
export function stepVolleys(w, dt) { for (const f of w.foes) { const V = f.volley; if (!V || f.stun > 0 || f.frozen > 0) continue; V.t -= dt * w.foeTime; if (V.t <= 0) { V.t = V.gap; V.n--; const p = V.tar; if (p && !p.dead && !p.down) f.dir = Math.atan2(p.y - f.y, p.x - f.x); one(w, f, V.S, p, w.dmgK * (f.elite ? 1.3 : 1)); if (V.n <= 0) f.volley = null; } } }
// ---- bosses ----
const near = (w, f, r) => w.nearPlayer(f.x, f.y, r, true);
const DO = {
  slam: { T: 1.1, at: 0.7, go: (w, f, dk) => { ev(w, 'slam', Math.round(f.x), Math.round(f.y), 104); for (const p of w.players) if (!p.down && Math.hypot(p.x - f.x, p.y - f.y) < 108) hitPlayer(w, p, f.F.dmg * dk, f, { knock: 380 }); for (const u of w.units) if (!u.ghost && Math.hypot(u.x - f.x, u.y - f.y) < 108) hitUnit(w, u, f.F.dmg * dk * 3); }, when: (w, f) => near(w, f, 100) || w.nearUnit(f.x, f.y, 90) },
  summon: { T: 1.2, at: 0.6, go: (w, f) => { const n = 4 + Math.min(6, w.wave / 20 | 0) + w.players.length; for (let i = 0; i < n; i++) { const s = w.spotNear(f.x, f.y, 70) || [f.x, f.y]; const g = w.addFoe(f.F.minion, s[0], s[1], { cash: 0.4 }); g.rise = 0.6; g.stun = 0.5; ev(w, 'rise', Math.round(s[0]), Math.round(s[1])); } } },
  charge: { T: 2.1, at: 0.7, go: (w, f) => { f.boost = 4.2; f.boostT = 1.3; ev(w, 'roar', f.id); } }, scream: { T: 1.4, at: 0.7, go: (w, f) => { ev(w, 'scream', Math.round(f.x), Math.round(f.y), 230); w.near.each(f.x, f.y, 230, (g) => { if (g !== f) { g.haste = 4; g.hasteK = 0.5; } }); for (const t of w.towers) if (Math.hypot(t.px - f.x, t.py - f.y) < 130) { t.jam = 2.6; ev(w, 'jam', t.id, 2.6); } } },
  fines: { T: 1.3, at: 0.6, go: (w, f, dk) => { for (const p of w.players) for (let i = -2; i <= 2; i++) shoot(w, { k: 'paper', foe: 1, x: f.x, y: f.y - 34, sx: f.x, sy: f.y, a: Math.atan2(p.y - f.y + 20, p.x - f.x) + i * 0.17, v: 190, dmg: 9 * dk, life: 2.6, tax: 1, src: f }); }, when: (w, f) => near(w, f, 380) },
  volley: { T: 1.6, at: 0.6, go: (w, f) => { const p = near(w, f, 420); if (p) f.volley = { n: 12, gap: 0.07, t: 0, tar: p, S: { shot: 'bullet_big', spd: 350, dmg: 9, range: 420, spread: 0.16 } }; }, when: (w, f) => near(w, f, 380) }, minigun: { T: 3, at: 0.7, go: (w, f) => { const p = near(w, f, 420); if (p) f.volley = { n: 34, gap: 0.06, t: 0, tar: p, S: { shot: 'bullet_big', spd: 340, dmg: 8, range: 420, spread: 0.24 } }; }, when: (w, f) => near(w, f, 380) },
  airstrike: { T: 1.5, at: 0.6, go: (w, f, dk) => { for (let i = 0; i < 5 + w.players.length * 2; i++) { const p = w.R.pick(w.players), x = p.x + w.R.range(-80, 80) * (i > 1 ? 1 : 0.2), y = p.y + w.R.range(-60, 60) * (i > 1 ? 1 : 0.2); lob(w, { k: 'missile', foe: 1, x: x - 60, y: y - 420, tx: x, ty: y, r: 44, dmg: 26 * dk, T: 1.35 + i * 0.12, top: 1, el: 'fire' }); } } },
  leap: { T: 1.5, at: 0.45, go: (w, f) => { const to = w.aheadOf(f, 190); if (to) f.leap = { x0: f.x, y0: f.y, x1: to[0], y1: to[1], t: 0, T: 0.8 }; } }, orbs: { T: 1.5, at: 0.6, go: (w, f, dk) => { for (let i = 0; i < 7; i++) shoot(w, { k: 'orb_psy', foe: 1, x: f.x, y: f.y - 40, sx: f.x, sy: f.y, a: (i / 7) * TAU + f.age, v: 120, dmg: 13 * dk, life: 4.2, home: 1.1, src: f }); }, when: (w, f) => near(w, f, 420) },
  blink: { T: 1.1, at: 0.5, go: (w, f) => { const to = w.aheadOf(f, 130); if (to) { ev(w, 'fblink', Math.round(f.x), Math.round(f.y)); f.x = to[0]; f.y = to[1]; ev(w, 'fblink', Math.round(f.x), Math.round(f.y)); } } },
  grab: { T: 1.7, at: 0.6, go: (w, f, dk) => { const p = near(w, f, 210); if (!p) return; ev(w, 'grab', f.id, p.i); p.x += (f.x - p.x) * 0.75; p.y += (f.y - p.y) * 0.75; hitPlayer(w, p, f.F.dmg * dk, f); p.slowT = 1.6; }, when: (w, f) => near(w, f, 210) },
};
function bossMind(w, f, dt) {
  f.busy = false; f.boost = f.boostT > 0 ? f.boost : 1; if (f.boostT > 0) { f.boostT -= dt; for (const p of w.players) if (!p.down && Math.hypot(p.x - f.x, p.y - f.y) < f.r + 14 && !(f.ram > 0)) { f.ram = 0.6; hitPlayer(w, p, f.F.dmg * 0.8 * w.dmgK, f, { knock: 420 }); } } f.ram -= dt;
  if (f.leap) { const L = f.leap; L.t += dt; const k = clamp(L.t / L.T); f.x = L.x0 + (L.x1 - L.x0) * k; f.y = L.y0 + (L.y1 - L.y0) * k; f.z = Math.sin(k * Math.PI) * 90; f.busy = true; f.held = 0.1; if (k >= 1) { f.leap = null; f.z = 0; DO.slam.go(w, f, w.dmgK); } return; }
  if (f.do) { const A = DO[f.do.k]; f.do.t += dt; f.busy = true; if (!f.do.done && f.do.t >= A.at) { f.do.done = true; A.go(w, f, w.dmgK); } if (f.boostT > 0) f.busy = false; if (f.do.t >= A.T) f.do = null; return; }
  f.mind = (f.mind ?? 3.5) - dt * (f.hp < f.max * 0.4 ? 1.6 : 1); if (f.mind <= 0 && !f.act) { const L = f.F.acts.filter((a) => a !== f.last && (!DO[a].when || DO[a].when(w, f)) && !(a === 'summon' && w.foes.length > 90)); f.mind = 2.2; if (L.length) { const a = w.R.pick(L); f.last = a; f.do = { k: a, t: 0 }; f.mind = 4.2; ev(w, 'bossDo', f.id, a, DO[a].at); } }
}
export { angDiff };
