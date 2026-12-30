// The guns in the hand. Baked by tools/art/guns.mjs in 24 directions and three tiers, with the wearer's own gloves on the grip; coloured here.
//   const s = gunSprite('rifle', { a: 'olive', b: 'sun', glow: 'cyan', glove: 'leather', sleeve: 'cream' }, 1);
//   drawGun(g, s, x, y, ang, kick, firing);                                    // (x, y): the rear hand, see gripAt() in hero.js
import { kinds, at, cut, dirOf, draw, dress } from './atlas.js';
export const GUN_KINDS = ['rifle', 'shotgun', 'minigun', 'rocket', 'nailgun', 'welder', 'sawgun', 'plasma', 'shuriken', 'smg', 'katana', 'dragonlauncher', 'pistol', 'crossbow', 'sniper', 'fifty', 'wand', 'broom', 'potion', 'grimoire', 'shakers', 'cleaver', 'fryer', 'pizza', 'guitar', 'mic', 'lazer', 'amp'];
const PITCH = (40 * Math.PI) / 180, SP = Math.sin(PITCH), CP = Math.cos(PITCH), TAU = Math.PI * 2;
/** The camera looks down 40 degrees, so a gun that should point along `ang` on the screen is turned a little further on the floor. */
const floor = (ang) => Math.atan2(Math.sin(ang) / SP, Math.cos(ang));
const fillOf = ({ a, b, glow, glove, sleeve } = {}) => ({ ...(a ? { $a: a } : {}), ...(b ? { $b: b } : {}), ...(glow ? { $glow: glow } : {}), ...(glove ? { $c: glove } : {}), ...(sleeve ? { $d: sleeve } : {}) });
/** colours: ramp names { a paint, b accent, glow, glove, sleeve }; whatever is left out keeps the gun's own. tier 0, 1 or 2. */
export const gunSprite = (kind, colours, tier = 0) => dress(kind, fillOf(colours), tier);
/** firing: false, or true / 0 for the first fire frame (bolt right back), 1 for the second. kick: px of recoil along the barrel. */
export function drawGun(g, s, x, y, ang, kick = 0, firing = false) {
  const on = firing !== false && firing !== null && firing !== undefined; draw(g, s, at(s, on ? 'fire' : 'idle', dirOf(s, floor(ang)), on ? +firing % 2 === 1 && firing !== true ? 1 : 0 : 0), x - Math.cos(ang) * kick, y - Math.sin(ang) * kick * SP);
}
/** Where the shot leaves the gun, from the rear hand, in screen px: [dx, dy]. side: -1 or 1 picks a barrel of the twin smgs. */
export function muzzle(kind, ang, side = 0) {
  const { len, h, r = 0 } = kinds[kind].info, n = kinds[kind].dirs, a = (Math.round((floor(ang) / TAU) * n) / n) * TAU, c = Math.cos(a), s = Math.sin(a), q = r * side; return [Math.round(c * len - s * q), Math.round(s * SP * len + c * SP * q - CP * h)];
}
/** The gun by itself, side on and half as big again, without hands: for cards and the HUD. A canvas. */
export const gunIcon = (kind, colours, tier = 0) => cut(dress(`${kind}_icon`, fillOf({ ...colours, glove: null, sleeve: null }), tier), 0);
