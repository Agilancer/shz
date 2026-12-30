// The dressing room. A hero (or anybody in town) is one skeleton in many layers: body, legs, hair, face, helm, chest, arms, feet, cape, back. Every
// layer is baked by tools/art/heroes.mjs on the same poses, with the depth of each pixel beside its colour, so putting on a coat is only this: lay the
// layers down, keep whatever is nearest the eye, let the thing behind drop a few steps where another passes in front of it, and draw the outer ink.
//   const s = heroSheet(look); draw(g, s, at(s, 'run', 'f', 3), x, y, flip);        // at, draw, flat and cut are atlas.js's own
import { P } from '../core/palette.js';
import { makeCanvas } from '../core/px.js';
import { kinds, raw, at } from './atlas.js';

const L = (s) => s.trim().split(/\s*,\s*/).map((e) => { const [id, name, hair] = e.split(':'); return hair ? { id, name, hair } : { id, name }; });
export const HAIRS = L('buzz:Buzz cut, spikes:Spikes, sweep:Side sweep, bob:Bob, pony:Ponytail, long:Long, twin:Twin tails, afro:Afro, mohawk:Mohawk, braids:Braids, bun:Top bun, curls:Curls, wolf:Wolf cut, none:Bald');
export const FACES = L('glasses:Glasses, shades:Shades, beard:Beard, goatee:Goatee, moustache:Moustache, patch:Eye patch, veil:Veil, gasmask:Gas mask, paint:War paint');
/** hair: what the hat leaves of the hair: 'full', 'under' (flattened beneath it) or 'none'. */
export const HELMS = L('cap:Ball cap:under, beret:Beret:under, tac:Tac helmet:under, hood:Hood:under, visor:Neon visor:full, oni:Oni mask:full, bunny:Bunny ears:full, cat:Cat headset:full, crown:Crown:full, horns:Horns:full, halo:Halo:full, welder:Welding mask:under, band:Headband:full, witch:Witch hat:under, bubble:Bubble helm:under, cone:Traffic cone:under, santa:Santa hat:under, fedora:Fedora:under, toque:Chef hat:under, shades:Star shades:full');
export const CHESTS = L('tee:T-shirt, vest:Tac vest, hoodie:Hoodie, jacket:Bomber jacket, plate:Plate armour, gi:Gi, coat:Trench coat, mech:Mech frame, suit:Business suit, dress:Frilled dress, apron:Work apron, scrubs:Medic scrubs, chefcoat:Chef coat');
export const ARMS = L('glove:Gloves, gauntlet:Gauntlets, cyber:Cyber arms, claw:Claws, boxing:Boxing gloves');
export const FEET = L('shoe:Shoes, boot:Boots, sneaker:Sneakers, jet:Jet boots, plate:Sabatons');
export const CAPES = L('short:Mantle, full:Cape, long:Great cape, torn:Torn cape, royal:Royal cape, star:Night-sky cape, scarf:Long scarf');
export const BACKS = L('pack:Trail pack, angel:Angel wings, bat:Bat wings, mech:Mech wings, butterfly:Butterfly wings, jet:Jetpack, swords:Crossed swords, radio:Field radio, teddy:Teddy, guitar:Guitar, shell:Tortoise shell, flag:War banner, pan:Frying pan');
export const LEGS = L('jeans:Jeans, cargo:Cargo trousers, skirt:Pleated skirt');
export const HAIR_COLORS = ['hairBrown', 'hairInk', 'hairBlond', 'hairRed', 'hairPink', 'hairTeal', 'hairViolet', 'hairWhite', 'hairLime', 'hairBlue'];
export const SKINS = ['skin0', 'skin5', 'skin1', 'skin2', 'skin3', 'skin4'];
export const EYES = ['cyan', 'jade', 'leather', 'violet', 'magenta', 'sun', 'toxic', 'crimson', 'steel', 'hairBlue'];
/** How the eyes are set: 0 wide, 1 keen, 2 gentle. */
export const MOODS = ['wide', 'keen', 'gentle'];

