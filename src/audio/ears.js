// What nobody announces: steps, a heart that runs low, a skill that is back, the dead muttering, pets, the last seconds before a wave. Looks at the world
// once a frame and speaks up when something has changed. It only reads, and only what a guest's copy of the world has too (net/sync.js).
import { sfx, place, silent } from './audio.js';
import { floorCue } from './cues.js';
const TILE = 32, STRIDE = 27, some = (a, b) => a + Math.random() * (b - a);
export class Ears {
  constructor(run) { this.run = run; this.P = new Map(); this.F = new Map(); this.M = null; this.mutter = 3; this.t = 0; }
  update(dt) {
    const w = this.run.world, st = this.run.stage; this.t += dt; if (silent()) { this.M = null; this.P.clear(); this.F.clear(); return; } const at = place(st); for (const p of w.players) if (p.on !== false) this.person(p, w, st.isLocal(p.i), at, dt); if (!w.isTown) { this.dead(w, st, at, dt); this.job(w, at); }
  }
  /** Something fell past a line (or rose past it): once, and again only after it has been well on the other side. */
  dip(o, k, v, low, back) { if (o[k]) { if (v > back) o[k] = 0; return false; } if (v > low) return false; o[k] = 1; return true; }
  person(p, w, own, at, dt) {
    let o = this.P.get(p.i); const D = p.guns[p.gun].D, hand = p.deck.hand.length, full = (p.ammo[p.gun] || 0) > 0 || !D.slot; if (!o) { this.P.set(p.i, (o = { x: p.x, y: p.y, go: 0, gun: p.gun, skill: p.skillT, ult: p.ult, hand, hold: p.deck.hold, atk: 0, lift: 0, spin: p.spin, full, chat: some(6, 20) })); return; }
    const d = Math.hypot(p.x - o.x, p.y - o.y); o.x = p.x; o.y = p.y; if (!p.air && !p.down && d < 40) { o.go += d; if (o.go > STRIDE) { o.go = 0; const on = p.z > 4, [n, v] = on ? ['step_pave', 0.7] : floorCue(w.map.floors?.[Math.floor(p.y / TILE)]?.[Math.floor(p.x / TILE)]); at(n, p.x, p.y, v * (own ? 0.24 : 0.12), { gap: 0.1 }); } }
    const e = p.pet; if (e) { const id = e.id; if (e.atk > 0.02 && !(o.atk > 0.02)) at('pet_hit_' + id, e.x, e.y, own ? 0.3 : 0.16); o.atk = e.atk; o.chat -= dt; if (o.chat < 0) { o.chat = some(16, 40); if (!w.foes.length) at('pet_' + id, e.x, e.y, 0.35); } }
    if (p.lift > o.lift && Math.floor(p.lift * 6) > Math.floor(o.lift * 6)) at('revive_tick', p.x, p.y, 0.6, { p: 0.9 + p.lift * 0.5 }); o.lift = p.lift; if (!own) return;
    if (this.dip(o, 'hurt', p.hp / p.max, 0.3, 0.45) && !p.down) sfx('low_health', { v: 0.8, top: 1 }); if (w.isTown) return;
    if (p.gun !== o.gun) { sfx('weapon_swap', { v: 0.45 }); o.gun = p.gun; } else if (full && !o.full) sfx('reload', { v: 0.6 }); o.full = full; if (o.skill > 0 && p.skillT <= 0) sfx('ability_ready', { v: 0.45 }); o.skill = p.skillT; if (o.ult < 1 && p.ult >= 1) sfx('ultimate_ready', { v: 0.75, top: 1 }); o.ult = p.ult;
    if (D.spin) { if (p.spin > 0.12 && !(o.spin > 0.12)) sfx('spin_up', { v: 0.4 }); else if (o.spin > 0.5 && p.spin <= 0.5) sfx('spin_down', { v: 0.4 }); } o.spin = p.spin; const K = p.deck.hold; if (K !== o.hold && (K?.u ?? K?.s) !== (o.hold?.u ?? o.hold?.s)) sfx('hold', { v: 0.55 }); o.hold = K; if (!hand && o.hand && !K) sfx('deck_empty', { v: 0.6, wait: 0.2 }); o.hand = hand;
  }
  dead(w, st, at, dt) {
    const F = this.F, now = new Set(); for (const f of w.foes) {
      now.add(f.id); const q = (f.burn > 0 ? 1 : 0) | (f.poison > 0 ? 2 : 0) | (f.mark ? 4 : 0) | (f.ward > 0 ? 8 : 0), was = F.get(f.id); if (was === undefined) { if (f.elite && !f.boss) at('elite_' + f.elite, f.x, f.y, 0.7); } else if (q & ~was) { const n = q & ~was; at(n & 8 ? 'ward' : n & 4 ? 'marked' : n & 2 ? 'poison' : 'burn', f.x, f.y, 0.2, { gap: 0.4 }); } F.set(f.id, q);
    } for (const id of F.keys()) if (!now.has(id)) F.delete(id);
    this.mutter -= dt; if (this.mutter > 0 || !w.foes.length) return; this.mutter = some(1.1, 2.8) / Math.min(2, 1 + w.foes.length / 40); const c = st.cam, L = w.foes.filter((f) => f.x > c.x - 60 && f.y > c.y - 60 && f.x < c.x + c.w + 60 && f.y < c.y + c.h + 60), f = L[(Math.random() * L.length) | 0]; if (!f) return; if (f.boss) at('groan', f.x, f.y, 0.4, { p: 0.7 }); else at(f.k === 'hollow' && Math.random() < 0.4 ? 'ghost' : f.k === 'shambler' && Math.random() < 0.4 ? 'groan' : 'foe_' + f.k, f.x, f.y, 0.34);
  }
  /** The stockpile, the way to it, the clock and the wave. */
  job(w, at) {
    const S = w.stash, G = w.grid, sec = w.phase === 'build' ? Math.ceil(w.timer) : 99, left = w.phase === 'fight' ? w.leftNow | 0 : 0, way = w.map.spawns.reduce((a, s) => a + Math.min(9999, G.dist[G.i(s.x, s.y)] || 0), 0), ready = w.shakeM >= 1, mines = w.mines.reduce((a, m) => Math.max(a, m.id), 0), M = this.M; if (!M) { this.M = { sec, left, way, ready, mines, most: left, low: S.hp / S.max < 0.5 ? 1 : 0, bad: S.hp / S.max < 0.25 ? 1 : 0 }; return; }
    if (this.dip(M, 'bad', S.hp / S.max, 0.25, 0.35)) sfx('stash_critical', { v: 0.94, top: 1 }); else if (this.dip(M, 'low', S.hp / S.max, 0.5, 0.6)) sfx('stash_low', { v: 0.9, top: 1 });
    if (sec < M.sec && sec <= 5 && sec > 0) sfx('wave_timer', { v: 0.6, top: 1, p: sec === 1 ? 1.2 : 1, same: 1 }); if (left > M.most) M.most = left; if (left === 1 && M.left > 1 && M.most > 5) sfx('last_enemy', { v: 0.6 }); if (!left) M.most = 0; if (ready && !M.ready) sfx('shake_ready', { v: 0.75, top: 1 }); if (way < M.way - 14 && w.phase === 'build') sfx('path_open', { v: 0.5 });
    if (mines > M.mines) { const m = w.mines.find((q) => q.id === mines); if (m) at('mine_arm', m.x, m.y, 0.35); } Object.assign(M, { sec, left, way, ready, mines: Math.max(mines, M.mines) });
  }
}
