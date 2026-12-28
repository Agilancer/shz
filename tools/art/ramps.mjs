// Ramp ids for indexed pictures. A ramp is a name in the master palette, or a slot ('$skin', '$a' ...) the game fills in when it dresses a sprite.
import { P } from '../../src/core/palette.js';
export const SLOTS = ['$skin', '$hair', '$a', '$b', '$c', '$d', '$eye', '$glow'];
export const NAMES = [...SLOTS, ...Object.keys(P)];
const M = new Map(NAMES.map((n, i) => [n, i]));
export const RID = (n) => { if (typeof n === 'number') return n; const i = M.get(n); if (i === undefined) throw new Error('no ramp ' + n); return i; };
export const RN = (i) => NAMES[i];
/** Resolve an indexed picture to RGBA with slots filled: { $skin: 'skin0', ... } */
export function rgba(pic, fill = {}) {
  const out = new Uint32Array(pic.w * pic.h), cache = new Map(); for (let i = 0; i < out.length; i++) { if (!pic.A[i]) continue; let R = cache.get(pic.R[i]); if (!R) { const n = NAMES[pic.R[i]]; R = P[n[0] === '$' ? fill[n] || 'concrete' : n]; if (!R) throw new Error('unfilled ' + n); cache.set(pic.R[i], R); } out[i] = R[pic.T[i]]; } return out;
}
