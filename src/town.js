// Herrington Hollow, today: everybody walks about on one screen, talks to whom they like, and shops in their own corner.
import { Run } from './run.js';
import { NPCS, CHATS } from './data/npcs.js';
import { MAPS } from './data/maps.js';
import { TILE } from './data/arsenal.js';
import { heroSheet } from './art/hero.js';
import { draw as put1, at } from './art/atlas.js';
import { put, frames, shadow, has } from './render/kit.js';
import { text, textW, wrap } from './core/font.js';
import { NEON } from './core/palette.js';
import { Shop } from './ui/shops.js';
import { Setup, Pause } from './ui/menu.js';
import { key } from './ui/art.js';
import { input } from './core/input.js';
import { music, place, sfx } from './audio/audio.js';
import { daily, shelf } from './meta/profile.js';
const one = (L) => L[(Math.random() * L.length) | 0], WALKERS = ['tobin', 'finn', 'nan', 'bess'], BEASTS = [['mutt', 18, 26], ['cat', 34, 20], ['crow', 40, 26], ['rat', 47, 21], ['goblin', 28, 33], ['mutt', 45, 31], ['hedgehog', 12, 27]];
class Folk {
  constructor(v) { this.id = v.id; this.N = NPCS[v.id]; this.x = this.hx = v.x * TILE; this.y = this.hy = v.y * TILE; this.walks = WALKERS.includes(v.id); this.t = Math.random() * 9; this.wait = 1 + Math.random() * 4; this.dx = 1; this.up = 0; this.step = 0; }
  tick(dt, w) {
    this.t += dt; if (this.sayT > 0) this.sayT -= dt; this.mov = 0; const near = w.players.filter((p) => p.on).reduce((b, p) => { const d = Math.hypot(p.x - this.x, p.y - this.y); return d < b[1] ? [p, d] : b; }, [null, 70]); if (near[0]) { this.dx = near[0].x < this.x ? -1 : 1; this.up = 0; return; } if (!this.walks) return; this.wait -= dt; if (this.wait > 0) return; if (!this.to) { const a = Math.random() * 6.28, r = 30 + Math.random() * 80; this.to = [this.hx + Math.cos(a) * r, this.hy + Math.sin(a) * r * 0.7]; this.tt = 4; } const X = this.to[0] - this.x, Y = this.to[1] - this.y, d = Math.hypot(X, Y); this.tt -= dt; const v = this.id === 'finn' ? 62 : 26; if (d < 4 || this.tt < 0) { this.to = null; this.wait = 2 + Math.random() * 6; return; } const nx = this.x + (X / d) * v * dt, ny = this.y + (Y / d) * v * dt, i = w.grid.at(nx, ny); if (i < 0 || w.grid.c[i] > 1) { this.to = null; this.wait = 1; return; } this.x = nx; this.y = ny; this.mov = 1; this.step += v * dt; if (Math.abs(X) > 2) this.dx = X < 0 ? -1 : 1; this.up = Y < 0 && Math.abs(Y) > Math.abs(X) * 1.4 ? 1 : 0;
  }
  draw(g, c) { const x = Math.round(this.x - c.x), y = Math.round(this.y - c.y); shadow(g, x, y, 11); if (!has('h_body')) { g.fillStyle = '#c78bff'; g.fillRect(x - 7, y - 34, 14, 34); return; } const s = heroSheet(this.N.look), clip = this.mov ? 'run' : this.sayT > 0 && ((this.t * 3) | 0) % 4 === 0 ? 'cheer' : 'idle', n = s.kind.clips[clip]?.[1] || 1; put1(g, s, at(s, clip, this.up, this.mov ? ((this.step / 7) | 0) % n : ((this.t * 5) | 0) % n), x, y, this.dx < 0); }
}
class Beast {
  constructor(id, x, y) { this.id = id; this.x = this.hx = x * TILE; this.y = this.hy = y * TILE; this.t = Math.random() * 9; this.wait = Math.random() * 5; this.dx = 1; this.st = (Math.random() * 3) | 0; }
  tick(dt, w) { this.t += dt; this.wait -= dt; this.mov = 0; if (this.wait > 0) return; if (!this.to) { const a = Math.random() * 6.28, r = 20 + Math.random() * 110; this.to = [this.hx + Math.cos(a) * r, this.hy + Math.sin(a) * r * 0.7]; this.tt = 3; } const X = this.to[0] - this.x, Y = this.to[1] - this.y, d = Math.hypot(X, Y); this.tt -= dt; if (d < 4 || this.tt < 0) { this.to = null; this.wait = 1 + Math.random() * 5; return; } const v = 58, nx = this.x + (X / d) * v * dt, ny = this.y + (Y / d) * v * dt, i = w.grid.at(nx, ny); if (i < 0 || w.grid.c[i] > 1) { this.to = null; this.wait = 0.5; return; } this.x = nx; this.y = ny; this.mov = 1; if (Math.abs(X) > 2) this.dx = X < 0 ? -1 : 1; this.up = Y < 0 && Math.abs(Y) > Math.abs(X) ? 1 : 0; }
  draw(g, c) { const x = this.x - c.x, y = this.y - c.y, k = 'pet_' + this.id, clip = this.mov ? 'walk' : 'idle'; shadow(g, x, y, 7, 0.35); put(g, k, x, y, this.t * (this.mov ? 11 : 5) % (frames(k, clip) || 1), { clip, v: 0, view: this.up ? 1 : 0, flip: this.dx < 0, fill: BEAST_FILL[this.id] }); }
}
const BEAST_FILL = {};
export class Town extends Run {
  constructor(people, app, o = {}) {
    super(people, o.world ? o : { map: 'town', diff: 'normal', seed: 11, look: o.look }); this.app = app; this.folk = MAPS.town.vendors.filter((v) => NPCS[v.id]).map((v) => new Folk(v)); this.beasts = BEASTS.map((b) => new Beast(...b)); this.world.npcs = [...this.folk, ...this.beasts]; this.top = { draw: (g, w, st, uw) => this.sign(g, uw), hear() {} }; this.chat = 3; for (const { P } of this.people) { daily(P); shelf.put(P); }
  }
  update(dt) {
    super.update(dt); music('town'); const w = this.world, P = input.pointer; for (const n of w.npcs) n.tick(dt, w); this.chatter(dt);
    for (const t of this.pilots) { const p = t.p(w), D = t.dev; t.near = null; if (!p || this.overlay || t.mode !== 'play') continue; let bd = 52; for (const n of this.folk) { const d = Math.hypot(n.x - p.x, (n.y - p.y) * 1.1); if (d < bd) { bd = d; t.near = n; } } const click = (t.mouse || t.isTouch) && P.hit && !P.used && !t.over && !t.onButton && (() => { const [x, y] = this.stage.toWorld(P.x, P.y); return this.folk.find((n) => Math.abs(n.x - x) < 20 && y < n.y + 8 && y > n.y - 56 && Math.hypot(n.x - p.x, n.y - p.y) < 130); })(); if (click) t.near = click; if (t.near && (click || D.hit.ok || D.hit.tower || D.hit.skill)) { P.used = true; this.talk(t, t.near); D.hit = {}; continue; } if (D.hit.ready || D.hit.dup) { D.hit = {}; this.go(t); } else if (D.hit.pause) { D.hit = {}; this.overlay = new Pause(D, this.app, t); sfx('pause'); } }
  }
  /** Out of the gate. Guests wait for the host to choose. */
  go(t) { if (this.app.guest) { t.say('The host picks the place', '#8ff0ff'); return; } sfx('open'); this.overlay = new Setup(t.dev, this.app, t.P); this.overlay.stops = false; }
  talk(t, n) { if (n.id === 'gorm') { n.say = one(n.N.says); n.sayT = 3; sfx('talk_gorm', { v: 0.7 }); this.go(t); return; } if (n.N.shop) { sfx('open', { v: 0.5 }); sfx('talk_' + n.id, { v: 0.7 }); t.open(new Shop(t, n)); return; } const L = n.N.says; if (n.sayT > 0) sfx('dialogue_next', { v: 0.5 }); n.i = ((n.i ?? (Math.random() * L.length) | 0) + 1) % L.length; n.say = L[n.i]; n.sayT = 5; sfx('talk_' + n.id, { v: 0.7 }); }
  voice(n) { place(this.stage)('talk_' + n.id, n.x, n.y, 0.35); }
  /** Two of them say something to each other now and then. */
  chatter(dt) { this.chat -= dt; if (this.line2) { this.line2.t -= dt; if (this.line2.t <= 0) { const q = this.line2; q.n.say = q.s; q.n.sayT = 3.4; this.voice(q.n); this.line2 = null; } } if (this.chat > 0) return; this.chat = 7 + Math.random() * 8; const c = this.stage.cam, L = this.folk.filter((n) => n.x > c.x && n.x < c.x + c.w && n.y > c.y && n.y < c.y + c.h && !(n.sayT > 0)); if (L.length < 2) return; const a = one(L), b = L.filter((n) => n !== a).sort((m, n) => Math.hypot(m.x - a.x, m.y - a.y) - Math.hypot(n.x - a.x, n.y - a.y))[0], q = one(CHATS); a.say = q[0]; a.sayT = 3.4; this.voice(a); this.line2 = { n: b, s: q[1], t: 1.9 }; }
  above(g, c) { for (const n of this.folk) { const x = Math.round(n.x - c.x), y = Math.round(n.y - c.y), near = this.pilots.filter((t) => t.near === n); if (n.sayT > 0) bubble(g, n.say, x, y - 58); else if (near.length) { const s = n.N.n, w = textW(s); text(g, s, x, y - 66, { align: 0.5, color: '#fff', outline: '#170c28' }); if (n.N.t) text(g, n.N.t, x, y + 6, { align: 0.5, color: '#c8b8e8', outline: '#170c28' }); void w; const t = near[0]; if (t.dev.kind !== 'touch') key(g, t.dev.face, t.dev.kind === 'kb' ? 'tower' : 'ok', x - 6, y - 80 + Math.round(Math.sin(this.t * 5))); } } }
  /** Said once on arrival, then the fountain has the place to itself. */
  sign(g, uw) { const s = 'HERRINGTON HOLLOW', k = Math.min(1, (7 - this.t + (this.signT ??= this.t)) / 1.2); if (k <= 0) return; const y = uw < 470 ? 48 : 8; /* below the buttons on a phone held upright */ g.globalAlpha = k; text(g, s, uw / 2, y, { align: 0.5, scale: 2, color: NEON.gold, outline: '#170c28' }); text(g, 'Population: mostly', uw / 2, y + 19, { align: 0.5, color: '#f4ecff', outline: '#170c28' }); g.globalAlpha = 1; }
}
/** A paper speech bubble with a tail. */
export function bubble(g, s, x, y) { const L = wrap(s, 130), w = Math.max(...L.map((q) => textW(q))) + 12, h = L.length * 10 + 8, X = Math.round(x - w / 2), Y = Math.round(y - h); g.fillStyle = '#170c28'; g.fillRect(X - 1, Y, w + 2, h); g.fillRect(X, Y - 1, w, h + 2); g.fillStyle = '#f6eedc'; g.fillRect(X, Y, w, h); g.fillStyle = '#d8c8b0'; g.fillRect(X, Y + h - 2, w, 2); for (let i = 0; i < 5; i++) { g.fillStyle = '#170c28'; g.fillRect(x - 5 + i, Y + h + i, 10 - i * 2, 1); g.fillStyle = '#f6eedc'; g.fillRect(x - 4 + i, Y + h + i - 1, Math.max(0, 8 - i * 2), 1); } L.forEach((q, i) => text(g, q, x, Y + 5 + i * 10, { align: 0.5, color: '#3a2438', shadow: false })); }
