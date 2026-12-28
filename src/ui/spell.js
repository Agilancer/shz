// "What is your name?" One page for every hand: type it if the keyboard is yours alone, or pick the letters with a stick, half a keyboard, a mouse or a
// finger. Used when somebody new sits down, and from the pause menu to change a name later.
import { text, textW } from '../core/font.js';
import { input } from '../core/input.js';
import { cleanName, NAME_MAX } from '../core/util.js';
import { sfx } from '../audio/audio.js';
export const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ' ', '-', '\'', '!', ...'0123456789'];
export class Speller {
  /** o.done(name), o.back(): nothing changes, o.free(): may this person have the whole keyboard?, o.own: the name was chosen by them, not suggested by us */
  constructor(dev, name, o) { this.dev = dev; this.v = name || ''; this.o = o; this.whole = !!this.v; this.T = 0; this.bad = 0; this.feed = { at: 0, dev, key: (c) => this.add(c), rub: () => this.rub(), done: () => this.done(), back: () => this.away() }; }
  hush() { if (input.typing === this.feed) input.typing = null; } away() { this.hush(); this.o.back(); }
  /** The name that was there stands as if marked: the first letter replaces it. */
  add(c) { if (this.whole) { this.v = ''; this.whole = false; } if (this.v.length >= NAME_MAX || (c === ' ' && !this.v)) { sfx('no', { v: 0.5 }); return; } this.v += c; this.bad = 0; sfx('nav', { v: 0.5 }); }
  /** A letter from the board: capitals start words, the rest are small. */
  pick(c) { this.add(!this.whole && this.v && !/[ -]$/.test(this.v) ? c.toLowerCase() : c); }
  rub() { if (this.whole && !this.o.own) this.v = ''; else this.v = this.v.slice(0, -1); this.whole = false; }
  done() { const n = cleanName(this.v); if (!n) { this.bad = 2.5; sfx('no'); return; } this.hush(); this.o.done(n); }
  /** "No" takes a letter away, and goes back when there is nothing of yours to take. "Pause" is done, as on every machine before this one. */
  back(fin) { if (fin) this.done(); else if (this.whole || !this.v) this.away(); else this.rub(); }
  draw(g, im, x, y, w, h, col) {
    this.T += 1 / 60; this.bad = Math.max(0, this.bad - 1 / 60); const D = this.dev, type = D.kind.startsWith('kb') && (this.o.free?.() ?? true); if (type) { this.feed.at = input.clock; input.typing = this.feed; } else if (input.typing === this.feed) input.typing = null;
    text(g, 'What is your name?', x + w / 2, y, { align: 0.5, color: col || '#ffd84c' }); const tw = textW(this.v, 2), tx = Math.round(x + w / 2 - tw / 2); if (this.whole) { g.fillStyle = '#4a3080'; g.fillRect(tx - 3, y + 12, tw + 6, 19); } text(g, this.v, tx, y + 14, { scale: 2, color: '#ffd84c' }); if (!this.whole && ((this.T * 3) | 0) % 2 === 0) { g.fillStyle = '#ffd84c'; g.fillRect(tx + tw + (this.v ? 2 : 0), y + 28, 9, 2); }
    text(g, this.bad ? 'Everybody is called something' : type ? 'Type it, then press Enter' : 'Pick your letters', x + w / 2, y + 35, { align: 0.5, color: this.bad ? '#ff9a8a' : '#a898c8' });
    const n = w > 230 ? 8 : 7, rows = Math.ceil(LETTERS.length / n), cw = Math.floor(w / n), rh = Math.min(33, Math.floor((h - 48 - 26) / rows)), x0 = Math.round(x + (w - cw * n) / 2); LETTERS.forEach((c, i) => { if (im.button('l' + i, c === ' ' ? '_' : c, x0 + (i % n) * cw, y + 48 + ((i / n) | 0) * rh, cw - 2, rh - 2)) this.pick(c); });
    if (im.button('del', 'Rub out', x, y + h - 22, w / 2 - 3, 21)) this.rub(); if (im.button('fin', 'That’s my name', x + w / 2 + 3, y + h - 22, w / 2 - 3, 21, { on: 1 })) this.done();
  }
}
