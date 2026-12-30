// How the towers of the Street Witch, the Night Chef and the Headliner behave. The same bargain as in towers.js: one function a kind, called every tick with
// a tower whose worth is already worked out (tune), and everything seen or heard goes through events.
import { TILE } from '../data/arsenal.js';
import { cashMul } from '../data/foes.js';
import { TAU, angDiff } from '../core/util.js';
import { ev, hurt, after, chill, stun, blast, shoot, lob, heal } from './combat.js';
import { pick, roll, face, fired, ready, again, many } from './towers.js';
import { knot, later, rewind } from './tricks.js';
const BREW = ['fire', 'ice', 'poison'];
/** One honest hit: luck, damage, and whatever its talents leave behind. o.bare: the element is only a colour, it does not take hold. */
const hit = (w, t, f, k = 1, o = {}) => { const c = roll(w, t); hurt(w, f, t.dmg * k * c, { p: t.own, t, crit: c > 1, ...o }); if (!f.dead) after(w, { p: t.own, el: o.bare ? null : o.el, kind: o.quiet && !(t.X.splash && w.R.chance(0.2)) ? 'splash' : '' }, f, t.dmg * k, t.S, t); };
const gone = (t, f) => f.dead || Math.hypot(f.x - t.px, f.y - t.py) > t.range + f.r;
/** Somebody to throw at, looked for a few times a second. Walls do not matter to things that fly in an arc. */
const throwAt = (w, t) => { if (t.re-- <= 0 || !t.tar || gone(t, t.tar)) { t.tar = pick(w, t, { los: false }); t.re = 12; } return t.tar; };
/** Keep a list of n victims: L of { f, h }. The gone are dropped, new ones are looked for eight times a second. */
function locks(w, t, n) { const L = (t.lk = (t.lk || []).filter((q) => !gone(t, q.f) && w.grid.los(t.px, t.py, q.f.x, q.f.y))); if (L.length < n && t.re-- <= 0) { t.re = 8; const f = pick(w, t, { skip: (g) => L.some((q) => q.f === g) }); if (f) { L.push({ f, h: 0, s: 0 }); fired(w, t); } } t.busy = L.length ? 1 : 0; t.tar = L[0]?.f || null; return L; }
/** The way up the path from beside tower t, through f and past it: a list of points. */
function lane(w, t, f, len) { const G = w.grid, i = G.at(f.x, f.y); if (i < 0 || G.dist[i] >= 1e9) return null; const P = G.path(i).slice(0, 14), at = (q) => [((q % G.w) + 0.5) * TILE, (((q / G.w) | 0) + 0.5) * TILE]; let j = 0, bd = 1e18; P.forEach((q, k) => { const d = w.d2(q, t.px, t.py); if (d < bd) { bd = d; j = k; } }); const L = P.slice(0, j + 1).reverse().map(at); L.push(...w.trailBack(f, Math.max(0, len - j * TILE))); return L; }
// Bosses are never frightened, tied, or sent back. They only get hit, half again as hard.
export const MORE = {
  // ---- Street Witch
  brew(w, t, dt) { t.cd -= dt; const f = throwAt(w, t); if (!f || t.cd > 0) return; again(w, t); fired(w, t); for (let i = 0, n = many(w, t.proj); i < n; i++) { t.brew = ((t.brew ?? 2) + 1) % 3; const el = BREW[t.brew], T = 0.45 + Math.hypot(f.x - t.px, f.y - t.py) / 420, c = roll(w, t), o = i ? 34 : 0; lob(w, { k: 'flask', x: t.px, y: t.py - 24, tx: f.x + f.vx * T * 0.9 + w.R.range(-o, o), ty: f.y + f.vy * T * 0.9 + w.R.range(-o, o), T, dmg: t.dmg * c, crit: c > 1, r: t.D.splash * t.area, p: t.own, tw: t, el, also: t.X.stew ? BREW.filter((e) => e !== el) : null, puddle: t.X.puddle, small: 1 }); } },
  bowl(w, t, dt) {
    if (!ready(t, dt)) return; const f = pick(w, t, { los: false, skip: (q) => q.F.move === 'fly' }), L = f && lane(w, t, f, t.range * 1.3); if (!L || L.length < 2) { t.cd = 0.15; return; } again(w, t); fired(w, t); const big = t.X.bigN && t.shots % t.X.bigN === 0, n = many(w, t.proj);
    for (let i = 0; i < n; i++) { const c = roll(w, t), o = (i - (n - 1) / 2) * 15; shoot(w, { k: big ? 'pumpkin_big' : 'pumpkin_shot', x: t.px, y: t.py, sx: t.px, sy: t.py, a: 0, v: t.D.spd * (big ? 0.85 : 1), lane: L.map(([x, y]) => [x + o, y + o * 0.5]), dmg: t.dmg * c * (big ? 2.5 : 1), crit: c > 1, p: t.own, tw: t, pierce: 999, w: (big ? 24 : 12) * t.area, knock: t.D.knock, life: 12, rebound: t.X.rebound || 0, seeds: t.X.seeds || 0 }); }
  },
  fear(w, t, dt) { if (!ready(t, dt)) return; const L = w.near.list(t.px, t.py, t.range).filter((f) => f.boss || (!(f.fury > 0.4) && !(f.fearCd > w.time))).sort((a, b) => a.way - b.way).slice(0, t.D.n_ + (t.X.more || 0)); if (!L.length) { t.cd = 0.15; return; } again(w, t); fired(w, t); t.tar = L[0]; ev(w, 'nova', t.px, t.py, Math.round(t.range), 'fear'); for (const f of L) { if (f.boss) { hit(w, t, f, 1.5); continue; } f.fear = t.D.fear * (1 + (t.X.fearx || 0)) * (f.heavy ? 0.6 : 1); f.fearCd = w.time + f.fear + 4; hit(w, t, f); } },
  focus(w, t, dt) {
    const L = locks(w, t, t.proj - (t.D.proj || 1) + 1 + (t.X.locks || 0)), max = t.D.hot * (1 + (t.X.hotmax || 0)); for (const q of L) q.h = Math.min(max, q.h + (dt * max * (1 + (t.X.hotx || 0))) / 3); if (!L.length || !ready(t, dt)) return; again(w, t); t.kick = 0.06;
    for (const q of L) { const f = q.f, x = f.x, y = f.y; if ((q.s -= 1) <= 0) { q.s = 4; ev(w, 'beamTo', t.id, f.id, 0.56, q.h > t.D.hot * 0.6 ? 'crystal2' : 'crystal'); } hit(w, t, f, 1 + q.h, { el: 'void', quiet: 1 }); if (t.X.fork) { const G = w.near.list(x, y, 84).filter((g) => g !== f && !g.dead).slice(0, t.X.fork); if (G.length && q.s === 4) ev(w, 'ray', [[Math.round(x), Math.round(y - f.r)], ...G.map((g) => [Math.round(g.x), Math.round(g.y - g.r)])], 'crystal'); for (const g of G) hit(w, t, g, (1 + q.h) * 0.4, { el: 'void', quiet: 1 }); } }
  },
  luck(w, t, dt) {
    if (!ready(t, dt)) return; const f = w.crowd(t.px, t.py, t.range, 46); if (!f) { t.cd = 0.2; return; } again(w, t); fired(w, t); const n = many(w, t.proj) - 1 + (t.X.triN && t.shots % t.X.triN === 0 ? 3 : 1), L = w.near.list(t.px, t.py, t.range);
    for (let i = 0; i < n; i++) { const g = i ? w.R.pick(L) : f, c = roll(w, t), T = 0.95 + i * 0.2, x = g.x + g.vx * T * 0.8, y = g.y + g.vy * T * 0.8; lob(w, { k: 'piano', x, y, tx: x, ty: y, T, top: -300, dmg: t.dmg * c, crit: c > 1, r: t.D.splash * t.area, p: t.own, tw: t, el: 'phys', pic: 'piano', knock: 90 }); } ev(w, 'cat', t.id, Math.round(f.x), Math.round(f.y));
  },
  // ---- Night Chef
  sear(w, t, dt) { if (!ready(t, dt)) return; again(w, t); const L = w.near.list(t.px, t.py, t.range * (0.85 + t.area * 0.15)); t.busy = L.length ? 1 : 0; if (!L.length) return; t.kick = 0.1; if ((t.tick = (t.tick || 0) + 1) % 4 === 1) fired(w, t); for (const f of L) hit(w, t, f, 1 + (t.X.hotk || 0), { el: 'fire', quiet: 1 }); },
  pop(w, t, dt) { t.cd -= dt; const f = throwAt(w, t); t.busy = f ? 1 : 0; if (!f || t.cd > 0) return; again(w, t); fired(w, t); for (let i = 0, n = many(w, t.proj); i < n; i++) { const T = 0.42 + Math.hypot(f.x - t.px, f.y - t.py) / 420, c = roll(w, t); lob(w, { k: 'kernel', x: t.px, y: t.py - 26, tx: f.x + f.vx * T + w.R.range(-18, 18), ty: f.y + f.vy * T + w.R.range(-18, 18), T, dmg: t.dmg * c, crit: c > 1, r: t.D.splash * t.area, p: t.own, tw: t, el: t.X.flav ? w.R.pick(BREW) : 'phys', pic: 'pop', small: 1 }); } },
  gust(w, t, dt) {
    if (!ready(t, dt)) return; const f = pick(w, t); if (!f) { t.cd = 0.1; return; } again(w, t); fired(w, t); const all = t.X.roundN && t.shots % t.X.roundN === 0, a = (t.ang = Math.atan2(f.y - t.py, f.x - t.px)), wide = all ? Math.PI : t.D.arc * (1 + (t.X.arcx || 0)) * t.area; ev(w, 'cone', t.px, t.py, +a.toFixed(2), Math.round(t.range), +wide.toFixed(2), 'ice');
    for (const g of w.near.list(t.px, t.py, t.range)) { if (Math.abs(angDiff(a, Math.atan2(g.y - t.py, g.x - t.px))) > wide + 0.12) continue; chill(w, g, t.D.chill * (1 + (t.S.chill || 0)), { p: t.own, t }); hit(w, t, g, 1, { el: 'ice', bare: 1, x: t.px, y: t.py, knock: t.X.shove ? 150 : 0 }); }
  },
  tie(w, t, dt) { if (!ready(t, dt)) return; const f = w.crowd(t.px, t.py, t.range, 70); if (!f) { t.cd = 0.15; return; } const L = w.near.list(f.x, f.y, 120).filter((g) => !g.tie && g.F.move !== 'fly').slice(0, t.D.ties + (t.X.ties || 0)); if (!L.length) { t.cd = 0.3; return; } again(w, t); fired(w, t); for (const g of L) hit(w, t, g); const A = L.filter((g) => !g.dead && !g.boss); if (A.length > 1) knot(w, A, { t: 4, k: t.D.share + (t.X.share || 0), reel: t.X.reel }); },
  serve(w, t, dt) {
    if (w.phase !== 'fight' || !ready(t, dt)) return; again(w, t); fired(w, t); const rivals = w.towers.filter((o) => o.k === t.k && o.own === t.own).length; w.cashOut(t.D.pay * (1 + 0.25 * (t.lv - 1)) / Math.sqrt(rivals) * cashMul(Math.max(1, w.wave)) * (1 + (t.X.pay || 0) + t.tip) * (w.R.chance(t.luck) ? 2 : 1), t.px, t.py - 20, 1); ev(w, 'serve', t.id);
    for (const p of w.players) if (p.on && !p.down && Math.hypot(p.x - t.px, p.y - t.py) < t.range) { heal(w, p, p.max * (0.03 + (t.X.soup || 0))); if (t.X.pep) p.buff.pep = t.X.pep; } if (t.X.bag && w.R.chance(t.X.bag)) w.drops.push({ id: w.uid(), k: 'heart', v: 1, x: t.px, y: t.py + 18, t: 25, vz: 150, z: 20, pull: true });
  },
  // ---- Headliner
  wave(w, t, dt) {
    t.cd -= dt; if (t.re-- <= 0 || !t.tar || gone(t, t.tar)) { t.tar = pick(w, t); t.re = 12; } const f = t.tar; t.busy = f ? 1 : 0; if (!f || !face(t, Math.atan2(f.y - t.py, f.x - t.px), dt, 7) || t.cd > 0) return; again(w, t); fired(w, t); const fat = t.X.fat ? 1.8 : 1, W = t.D.w * fat * t.area;
    for (let i = 0, n = many(w, t.proj); i < n; i++) { const c = roll(w, t), o = (i - (n - 1) / 2) * W * 1.5, x = t.px - Math.sin(t.ang) * o, y = t.py + Math.cos(t.ang) * o; shoot(w, { k: t.X.fat ? 'soundwave' : 'soundwave_s', x: x + Math.cos(t.ang) * 14, y: y - 8 + Math.sin(t.ang) * 10, sx: t.px, sy: t.py, a: t.ang, v: t.D.spd, dmg: t.dmg * c, crit: c > 1, p: t.own, tw: t, pierce: 99, w: W, knock: t.D.knock * (1 + (t.X.knockx || 0) + (t.S.knock || 0)), life: (t.range * 1.25) / t.D.spd }); }
  },
  beams(w, t, dt) {
    t.ang = (t.ang + (dt * 0.9 * t.rate) / t.D.rate) % TAU; const L = w.near.list(t.px, t.py, t.range); t.busy = L.length ? 1 : 0; if (!L.length || !ready(t, dt)) return; again(w, t); t.kick = 0.05; if ((t.tick = (t.tick || 0) + 1) % 12 === 1) fired(w, t); const n = beamsOf(t), done = new Set(), dance = (f) => { if (t.X.dance && !f.dead && !f.boss && !(f.danceCd > w.time) && w.R.chance(t.X.dance)) { f.dance = 1.4; f.danceCd = w.time + 6; } };
    for (let i = 0; i < n; i++) { const a = t.ang + (i / n) * TAU; w.inLine(t.px, t.py, a, w.rayLen(t.px, t.py, a, t.range), t.X.fat ? 13 : 6, (f) => { if (!done.has(f)) { done.add(f); hit(w, t, f, 1, { quiet: 1 }); dance(f); } }); }
    if (t.X.seek) { const f = pick(w, t, { target: 'strong' }); if (f) { if (t.tick % 3 === 0) ev(w, 'beamTo', t.id, f.id, 0.55, 'spot'); hit(w, t, f, 1.5, { quiet: 1 }); dance(f); } }
  },
  beat(w, t, dt) {
    if (!ready(t, dt)) return; const L = w.near.list(t.px, t.py, t.range * 2); if (!L.length) { t.cd = 0.1; return; } again(w, t); fired(w, t); const big = t.shots % (t.X.early ? 3 : 4) === 0, k = big ? 1.6 * (1 + (t.X.boomx || 0)) : 1; ev(w, 'drum', t.id, big ? 1 : 0, Math.round(t.range));
    for (const f of L) if (Math.hypot(f.x - t.px, f.y - t.py) <= t.range + f.r) { hit(w, t, f, k, { x: t.px, y: t.py, knock: big ? (t.X.boomx ? 150 : 40) : 0 }); if (big && t.X.stop) stun(w, f, 0.7); }
    if (big) for (const o of w.towers) if (o !== t && o.D && o.D.ai !== 'beat' && Math.hypot(o.px - t.px, o.py - t.py) <= t.range * (t.X.cue ? 2 : 1)) { o.cd -= 1; ev(w, 'cue', o.id); }
  },
  rewind(w, t, dt) { if (!ready(t, dt)) return; const L = w.near.list(t.px, t.py, t.range).filter((f) => f.boss || (!f.drag && !(f.fury > 0.3) && !(f.rewCd > w.time) && f.F.move !== 'fly' && f.F.move !== 'float')).sort((a, b) => a.way - b.way).slice(0, t.D.n_ + (t.X.more || 0) + many(w, t.proj) - 1); if (!L.length) { t.cd = 0.15; return; } again(w, t); fired(w, t); t.tar = L[0]; ev(w, 'rewind', t.id, L.filter((f) => !f.boss).map((f) => f.id)); for (const f of L) { if (f.boss) { hit(w, t, f, 1.5); continue; } f.rewCd = w.time + 7; rewind(w, f, t.D.pull * (1 + (t.X.back || 0)) * (f.heavy ? 0.5 : 1)); hit(w, t, f); } },
  multi(w, t, dt) {
    const L = locks(w, t, t.D.n_ + t.proj - 1 + (t.X.locks || 0)); if (!L.length || !ready(t, dt)) return; again(w, t); t.kick = 0.05;
    for (const q of L) { const f = q.f, x = f.x, y = f.y; if ((q.s -= 1) <= 0) { q.s = 3; ev(w, 'beamTo', t.id, f.id, 0.55, 'laser'); } hit(w, t, f, 1, { el: 'shock', bare: 1, quiet: 1 }); if (t.X.prism) { const g = w.closest(x, y, 96, (p) => p !== f && !L.some((o) => o.f === p)); if (g) { if (q.s === 3) ev(w, 'ray', [[Math.round(x), Math.round(y - f.r)], [Math.round(g.x), Math.round(g.y - g.r)]], 'laser'); hit(w, t, g, 0.6, { el: 'shock', bare: 1, quiet: 1 }); } } }
  },
  jets(w, t, dt) {
    if (!ready(t, dt)) return; const L = w.near.list(t.px, t.py, t.range).sort((a, b) => a.way - b.way); if (!L.length) { t.cd = 0.15; return; } again(w, t); fired(w, t); const n = t.X.finaleN && t.shots % t.X.finaleN === 0 ? 10 : t.D.n_ + (t.X.jets || 0) + many(w, t.proj) - 1, S = [], r = t.D.splash * t.area * (1 + (t.X.wide || 0)); for (const f of L) { if (S.length >= n) break; if (S.every((s) => Math.hypot(s[0] - f.x, s[1] - f.y) > r)) S.push([f.x + f.vx * 0.3, f.y + f.vy * 0.3]); } while (S.length < n) { const f = w.R.pick(L); S.push([f.x + w.R.range(-50, 50), f.y + w.R.range(-40, 40)]); }
    S.forEach(([x, y], i) => later(w, 0.28 + i * 0.06, () => { blast(w, x, y, r, t.dmg * roll(w, t), { p: t.own, t, el: 'fire', pic: 'jet', knock: 60, leave: 1, stun: t.X.stunC && w.R.chance(t.X.stunC) ? 0.7 : 0 }); if (t.X.scorch) scorch(w, t, x, y, r); })); ev(w, 'cues', S.map(([x, y]) => [Math.round(x), Math.round(y)]), Math.round(r));
  },
};
/** How many beams the mirror ball throws: the picture asks too. */
export const beamsOf = (t) => t.D.beams + (t.X.beams || 0) + Math.floor(t.proj - 0.99);
/** Ground that goes on burning. */
export function scorch(w, t, x, y, r) { w.zones.push({ id: w.uid(), k: 'fire', x, y, r: r * 0.7, t: 3, dmg: t.dmg * 0.22, el: 'fire', p: t.own, tw: t, tick: 0.2 }); }
