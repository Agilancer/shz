// One Device per person: keyboard and mouse, the second keyboard half, up to four pads, or a touch screen. Each turns its hardware into the same
// small set of actions, so the game never asks what somebody is holding. `st` is held, `hit` is true for one frame only.
import { clamp } from './util.js';
export const ACTIONS = ['up', 'down', 'left', 'right', 'ok', 'back', 'block', 'tower', 'rot', 'rotL', 'hold', 'next', 'prev', 'skill', 'ult', 'shake', 'ready', 'pause', 'w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'sell', 'info', 'zoom'];
class Device {
  constructor(id, kind, label) { this.id = id; this.kind = kind; this.label = label; this.st = {}; this.hit = {}; this.rep = {}; this.mx = 0; this.my = 0; this.rx = 0; this.ry = 0; this.queue = []; this.taken = false; }
  set(a, v) { if (v && !this.st[a]) { this.queue.push(a); this.rep[a] = 0.36; } this.st[a] = v; }
  tap(a) { this.queue.push(a); }
  begin(dt) { this.hit = {}; for (const a of this.queue) this.hit[a] = true; this.queue.length = 0; for (const a of ['up', 'down', 'left', 'right']) if (this.st[a]) { this.rep[a] -= dt; if (this.rep[a] <= 0) { this.hit[a] = true; this.rep[a] = 0.085; } } }
}
const KB1 = { KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', KeyQ: 'block', KeyE: 'tower', KeyR: 'rot', KeyF: 'hold', Space: 'skill', KeyX: 'ult', KeyH: 'shake', KeyG: 'ready', Escape: 'pause', Digit1: 'w1', Digit2: 'w2', Digit3: 'w3', Digit4: 'w4', Digit5: 'w5', Digit6: 'w6', Delete: 'sell', KeyC: 'sell', Tab: 'info', KeyZ: 'zoom', ShiftLeft: 'rotL', Enter: 'ok', Backspace: 'back' };
const KB2 = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Numpad0: 'ok', NumpadEnter: 'ok', ShiftRight: 'ok', NumpadDecimal: 'back', Numpad1: 'block', Numpad2: 'tower', Numpad3: 'rot', Numpad4: 'prev', Numpad6: 'next', Numpad5: 'hold', Numpad7: 'skill', Numpad9: 'ult', Numpad8: 'shake', NumpadAdd: 'ready', NumpadSubtract: 'sell', Comma: 'block', Period: 'tower', Slash: 'rot', Semicolon: 'prev', Quote: 'next', KeyL: 'hold', KeyK: 'skill', KeyO: 'ult', KeyP: 'shake', BracketRight: 'ready' };
const PAD = { 0: 'ok', 1: 'back', 2: 'block', 3: 'tower', 4: 'prev', 5: 'next', 6: 'skill', 7: 'ult', 8: 'info', 9: 'pause', 10: 'zoom', 11: 'hold', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };

export const input = {
  devices: [], pointer: { x: 0, y: 0, down: false, hit: false, up: false, moved: 0, wheel: 0, used: false, right: false, on: false }, touches: new Map(), typing: null, touchMode: false, lastKind: 'kb', padSeen: 0,
  init(canvas) {
    this.kb1 = new Device('kb1', 'kb', 'Keyboard + Mouse'); this.kb2 = new Device('kb2', 'kb2', 'Arrows / Numpad'); this.touch = new Device('touch', 'touch', 'Touch');
    this.pads = [0, 1, 2, 3].map((i) => new Device('pad' + i, 'pad', `Gamepad ${i + 1}`)); this.devices = [this.kb1, this.kb2, ...this.pads, this.touch];
    addEventListener('keydown', (e) => {
      if (this.typing) { const t = this.typing; e.preventDefault(); if (e.key === 'Enter') t.done(); else if (e.key === 'Escape') t.cancel?.(); else if (e.key === 'Backspace') t.value = t.value.slice(0, -1); else if (e.key.length === 1 && t.value.length < (t.max || 12) && (t.test || /[ -~]/).test(e.key)) t.value += e.key; return; }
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
  poll(dt) {
    const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
    this.pads.forEach((d, i) => { const g = pads[i]; d.live = !!g; if (!g) { d.mx = d.my = d.rx = d.ry = 0; return; }
      const b = {}; g.buttons.forEach((v, k) => { if (PAD[k]) b[PAD[k]] = b[PAD[k]] || v.pressed || v.value > 0.5; }); const dz = (v) => (Math.abs(v) < 0.2 ? 0 : clamp((Math.abs(v) - 0.2) / 0.75) * Math.sign(v)), lx = dz(g.axes[0] || 0), ly = dz(g.axes[1] || 0);
      d.dpad = { up: b.up, down: b.down, left: b.left, right: b.right }; for (const a of Object.values(PAD)) if (!['up', 'down', 'left', 'right'].includes(a)) d.set(a, !!b[a]);
      d.set('up', b.up || ly < -0.55); d.set('down', b.down || ly > 0.55); d.set('left', b.left || lx < -0.55); d.set('right', b.right || lx > 0.55);
      if (Object.values(b).some(Boolean) || lx || ly) { this.lastKind = 'pad'; this.padSeen = performance.now(); if (Object.values(b).some(Boolean)) this.onGesture?.(); }
      d.mx = lx; d.my = ly; d.rx = dz(g.axes[2] || 0); d.ry = dz(g.axes[3] || 0); });
    for (const d of [this.kb1, this.kb2]) { d.mx = (d.st.right ? 1 : 0) - (d.st.left ? 1 : 0); d.my = (d.st.down ? 1 : 0) - (d.st.up ? 1 : 0); if (d.mx && d.my) { d.mx *= 0.7071; d.my *= 0.7071; } }
    for (const d of this.devices) d.begin(dt);
  },
  end() { const P = this.pointer; P.hit = false; P.up = false; P.right = false; P.wheel = 0; P.used = false; for (const t of this.touches.values()) t.fresh = false; },
};
