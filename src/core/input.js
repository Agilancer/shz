// One Device per person: keyboard and mouse, the second keyboard half, up to four pads (and spares), or a touch screen. Each turns its hardware into the same
// small set of actions, so the game never asks what somebody is holding. `st` is held, `hit` is true for one frame only.
import { clamp, cleanName } from './util.js';
export const ACTIONS = ['up', 'down', 'left', 'right', 'ok', 'back', 'block', 'tower', 'rot', 'rotL', 'hold', 'next', 'prev', 'skill', 'ult', 'shake', 'ready', 'pause', 'w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'sell', 'info', 'zoom', 'dup', 'ddown', 'dleft', 'dright'];
class Device {
  constructor(id, kind, label) { this.id = id; this.kind = kind; this.label = label; this.st = {}; this.hit = {}; this.rep = {}; this.mx = 0; this.my = 0; this.rx = 0; this.ry = 0; this.queue = []; this.taken = false; this.face = kind; this.at = {}; this.raw = []; }
  set(a, v) { if (v && !this.st[a]) { this.queue.push(a); this.rep[a] = 0.36; } this.st[a] = v; }
  tap(a) { this.queue.push(a); }
  begin(dt) { this.hit = {}; for (const a of this.queue) { this.hit[a] = true; this.at[a] = input.clock; } this.queue.length = 0; for (const a of ['up', 'down', 'left', 'right']) if (this.st[a]) { this.rep[a] -= dt; if (this.rep[a] <= 0) { this.hit[a] = true; this.rep[a] = 0.085; } } }
  /** Shake the controller in their hands. Pads without a motor do nothing. */
  buzz(ms, strong = 0.5, weak = strong) { if (!input.rumble || !this.pad) return; try { this.pad.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak })?.catch?.(() => {}); } catch { /* no motor */ } }
}
export const KB1 = { KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', KeyQ: 'block', KeyE: 'tower', KeyR: 'rot', KeyF: 'hold', Space: 'skill', KeyX: 'ult', KeyH: 'shake', KeyG: 'ready', Escape: 'pause', Digit1: 'w1', Digit2: 'w2', Digit3: 'w3', Digit4: 'w4', Digit5: 'w5', Digit6: 'w6', Delete: 'sell', KeyC: 'sell', Tab: 'info', KeyZ: 'zoom', ShiftLeft: 'rotL', Enter: 'ok', Backspace: 'back' };
export const KB2 = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Numpad0: 'ok', NumpadEnter: 'ok', ShiftRight: 'ok', NumpadDecimal: 'back', Numpad1: 'block', Numpad2: 'tower', Numpad3: 'rot', Numpad4: 'prev', Numpad6: 'next', Numpad5: 'hold', Numpad7: 'skill', Numpad9: 'ult', Numpad8: 'shake', NumpadAdd: 'ready', NumpadSubtract: 'sell', Comma: 'block', Period: 'tower', Slash: 'rot', Semicolon: 'prev', Quote: 'next', KeyL: 'hold', KeyK: 'skill', KeyO: 'ult', KeyP: 'shake', BracketRight: 'ready', NumpadMultiply: 'info', NumpadDivide: 'zoom', End: 'pause', KeyI: 'info', KeyU: 'zoom', KeyJ: 'pause', KeyM: 'back', KeyN: 'sell' };   // the letters are for laptops without a number pad
const PAD = { 0: 'ok', 1: 'back', 2: 'block', 3: 'tower', 4: 'prev', 5: 'next', 6: 'skill', 7: 'ult', 8: 'info', 9: 'pause', 10: 'zoom', 11: 'hold', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };
const DIRS = ['up', 'down', 'left', 'right'], store = typeof localStorage !== 'undefined' ? localStorage : null;
/** Whose buttons are printed on it: Xbox letters, PlayStation shapes, Nintendo letters, or only numbers. */
const brand = (id, map) => (map ? 'num' + Object.entries(map).map(([b, a]) => `|${a}=${+b + 1}`).join('') : /xbox|xinput|045e/i.test(id) ? 'pad' : /054c|dualshock|dualsense|playstation|wireless controller/i.test(id) ? 'ps' : /057e|nintendo|joy-?con|pro controller/i.test(id) ? 'ns' : 'pad');
/** Old pads tell their little cross as one number that goes round the clock. */
const hat = (g, b) => { const v = g.axes[9]; if (g.mapping === 'standard' || v === undefined || v > 1.01 || Math.abs(v) < 0.05) return; const k = Math.round((v + 1) * 3.5) % 8; if (k === 7 || k < 2) b.up = true; if (k > 0 && k < 4) b.right = true; if (k > 2 && k < 6) b.down = true; if (k > 4) b.left = true; };

