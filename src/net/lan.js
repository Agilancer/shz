// Playing together from several devices in one house. The page that starts first is the host and runs the world; the others are guests and see it through
// a Mirror. The little server (server.js) only carries the messages. Everybody moves together: when the host goes to town or into a run, so do the guests.
import { Caster, Mirror, RATE, VERSION } from './sync.js';
import { shelf, specOf, mend } from '../meta/profile.js';
import { CLASSES } from '../data/arsenal.js';
import { MAPS } from '../data/maps.js';
import { sfx } from '../audio/audio.js';
const HERE = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname), TOKEN = (() => { try { return (sessionStorage.shzdev ||= Math.random().toString(36).slice(2)); } catch { return Math.random().toString(36).slice(2); } })();
const SAY = { full: 'Four people are playing already', old: 'The two games are not the same version: update both and reload', twice: 'is playing already', soon: 'They are not ready yet. Try again in a moment' };
export class Lan {
  constructor(app) { this.app = app; this.on = false; this.info = null; this.role = null; this.ws = null; this.guests = new Map(); this.vault = []; this.t = 0; this.acc = 0; this.tries = 0; }
  // ---- who is about ----
  async look() { if (!location.protocol.startsWith('http')) return; try { const r = await fetch('lan', { cache: 'no-store', signal: AbortSignal.timeout(2500) }); this.info = r.ok ? await r.json() : null; } catch { this.info = null; } this.on = !!this.info?.shz; }
  /** Called every frame: asks around now and then while somebody could want to know. */
  tick(dt) { if (!this.on) return; this.t += dt; if (this.t > 3 && !this.asking && this.role !== 'guest') { this.t = 0; this.asking = true; this.look().finally(() => { this.on = true; this.asking = false; }); } }
  get offers() { const I = this.info, L = []; if (!this.on || this.role) return L; if (I?.room.on) L.push({ ...I.room, at: location.host }); for (const o of I?.others || []) L.push({ ...o, at: new URL(o.url).host }); return L.filter((o, i) => L.findIndex((q) => q.at === o.at) === i).slice(0, 4); }
  get url() { return this.info?.urls?.[0] || ''; } get guest() { return this.role === 'guest'; }
  /** What to tell people on the title and in the pause menu. */
  lines() { if (this.role === 'guest') return [`Playing at ${this.with || 'a friend'}’s`]; if (!this.on || !this.url) return []; const n = this.guests.size; return [`Others join at ${this.url.replace('http://', '')}`, ...(n ? [`${n} other screen${n > 1 ? 's' : ''} connected`] : [])]; }
  // ---- everybody's heroes: in their own browser, and as files in saves/ on the computer whose game they opened. With the game on every computer that is always their own ----
  async saves() {
    if (!this.on) return; const had = new Map(); try { const L = (await (await fetch('saves', { cache: 'no-store' })).json()).map(mend); for (const P of L) had.set(P.id, P.at || 0); shelf.merge(HERE ? L : L.filter((P) => shelf.get(P.id))); this.vault = HERE ? [] : L.filter((P) => !shelf.get(P.id)); } catch { /* the device's own copy will do */ }
    const wait = new Set(); let timer = 0; const post = () => { timer = 0; for (const id of wait) { const P = shelf.get(id); if (P) fetch('saves', { method: 'POST', body: JSON.stringify(P) }).catch(() => {}); } wait.clear(); }; shelf.onSave = (L) => { for (const P of L) wait.add(P.id); if (wait.size) timer ||= setTimeout(post, 1500); }; shelf.onGone = (id) => { wait.delete(id); if (HERE) fetch('saves?id=' + id, { method: 'DELETE' }).catch(() => {}); }; addEventListener('pagehide', () => { for (const id of wait) { const P = shelf.get(id); if (P) try { navigator.sendBeacon('saves', JSON.stringify(P)); } catch { /* next time */ } } wait.clear(); }); if (HERE) for (const P of shelf.list) if ((had.get(P.id) ?? -1) < (P.at || 0)) wait.add(P.id); if (wait.size) timer = setTimeout(post, 800);
  }
  open(role, at, q = '') { const ws = new WebSocket(`ws://${at}/ws?role=${role}${q}`); this.ws = ws; return ws; }
  send(o) { if (this.ws?.readyState === 1) this.ws.send(typeof o === 'string' ? o : JSON.stringify(o)); }
  stop() { const w = this.ws; if (this.role === 'host' && this.info?.room) this.info.room.on = false; /* our own old game is not one to join */ this.t = 9; this.role = null; this.ws = null; this.guests.clear(); this.app.notice = this.app.notice || ''; if (w) { w.onclose = null; w.close(); } clearTimeout(this.timer); }
  // ---- the host ----
  host(who) {
    if (!this.on || this.role) return; this.role = 'host'; this.moved(this.app.scene); const ws = this.open('host', location.host, '&who=' + encodeURIComponent(who)); ws.onopen = () => { this.tell(); sfx('lan_host', { v: 0.5 }); }; ws.onmessage = (e) => { try { this.heard(e.data); } catch (x) { console.warn('guest message', x.message); } };
    ws.onclose = () => { if (this.ws !== ws || this.role !== 'host') return; for (const g of [...this.guests.values()]) this.leave(g.id); this.role = null; this.ws = null; if (!this.busy) this.timer = setTimeout(() => { if (!this.role && this.app.scene?.world && !this.app.scene.quiet) this.host(who); }, 3000); };
  }
  tell() { const s = this.app.scene, w = s?.world; if (this.role === 'host' && w) this.send('#' + JSON.stringify({ who: s.pilots.map((t) => t.P.name).join(' and ').slice(0, 40), place: MAPS[w.mapId]?.name || w.mapId, n: w.players.filter((p) => p.on).length })); }
  heard(t) {
    if (t === '!busy') { this.busy = true; return; } if (t[0] === '+') return; if (t[0] === '-') return this.leave(+t.slice(1)); const i = t.indexOf('|'), id = +t.slice(0, i), m = JSON.parse(t.slice(i + 1)), g = this.guests.get(id), s = this.app.scene, w = s?.world; if (m.t === 'hi') return this.hi(id, m); if (!g || !w) return;
    if (m.t === 'i') { g.q = m.q; for (const k of g.slots) { const q = m.p[k]; if (!q) continue; const o = g.in[k] || {}, n = (v) => (Number.isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0); g.in[k] = { mx: n(q.mx), my: n(q.my), gun: q.gun ?? o.gun, cycle: q.cycle || o.cycle, skill: q.skill || o.skill, ult: q.ult || o.ult }; } }
    else if (m.t === 'c') { if (g.slots.includes(m.i) && m.c && !['speed'].includes(m.c.c)) { if (m.c.c === 'leave') g.slots.splice(g.slots.indexOf(m.i), 1); w.act(m.i, m.c); this.tell(); } } else if (m.t === 'add') { const p = this.seat(g, m.spec); this.to(id, typeof p === 'string' ? { t: 'no', soft: 1, why: p } : { t: 'slot', i: p, id: m.spec.id }); this.tell(); }
  }
  to(id, o) { this.send(id + '|' + JSON.stringify(o)); }
  /** One more person into the world: their number there, or why not. */
  seat(g, spec) { const w = this.app.scene.world, on = w.players.filter((p) => p.on); if (!CLASSES[spec?.cls]) return SAY.old; if (on.length > 3) return SAY.full; if (on.some((p) => p.spec.id === spec.id)) return `${spec.name} ${SAY.twice}`; const used = on.map((p) => p.col), old = w.players.find((p) => !p.on && p.spec.id === spec.id); spec.col = old && !used.includes(old.col) ? old.col : ([spec.col, 0, 1, 2, 3].find((c) => c >= 0 && c < 4 && !used.includes(c)) ?? 0); const p = w.join(spec); p.col = p.spec.col = spec.col; g.slots.push(p.i); return p.i; }
  hi(id, m) {
    const s = this.app.scene, w = s?.world; if (m.v !== VERSION) return this.to(id, { t: 'no', why: SAY.old }); if (!w || s.quiet || !s.pilots?.length) return this.to(id, { t: 'no', why: SAY.soon }); for (const g of [...this.guests.values()]) if (g.dev === m.dev) this.leave(g.id); const L = m.people || []; if (w.players.filter((p) => p.on).length + L.length > 4) return this.to(id, { t: 'no', why: SAY.full }); const g = { id, dev: m.dev, slots: [], in: {}, q: 0 }; for (const q of L) { const r = this.seat(g, q); if (typeof r === 'string') { for (const i of g.slots) w.act(i, { c: 'leave' }); return this.to(id, { t: 'no', why: r }); } }
    this.guests.set(id, g); sfx('lan_link', { top: 1 }); this.show(g); s.shared = true; for (const t of s.pilots) t.say(`${L.map((q) => q.name).join(' and ')} joined!`, '#a8ff3f'); this.tell();
  }
  /** Tell one guest what world they are in. The next message carries everything. */
  show(g) { const s = this.app.scene, w = s.world; this.to(g.id, { t: 'w', rid: s.rid, who: s.pilots[0]?.P.name, map: w.mapId, diff: w.diff, seed: w.seed, stash: w.stashAt < 0 ? undefined : w.stashAt, wave: s.o.wave || 1, specs: w.players.map((p) => ({ ...p.spec, col: p.col })), on: w.players.map((p) => p.on), slots: g.slots, over: w.phase === 'over' }); this.caster.reset(); }
  leave(id) { const g = this.guests.get(id), s = this.app.scene, w = s?.world; if (!g) return; this.guests.delete(id); if (w) for (const i of g.slots) { const p = w.players[i]; if (p?.on) { for (const t of s.pilots || []) t.say(`${p.name} is gone`, '#ff9a8a'); w.act(i, { c: 'leave' }); } } if (s) s.shared = this.guests.size > 0; this.tell(); }
  /** The guests, for the list of people of a new world. */
  people() { if (this.role !== 'host') return []; const w = this.app.scene?.world, L = []; for (const g of this.guests.values()) for (const i of g.slots) if (w?.players[i]?.on) L.push({ guest: g.id, spec: { ...w.players[i].spec, col: w.players[i].col } }); return L; }
  /** The host is somewhere new. */
  moved(s) { if (this.role !== 'host' || !s?.world) return; this.caster = new Caster(s.world); this.acc = 0; for (const g of this.guests.values()) { g.slots = []; g.in = {}; } (s.all || []).forEach((q, i) => { if (q.guest) this.guests.get(q.guest)?.slots.push(i); }); s.net = this.hosting; s.shared = this.guests.size > 0; for (const g of this.guests.values()) this.show(g); this.tell(); }
  hosting = {
    inputs: (I) => { for (const g of this.guests.values()) for (const k of g.slots) I[k] = { ...(g.in[k] || { mx: 0, my: 0 }) }; },
    hear: (E) => { if (this.guests.size) this.caster.hear(E); },
    after: (w, dt, I, done) => { if (done) for (const g of this.guests.values()) for (const k in g.in) g.in[k] = { mx: g.in[k].mx, my: g.in[k].my }; this.acc += dt; if (this.acc < RATE || !this.guests.size) return; this.acc %= RATE; if (this.ws?.bufferedAmount > 1e6) return; const q = []; for (const g of this.guests.values()) for (const k of g.slots) q[k] = g.q; this.send('*|' + JSON.stringify(this.caster.snap(q))); },
  };
  // ---- a guest ----
  join(offer, people) { this.role = 'guest'; this.at = offer.at; this.with = offer.who; this.L = people; this.tries = 0; this.call(); }
  call() {
    const old = this.app.scene; if (old?.world?.remote && old.pilots.length) this.L = old.pilots.map((t) => ({ dev: t.dev, P: t.P }));
    const ws = this.open('guest', this.at); ws.onopen = () => this.send({ t: 'hi', v: VERSION, dev: TOKEN, people: this.L.map((q) => ({ ...specOf(q.P), col: q.P.opts.col })) }); ws.onmessage = (e) => { if (this.ws === ws) this.got(e.data); };
    ws.onclose = () => { if (this.ws !== ws || this.role !== 'guest') return; this.ws = null; if (++this.tries > 12) return this.end('The connection is gone'); if (!this.off) sfx('timeout', { top: 1 }); this.off = true; this.timer = setTimeout(() => this.role === 'guest' && this.call(), Math.min(2500, 400 * this.tries)); };
  }
  end(why) { const A = this.app; if (A.scene?.pilots?.length && A.scene.world?.remote) A.scene.bank(true); this.stop(); this.off = false; A.notice = why; sfx('lan_fail', { top: 1 }); A.title(); }
  got(t) {
    if (t === '!gone') return this.end(`${this.with || 'The host'} has stopped playing`); if (t === '!full') return this.end('Too many screens are connected'); const m = JSON.parse(t), s = this.app.scene; if (m.t === 's') { if (this.world) this.world.apply(m, performance.now() / 1000); return; } if (m.t === 'w') return this.enter(m); if (m.t === 'no') { if (m.soft) { this.joining = null; s.pilots?.[0]?.say(m.why, '#ff9a8a'); return; } return this.end(m.why); } if (m.t === 'slot') this.slot = m;
  }
  enter(m) {
    const A = this.app, old = A.scene; if (old?.world?.remote && old.pilots.length) { old.bank(true); this.L = old.pilots.map((t) => ({ dev: t.dev, P: t.P })); if (!old.world.isTown && m.map === 'town') for (const q of this.L) q.P.brew = null; } if (!old?.world?.remote || this.off) sfx('lan_link', { top: 1 }); this.tries = 0; this.off = false; this.with = m.who || this.with; this.joining = this.slot = null;
    const w = new Mirror(m, m.slots, (o) => this.send(o)); w.players.forEach((p, i) => { p.on = m.on[i]; p.col = p.spec.col; }); this.world = w; this.out = {}; const r = A.visit(this.L, { world: w, slots: m.slots, rid: m.rid, map: m.map, diff: m.diff, wave: m.wave }); r.net = this.visiting; r.over = m.over; this.L.forEach((q, k) => { q.P.opts.col = w.players[m.slots[k]]?.col ?? k; this.send({ t: 'c', i: m.slots[k], c: { c: 'respec', spec: { ...specOf(q.P), col: q.P.opts.col } } }); });
  }
  /** Somebody at a guest's screen picks up another controller. */
  add(dev, P) { if (this.joining) { dev.taken = false; return; } this.joining = { dev, P }; this.send({ t: 'add', spec: { ...specOf(P), col: P.opts.col } }); }
  visiting = {
    inputs: (I) => { for (const i of this.world.mine) { const q = I[i], o = this.out[i] || {}; if (q) this.out[i] = { mx: q.mx, my: q.my, gun: q.gun ?? o.gun, cycle: q.cycle || o.cycle, skill: q.skill || o.skill, ult: q.ult || o.ult }; } },
    after: (w, dt) => {
      this.acc += dt; if (this.acc >= 1 / 30) { this.acc %= 1 / 30; const r2 = (v) => Math.round((v || 0) * 100) / 100, p = {}; for (const i in this.out) { const q = this.out[i]; p[i] = { ...q, mx: r2(q.mx), my: r2(q.my) }; this.out[i] = { mx: q.mx, my: q.my }; } this.send({ t: 'i', q: w.seq, p }); }
      const J = this.joining, S = this.slot; if (J && S && w.players[S.i]?.spec.id === J.P.id) { w.mine.push(S.i); this.joining = this.slot = null; J.P.opts.col = w.players[S.i].col; this.app.scene.add(J.dev, J.P, S.i); }
    },
  };
}
