// A run: the world, the stage and the people on this screen, tied together. The world may live here, or on somebody else's machine (net/).
import { World, DT } from './sim/world.js';
import { Stage } from './render/stage.js';
import { Pilot } from './ui/hud.js';
import './ui/touch.js';
import { Top } from './ui/top.js';
import { input } from './core/input.js';
import { hear, music, sfx } from './audio/audio.js';
import { specOf, bank, beat, quest, shelf } from './meta/profile.js';
import { Pause, Over, Seat } from './ui/menu.js';
export const share = (n, k, W, H) => (n === 1 ? { x: 0, y: 0, w: W, h: H } : n === 2 ? { x: k ? W / 2 : 0, y: 0, w: W / 2, h: H } : { x: k % 2 ? W / 2 : 0, y: k > 1 ? H / 2 : 0, w: W / 2, h: H / 2 });
/** Two people lean on the lower corners; with three or four the first two sit on top. */
export const lean = (n, k) => ({ right: k % 2 === 1, top: n > 2 && k < 2 });
export class Run {
  /** people: [{ dev, P }]; o: { map, diff, wave, seed, stash, save } or { world, slots } when somebody else hosts */
  constructor(people, o) {
    this.o = o; this.world = o.world || new World({ ...o, specs: people.map((q) => specOf(q.P)) }); const slots = o.slots || people.map((_, i) => i); this.people = people; this.pilots = people.map((q, k) => { const t = new Pilot(q.dev, q.P, slots[k]); t.k = k; return t; }); this.stage = new Stage(this.world, slots, o.look || {}); this.stage.eyes = () => { const L = this.pilots.map((t) => t.eye(this.world)).filter(Boolean); return L.length ? L : null; }; this.top = new Top(); this.acc = 0; this.t = 0; this.paused = false; this.tune = null; this.ev = [];
  }
  /** Somebody not playing yet presses a button: they get a corner to choose who they are, and drop in. */
  joiners() {
    if (!this.app || this.quiet) return; if (this.seat) { const s = this.seat; if (s.gone) { s.dev.taken = false; this.seat = null; } else if (s.go && s.P) { this.seat = null; s.P.opts.col = s.n; shelf.put(s.P); this.app.joined ? this.app.joined(s.dev, s.P) : this.add(s.dev, s.P); } return; }
    if (this.pilots.length >= 4 || this.overlay || (this.world.players.filter((p) => p.on).length >= 4)) return; for (const d of input.devices) { if (d === input.touch || d.taken || this.pilots.some((t) => t.dev === d) || !(d.hit.ok || (d.kind === 'pad' && d.hit.pause))) continue; d.hit = {}; const used = this.world.players.filter((p) => p.on).map((p) => p.spec.col), n = [0, 1, 2, 3].find((i) => !used.includes(i)) ?? 0; this.seat = new Seat(d, n, { taken: (P) => this.pilots.some((t) => t.P === P), go: () => 'Jump in' }); sfx('ok'); break; }
  }
  update(dt) {
    const w = this.world; this.t += dt; this.joiners(); if (this.app && !this.quiet && !w.isTown && !this.overlay) { for (const t of this.pilots) if (t.mode === 'play' && t.dev.hit.pause) { t.dev.hit = {}; this.overlay = new Pause(t.dev, this.app, t); break; } if (this.over) this.overlay = new Over(this.pilots[0].dev, this.app, false); else if (this.won) { this.won = false; this.overlay = new Over(this.pilots[0].dev, this.app, true); } } if (w.fade) w.fade(dt); const I = {}; for (const t of this.pilots) { const q = this.overlay ? { mx: 0, my: 0 } : t.update(dt, w, this.stage), old = this.held?.[t.i]; I[t.i] = old ? { ...q, skill: q.skill || old.skill, ult: q.ult || old.ult, gun: q.gun ?? old.gun, cycle: q.cycle || old.cycle } : q; } this.drive?.(I, dt);
    const solo = this.pilots.length === 1 && this.pilots[0].mode === 'bag' && !w.isTown; if ((this.overlay?.stops || solo) && !w.remote && !this.shared) { this.held = null; w.events.length = 0; return; } if (this.paused) { this.held = null; return; } this.acc = Math.min(this.acc + dt * (w.remote ? 1 : w.speed || 1), 0.12 * (w.speed || 1)); let n = 0; w.events.length = 0; while (this.acc >= DT) { this.acc -= DT; w.step(I, DT); n++; for (const i in I) { I[i] = { mx: I[i].mx, my: I[i].my }; } } this.held = n ? null : I;
    for (const e of w.events) { hear(e, this.stage); this.top.hear(e, w); this.heard(e); } if (!w.isTown) { const m = w.phase === 'build' ? 'build' : w.foes.some((f) => f.boss) ? 'boss' : 'fight'; if (m !== this.tune) music((this.tune = m)); } if (this.t - (this.lastBank || 0) > 5) this.bank();
  }
  /** Somebody picks up another pad in the middle of things. */
  add(dev, P, slot) { const i = slot ?? this.world.join(specOf(P)).i, t = new Pilot(dev, P, i); t.k = this.pilots.length; this.people.push({ dev, P }); this.pilots.push(t); this.stage.locals.includes(i) || this.stage.locals.push(i); return t; }
  drop(t) { this.bank(true); t.act(this.world, { c: 'leave' }); this.pilots = this.pilots.filter((q) => q !== t); this.people = this.people.filter((q) => q.dev !== t.dev); this.stage.locals.splice(this.stage.locals.indexOf(t.i), 1); t.dev.taken = false; }
  heard(e) { const w = this.world, T = (i) => this.pilots.find((t) => t.i === i); if (e[0] === 'clear') { for (const t of this.pilots) beat(t.P, w); this.bank(true); } if (e[0] === 'shakeEnd') for (const t of this.pilots) { t.P.stats.shakes++; quest(t.P, 'shake', 1); } if (e[0] === 'placed') { const t = T(e[1]); if (t) quest(t.P, 'build', 1); } if (e[0] === 'built') { const t = T(e[1]); if (t) quest(t.P, 'tower', 1); } if (e[0] === 'shuffle') T(e[1])?.say('Deck shuffled', '#8ff0ff'); if (e[0] === 'early') T(e[1])?.say(`Early start: +$${e[2]}`, '#ffd84c'); if (e[0] === 'over') { this.over = true; this.bank(true); } if (e[0] === 'win') this.won = true; if (e[0] === 'gotpack') T(e[1])?.say('You got a pack!', '#ff8ac8'); }
  /** Put what was won into the profiles. */
  bank(save) { this.lastBank = this.t; for (const t of this.pilots) { const p = t.p(this.world); if (!p) continue; const r = bank(t.P, p, t.seen, this.world); if (r.lv) { t.say(`Level ${t.P.classes[t.P.cls].lv}! A skill point is yours`, '#a8ff3f'); this.stage.fx.play('levelup', p.x, p.y); } if (r.tl.length) t.say(`${r.tl.length > 1 ? 'Towers' : 'A tower'} learned something`, '#8ff0ff'); if (r.bucks > 0 && save) t.say(`+${r.bucks} Hollow Bucks`, '#9cff8a'); } if (save) { this.keep?.(); shelf.save(); } }
  draw(g, W, H, sc, dt) {
    const w = this.world, uw = W / sc, uh = H / sc, n = this.pilots.length, touch = this.pilots[0].isTouch; this.stage.busy = this.pilots.some((t) => t.mode !== 'play'); this.stage.frame(g, W, H, dt, (q, c, s) => { if (!this.quiet && !w.isTown) for (const t of this.pilots) t.ghost(q, c, s); this.above?.(q, c, s); }); if (this.quiet) return; for (const [k, v] of [['preview', this.pilots.some((t) => t.mode === 'block')]]) if (!v) this.stage[k] = null; g.setTransform(sc, 0, 0, sc, 0, 0); g.imageSmoothingEnabled = false; this.top.draw(g, w, this.stage, uw, uh, dt, { sc, touch, many: n > 2, dev: this.pilots[0].dev.kind });
    const m = n + (this.seat ? 1 : 0); this.pilots.forEach((t, k) => t.draw(g, w, this.stage, share(m, k, uw, uh), sc, lean(m, k))); if (this.seat) this.seat.draw(g, share(m, n, uw, uh), sc, dt); this.overlay?.draw(g, uw, uh, sc, dt); g.setTransform(1, 0, 0, 1, 0, 0); void input;
  }
}
