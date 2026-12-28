// A run: the world, the stage and the people on this screen, tied together. The world may live here, or on somebody else's machine (net/).
import { World, DT } from './sim/world.js';
import { Stage } from './render/stage.js';
import { Pilot } from './ui/hud.js';
import { text } from './core/font.js';
import { key } from './ui/art.js';
import './ui/touch.js';
import { Top } from './ui/top.js';
import { input } from './core/input.js';
import { hear, music, sfx } from './audio/audio.js';
import { specOf, bank, beat, quest, shelf } from './meta/profile.js';
import { uid } from './core/util.js';
import { Pause, Over, Seat, Lost } from './ui/menu.js';
export const share = (n, k, W, H) => (n === 1 ? { x: 0, y: 0, w: W, h: H } : n === 2 ? { x: k ? W / 2 : 0, y: 0, w: W / 2, h: H } : { x: k % 2 ? W / 2 : 0, y: k > 1 ? H / 2 : 0, w: W / 2, h: H / 2 });
/** Two people lean on the lower corners; with three or four the first two sit on top. */
export const lean = (n, k) => ({ right: k % 2 === 1, top: n > 2 && k < 2 });
export class Run {
  /** people: [{ dev, P }]; o: { map, diff, wave, seed, stash, save } or { world, slots } when somebody else hosts */
  constructor(people, o) {
    this.o = o; this.world = o.world || new World({ ...o, specs: people.map((q) => q.spec || specOf(q.P)) }); const at = o.slots || people.map((_, i) => i), here = people.map((q, i) => [q, at[i]]).filter(([q]) => q.dev), slots = here.map((q) => q[1]); this.all = people; this.people = people.filter((q) => q.dev); this.rid = o.rid || uid(); this.pilots = here.map(([q, i], k) => { const t = new Pilot(q.dev, q.P, i); t.k = k; this.purse(t); return t; }); this.stage = new Stage(this.world, slots, o.look || {}); this.stage.evs = []; this.stage.eyes = () => { const L = this.pilots.map((t) => t.eye(this.world)).filter(Boolean); return L.length ? L : null; }; this.top = new Top(); this.acc = 0; this.t = 0; this.paused = false; this.tune = null; this.ev = [];
  }
  /** What of this run's winnings a person has had already. It is kept with the person, so leaving and coming back never pays twice. */
  purse(t) { if (t.P.nr?.id !== this.rid) t.P.nr = { id: this.rid, seen: { kills: this.world.players[t.i]?.kills || 0 } }; t.seen = t.P.nr.seen; }
  /** Somebody not playing yet presses a button: they get a corner to choose who they are, and drop in. */
  joiners() {
    if (!this.app || this.quiet) return; if (this.seat) { const s = this.seat; if (s.gone || s.dev.lost) { s.dev.taken = false; s.dev.mute = false; this.seat = null; } else if (s.go && s.P) { this.seat = null; s.P.opts.col = s.n; shelf.put(s.P); this.app.joined ? this.app.joined(s.dev, s.P) : this.add(s.dev, s.P); } return; }
    if (this.pilots.length >= 4 || this.overlay || (this.world.players.filter((p) => p.on).length >= 4)) return; for (const d of input.devices) { if (d === input.touch || d.taken || d.echo || this.pilots.some((t) => t.dev === d) || !(d.hit.ok || (d.kind === 'pad' && d.hit.pause))) continue; d.hit = {}; const used = this.world.players.filter((p) => p.on).map((p) => p.spec.col), n = [0, 1, 2, 3].find((i) => !used.includes(i)) ?? 0; this.seat = new Seat(d, n, { taken: (P) => this.pilots.some((t) => t.P === P), go: () => 'Jump in' }); sfx('ok'); break; }
  }
  /** A controller that went to sleep: wait for it, or let another one take over that hero. */
  missing() {
    if (this.quiet || !this.app) return; const L = this.overlay instanceof Lost ? this.overlay : null; if (!L) { const t = this.pilots.find((q) => q.dev.lost); if (t && !(this.overlay && this.over)) { const q = new Lost(this.app, t); q.under = this.overlay; this.overlay = q; for (const o of this.pilots) o.dev.hit = {}; sfx('no'); } return; }
    if (!L.t.dev.lost) { L.close(); return; } const d = input.devices.find((q) => q !== input.touch && !q.taken && !q.echo && !this.pilots.some((t) => t.dev === q) && (q.hit.ok || (q.kind === 'pad' && q.raw.length))); if (d) { d.hit = {}; L.t.dev.taken = false; L.t.hand(d); const p = this.people.find((q) => q.P === L.t.P); if (p) p.dev = d; L.close(); sfx('ok'); d.buzz(140, 0.5); }
  }
  /** Controllers that lie about unused are told how to join. */
  invite(g, uw, uh, n) {
    if (this.seat || this.overlay || n > 3 || this.pilots[0].isTouch || this.world.players.filter((p) => p.on).length > 3) return; const L = input.pads.filter((d) => d.live && !d.taken && !this.pilots.some((t) => t.dev === d)); if (!L.length || (this.t % 12 > 5 && n !== 3)) return; const s = 'jump in', x = n === 3 ? uw * 0.75 : n === 1 ? uw - 96 : uw / 2 - 30, y = n === 3 ? uh * 0.75 : uh - 22; text(g, s, x + (key(g, L[0].face, 'ok', x, y) || 0) + 4, y + 1, { color: '#a8ff3f', outline: '#170c28' });
  }
  update(dt) {
    const w = this.world; this.t += dt; this.missing(); this.joiners(); if (this.app && !this.quiet && !w.isTown && !this.overlay) { for (const t of this.pilots) if (t.mode === 'play' && t.dev.hit.pause) { t.dev.hit = {}; this.overlay = new Pause(t.dev, this.app, t); break; } if (this.over) this.overlay = new Over(this.pilots[0].dev, this.app, false); else if (this.won) { this.won = false; this.overlay = new Over(this.pilots[0].dev, this.app, true); } } if (w.fade) w.fade(dt); const I = {}; for (const t of this.pilots) { const q = this.overlay ? { mx: 0, my: 0 } : t.update(dt, w, this.stage), old = this.held?.[t.i]; I[t.i] = old ? { ...q, skill: q.skill || old.skill, ult: q.ult || old.ult, gun: q.gun ?? old.gun, cycle: q.cycle || old.cycle } : q; } this.drive?.(I, dt); this.net?.inputs?.(I, this.held);
    const solo = this.pilots.length === 1 && this.pilots[0].mode === 'bag' && !w.isTown; if ((this.overlay?.stops || solo) && !w.remote && !this.shared) { this.held = null; this.flush(); return; } if (this.paused) { this.held = null; return; } this.acc = Math.min(this.acc + dt * (w.remote ? 1 : w.speed || 1), 0.12 * (w.speed || 1)); let n = 0; while (this.acc >= DT) { this.acc -= DT; w.step(I, DT); n++; for (const i in I) { I[i] = { mx: I[i].mx, my: I[i].my }; } } this.held = n ? null : I; this.net?.after?.(w, dt, I, n > 0);
    this.flush(); if (!w.isTown) { const m = w.phase === 'build' ? 'build' : w.foes.some((f) => f.boss) ? 'boss' : 'fight'; if (m !== this.tune) music((this.tune = m)); } if (this.t - (this.lastBank || 0) > 5) this.bank();
  }
  /** Everything that happened since the last time: to the ears, to the top of the screen, to the profiles, and then to the picture. */
  flush() { const w = this.world, E = w.events; this.net?.hear?.(E); for (const e of E) { hear(e, this.stage); this.top.hear(e, w); this.heard(e); } this.stage.evs = (this.stage.evs || []).length > 400 ? E : [...(this.stage.evs || []), ...E]; w.events = []; }
  /** Somebody picks up another pad in the middle of things. */
  add(dev, P, slot) { const i = slot ?? this.world.join(specOf(P)).i, t = new Pilot(dev, P, i); this.purse(t); this.people.push({ dev, P }); this.pilots.push(t); this.pilots.sort((a, b) => a.i - b.i); this.pilots.forEach((q, k) => { q.k = k; }); this.stage.locals.includes(i) || this.stage.locals.push(i); return t; }
  drop(t) { this.bank(true); t.act(this.world, { c: 'leave' }); if (this.world.remote) this.world.mine.splice(this.world.mine.indexOf(t.i), 1); this.pilots = this.pilots.filter((q) => q !== t); this.people = this.people.filter((q) => q.dev !== t.dev); this.stage.locals.splice(this.stage.locals.indexOf(t.i), 1); t.dev.taken = false; }
  buzz(e) { const D = (i) => this.pilots.find((t) => t.i === i)?.dev, all = (...a) => { for (const t of this.pilots) t.dev.buzz(...a); }; if (e[0] === 'ouch') D(e[1])?.buzz(90 + Math.min(160, e[2] * 6), Math.min(0.9, 0.25 + e[2] / 45)); else if (e[0] === 'down') D(e[1])?.buzz(520, 1); else if (e[0] === 'ult') D(e[1])?.buzz(380, 0.8); else if (e[0] === 'up') D(e[1])?.buzz(200, 0.3, 0.8); else if (e[0] === 'beat' && e[3] > 0) D(e[1])?.buzz(70, 0.2, 0.9); else if (e[0] === 'shakeEnd') all(420, 0.4 + e[3] * 0.6); else if (e[0] === 'wave' && e[2]) all(700, 0.7); else if (e[0] === 'over') all(900, 1); }
  heard(e) { const w = this.world, T = (i) => this.pilots.find((t) => t.i === i); if (!this.quiet) this.buzz(e); if (e[0] === 'clear') { for (const t of this.pilots) beat(t.P, w); this.bank(true); } if (e[0] === 'shakeEnd') for (const t of this.pilots) { t.P.stats.shakes++; quest(t.P, 'shake', 1); } if (e[0] === 'placed') { const t = T(e[1]); if (t) quest(t.P, 'build', 1); } if (e[0] === 'built') { const t = T(e[1]); if (t) quest(t.P, 'tower', 1); } if (e[0] === 'shuffle') T(e[1])?.say('Deck shuffled', '#8ff0ff'); if (e[0] === 'early') T(e[1])?.say(`Early start: +$${e[2]}`, '#ffd84c'); if (e[0] === 'over') { this.over = true; this.bank(true); } if (e[0] === 'win') this.won = true; if (e[0] === 'no' && w.remote && e[2]) T(e[1])?.say(e[2], '#ff9a8a'); if (e[0] === 'gotpack') T(e[1])?.say('You got a pack!', '#ff8ac8'); }
  /** Put what was won into the profiles. */
  bank(save) { this.lastBank = this.t; for (const t of this.pilots) { const p = t.p(this.world); if (!p) continue; const r = bank(t.P, p, t.seen, this.world); if (r.lv) { t.say(`Level ${t.P.classes[t.P.cls].lv}! A skill point is yours`, '#a8ff3f'); this.stage.fx.play('levelup', p.x, p.y); } if (r.tl.length) t.say(`${r.tl.length > 1 ? 'Towers' : 'A tower'} learned something`, '#8ff0ff'); if (r.bucks > 0 && save) t.say(`+${r.bucks} Hollow Bucks`, '#9cff8a'); } if (save) { this.keep?.(); shelf.save(); } }
  draw(g, W, H, sc, dt) {
    const w = this.world, uw = W / sc, uh = H / sc, n = this.pilots.length, touch = this.pilots[0].isTouch; this.stage.busy = this.pilots.some((t) => t.mode !== 'play'); this.stage.frame(g, W, H, dt, (q, c, s) => { if (!this.quiet && !w.isTown) for (const t of this.pilots) t.ghost(q, c, s); this.above?.(q, c, s); }); if (this.quiet) return; for (const [k, v] of [['preview', this.pilots.some((t) => t.mode === 'block')]]) if (!v) this.stage[k] = null; g.setTransform(sc, 0, 0, sc, 0, 0); g.imageSmoothingEnabled = false; this.top.draw(g, w, this.stage, uw, uh, dt, { sc, touch, many: n > 2, dev: this.pilots[0].dev.face });
    const m = n + (this.seat ? 1 : 0); this.pilots.forEach((t, k) => t.draw(g, w, this.stage, share(m, k, uw, uh), sc, lean(m, k))); if (this.seat) this.seat.draw(g, share(m, n, uw, uh), sc, dt); this.invite(g, uw, uh, n); if (this.app?.lan?.off && w.remote) text(g, 'The connection is gone. Trying again...', uw / 2, uh * 0.4, { align: 0.5, color: ((this.t * 3) | 0) % 2 ? '#ff9a8a' : '#ffd84c', outline: '#170c28' }); this.overlay?.draw(g, uw, uh, sc, dt); g.setTransform(1, 0, 0, 1, 0, 0); void input;
  }
}