// ---- the compositor: plain arrays in, plain arrays out, so that the painters' scripts can use it under Node as well
const NAMES = Object.keys(P), GI = new Map(NAMES.map((n, i) => [n, i])), COL = new Uint32Array(NAMES.length * 8), INK_ID = GI.get('ink'), N = 220, O = N >> 1;
NAMES.forEach((n, i) => { for (let s = 0; s < 8; s++) COL[i * 8 + s] = P[n][Math.min(6, s)]; });
/** Ramp numbers of a pack turned into ramp numbers of the palette, with this layer's slots filled in. */
export const lutOf = (ramps, fill = {}, look = {}) => Uint8Array.from(ramps, (n) => GI.get(n[0] === '$' ? fill[n] || look[n] || 'concrete' : n) ?? GI.get('concrete'));
const R = new Uint8Array(N * N), T = new Uint8Array(N * N), W = new Uint8Array(N * N), Z = new Int16Array(N * N), T2 = new Uint8Array(N * N);
const LIT = [];
const AROUND = [[1, 0, 3], [-1, 0, 2], [0, 1, 2], [0, -1, 3]];
/**
 * composeFrame([{ d, W, x0, y0, w, h, ox, oy, lut, bias, id }...]) -> { w, h, ox, oy, px } (px: Uint32 RGBA, one pixel of margin for the ink).
 * Later layers win ties; bias is in half pixels toward the eye; id 1 is the body, which the painters already drew their own inner lines against.
 * soft: this layer was baked with its ink and its lights (towers). Both have no depth: the ink is dropped and drawn afresh, the light is laid on last.
 */
export function composeFrame(layers) {
  LIT.length = 0;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const l of layers) { if (l.w < 2 && l.h < 2) continue; if (l.ox < x0) x0 = l.ox; if (l.oy < y0) y0 = l.oy; if (l.ox + l.w > x1) x1 = l.ox + l.w; if (l.oy + l.h > y1) y1 = l.oy + l.h; }
  if (x1 < x0) return { w: 1, h: 1, ox: 0, oy: 0, px: new Uint32Array(1) };
  x0 = Math.max(x0 - 1, -O); y0 = Math.max(y0 - 1, 40 - N); x1 = Math.min(x1 + 1, O); y1 = Math.min(y1 + 1, 40); const w = x1 - x0, h = y1 - y0, n = w * h; W.fill(0, 0, n); Z.fill(-999, 0, n);
  for (const l of layers) {
    if (l.w < 2 && l.h < 2) continue; const { d, lut, bias, id } = l; for (let b = 0; b < l.h; b++) { const y = b + l.oy - y0; if (y < 0 || y >= h) continue; let s = (l.y0 + b) * l.W + l.x0, k = y * w + l.ox - x0; for (let a = 0; a < l.w; a++, s++, k++) { const q = d[s]; if (!(q >>> 24)) continue; if (l.soft && !((q >> 16) & 255)) { if ((q >> 8) & 7) LIT.push(k, lut[q & 255], (q >> 8) & 7); continue; } const z = ((q >> 16) & 255) + bias; if (W[k] && z < Z[k]) continue; Z[k] = z; W[k] = id; R[k] = lut[q & 255]; T[k] = (q >> 8) & 7; } }
  }
  // where one layer passes before another, the one behind goes down its own ramp, and holds a soft shadow a pixel further on
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = y * w + x, me = W[k]; if (!me) continue; let m = 0; for (let i = 0; i < 4; i++) { const X = x + AROUND[i][0], Y = y + AROUND[i][1]; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const q = Y * w + X; if (W[q] && W[q] !== me && W[q] !== 1 && Z[q] - Z[k] > 2 && AROUND[i][2] > m) m = AROUND[i][2]; }
    if (!m && y > 1) { const q = k - 2 * w, e = x ? q - 1 : q; if ((W[q] && W[q] !== me && W[q] !== 1 && Z[q] - Z[k] > 3) || (W[e] && W[e] !== me && W[e] !== 1 && Z[e] - Z[k] > 3)) m = 1; } T2[k] = Math.max(0, T[k] - m);
  }
  const px = new Uint32Array(n), ink = COL[INK_ID * 8];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = y * w + x; if (W[k]) { px[k] = COL[R[k] * 8 + T2[k]]; continue; } const dn = y < h - 1 && W[k + w] ? k + w : 0, rt = x < w - 1 && W[k + 1] ? k + 1 : 0, lf = x && W[k - 1], up = y && W[k - w]; if (!dn && !rt && !lf && !up) continue; px[k] = (dn || rt) && !up && !lf ? COL[R[dn || rt] * 8] : ink;
  }
  for (let i = 0; i < LIT.length; i += 3) if (!W[LIT[i]]) px[LIT[i]] = COL[LIT[i + 1] * 8 + LIT[i + 2]];
  return { w, h, ox: x0, oy: y0, px };
}

