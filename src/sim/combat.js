// Hurting, killing and everything that sticks to a body: burning, poison, chill, stun, marks. Plus shots, ground zones and mines.
import { TILE } from '../data/arsenal.js';
import { FOES } from '../data/foes.js';
import { TAU, clamp, angDiff, turnTo } from '../core/util.js';
export const ev = (w, ...a) => { w.events.push(a); };
const POP = 0.0001;
/** Hurt one of the enemy. o: { p: player index, t: tower, el, crit, x, y (where it came from), knock, src, quiet } → damage done */
export function hurt(w, f, dmg, o = {}) {
  if (f.dead || dmg <= 0) return 0; const F = f.F, pl = o.p >= 0 ? w.players[o.p] : null;
  if (f.mark) dmg *= 1 + f.mark.k; if (f.boss || f.elite) { const M = o.t ? o.t.S : pl?.S; dmg *= 1 + (M?.boss || 0) + (f.boss ? o.t?.X?.boss || 0 : 0); if (pl?.flags.headhunter) dmg *= 1.8; } else if (pl?.flags.headhunter && !o.t) dmg *= 0.9;
  if (f.frozen > 0) dmg *= 1.25; if (f.ward > 0) dmg *= 1 - f.wardK; if (F.shield && o.x !== undefined && f.stun <= 0 && f.frozen <= 0) { const a = Math.atan2(o.y - f.y, o.x - f.x); if (Math.abs(angDiff(f.dir, a)) < 1.1) { dmg *= 1 - F.shield; f.block = 0.15; } }
  if (f.armor) dmg *= 1 - f.armor; if (f.bubble > 0) { f.bubble -= dmg; f.hitT = 0.1; if (f.bubble <= 0) ev(w, 'bubble', f.x, f.y, f.r); return dmg; }
  if (pl?.flags.gambler) dmg *= w.R.f() * 2.6;
  f.hp -= dmg; f.hitT = 0.1; if (!o.quiet || dmg > f.max * 0.05) ev(w, 'dmg', f.id, Math.round(f.x), Math.round(f.y - f.r * 1.6), dmg, o.crit ? 1 : 0, o.el || '');
  if (o.t) { o.t.done = (o.t.done || 0) + dmg; const own = w.players[o.t.own]; if (own) own.dealt += dmg; } else if (pl) pl.dealt += dmg;
  if (o.knock && !f.heavy) { const a = o.x !== undefined ? Math.atan2(f.y - o.y, f.x - o.x) : 0, k = o.knock * (1 - (f.fury || 0)) / (f.boss ? 30 : 1 + f.r / 14); f.kx += Math.cos(a) * k * 5; f.ky += Math.sin(a) * k * 5; }
  const exec = o.t ? (o.t.X?.exec || 0) + (o.t.S.exec || 0) : pl ? (pl.S.exec || 0) + (pl.flags.executioner ? 0.08 : 0) : 0; if (f.hp > 0 && exec && !f.boss && f.hp < f.max * exec) { f.hp = 0; ev(w, 'exec', f.x, f.y); }
  const K = f.tie; if (f.hp <= POP) kill(w, f, { ...o, over: -f.hp, dmg }); if (K && !o.tied) for (const g of K.L) if (g !== f && !g.dead) hurt(w, g, dmg * K.k, { ...o, tied: 1, quiet: 1, knock: 0 }); return dmg;
}
/** Put something on a body. */
export function apply(w, f, el, dmg, S = {}, o = {}) {
  if (f.dead) return; if (el === 'fire') { const d = dmg * 0.3 * (1 + (S.burn || 0)); if (!f.robot || 1) { f.burn = Math.max(f.burn || 0, 3); f.burnD = Math.max(f.burnD || 0, d); f.burnBy = o; } }
  else if (el === 'poison') { f.poison = 5; f.poisonD = Math.min((f.poisonD || 0) + dmg * 0.16 * (1 + (S.poison || 0)), dmg * 1.6 * (1 + (S.poison || 0))); f.poisonBy = o; }
  else if (el === 'ice') chill(w, f, 0.3 * (1 + (S.chill || 0)), o); else if (el === 'shock') { if (w.R.chance(f.boss ? 0.02 : 0.1)) stun(w, f, 0.35 * (1 + (S.stun || 0))); }
}
export function chill(w, f, k, o = {}) { if (f.dead || f.noChill || f.frozen > 0) return; f.chill = Math.min(1, (f.chill || 0) + k * (f.boss ? 0.12 : f.heavy ? 0.45 : 1)); f.chillT = 2.2; if (f.chill >= 1) { f.frozen = f.boss ? 0.7 : 1.9; f.chill = 0; f.frozeBy = o; ev(w, 'freeze', f.x, f.y, f.r); } }
export function stun(w, f, t) { if (f.dead) return; if (f.boss) { if (f.stunCd > 0) return; t *= 0.3; f.stunCd = 4; } if (t > f.stun) { f.stun = t; ev(w, 'stun', f.x, f.y - f.r); } }
export function mark(f, k, t) { if (!f.mark || f.mark.k <= k) f.mark = { k, t }; else f.mark.t = Math.max(f.mark.t, t * 0.5); }
export function slow(f, k, t) { if (f.boss) k *= 0.4; if (k >= (f.slowK || 0) || f.slowT <= 0) { f.slowK = k; f.slowT = Math.max(f.slowT || 0, t); } }
/** A blast. o as in hurt, plus el and kind for the picture. side: a weapon's blast hits one body in full (on, or the nearest) and the others for that share of it. */
export function blast(w, x, y, r, dmg, o = {}) {
  const pl = o.p >= 0 ? w.players[o.p] : null; if (pl?.flags.demolition) { r *= 1.33; o = { ...o, knock: (o.knock || 0) + 50 }; } ev(w, 'boom', Math.round(x), Math.round(y), Math.round(r), o.el || 'fire', o.pic || ''); let n = 0; const one = o.side === undefined ? null : o.on && !o.on.dead ? o.on : w.closest(x, y, r);
  w.near.each(x, y, r, (f, d) => { n++; const k = f === one ? 1 : (1 - 0.45 * clamp(Math.sqrt(d) / (r + f.r))) * (o.side ?? 1); if (f.F.low && o.high) return; hurt(w, f, dmg * k, { ...o, x, y }); if (o.el && !f.dead) apply(w, f, o.el, dmg * k, o.t ? o.t.S : pl?.S, { p: o.p, t: o.t }); if (o.stun) stun(w, f, o.stun); if (o.also && !f.dead) for (const el of o.also) apply(w, f, el, dmg * k, o.t ? o.t.S : pl?.S, { p: o.p, t: o.t }); if (o.leave && o.t && !f.dead) leave(w, f, dmg * k, o.t, o.p); }); return n;
}
/** What a tower's bursts leave on a body. Stuns are rolled once for the whole burst, so they are not in here. */
function leave(w, f, d, t, p) { const X = t.X, by = { p, t }; if (X.burn && t.D.el !== 'fire') apply(w, f, 'fire', d * X.burn * 0.5, t.S, by); if (X.poison) apply(w, f, 'poison', d * X.poison * 0.5, t.S, by); if (X.chill) chill(w, f, X.chill * 0.3 * (1 + (t.S.chill || 0)), by); if (X.mark) mark(f, X.mark, 4); if (X.slow || X.slowx) slow(f, (X.slow || 0) + (X.slowx || 0), 1.2); if (X.coin && !f.boss && w.R.chance(X.coin * 0.12)) w.cashOut(f.cash * 0.3, f.x, f.y); }
export function kill(w, f, o = {}) {
  if (f.dead) return; f.dead = true; const F = f.F, worth = F.cost || 20, /* a boss has no price */ pl = o.p >= 0 ? w.players[o.p] : null, D = w.D; w.kills++; w.left--;
  let coin = f.cash; if (f.bounty) coin *= 1 + f.bounty; if (o.t?.tip) coin *= 1 + o.t.tip; w.cashOut(coin, f.x, f.y); w.xpOut(f.xp, o);
  ev(w, 'die', f.id, f.k, Math.round(f.x), Math.round(f.y), +(o.x !== undefined ? Math.atan2(f.y - o.y, f.x - o.x) : -1.57).toFixed(2), Math.min(9, (o.over || 0) / Math.max(1, f.max) + (o.pic === 'big' ? 1 : 0)), o.el || '', f.elite || '', f.v || 0, f.frozen > 0 ? 1 : 0);
  if (pl) { pl.kills++; if (pl.S.leech) heal(w, pl, pl.S.leech); if (pl.flags.warpath) { pl.war = Math.min(0.6, (pl.war || 0) + 0.01); pl.warT = 4; } if (pl.flags.overkill && o.over > 4 && !o.chainKill) blast(w, f.x, f.y, 44, o.over * 0.8, { p: o.p, el: 'shock', chainKill: 1 }); if (pl.flags.timeKeeper && pl.ultT > 0) pl.ult = Math.min(1, pl.ult + 0.012); pl.ult = Math.min(1, pl.ult + (0.0055 + worth * 0.0012) * (1 + (pl.S.ult || 0))); }
  for (const q of w.players) if (q !== pl) q.ult = Math.min(1, q.ult + 0.0035 * (1 + (q.S.ult || 0)));
  if (!w.shaking) w.shakeM = Math.min(1, w.shakeM + (0.0085 + worth * 0.0016) * (1 + w.avg('shake')) * (w.anyFlag('handshaker') ? 1.5 : 1) * (w.wave > 40 ? 0.7 : 1));
  if (f.poison > 0) { const by = f.poisonBy || {}, p = by.p >= 0 ? w.players[by.p] : null; if (p?.flags.plague || by.t?.k === 'lantern') { let n = 3; w.near.each(f.x, f.y, 80, (g) => { if (n-- <= 0) return false; g.poison = 5; g.poisonD = Math.max(g.poisonD || 0, f.poisonD * 0.8); g.poisonBy = by; }); ev(w, 'plague', f.x, f.y); } }
  if (f.frozen > 0) { const by = f.frozeBy || {}, p = by.p >= 0 ? w.players[by.p] : null; if (p?.flags.shatter || by.t?.X?.shatter) blast(w, f.x, f.y, 56, f.max * 0.12 + 12, { p: by.p, el: 'ice', pic: 'ice' }); }
  if (o.t?.X?.shards && !o.chainKill) blast(w, f.x, f.y, 52, f.max * 0.15 + o.t.dmg * 2, { p: o.p, t: o.t, el: 'void', pic: 'shards', chainKill: 1 }); w.soulOf(f, o);
  const B = f.burst; if (B) { ev(w, 'boom', f.x, f.y, B.r, B.el, ''); if (B.el === 'acid') w.zones.push({ id: w.uid(), k: 'acid', x: f.x, y: f.y, r: 30, t: 4, dmg: 8 * w.dmgK, foe: 1, tick: 0 }); for (const q of w.players) if (!q.down && Math.hypot(q.x - f.x, q.y - f.y) < B.r) hitPlayer(w, q, B.dmg * w.dmgK, f); for (const u of w.units) if (Math.hypot(u.x - f.x, u.y - f.y) < B.r) hitUnit(w, u, B.dmg * w.dmgK); if (B.el === 'fire') w.near.each(f.x, f.y, B.r, (g) => { hurt(w, g, f.max * 0.25, { p: -1, x: f.x, y: f.y, el: 'fire' }); }); }
  if (f.split) for (let i = 0; i < f.split; i++) { const g = w.addFoe('shambler', f.x + w.R.range(-12, 12), f.y + w.R.range(-12, 12), { hp: 0.5, scale: 1, cash: 0.3 }); g.kx = w.R.range(-90, 90); g.ky = w.R.range(-90, 90); }
  w.dropFrom(f, o);
}
export function heal(w, p, v) { if (p.down) return; const b = p.hp; p.hp = Math.min(p.max, p.hp + v); if (p.hp - b >= 5) ev(w, 'heal', p.i, Math.round(p.hp - b)); }
/** Hurt a player. */
export function hitPlayer(w, p, dmg, from, o = {}) {
  if (p.down || p.safe > 0 || w.god) return 0; const S = p.S; if (w.R.chance(Math.min(0.6, S.dodge || 0))) { ev(w, 'miss', p.i); if (p.flags.phantom) p.unseen = 2; return 0; }
  dmg *= 1 - clamp(S.armor || 0, 0, 0.75); if (p.flags.bulwark && p.still > 1) dmg *= 0.6; if (p.buff.guard > 0) dmg *= 0.6; if (S.thorns && from && !o.far && from.hp) hurt(w, from, S.thorns * (1 + w.wave * 0.1), { p: p.i });
  p.hp -= dmg; p.hitT = 0.25; p.hurtAt = w.time; ev(w, 'ouch', p.i, Math.round(dmg)); if (o.knock && from) { const a = Math.atan2(p.y - from.y, p.x - from.x); p.kx += Math.cos(a) * o.knock; p.ky += Math.sin(a) * o.knock; }
  if (p.hp <= 0) { p.hp = 0; p.down = 1; p.lift = 0; p.back = w.players.length > 1 ? 16 : 7; p.downs++; ev(w, 'down', p.i, Math.round(p.x), Math.round(p.y)); } return dmg;
}
export function hitUnit(w, u, dmg) { if (u.ghost) return; u.hp -= dmg; u.hitT = 0.12; if (u.hp <= 0 && !u.dead) { u.dead = true; ev(w, 'unitDie', u.k, Math.round(u.x), Math.round(u.y)); if (u.boom) blast(w, u.x, u.y, 60, u.boom, { p: u.own, t: u.tw, el: u.k === 'clone' ? 'shock' : 'fire' }); } }
// ---- shots ----
export function shoot(w, s) { s.id = w.uid(); s.t = 0; s.hit = s.hit || []; s.life = s.life || 1.4; s.pierce = s.pierce || 0; if (s.pierce % 1) s.pierce = Math.floor(s.pierce) + (w.R.chance(s.pierce % 1) ? 1 : 0); w.shots.push(s); return s; }
/** How high something thrown is, k of the way there. With a top below nothing it was not thrown at all: it falls out of the sky. */
export const arcZ = (s, k) => (s.top < 0 ? -s.top * (1 - k * k) : Math.sin(k * Math.PI) * s.top);
/** A shell or grenade: flies in an arc to a spot, then bursts. */
export function lob(w, s) { s.id = w.uid(); s.t = 0; s.lob = 1; s.x0 = s.x; s.y0 = s.y; const d = Math.hypot(s.tx - s.x, s.ty - s.y); s.T = s.T || 0.45 + d / 420; s.top = s.top || 40 + d * 0.28; w.shots.push(s); ev(w, 'aim', Math.round(s.tx), Math.round(s.ty), s.r || 30, s.T, s.foe ? 1 : 0); return s; }
export function stepShots(w, dt) {
  for (const s of w.shots) {
    s.t += dt; const fdt = s.foe ? dt * w.foeTime : dt;
    if (s.lob) { const k = clamp(s.t / s.T); s.x = s.x0 + (s.tx - s.x0) * k; s.y = s.y0 + (s.ty - s.y0) * k; s.z = arcZ(s, k); s.a = s.top < 0 ? 1.57 : Math.atan2(s.ty - s.y0 - Math.cos(k * Math.PI) * s.top * 1.6, s.tx - s.x0); if (k >= 1) { s.dead = true; s.land ? s.land(w, s) : burst(w, s); } continue; }
    if (s.lane) { roll_(w, s, fdt); if (s.dead) continue; hits(w, s); continue; }
    if (s.home && !s.foe) { const f = w.foeById(s.aim) || w.closest(s.x, s.y, 220, (g) => !s.hit.includes(g.id)); if (f) { s.aim = f.id; s.a = turnTo(s.a, Math.atan2(f.y - s.y, f.x - s.x), s.home * dt); } } else if (s.home) { const p = w.nearPlayer(s.x, s.y, 400); if (p) s.a = turnTo(s.a, Math.atan2(p.y - 12 - s.y, p.x - s.x), s.home * fdt); }
    if (s.back) { const k = s.t / s.back; if (k > 0.5) { const T = s.tw, bx = T ? T.px : w.players[s.p].x, by = T ? T.py : w.players[s.p].y; if (!s.ret) { s.ret = true; s.hit = []; if (s.orbit) s.spinT = 0.7; } if (s.spinT > 0) { s.spinT -= dt; s.back += dt; s.a += dt * 9; } else { s.a = Math.atan2(by - s.y, bx - s.x); if (Math.hypot(by - s.y, bx - s.x) < 14) { s.dead = true; continue; } } } }
    const v = s.v * fdt, ox = s.x, oy = s.y; s.x += Math.cos(s.a) * v; s.y += Math.sin(s.a) * v; s.life -= fdt; if (s.trail && (s.tk = (s.tk || 0) - dt) <= 0) { s.tk = 0.12; const el = s.trail; w.near.each(s.x, s.y, s.r || 20, (f) => { hurt(w, f, s.dmg * 0.25, { p: s.p, t: s.tw, el, quiet: 1 }); }); }
    const i = w.grid.at(s.x, s.y); if (i < 0 || (w.grid.c[i] === 3 && !s.ghost)) { if (s.bounce > 0) { s.bounce--; s.x = ox; s.y = oy; const gx = w.grid.at(ox + Math.cos(s.a) * v, oy); s.a = gx < 0 || w.grid.c[gx] === 3 ? Math.PI - s.a : -s.a; s.hit = []; } else { s.dead = true; if (s.r) burst(w, s); else ev(w, 'spark', Math.round(ox), Math.round(oy), s.k); continue; } }
    if (s.life <= 0) { s.dead = true; if (s.r) burst(w, s); continue; }
    if (s.foe) { const R = s.big ? 13 : 8; for (const u of w.units) if (!u.dead && !u.ghost && Math.hypot(u.x - s.x, u.y - 8 - s.y) < R + 5) { hitUnit(w, u, s.dmg); s.dead = true; ev(w, 'spark', Math.round(s.x), Math.round(s.y), s.k); break; } if (!s.dead) for (const p of w.players) if (!p.down && Math.hypot(p.x - s.x, p.y - 12 - s.y) < R + 5) { hitPlayer(w, p, s.dmg, s.src || s, { far: 1 }); if (s.tax) { const c = Math.min(60, Math.ceil(p.cash * 0.05)); p.cash -= c; ev(w, 'tax', p.i, c); } if (s.k === 'acid_glob') w.zones.push({ id: w.uid(), k: 'acid', x: s.x, y: s.y + 12, r: 18, t: 2.4, dmg: s.dmg * 0.5, foe: 1, tick: 0 }); s.dead = true; ev(w, 'spark', Math.round(s.x), Math.round(s.y), s.k); break; } continue; }
    hits(w, s);
  }
  w.shots = w.shots.filter((s) => !s.dead);
}
const hits = (w, s) => w.near.each(s.x, s.y + 6, s.w || 4, (f) => { if (s.hit.includes(f.id)) return; s.hit.push(f.id); strike(w, s, f); if (s.dead) return false; });
/** Something heavy that rolls along the way, point by point: s.lane. At the end it turns round (rebound), or bursts and throws its seeds. */
function roll_(w, s, dt) {
  let go = s.v * dt; s.i ??= 1; while (go > 0) { const q = s.lane[s.i]; if (!q) { if (s.rebound > 0) { s.rebound--; s.lane = s.lane.slice().reverse(); s.i = 1; s.hit = []; continue; } s.dead = true; if (s.seeds) { blast(w, s.x, s.y, 44, s.dmg * 0.8, { p: s.p, t: s.tw, el: 'phys', pic: 'pumpkin', knock: 80 }); for (let i = 0; i < s.seeds; i++) { const a = (i / s.seeds) * TAU + w.R.f(), d = w.R.range(40, 70); lob(w, { k: 'kernel', x: s.x, y: s.y - 6, tx: s.x + Math.cos(a) * d, ty: s.y + Math.sin(a) * d, T: 0.45, dmg: s.dmg * 0.5, r: 26, p: s.p, tw: s.tw, el: 'phys', pic: 'pop', small: 1 }); } } else ev(w, 'spark', Math.round(s.x), Math.round(s.y), s.k); return; } const dx = q[0] - s.x, dy = q[1] - s.y, d = Math.hypot(dx, dy); if (d > 0.5) s.a = Math.atan2(dy, dx); if (d <= go) { s.x = q[0]; s.y = q[1]; go -= d; s.i++; } else { s.x += (dx / d) * go; s.y += (dy / d) * go; go = 0; } }
}
function strike(w, s, f) {
  let d = s.dmg; s.n = (s.n || 0) + 1; if (s.side !== undefined && s.n > 1) d *= s.side; const T = s.tw, pl = w.players[s.p], S = T ? T.S : pl.S, dist = Math.hypot(f.x - s.sx, f.y - s.sy); if (s.far) d *= 1 + s.far * clamp(dist / 330, 0, 1.4); if (!T && pl.flags.marksman) d *= 1 + 0.8 * clamp(dist / 320); if (!T && pl.flags.closeUp) d *= 1 + 0.8 * (1 - clamp(dist / 200));
  if (s.r) { s.dead = s.pierce <= 0; s.pierce--; burst(w, s, d, !s.dead, f); if (!s.dead) s.hit = [f.id]; return; }
  hurt(w, f, d, { p: s.p, t: T, el: s.el, crit: s.crit, x: s.sx, y: s.sy, knock: s.knock }); if (!f.dead) after(w, s, f, d, S, T); ev(w, 'hit', Math.round(s.x), Math.round(s.y), +s.a.toFixed(2), s.k, f.robot ? 1 : 0, Math.round(f.r * 2.3));
  if (!T && pl.flags.boomMain && s.slot === 0) blast(w, f.x, f.y, 34, d * 0.4, { p: s.p, el: 'fire', pic: 'mini' }); if (!T && pl.flags.conduct && s.crit) arc(w, f, 2, d * 0.5, 90, { p: s.p });
  if (s.stunC && !f.dead && w.R.chance(s.stunC)) stun(w, f, 0.6); if (s.hop > 0) { s.hop--; const g = w.closest(f.x, f.y, 150, (q) => !s.hit.includes(q.id)); if (g) { s.a = Math.atan2(g.y - 6 - s.y, g.x - s.x); s.life = Math.max(s.life, 0.7); return; } }
  s.pierce--; if (s.bounce > 0 && s.k === 'sawblade') { s.bounce--; const g = w.closest(f.x, f.y, 170, (q) => !s.hit.includes(q.id)); if (g) s.a = Math.atan2(g.y - s.y, g.x - s.x); } if (s.pierce < 0) s.dead = true;
}
/** What a hit leaves behind: element, tower extras. */
export function after(w, s, f, d, S, T) {
  const by = { p: s.p, t: T }, X = T ? T.X : s.x_ || {}; if (s.el) apply(w, f, s.el, d, S, by); if (X.burn && (!T || T.D.el !== 'fire')) apply(w, f, 'fire', d * X.burn, S, by); if (X.poison) apply(w, f, 'poison', d * X.poison * (s.el === 'poison' ? 0.6 : 1), S, by); if (X.chill) chill(w, f, X.chill * 0.3 * (1 + (S.chill || 0)), by); if (X.stunC && w.R.chance(X.stunC)) stun(w, f, 0.7 * (1 + (S.stun || 0))); if (X.mark) mark(f, X.mark, 4); if (X.slow || X.slowx) slow(f, (X.slow || 0) + (X.slowx || 0), 1.2); if (X.splash && s.kind !== 'splash') blast(w, f.x, f.y, X.splash + 14, d * 0.4, { p: s.p, t: T, el: s.el || 'fire', pic: 'mini' }); if (X.coin && !f.boss && w.R.chance(X.coin * 0.12)) w.cashOut(f.cash * 0.3, f.x, f.y);
}
/** through: it goes on flying, so this is only a small bang on the way. */
function burst(w, s, d = s.dmg, through = false, on = null) {
  const T = s.tw, X = T ? T.X : s.x_ || {}; if (s.foe) { ev(w, 'boom', Math.round(s.x), Math.round(s.y), s.r, s.el || 'fire', s.pic || ''); for (const p of w.players) if (!p.down && Math.hypot(p.x - s.x, p.y - s.y) < s.r + 6) hitPlayer(w, p, s.dmg, s, { knock: 160 }); for (const u of w.units) if (Math.hypot(u.x - s.x, u.y - s.y) < s.r) hitUnit(w, u, s.dmg); return; }
  blast(w, s.x, s.y, s.r, d, { side: s.side, on, p: s.p, t: T, el: s.el || 'fire', crit: s.crit, knock: s.knock, pic: s.pic || (through ? 'mini' : ''), stun: X.stunC && w.R.chance(X.stunC) ? 0.7 : 0, leave: T ? 1 : 0, also: s.also });
  if (s.scorch) w.zones.push({ id: w.uid(), k: 'fire', x: s.x, y: s.y, r: s.r * 0.75, t: 4, dmg: d * 0.1, el: 'fire', p: s.p, tw: T, tick: 0.2 });
  if (s.puddle) w.zones.push({ id: w.uid(), k: 'pud_' + s.el, x: s.x, y: s.y, r: s.r * 0.85, t: 3.4, dmg: d * 0.22, el: s.el === 'ice' ? '' : s.el, chill: s.el === 'ice' ? 0.14 : 0, p: s.p, tw: T, tick: 0.2 });
  if (s.crater) w.zones.push({ id: w.uid(), k: 'crater', x: s.x, y: s.y, r: s.r * 0.8, t: 3.2, slow: s.crater, dmg: X.crater ? d * 0.12 : 0, el: X.crater ? 'fire' : '', p: s.p, tw: T, tick: 0 });
  const n = s.cluster || X.cluster; if (n && !s.bomblet) for (let i = 0; i < n; i++) { const a = (i / n) * TAU + w.R.f(); lob(w, { k: s.k, x: s.x, y: s.y, tx: s.x + Math.cos(a) * s.r * 0.9, ty: s.y + Math.sin(a) * s.r * 0.9, dmg: d * 0.35, r: s.r * 0.6, p: s.p, tw: T, el: s.el, bomblet: 1, top: 26, T: 0.35 }); }
}
/** Lightning from a body to its neighbours. */
export function arc(w, from, n, dmg, reach, o = {}) { const seen = [from.id], pts = [[Math.round(from.x), Math.round(from.y - from.r)]]; let c = from; for (let i = 0; i < n; i++) { const g = w.closest(c.x, c.y, reach, (q) => !seen.includes(q.id)); if (!g) break; seen.push(g.id); pts.push([Math.round(g.x), Math.round(g.y - g.r)]); hurt(w, g, dmg, { ...o, el: 'shock', quiet: 1 }); if (!g.dead) apply(w, g, 'shock', dmg, o.t ? o.t.S : w.players[o.p]?.S, o); dmg *= 0.88; c = g; } if (pts.length > 1) ev(w, 'arc', pts); return pts.length - 1; }
// ---- zones: fire, clouds, whirlpools, craters, acid, smoke ----
export function stepZones(w, dt) {
  for (const z of w.zones) {
    z.t -= dt; if (z.chase && z.t < 3.4) { const g = w.closest(z.x, z.y, 150); if (g) { const a = Math.atan2(g.y - z.y, g.x - z.x), d = Math.hypot(g.x - z.x, g.y - z.y); if (d > 6) { z.x += Math.cos(a) * 52 * dt; z.y += Math.sin(a) * 52 * dt; } } z.vx = z.vy = 0; } if (z.vx || z.vy) { z.x += z.vx * dt; z.y += z.vy * dt; } z.tick -= dt; const T = z.tw;
    if (z.k === 'vortex') { const P = (z.pull || 90) * dt; w.near.each(z.x, z.y, z.r, (f) => { const dx = z.x - f.x, dy = z.y - f.y, d = Math.hypot(dx, dy); if (d > 6) { const k = P * (1 - (f.fury || 0)) * (f.boss ? 0.12 : f.heavy ? 0.4 : 1) / d; f.x += dx * k - dy * k * 0.5; f.y += dy * k + dx * k * 0.5; f.held = 0.1; } }); if (z.t <= 0 && z.boom) blast(w, z.x, z.y, z.r * 0.8, z.boom, { p: z.p, t: T, el: 'void', pic: 'void' }); }
    if (z.tick <= 0) { z.tick = 0.4; if (z.foe) { if (z.dmg) for (const p of w.players) if (!p.down && Math.hypot(p.x - z.x, p.y - z.y) < z.r + 4) hitPlayer(w, p, z.dmg * 0.4, null); } else w.near.each(z.x, z.y, z.r, (f) => { if (f.F.move === 'fly' && z.k !== 'cloud') return; if (z.slow) slow(f, z.slow, 0.6); if (z.dmg) { hurt(w, f, z.dmg * 0.4, { p: z.p, t: T, el: z.el, quiet: 1 }); if (!f.dead && z.el) apply(w, f, z.el, z.dmg, T ? T.S : w.players[z.p]?.S, { p: z.p, t: T }); } if (z.mark) mark(f, z.mark, 1); if (z.chill) chill(w, f, z.chill, { p: z.p, t: T }); if (T && !f.dead) { leave(w, f, z.dmg * 0.4, T, z.p); if (T.X.stunC && w.R.chance(T.X.stunC * 0.12)) stun(w, f, 0.6); } }); }
  } w.zones = w.zones.filter((z) => z.t > 0);
}
export function stepMines(w, dt) { for (const m of w.mines) { m.t -= dt; m.arm -= dt; if (m.t <= 0) m.dead = true; if (m.arm > 0 || m.dead) continue; if (m.leap) { const g = w.closest(m.x, m.y, m.leap, (q) => q.F.move !== 'fly'); if (g) { m.dead = true; lob(w, { ...m, dead: false, k: 'mine', x: m.x, y: m.y, tx: g.x + g.vx * 0.3, ty: g.y + g.vy * 0.3, T: 0.32, top: 34 }); } continue; } w.near.each(m.x, m.y, 9, (f) => { if (f.F.move === 'fly') return; m.dead = true; burst(w, m); return false; }); } w.mines = w.mines.filter((m) => !m.dead); }
/** The clock on a body: burning, poison, thaw, stun. Returns how fast it may move (0 to 1). */
export function stepBody(w, f, dt) {
  f.hitT -= dt; f.block -= dt; f.stunCd -= dt; if (f.burn > 0) { f.burn -= dt; f.burnTk = (f.burnTk || 0) - dt; if (f.burnTk <= 0) { f.burnTk = 0.5; const by = f.burnBy || {}; hurt(w, f, f.burnD * 0.5, { p: by.p ?? -1, t: by.t, el: 'fire', quiet: 1 }); if (f.dead) return 0; const pl = w.players[by.p]; if (pl?.flags.pyre) w.near.each(f.x, f.y, f.r + 6, (g) => { if (g !== f && !(g.burn > 0)) { g.burn = 2.5; g.burnD = f.burnD * 0.8; g.burnBy = by; } }); } if (f.burn <= 0) f.burnD = 0; }
  if (f.poison > 0) { f.poison -= dt; f.poisTk = (f.poisTk || 0) - dt; if (f.poisTk <= 0) { f.poisTk = 0.5; const by = f.poisonBy || {}; hurt(w, f, f.poisonD * 0.5, { p: by.p ?? -1, t: by.t, el: 'poison', quiet: 1 }); if (f.dead) return 0; } if (f.poison <= 0) f.poisonD = 0; }
  if (f.mark && (f.mark.t -= dt) <= 0) f.mark = null; if (f.bounty && (f.bountyT -= dt) <= 0) f.bounty = 0; if (f.ward > 0) f.ward -= dt; if (f.haste > 0) f.haste -= dt; f.held -= dt; if (f.regen && f.hp < f.max) f.hp = Math.min(f.max, f.hp + f.max * f.regen * (1 - (f.fury || 0)) * dt);
  // Whoever has been kept from the stockpile much longer than the walk takes runs out of patience: control stops working, wounds stop closing, legs get faster. No wave lasts for ever.
  const fy = f.age > f.due ? Math.min(1, (f.age - f.due) / 40) : 0; if (fy > 0.4 && !(f.fury > 0.4)) ev(w, 'fury', f.id, Math.round(f.x), Math.round(f.y - f.r * 4), f.boss ? 1 : 0); f.fury = fy; if (fy) { f.frozen -= dt * 3 * fy; f.stun -= dt * 3 * fy; if (fy > 0.4) f.frog = f.fear = f.dance = 0; } if (f.frog > 0) f.frog -= dt; if (f.dance > 0) f.dance -= dt;
  if (f.frozen > 0) { f.frozen -= dt; return 0; } if (f.stun > 0) { f.stun -= dt; return 0; } if (f.fear > 0) f.fear -= dt; let v = 1; if (f.chill > 0) { f.chillT -= dt; if (f.chillT < 0) f.chill = Math.max(0, f.chill - dt * 0.5); v *= 1 - f.chill * 0.5; } if (f.slowT > 0) { f.slowT -= dt; v *= 1 - Math.min(0.75, f.slowK); } if (f.haste > 0) v *= 1 + f.hasteK; return fy ? (v + (1 - v) * fy) * (1 + 0.7 * fy) : v;
}
export { TILE, FOES };
