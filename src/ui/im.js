// Menus for hands that hold anything: a keyboard, a pad, a finger or a mouse. Every frame a menu simply says what is on it; Im remembers which thing
// this person has selected, moves that selection in the direction they push, and tells the menu what was chosen. One Im for each person.
import { input } from '../core/input.js';
import { text, textW, wrap, para } from '../core/font.js';
import { button, panel } from './art.js';
import { sfx } from '../audio/audio.js';
import { clamp } from '../core/util.js';
export class Im {
  constructor(dev) { this.dev = dev; this.focus = null; this.items = []; this.prev = []; this.scroll = {}; this.drag = null; this.want = null; this.tip = null; }
  /** scale: canvas pixels for one interface pixel. mouse: does the pointer belong to this person? */
  begin(g, scale, mouse) { this.g = g; this.mouse = mouse; const P = input.pointer; this.px = P.x / scale; this.py = P.y / scale; this.items = []; this.clip = null; this.tip = null; this.moved = P.moved > (this.lastMove || 0); if (this.moved) this.lastMove = P.moved; }
  over(x, y, w, h) { if (this.mute || !this.mouse || !input.pointer.on) return false; if (this.clip) { const c = this.clip; if (this.px < c[0] || this.py < c[1] || this.px >= c[0] + c[2] || this.py >= c[1] + c[3]) return false; } return this.px >= x && this.py >= y && this.px < x + w && this.py < y + h; }
  /** Something that can be chosen. Returns { hot, hit, alt } */
  item(id, x, y, w, h, o = {}) {
    if (this.mute) return { hot: this.focus === id, hit: false, alt: false, sell: false };
    this.items.push({ id, x, y, w, h, sc: this.area, far: o.far }); const P = input.pointer, inside = this.over(x, y, w, h); if (inside && this.moved && !input.touchMode && !this.drag) this.focus = id; let hit = false; if (inside && P.hit && !P.used) { this.press = id; } if (inside && P.up && this.press === id && !this.dragged) { hit = true; this.focus = id; P.used = true; } const hot = this.focus === id; if (hot && this.dev?.hit.ok) { hit = true; this.dev.hit.ok = false; } if (hit && !o.quiet) sfx(o.off ? 'no' : o.snd || (o.on ? 'ok' : 'click'), { v: 0.6 }); return { hot, hit: hit && !o.off, alt: hot && !!this.dev?.hit.hold, sell: hot && !!this.dev?.hit.sell };
  }
  button(id, label, x, y, w, h = 20, o = {}) { const r = this.item(id, x, y, w, h, o); button(this.g, label, Math.round(x), Math.round(y), Math.round(w), Math.round(h), { hot: r.hot, off: o.off, icon: o.icon, on: o.on }); return r.hit; }
  /** A region that scrolls to keep the selection in sight. fn(top y) draws the inside and returns its height. */
  area_(id, x, y, w, h, fn) {
    const S = (this.scroll[id] ??= { v: 0, to: 0, max: 0 }), g = this.g, P = input.pointer; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const old = this.clip; this.clip = [x, y, w, h]; this.area = id; if (this.over(x, y, w, h)) { if (P.wheel) { S.to = clamp(S.to + P.wheel * 44, 0, S.max); P.wheel = 0; S.hand = 1; } if (P.hit) { this.drag = { id, y: this.py, v: S.v }; this.dragged = false; } } if (this.drag?.id === id && P.down) { if (Math.abs(this.py - this.drag.y) > 5) this.dragged = true; if (this.dragged) { S.v = S.to = clamp(this.drag.v - (this.py - this.drag.y), 0, S.max); S.hand = 1; } } S.v += (S.to - S.v) * 0.35; if (Math.abs(S.to - S.v) < 0.6) S.v = S.to; const tall = fn(Math.round(y - S.v)); S.max = Math.max(0, tall - h); S.to = clamp(S.to, 0, S.max); const f = this.items.find((q) => q.sc === id && q.id === this.focus); if (f && !S.hand) { const a = f.y + S.v - y, b = a + f.h; if (a - 6 < S.to) S.to = Math.max(0, a - 6); else if (b + 6 > S.to + h) S.to = Math.min(S.max, b + 6 - h); } this.area = null; this.clip = old; g.restore();
    if (S.max > 0) { const k = h / (h + S.max), bh = Math.max(12, h * k), by = y + (h - bh) * (S.v / S.max); g.fillStyle = '#120b20'; g.fillRect(x + w - 3, y, 2, h); g.fillStyle = '#8a6cc8'; g.fillRect(x + w - 3, Math.round(by), 2, Math.round(bh)); }
  }
  end() {
    const D = this.dev, L = this.items, P = input.pointer; if (P.up) { this.drag = null; this.press = null; this.dragged = false; } if (!L.length) return; let cur = L.find((q) => q.id === this.focus); if (this.want) { const q = L.find((o) => o.id === this.want); if (q) { this.focus = q.id; cur = q; this.want = null; } } if (!cur) { const old = this.focus && this.at, P1 = L.filter((q) => !isTab(q)), Q = P1.length ? P1 : L; cur = old ? Q.reduce((a, b) => (dist(b, old) < dist(a, old) ? b : a)) : Q[0]; this.focus = cur.id; }   // a page starts on what is on it, never on its tab
    this.at = { x: cur.x, y: cur.y, w: cur.w, h: cur.h };
    if (!D) return; for (const [a, dx, dy] of [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]]) { if (!D.hit[a]) continue; for (const s of Object.values(this.scroll)) s.hand = 0; const cx = cur.x + cur.w / 2, cy = cur.y + cur.h / 2; const tab = isTab(cur); let b = null, bv = 1e9, R = null, rv = 1e9;
      for (const q of L) {
        const qx = q.x + q.w / 2, qy = q.y + q.h / 2, f = dx ? (qx - cx) * dx : (qy - cy) * dy; if (q === cur || f <= 2) continue;
        const edge = dx ? (dx > 0 ? q.x - (cur.x + cur.w) : cur.x - (q.x + q.w)) : dy > 0 ? q.y - (cur.y + cur.h) : cur.y - (q.y + q.h), side = dx ? Math.max(0, Math.abs(qy - cy) - (q.h + cur.h) / 2 + 4) : Math.max(0, Math.abs(qx - cx) - (q.w + cur.w) / 2 + 4), v = Math.max(0, edge) + f * 0.25 + side * 3.2;
        // sideways goes along the row first, tabs among tabs; out of the row only to what has its middle past the edge
        if (dx && isTab(q) === tab && Math.abs(qy - cy) <= (q.h + cur.h) / 2 - 2 && v < rv) { rv = v; R = q; }
        if (v < bv && (!dx || (dx > 0 ? qx >= cur.x + cur.w : qx <= cur.x))) { bv = v; b = q; }
      }
      if (R && (!cur.far || rv < bv * 3 + 20)) b = R;   // in a skill tree (far) there are no rows: one far along does not beat one close by
      if (b) { this.focus = b.id; sfx('nav', { v: 0.5 }); } break; }
  }
  text(s, x, y, o) { return text(this.g, s, x, y, o); } para(s, x, y, w, o) { return para(this.g, s, x, y, w, o); } panel(k, x, y, w, h) { panel(this.g, k, x, y, w, h); }
}
const dist = (a, b) => Math.hypot(a.x + a.w / 2 - b.x - b.w / 2, a.y + a.h / 2 - b.y - b.h / 2);
const isTab = (q) => String(q.id).startsWith('tab.');
export { textW, wrap };