// ---- a look becomes layers: { kind, v, fill, bias, id }
const HAIRY = { beard: 1, goatee: 1, moustache: 1 };
export function layersOf(k) {
  const out = [], hair = k.hair || 'none', helm = k.helm && HELMS.find((h) => h.id === k.helm.k), fill = (g, a = 'gun', b = 'steel', o = {}) => ({ $a: g.R || a, $b: g.T || b, $glow: g.G || k.glow || 'cyan', $skin: k.skin, $hair: k.hairC, $eye: k.eye, ...o }), add = (kind, v, f, bias) => out.push({ kind, v, fill: f, bias, id: out.length + 1 });
  add('h_body', k.mood || 0, { $skin: k.skin || 'skin0', $eye: k.eye || 'cyan', $hair: k.hairC || 'hairBrown' }, 0);
  if (k.cape) add('h_cape_' + k.cape.k, 0, fill(k.cape, 'crimson', 'sun'), 0); if (k.back) add('h_back_' + k.back.k, 0, fill(k.back, 'leather', 'tan'), 0);
  if (k.legs) add('h_legs_' + k.legs.k, 0, fill(k.legs, 'denim', 'leather'), 1); if (k.feet) add('h_feet_' + k.feet.k, 0, fill(k.feet, 'leather', 'char'), 2); if (k.chest) add('h_chest_' + k.chest.k, 0, fill(k.chest, 'teal', 'cream'), 2); if (k.arms) add('h_arms_' + k.arms.k, 0, fill(k.arms, 'leather', 'steel'), 3);
  if (hair !== 'none' && helm?.hair !== 'none') add('h_hair_' + hair, helm?.hair === 'under' ? 1 : 0, { $hair: k.hairC || 'hairBrown', $b: k.tie || k.chest?.T || 'crimson', $skin: k.skin }, 1);
  if (k.face) add('h_face_' + k.face.k, 0, HAIRY[k.face.k] ? { ...fill(k.face), $a: k.face.R || k.hairC || 'hairBrown' } : fill(k.face, 'gun', 'steel'), 3); if (helm) add('h_helm_' + helm.id, 0, fill(k.helm, 'crimson', 'cream'), 3);
  return out;
}
/** Composed frames side by side on one canvas: { c, f }, laid out as dress() does it. */
export function lay(F) {
  const n = F.length; const f = new Int16Array(n * 6), order = F.map((_, i) => i).sort((a, b) => F[b].h - F[a].h); let area = 0, w = 64; for (const p of F) { area += (p.w + 1) * (p.h + 1); w = Math.max(w, p.w + 1); } w = Math.max(w, Math.ceil(Math.sqrt(area * 1.12))); let x = 0, y = 0, rh = 0;
  for (const i of order) { const p = F[i]; if (x + p.w > w) { x = 0; y += rh + 1; rh = 0; } f.set([x, y, p.w, p.h, p.ox, p.oy], i * 6); x += p.w + 1; rh = Math.max(rh, p.h); }
  const h = y + rh, c = makeCanvas(w, h), g = c.getContext('2d'), id = g.createImageData(w, h), out = new Uint32Array(id.data.buffer); F.forEach((p, i) => { const X = f[i * 6], Y = f[i * 6 + 1]; for (let b = 0; b < p.h; b++) out.set(p.px.subarray(b * p.w, b * p.w + p.w), (Y + b) * w + X); }); g.putImageData(id, 0, 0); return { c, f };
}
const cache = new Map(); let tick = 0;
const keyOf = (k) => JSON.stringify([k.skin, k.hair, k.hairC, k.eye, k.mood, k.glow, k.tie, ...['legs', 'face', 'helm', 'chest', 'arms', 'feet', 'cape', 'back'].map((s) => k[s] && [k[s].k, k[s].R, k[s].T, k[s].G])]);
/** Everything a look can do, dressed and packed on one canvas: the same shape as dress() gives, so at(), draw(), flat() and cut() work on it. */
export function heroSheet(look) {
  const key = keyOf(look); let s = cache.get(key); if (s) { s.used = ++tick; return s; }
  const B = kinds.h_body, n = B.n * B.views.length, LY = layersOf(look).filter((l) => kinds[l.kind]).map((l) => { const K = kinds[l.kind]; return { ...l, K, base: (l.v % K.variants) * K.per, lut: null }; }), F = [];
  for (let i = 0; i < n; i++) F.push(composeFrame(LY.map((l) => { const r = raw(l.kind, l.base + i); r.lut = l.lut ??= lutOf(r.ramps, l.fill, l.K.look); r.bias = l.bias; r.id = l.id; return r; })));
  const { c, f } = lay(F); s = { kind: B, c, f, n, used: ++tick, key, look }; cache.set(key, s); if (cache.size > 80) for (const e of [...cache.values()].sort((a, b) => a.used - b.used).slice(0, 16)) cache.delete(e.key); return s;
}
/** Where the gun's anchor (the rear hand) sits on this frame, from the hero's feet: [dx, dy]. Mirror dx when the hero is flipped. */
export const gripAt = (clip, view, i) => { const G = kinds.h_body.info.grip[clip]?.[view]; return G ? G[((i % G.length) + G.length) % G.length] : [6, -16]; };
/** The palm that meets the partner's in 'hi', 'fwd' and 'low', from the hero's feet: [dx, dy]. */
export const palmAt = (clip, view, i) => { const G = kinds.h_body.info.palm[clip]?.[view]; return G ? G[((i % G.length) + G.length) % G.length] : [14, -18]; };
/** Head and shoulders for the HUD: a window of w x h with the face always in the same place. */
export function portrait(look, w = 40, h = 40) {
  const s = heroSheet(look), m = (s.busts ??= {}), key = w + 'x' + h; if (m[key]) return m[key]; const i = at(s, 'idle', 'f', 0) * 6, f = s.f, c = makeCanvas(w, h), g = c.getContext('2d'), ox = (w >> 1) - 2, oy = Math.round(h * 0.6) + 31;
  g.drawImage(s.c, f[i], f[i + 1], f[i + 2], f[i + 3], ox + f[i + 4], oy + f[i + 5], f[i + 2], f[i + 3]); return (m[key] = c);
}

