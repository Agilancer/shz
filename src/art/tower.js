// A tower gets dressed the way a hero does. Its body is painted for each of the four ranks it climbs in a run; every big talent of its tree bolts a part
// of its own onto that body; and whoever has learnt many small ones gets a plinth to stand it on. Everything is laid together by depth, once, and kept.
//   const s = towerSheet('gatling', 'head', 2, look, { $a: 'cyan' });      // look: spec.towers.gatling.look (meta/profile.js); null for a bare one
//   draw(g, s, at(s, 'fire', dir, 1), x, y);                               // the same shape as dress() gives
import { kinds, raw, dress } from './atlas.js';
import { composeFrame, lutOf, lay } from './hero.js';
import { TOWERS } from '../data/arsenal.js';
/** How many nodes of a tower's tree it takes to stand it on the first, second and third plinth. */
export const MASTERY = [3, 12, 24];
export const mastery = (n) => MASTERY.filter((m) => n >= m).length;
const cache = new Map(); let tick = 0;
/** Which picture of a part goes with rank v. */
export const partRank = (K, v) => (K.variants === 4 ? v : K.variants === 2 ? v >> 1 : 0);
/** The recoil of the head's painters (towerkit.mjs, kick), frame by frame of the shot. */
const KICK = [1, 0.45, 0.1];
export function towerSheet(id, on, v, look, fill = {}) {
  const kind = `${id}_${on}`, K = kinds[kind]; v = Math.min(v, K.variants - 1); const m = on === 'base' ? mastery(look?.n || 0) : 0, P = (look?.p || []).map((p) => kinds[`${id}_p${p}`]).filter((q) => q && q.info.on === on), pl = m && kinds[`mast_${TOWERS[id].cls}`]; if (!P.length && !pl) return dress(kind, fill, v);
  const key = `${kind}|${v}|${m}|${P.map((q) => q.name).join()}|${Object.entries(fill).join(';')}`; let s = cache.get(key); if (s) { s.used = ++tick; return s; }
  const L = [{ K, base: v * K.per, id: 1, bias: 0 }]; if (pl) L.push({ K: pl, base: (m - 1) * pl.per, id: 2, bias: 0 }); P.forEach((q, i) => L.push({ K: q, base: partRank(q, v) * q.per, id: 3 + i, bias: 2, part: 1 }));
  const F = [], fire = K.clips.fire; for (let i = 0; i < K.per; i++) {
    const view = (i / K.n) | 0, n = i % K.n, k = fire && n >= fire[0] ? KICK[n - fire[0]] || 0 : 0;
    F.push(composeFrame(L.map((l) => {
      const j = l.part || l.K === pl ? (on === 'head' ? view : n % l.K.n) : i, r = raw(l.K.name, l.base + j); r.lut = l.lut ??= lutOf(r.ramps, { ...K.look, ...fill }, l.K.look); r.bias = l.bias; r.id = l.id; r.soft = 1;
      if (k && l.part && l.K.info.kick) { const a = (view / K.dirs) * Math.PI * 2, d = -k * l.K.info.kick; r.ox += Math.round(Math.cos(a) * d); r.oy += Math.round(Math.sin(a) * d * 0.71); r.bias += Math.round(Math.sin(a) * d * 1.41); } return r;
    })));
  }
  s = { kind: K, ...lay(F), n: K.per, used: ++tick, key }; cache.set(key, s); if (cache.size > 160) for (const e of [...cache.values()].sort((a, b) => a.used - b.used).slice(0, 40)) cache.delete(e.key); return s;
}
