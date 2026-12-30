// The friend who whispers. One short lesson at a time, each until it has been done once; what somebody has learned is kept with them.
// After that it only speaks up when something is waiting: a hurt stockpile, points to spend.
import { text, textW } from '../core/font.js';
import { panel, key } from './art.js';
import { points } from '../meta/profile.js';
const known = (t) => (t.P.taught ??= t.P.stats?.waves > 3 ? { block: 1, tower: 1, ready: 1 } : {});
/** They did it: never say it again. */
export const learn = (t, k) => { known(t)[k] = 1; };
/** What this person should hear now: { s, k: which button, tab: the page of the backpack it is about } or null. */
export function lesson(t, w) {
  const p = t.p(w), K = known(t), B = w.phase === 'build', M = t.mode; if (!p || p.down || w.isTown || w.shaking || M === 'bag') return null; const c = p.deck?.hand.length, mine = w.blocks.length;
  if (B && !K.block && c) return M === 'block' ? { s: 'Put it on the dotted line', k: 'ok' } : { s: 'The dead follow the dotted line. Block it!', k: 'block' };
  if (B && !K.tower && mine && p.cash >= Math.min(...t.towers(p).map((k) => w.towerCost(p, k)))) return M === 'tower' ? { s: 'Stand it on a block', k: 'ok' } : { s: 'Now a tower. Towers stand on blocks', k: 'tower' };
  if (M !== 'play') return null; if (!K.shake && w.shakeM >= 1) return { s: w.players.filter((q) => q.on && !q.down).length > 1 ? 'Meter full! Stand by a friend and press' : t.p(w)?.pet ? 'Meter full! Shake hands with your pet' : 'Meter full! Shake your own other hand', k: 'shake' };
  if (!B) return null; if (!K.ready) return p.ready ? null : { s: 'All set? Call them in', k: 'ready' }; if (t.P.packs.length && !t.P.stats.packs) return { s: 'You have packs. Rip one!', k: 'info', tab: 'packs' };
  if (w.stash.hp < w.stash.max * 0.8 && p.cash >= w.repairCost()) return { s: `The stockpile is hurt. Mend it: $${w.repairCost()}`, k: 'info', tab: 'supplies' };
  const n = points(t.P); if (n > 0) return { s: `${n} skill point${n > 1 ? 's' : ''} to spend`, k: 'info', tab: 'skills' }; if (!K.zoom && w.wave > 1 && !t.isTouch) return { s: 'See the whole map', k: 'zoom' }; return null;
}
/** The bubble. (x, y): its corner on the side it leans on; right: it grows to the left. */
export function whisper(g, t, q, x, y, right) {
  const touch = t.isTouch, click = q.k === 'ok' && t.free && t.mouse, W = textW(q.s) + (touch ? 16 : click ? 52 : 28 + (t.dev.face === 'kb2' ? 24 : t.dev.face === 'kb' && q.k !== 'block' && q.k !== 'tower' && q.k !== 'ready' ? 26 : 8)), X = Math.round(right === 0.5 ? x - W / 2 : right ? x - W : x), Y = Math.round(y + Math.sin(t.t * 4) * 1.2);
  panel(g, 'pn_velvet', X, Y, W, 20); let a = X + 7; if (!touch) a += (click ? text(g, 'CLICK', a, Y + 6, { color: '#ffd84c' }) || textW('CLICK') : key(g, t.dev.face, q.k, a, Y + 4) || 0) + 5; text(g, q.s, a, Y + 6, { color: '#fff' });
}