// ---- looks
const W_ = (k, R, T, G) => ({ k, R, ...(T ? { T } : {}), ...(G ? { G } : {}) });
export const CLASS_LOOKS = {
  soldier: { skin: 'skin1', hair: 'wolf', hairC: 'hairBlond', eye: 'jade', mood: 1, legs: W_('cargo', 'olive', 'leather'), face: null, helm: W_('beret', 'crimson', 'gold'), chest: W_('vest', 'olive', 'cream', 'toxic'), arms: W_('glove', 'leather', 'tan'), feet: W_('boot', 'leather', 'char'), cape: W_('scarf', 'crimson', 'sun'), back: W_('radio', 'olive', 'brass', 'toxic') },
  engineer: { skin: 'skin0', hair: 'twin', hairC: 'hairPink', eye: 'cyan', mood: 0, tie: 'sun', legs: W_('cargo', 'denim', 'sun'), face: null, helm: W_('cat', 'sun', 'gun', 'cyan'), chest: W_('hoodie', 'sun', 'snow'), arms: W_('gauntlet', 'steel', 'sun', 'cyan'), feet: W_('sneaker', 'snow', 'sun'), cape: null, back: W_('mech', 'steel', 'sun', 'cyan') },
  ninja: { skin: 'skin5', hair: 'pony', hairC: 'hairInk', eye: 'magenta', mood: 1, tie: 'magenta', legs: W_('jeans', 'char', 'magenta'), face: null, helm: W_('visor', 'magenta', 'char', 'psy'), chest: W_('gi', 'char', 'magenta', 'psy'), arms: W_('cyber', 'char', 'magenta', 'psy'), feet: W_('boot', 'char', 'magenta'), cape: W_('scarf', 'magenta', 'violet'), back: W_('swords', 'magenta', 'gold') },
  sniper: { skin: 'skin2', hair: 'long', hairC: 'hairWhite', eye: 'violet', mood: 2, tie: 'violet', legs: W_('jeans', 'navy', 'brass'), face: null, helm: W_('fedora', 'violet', 'gold', 'plasma'), chest: W_('coat', 'violet', 'gold'), arms: W_('glove', 'char', 'gold'), feet: W_('boot', 'leather', 'gold'), cape: W_('star', 'navy', 'gold'), back: null },
  witch: { skin: 'skin3', hair: 'curls', hairC: 'hairRed', eye: 'toxic', mood: 1, tie: 'sun', legs: W_('skirt', 'plum', 'sun'), face: null, helm: W_('witch', 'jade', 'sun', 'fire'), chest: W_('dress', 'jade', 'sun', 'fire'), arms: W_('glove', 'plum', 'sun'), feet: W_('boot', 'leather', 'sun'), cape: W_('star', 'plum', 'sun', 'fire'), back: null },
  chef: { skin: 'skin5', hair: 'buzz', hairC: 'hairBrown', eye: 'jade', mood: 2, tie: 'crimson', legs: W_('jeans', 'char', 'cream'), face: W_('moustache', 'hairBrown'), helm: W_('toque', 'crimson', 'cream'), chest: W_('chefcoat', 'crimson', 'cream'), arms: W_('glove', 'cream', 'crimson'), feet: W_('shoe', 'crimson', 'copper'), cape: null, back: W_('pan', 'copper', 'leather') },
  rocker: { skin: 'skin4', hair: 'afro', hairC: 'hairTeal', eye: 'cyan', mood: 0, tie: 'gold', legs: W_('jeans', 'char', 'gold'), face: null, helm: W_('shades', 'magenta', 'gold', 'psy'), chest: W_('jacket', 'cyan', 'gold'), arms: W_('glove', 'char', 'gold'), feet: W_('boot', 'char', 'gold'), cape: null, back: W_('guitar', 'gold', 'char') },
};
const CLOTHS = ['olive', 'navy', 'crimson', 'rust', 'sun', 'cream', 'snow', 'teal', 'violet', 'magenta', 'lime', 'cyan', 'denim', 'tan', 'jade', 'plum', 'char', 'leather'], TRIMS = ['cream', 'snow', 'gold', 'sun', 'brass', 'char', 'cyan', 'magenta', 'lime', 'crimson'], HARD = ['steel', 'gun', 'brass', 'gold', 'copper', 'crimson', 'cyan', 'violet', 'sun'], GLOWS = ['cyan', 'psy', 'plasma', 'toxic', 'fire', 'ice', 'acid'];
/** Somebody new. rng: a function giving 0..1, or anything with f() (util.js's RNG). */
export function randomLook(rng = Math.random) {
  const f = typeof rng === 'function' ? rng : () => rng.f(), pick = (a) => a[Math.min(a.length - 1, Math.floor(f() * a.length))], maybe = (p, v) => (f() < p ? v() : null), main = pick(CLOTHS), trim = pick(TRIMS.filter((t) => t !== main)), G = pick(GLOWS), hard = (id) => ['plate', 'mech', 'gauntlet', 'cyber', 'claw', 'jet', 'tac', 'welder', 'horns', 'crown'].includes(id), wear = (list, m = pick([main, main, trim, pick(CLOTHS)])) => { const id = pick(list).id; return W_(id, hard(id) ? pick(HARD) : m, trim, G); };
  return { skin: pick(SKINS), hair: pick(HAIRS.slice(0, f() < 0.06 ? 14 : 13)).id, hairC: pick(HAIR_COLORS), eye: pick(EYES), mood: Math.floor(f() * 3), legs: wear(LEGS), face: maybe(0.3, () => wear(FACES, pick(['gun', 'gold', 'char', 'crimson', 'snow']))), helm: maybe(0.6, () => wear(HELMS)), chest: wear(CHESTS), arms: maybe(0.7, () => wear(ARMS)), feet: wear(FEET), cape: maybe(0.35, () => wear(CAPES)), back: maybe(0.45, () => wear(BACKS)) };
}