export const input = {
  devices: [], pointer: { x: 0, y: 0, down: false, hit: false, up: false, moved: 0, wheel: 0, used: false, right: false, on: false }, touches: new Map(), typing: null, touchMode: false, lastKind: 'kb', padSeen: 0, clock: 0, rumble: true, maps: {},
  init(canvas) {
    this.kb1 = new Device('kb1', 'kb', 'Keyboard + Mouse'); this.kb2 = new Device('kb2', 'kb2', 'Arrows / Numpad'); this.touch = new Device('touch', 'touch', 'Touch');
    this.pads = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => new Device('pad' + i, 'pad', `Gamepad ${i + 1}`)); this.pads.forEach((d, i) => { d.slot = i; }); this.devices = [this.kb1, this.kb2, ...this.pads, this.touch]; try { this.maps = JSON.parse(store?.getItem('shz.pads') || '{}'); } catch { this.maps = {}; }
    addEventListener('keydown', (e) => {
      if (this.typing && !(this.typing.dev === this.kb1 && (/^Numpad[^E]/.test(e.code) || (this.kb2.taken && /^(Arrow|NumpadEnter)/.test(e.code))))) { const t = this.typing; if ((e.ctrlKey && !e.altKey) || e.metaKey || /^F\d/.test(e.key)) return; e.preventDefault(); if (e.repeat && e.key !== 'Backspace') return; if (e.key === 'Enter') t.done(); else if (e.key === 'Escape') t.back(); else if (e.key === 'Backspace') t.rub(); else if (e.key.length === 1) for (const c of cleanName(e.key) || (e.key === ' ' ? ' ' : '')) t.key(c); return; }
      if (e.repeat) { if (KB1[e.code] || KB2[e.code]) e.preventDefault(); return; }
      const a = KB1[e.code], b = KB2[e.code]; if (a) { this.kb1.set(a, true); this.lastKind = 'kb'; } if (b) { (this.kb2.taken ? this.kb2 : this.soloArrows(e.code) ? this.kb1 : this.kb2).set(b, true); }
      if ((a || b) && !e.ctrlKey && !e.metaKey) e.preventDefault();
    });
    addEventListener('keyup', (e) => { const a = KB1[e.code], b = KB2[e.code]; if (a) this.kb1.set(a, false); if (b) { this.kb2.set(b, false); if (e.code.startsWith('Arrow') && !this.kb1keys?.(b)) this.kb1.set(b, false); } });
    addEventListener('blur', () => { for (const d of this.devices) d.st = {}; this.pointer.down = false; });
    const P = this.pointer, at = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * (canvas.width / r.width), (e.clientY - r.top) * (canvas.height / r.height)]; };
    canvas.addEventListener('pointerdown', (e) => { const [x, y] = at(e); e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch { /* gone already */ }
      if (e.pointerType === 'touch') { this.touchMode = true; this.lastKind = 'touch'; this.touches.set(e.pointerId, { x, y, x0: x, y0: y, t: performance.now(), fresh: true, role: null }); } else { this.touchMode = false; this.lastKind = 'kb'; }
      if (e.button === 2) { P.right = true; return; } P.x = x; P.y = y; P.down = true; P.hit = true; P.on = true; P.moved = performance.now(); this.onGesture?.(); });
    canvas.addEventListener('pointermove', (e) => { const [x, y] = at(e); const t = this.touches.get(e.pointerId); if (t) { t.x = x; t.y = y; if (this.touches.size > 1 && t.role) return; } else if (e.pointerType !== 'touch') { this.touchMode = false; } P.x = x; P.y = y; P.on = true; P.moved = performance.now(); });
    const end = (e) => { const t = this.touches.get(e.pointerId); if (t) { t.gone = true; this.touches.delete(e.pointerId); t.end?.(); } if (e.button !== 2) { P.down = false; P.up = true; } };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end); canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); P.wheel += Math.sign(e.deltaY); }, { passive: false });
    addEventListener('keydown', () => this.onGesture?.());
  },
  soloArrows(code) { return code.startsWith('Arrow'); },   // until a second person takes the arrows, they steer the first keyboard too
  /** Which buttons do what on this model of pad; null goes back to the usual ones. */
  learn(d, map) { if (map) this.maps[d.pid] = map; else delete this.maps[d.pid]; try { store?.setItem('shz.pads', JSON.stringify(this.maps)); } catch { /* then only until the page closes */ } },
  /** Every pad that is switched on gets a Device. A pad that went to sleep comes back to the person who held it, whatever number the browser gives it. */
  seatPads() {
    const L = [...((typeof navigator !== 'undefined' && navigator.getGamepads?.()) || [])].filter((g) => g && g.connected !== false); const got = new Set(), free = (f) => this.pads.find((d) => !d.pad && f(d)), give = (d, g) => { if (d && g) { d.pad = g; d.slot = g.index; got.add(g); } };
    for (const d of this.pads) d.pad = null; for (const d of this.pads) if (d.live) give(d, L.find((g) => g.index === d.slot && g.id === d.pid && !got.has(g))); for (const g of L) if (!got.has(g)) give(free((d) => d.taken && (!d.pid || d.pid === g.id)) || free((d) => !d.taken && d.slot === g.index) || free((d) => !d.taken), g);
  },
  poll(dt) {
    this.clock += dt; this.seatPads(); if (this.typing && this.clock - this.typing.at > 0.3) this.typing = null;   // whoever was typing is gone: the keys go back to walking
    for (const d of this.pads) {
      const g = d.pad; d.raw = []; if (!g) { if (d.live) { d.lost = true; d.live = false; } d.st = {}; d.was = null; d.mx = d.my = d.rx = d.ry = 0; continue; } d.live = true; d.lost = false; d.pid = g.id; const own = this.maps[g.id], M = own || PAD; d.known = g.mapping === 'standard' || !!own; d.face = brand(g.id, own); d.label = `Gamepad ${this.pads.indexOf(d) + 1}`;
      const b = {}, on = g.buttons.map((v) => v.pressed || v.value > 0.5); on.forEach((v, k) => { if (v && M[k]) b[M[k]] = true; if (v && d.was && !d.was[k]) d.raw.push(k); }); d.was = on; hat(g, b); const dz = (v) => (Math.abs(v) < 0.2 ? 0 : clamp((Math.abs(v) - 0.2) / 0.75) * Math.sign(v)), lx = dz(g.axes[0] || 0), ly = dz(g.axes[1] || 0); if (Math.abs(lx) > 0.4 || Math.abs(ly) > 0.4) d.stick = true;
      if (!d.mute) { for (const a of Object.values(PAD)) if (!DIRS.includes(a)) d.set(a, !!b[a]); for (const a of DIRS) d.set('d' + a, !!b[a] && !!d.stick); }
      d.set('up', b.up || ly < -0.55); d.set('down', b.down || ly > 0.55); d.set('left', b.left || lx < -0.55); d.set('right', b.right || lx > 0.55);
      if (on.includes(true) || lx || ly) { this.lastKind = 'pad'; this.padSeen = performance.now(); if (on.includes(true)) this.onGesture?.(); }
      d.mx = lx; d.my = ly; d.rx = dz(g.axes[2] || 0); d.ry = g.mapping === 'standard' || g.axes.length < 6 ? dz(g.axes[3] || 0) : dz(g.axes[5] || 0); if (!d.stick && !lx && !ly) { d.mx = (b.right ? 1 : 0) - (b.left ? 1 : 0); d.my = (b.down ? 1 : 0) - (b.up ? 1 : 0); if (d.mx && d.my) { d.mx *= 0.7071; d.my *= 0.7071; } }
    }
    for (const d of [this.kb1, this.kb2]) { d.mx = (d.st.right ? 1 : 0) - (d.st.left ? 1 : 0); d.my = (d.st.down ? 1 : 0) - (d.st.up ? 1 : 0); if (d.mx && d.my) { d.mx *= 0.7071; d.my *= 0.7071; } }
    for (const d of this.devices) d.begin(dt);
    // Steam and some drivers show one pad twice. The copy presses whatever the first one pressed a blink ago, so it never gets a seat of its own.
    this.pads.forEach((d, i) => { d.echo = d.live && !d.taken && Object.keys(d.hit).some((a) => this.pads.some((q, k) => q !== d && q.live && (q.taken || k < i) && this.clock - (q.at[a] ?? -9) < 0.06)); });
  },
  end() { const P = this.pointer; P.hit = false; P.up = false; P.right = false; P.wheel = 0; P.used = false; for (const t of this.touches.values()) t.fresh = false; },
};
