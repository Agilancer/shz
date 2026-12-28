// The same person, holding a phone. A stick appears wherever the left thumb lands; round buttons sit under the right thumb and change with what you are doing.
import { input } from '../core/input.js';
import { text } from '../core/font.js';
import { PLAYER_COLORS } from '../core/palette.js';
import { CLASSES, SKILLS, TOWERS, TILE } from '../data/arsenal.js';
import { icon, panel } from './art.js';
import { Pilot, bar, shape, inside } from './hud.js';
import { clamp, fmt } from '../core/util.js';
import { lesson, whisper } from './coach.js';
const disc = new Map();
function round(g, x, y, r, c, a = 1) { r = Math.round(r); const k = r + c; let L = disc.get(k); if (!L) { L = []; for (let i = -r; i <= r; i++) L.push([Math.floor(Math.sqrt(r * r - i * i + r * 0.6)), i]); disc.set(k, L); } g.globalAlpha = a; g.fillStyle = c; for (const [w, i] of L) g.fillRect(Math.round(x) - w, Math.round(y) + i, w * 2 + 1, 1); g.globalAlpha = 1; }
Pilot.prototype.knob = function (g, id, x, y, r, o = {}) { this.knobs.push({ id, x, y, r, tap: o.tap || id, off: o.off }); const down = this.downOn === id; round(g, x, y + 2, r + 1, '#0d0718', 0.7); round(g, x, y, r, o.hot ? '#d43a8a' : '#4a3570', down ? 0.95 : 0.72); round(g, x, y - 1, r - 3, down ? '#7a5cb8' : o.hot ? '#ff6ab0' : '#33244f', 0.85); if (o.k !== undefined && o.k < 1) { g.save(); g.beginPath(); g.rect(x - r, y - r, r * 2, r * 2 * (1 - clamp(o.k))); g.clip(); round(g, x, y, r, '#0d0718', 0.6); g.restore(); } if (o.icon) icon(g, o.icon, x, y - (o.label ? 3 : 0)); if (o.draw) o.draw(x, y); if (o.label) text(g, o.label, x, y + (o.icon || o.draw ? r - 12 : -4), { align: 0.5, color: o.off ? '#8a7aa8' : '#fff', outline: '#170c28' }); };
Pilot.prototype.drawTouch = function (g, w, st, R, sc) {
  const p = this.p(w), D = this.dev, col = PLAYER_COLORS[p.col ?? p.i], C = CLASSES[p.cls], M = this.mode; this.knobs = []; const rx = R.x + R.w, by = R.y + R.h, wave = !w.isTown;
  panel(g, 'pn_dark', R.x + 5, R.y + 5, 148, 44); this.face(g, p, R.x + 6, R.y + 6, col); text(g, p.name.slice(0, 12), R.x + 52, R.y + 10, { color: col }); bar(g, R.x + 52, R.y + 21, 96, 7, p.hp / p.max, p.hp < p.max * 0.3 ? '#ff4a4a' : '#6fe07a'); text(g, 'Lv ' + this.level(p).lv, R.x + 147, R.y + 10, { align: 1, color: '#ffd84c' }); g.fillStyle = '#ffd84c'; g.fillRect(R.x + 53, R.y + 29, Math.round(94 * this.level(p).k), 1); g.save(); g.beginPath(); g.rect(R.x + 52, R.y + 30, 100, 17); g.clip(); icon(g, 'ic_cash', R.x + 61, R.y + 41); g.restore(); text(g, '$' + fmt(p.cash), R.x + 73, R.y + 34, { color: '#ffd84c', outline: '#170c28' });
  const knob = (...a) => this.knob(g, ...a); knob('info', rx - 24, R.y + 26, 18, { icon: 'ic_bag', label: this.P.packs.length ? String(this.P.packs.length) : '' }); knob('pause', rx - 66, R.y + 26, 16, { icon: 'ic_menu' });
  if (wave && w.phase === 'build' && M === 'play') knob('ready', rx - 108, R.y + 26, 18, { hot: p.ready, label: p.ready ? 'READY' : 'GO' });
  if (M === 'play' && wave) {
    knob('skill', rx - 46, by - 50, 30, { icon: 'ic_skill_' + C.skill, k: 1 - clamp(p.skillT / SKILLS[C.skill].cd) }); knob('ult', rx - 112, by - 38, 22, { icon: 'ic_ult_' + C.ult, k: clamp(p.ult), hot: p.ult >= 1 }); knob('block', rx - 42, by - 122, 25, { draw: (x, y) => shape(g, p.deck.hand[0], x, y - 3, 28), label: `x${p.deck.hand.length}` }); knob('tower', rx - 102, by - 98, 22, { icon: 'ic_tower' }); if (w.shakeM >= 1) knob('shake', rx - 158, by - 84, 24, { icon: 'ic_shake', hot: true });
    for (let i = 0; i < 4; i++) { const X = rx - 330 + i * 46, Y = by - 26; this.gun(g, p, i, X, Y, 46, 20); this.knobs.push({ id: 'w' + (i + 1), tap: 'w' + (i + 1), box: 1, x: X, y: Y - 6, w: 44, h: 28 }); }
  } else if (M === 'block') { knob('ok', rx - 46, by - 52, 32, { hot: this.tr?.ok, label: 'PLACE', off: !this.tr?.ok }); knob('rot', rx - 118, by - 44, 25, { icon: 'ic_rotate', label: 'TURN' }); knob('hold', rx - 106, by - 104, 20, { icon: 'ic_swap', label: 'SWAP' }); knob('back', rx - 42, by - 124, 22, { icon: 'ic_close' }); knob('sell', rx - 166, by - 88, 18, { label: 'LIFT', off: w.phase !== 'build' }); this.cards(g, p, rx - 104, R.y + 50, 58, sc, false); }
  else if (M === 'tower') { const t = w.towerAt(this.cx, this.cy), b = w.blockAt(this.cx, this.cy), k = this.towers(p)[this.sel]; knob('back', rx - 42, by - 124, 22, { icon: 'ic_close' }); if (!t) knob('ok', rx - 46, by - 52, 32, { hot: !!b && p.cash >= w.towerCost(p, k), label: 'BUILD', off: !b }); this.towerBar(g, w, p, R, { right: false, top: false }, R.x + (R.w - 236) / 2, by - (t ? 0 : 4), 236, 0, sc); void TOWERS; }
  let y = R.y + 56; for (const q of this.toast) { text(g, q.s, R.x + 8, y, { color: q.c, outline: '#170c28' }); y += 11; }
  { const q = lesson(this, w); if (q) whisper(g, this, q, R.x + R.w / 2, R.y + (w.phase === 'build' ? 112 : 60), 0.5); }
  this.fingers(g, R, sc, col); this.shaking(g, w, st, R, sc); this.im.end(); void TILE;
};
/** In town: walk, talk, open the backpack. */
Pilot.prototype.townTouch = function (g, w, R, sc) {
  const rx = R.x + R.w, by = R.y + R.h, p = this.p(w), knob = (...a) => this.knob(g, ...a); this.knobs = []; knob('info', rx - 24, R.y + 26, 18, { icon: 'ic_bag', label: this.P.packs.length ? String(this.P.packs.length) : '' }); knob('pause', rx - 66, R.y + 26, 16, { icon: 'ic_menu' }); knob('ready', rx - 112, R.y + 26, 20, { hot: true, label: 'FIGHT' }); knob('ok', rx - 50, by - 54, 32, { hot: !!this.near, off: !this.near, label: 'TALK' }); knob('shake', rx - 122, by - 44, 24, { icon: 'ic_shake' }); this.fingers(g, R, sc, PLAYER_COLORS[p.col ?? p.i]);
};
/** Which finger is the stick, which one aims, which one is on a button. */
Pilot.prototype.fingers = function (g, R, sc, col) {
  const D = this.dev, M = this.mode, by = R.y + R.h;
  let stick = null, aim = null, on = null; for (const t of input.touches.values()) { const x = t.x / sc, yy = t.y / sc; if (t.fresh && !t.role) { const k = this.knobs.find((q) => (q.box ? inside(q, { x, y: yy }) : Math.hypot(q.x - x, q.y - yy) < q.r + 6)); if (k) { t.role = 'btn'; t.id = k.id; if (!k.off) D.tap(k.tap); input.pointer.used = true; } else if (this.onButton) t.role = 'btn'; else t.role = x < R.x + R.w * 0.42 && yy > R.y + R.h * 0.28 ? 'stick' : 'aim'; } if (t.role === 'stick') stick = t; if (t.role === 'aim') aim = t; if (t.role === 'btn') on = t.id; } this.downOn = on; this.aimT = aim; if (stick) { const dx = (stick.x - stick.x0) / sc, dy = (stick.y - stick.y0) / sc, l = Math.hypot(dx, dy), m = 34; if (l > m) { stick.x0 += (dx / l) * (l - m) * sc; stick.y0 += (dy / l) * (l - m) * sc; } const k = l < 5 ? 0 : Math.min(1, l / 24) / (l || 1); D.mx = dx * k; D.my = dy * k; const X = stick.x0 / sc, Y = stick.y0 / sc; round(g, X, Y, 36, '#0d0718', 0.35); round(g, X, Y, 33, '#5a4288', 0.3); round(g, X + clamp(dx, -m, m), Y + clamp(dy, -m, m), 16, col, 0.75); } else { D.mx = D.my = 0; if (M !== 'bag') { round(g, R.x + 70, by - 70, 34, '#5a4288', 0.18); round(g, R.x + 70, by - 70, 15, '#a896d8', 0.25); } }
};
