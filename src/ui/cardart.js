// The painted interface: icons, panels, cards, packs, buttons, keys and the logo. The pictures come from the pack "cards" (tools/art/cards.mjs);
// this file lays them out. Everything is drawn on whole pixels at 1:1, and whatever is slow to compose is kept as a canvas.
import { kinds, dress, draw, at, cut, clipLen } from '../art/atlas.js';
import { gunIcon, gunSprite } from '../art/guns.js';
import { text, textW, wrap } from '../core/font.js';
import { P, RARITY, INK } from '../core/palette.js';
import { Img, css, makeCanvas } from '../core/px.js';
import { STATS } from '../data/stats.js';
import { BRICKS } from '../data/arsenal.js';
import { cellsOf, sizeOf } from '../data/shapes.js';
import { nameOf, modsOf, extrasOf, gemSlots, WEAR, PETS, GEMS, ENCH, TCARDS, PERKS } from '../data/items.js';

const F = Math.floor, R_ = Math.round, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), hash = (a, b = 0) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const col = (r, s) => css((P[r] || P.concrete)[s]), rar = (r) => RARITY[clamp(r | 0, 0, 5)];
/** A shelf that forgets what has not been looked at for longest. */
class Shelf { constructor(n) { this.n = n; this.m = new Map(); } get(k, make) { let v = this.m.get(k); if (v === undefined) { v = make(); if (this.m.size >= this.n) this.m.delete(this.m.keys().next().value); } else this.m.delete(k); this.m.set(k, v); return v; } }
const page = (w, h, fn) => { const c = makeCanvas(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; fn(g, c); return c; };

// ---- the small face: 3 x 5 capitals, for tags and captions
const TINY = Object.fromEntries('0:75557 1:26227 2:71747 3:71317 4:55711 5:74717 6:74757 7:71122 8:75757 9:75717 A:75755 B:65656 C:74447 D:65556 E:74647 F:74644 G:74557 H:55755 I:72227 J:11157 K:55655 L:44447 M:57755 N:57775 O:75557 P:75744 Q:75571 R:75655 S:74717 T:72222 U:55557 V:55552 W:55775 X:55255 Y:55222 Z:71247 !:22202 +:02720 -:00700 %:51245 .:00002 /:11244 \':22000 ,:00024'.split(' ').map((q) => [q[0], [...q.slice(2)].map(Number)]));
const tinyW = (s) => { let w = 0; for (const ch of s) w += TINY[ch] ? 4 : 2; return Math.max(0, w - 1); };
function tiny(g, s, x, y, color, shade) { s = String(s).toUpperCase(); const put = (c, dx, dy) => { let X = x + dx; g.fillStyle = c; for (const ch of s) { const q = TINY[ch]; if (q) for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if ((q[j] >> (2 - i)) & 1) g.fillRect(X + i, y + dy + j, 1, 1); X += q ? 4 : 2; } }; if (shade) put(shade, 1, 1); put(color, 0, 0); }

// ---- icons
const ALIAS = { ic_menu: 'ic_pause', ic_exit: 'ic_close', ic_x: 'ic_close', ic_ok: 'ic_check', ic_save: 'ic_save', ic_shape: 'ic_block', ic_blocks: 'ic_block', ic_towers: 'ic_tower', ic_bucks: 'ic_buck', ic_cards: 'ic_deck', ic_packs: 'ic_pack', ic_gems: 'gem_ruby', ic_gem: 'gem_ruby', ic_ench: 'ench_seeking', ic_gun: 'ic_aim', ic_dye: 'dye', ic_level: 'ic_up', ic_trash: 'ic_sell' }, found = new Map(), moaned = new Set();
/** The names other files use for a picture, tried in turn: ic_s_cash is ic_cash, ic_skill_frag is ic_frag, pk_echo is perk_echo. */
function find(n) {
  let k = found.get(n); if (k) return k; const t = [/^pk_/.test(n) && PERKS[n.slice(3)] ? 'perk_' + n.slice(3) : n, ALIAS[n], n.replace(/^ic_(s|skill|ult|stat|act|cur)_/, 'ic_'), n.replace(/^ic_/, 'ic_s_'), n.replace(/^s_/, 'ic_s_'), 'ic_' + n, 'ic_s_' + n, n.replace(/^ic_/, '')]; for (const q of t) if (q && kinds[q]) { found.set(n, q); return q; } return null;
}
/** An icon with its middle on (x, y). o: { v variant, fill ramps, scale, off: greyed out, t seconds, alpha } */
export function icon(g, name, x, y, o = {}) {
  const k = find(name), sc = o.scale || 1;
  if (!k) { if (!moaned.has(name) && Object.keys(kinds).length) { moaned.add(name); console.warn(`no icon "${name}"`); } x = R_(x) - 6; y = R_(y) - 7; for (const [c, a, b, w, h] of [['#170c28', 0, 1, 13, 13], ['#170c28', 1, 0, 11, 15], ['#5a4288', 1, 1, 11, 13], ['#7a5cb8', 1, 1, 11, 1]]) { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); } text(g, '?', x + 7, y + 4, { align: 0.5, color: '#ffd84c' }); return; }
  const s = dress(k, o.fill || {}, o.v || 0, o.off ? 'plum' : null), n = clipLen(s, 'idle'), i = at(s, 'idle', 0, n > 1 ? F((o.t || 0) * 8) : 0), f = s.f, q = i * 6, w = f[q + 2], h = f[q + 3], old = g.globalAlpha; if (o.alpha !== undefined) g.globalAlpha = old * o.alpha;
  if (n > 1) { if (sc === 1) draw(g, s, i, x, y); else g.drawImage(s.c, f[q], f[q + 1], w, h, R_(x) + f[q + 4] * sc, R_(y) + f[q + 5] * sc, w * sc, h * sc); } else g.drawImage(s.c, f[q], f[q + 1], w, h, R_(x - (w * sc) / 2), R_(y - (h * sc) / 2), w * sc, h * sc); g.globalAlpha = old;
}
/** The pointer, its fingertip on (x, y). */
export function cursor(g, x, y) { if (kinds.cursor) { const s = dress('cursor'); draw(g, s, 0, x, y); } }

// ---- panels: cut in nine, corners whole, edges and middle repeated
const panels = new Shelf(260);
/** x, y: upper left. kind: any pn_ kind, bar_frame, glyph_key. A low or narrow one uses the outer part of its corners. */
export function panel(g, kind, x, y, w, h) {
  x = R_(x); y = R_(y); w = Math.max(2, R_(w)); h = Math.max(2, R_(h)); if (!kinds[kind]) { if (!moaned.has(kind)) { moaned.add(kind); console.warn(`no panel "${kind}"`); } kind = 'pn_dark'; if (!kinds[kind]) throw new Error('panels are not loaded'); }
  g.drawImage(panels.get(`${kind}|${w}|${h}`, () => page(w, h, (q) => { const s = cut(dress(kind), 0), W = s.width, H = s.height, cx = W === 48 ? 16 : 6, cy = H === 48 ? 16 : H >> 1, l = Math.min(cx, w >> 1), r = Math.min(cx, w - l), t = Math.min(cy, h >> 1), b = Math.min(cy, h - t), mw = W - cx * 2, mh = Math.max(1, H - cy * 2), X = [[0, l, 0], ...tile(l, w - r, cx, mw), [w - r, r, W - r]], Y = [[0, t, 0], ...tile(t, h - b, cy === H >> 1 ? cy - 1 : cy, mh), [h - b, b, H - b]]; for (const [dy, dh, sy] of Y) for (const [dx, dw, sx] of X) if (dw > 0 && dh > 0) q.drawImage(s, sx, sy, dw, dh, dx, dy, dw, dh); })), x, y);
}
const tile = (a, b, s, n) => { const o = []; for (let p = a; p < b; p += n) o.push([p, Math.min(n, b - p), s]); return o; };
/** A button with its label. o: { hot, off, on, icon, down } */
export function button(g, label, x, y, w, h, o = {}) {
  if (o.down) { y += 1; h -= 1; } panel(g, o.off ? 'pn_btn_off' : o.hot ? 'pn_btn_hot' : o.on ? 'pn_btn_on' : 'pn_btn', x, y, w, h); label = String(label ?? ''); const ik = o.icon && find(o.icon), iw = o.icon ? (ik ? Math.min(26, cut(dress(ik), 0).width) : 13) + 3 : 0, room = w - 8 - (label ? iw : 0); if (label && tinyW(label.toUpperCase()) > room) { while (label.length > 1 && tinyW(label.toUpperCase()) > room - 6) label = label.slice(0, -1); label = label.trim() + '..'; } const big = textW(label) <= room, tw = label ? (big ? textW(label) : tinyW(label.toUpperCase())) : -3, X = R_(x + (w - tw - iw) / 2), my = y + (h - (o.off ? 0 : 2)) / 2;
  if (o.icon) icon(g, o.icon, X + ((iw - 3) >> 1), my, { off: o.off }); const c = o.off ? '#8a7aa8' : '#ffffff', sh = o.off ? '#1b0f2e' : o.hot ? '#5a1240' : o.on ? '#0c3028' : '#2a1650'; if (big) text(g, label, X + iw, R_(my - 3.5), { color: c, shadow: sh }); else tiny(g, label, X + iw, R_(my - 2.5), c, sh);
}

// ---- what a thing looks like, big enough for a card
const GLOWS = ['cyan', 'toxic', 'cyan', 'psy', 'fire', 'plasma'], tierOf = (r) => (r < 2 ? 0 : r < 4 ? 1 : 2), DYE = (id) => (P[id] ? id : 'magenta');
const BR = { brick: 'brick', barbed: 'olive', powder: 'red', ammo: 'olive', conductor: 'copper', coolant: 'ice', battery: 'toxic', toxin: 'acid', neon: 'psy', smoke: 'steel', scope: 'violet', bounty: 'gold', marked: 'crimson' };
const twice = (c) => { const im = new Img(c.width, c.height); im.d.set(new Uint32Array(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer)); return im.epx().canvas(); };
const half = (c) => { const w = c.width, h = c.height, D = new Uint32Array(c.getContext('2d').getImageData(0, 0, w, h).data.buffer), im = new Img((w + 1) >> 1, (h + 1) >> 1); for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) { const q = [0, 1, w, w + 1].map((d) => (x * 2 + (d % w) < w && y * 2 + F(d / w) < h ? D[y * 2 * w + x * 2 + d] : 0)).filter((v) => v >>> 24); if (q.length > 1) im.px(x, y, q.reduce((a, b) => ((b & 255) + ((b >> 8) & 255) + ((b >> 16) & 255) > (a & 255) + ((a >> 8) & 255) + ((a >> 16) & 255) ? b : a))); } return im.ink(INK, 0).canvas(); };
/** A shape card's blocks, seen from above and a little in front. s: the size of one block. */
function blocks(id, brick, s) {
  const C = cellsOf(id), [w, h] = sizeOf(id), f = Math.max(3, R_(s * 0.42)), im = new Img(w * s + 2, h * s + f + 2), R = P[BR[brick] || 'brick'] || P.brick, has = new Set(C.map((c) => c.join()));
  for (const [cx, cy] of C) { const X = 1 + cx * s, Y = 1 + cy * s; for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const e = Math.min(i, j, s - 1 - i, s - 1 - j); let v = 4; if (e === 0) v = 1; else if (e === 1) v = j === 1 || i === 1 ? 6 : 3; else if (s > 9 && e >= F(s / 3)) v = brick === 'brick' ? 4 : 5; im.px(X + i, Y + j, R[v]); } if (!has.has(`${cx},${cy + 1}`)) for (let j = 0; j < f; j++) for (let i = 0; i < s; i++) { const row = F(j / 3), seam = j % 3 === 2 || (i + (row & 1) * 3) % 6 === 5; im.px(X + i, Y + s + j, R[i === 0 || i === s - 1 ? 0 : seam && f > 4 ? 1 : 2]); } }
  return im.ink(INK, 0).canvas();
}
const VIEW = { cape: 'b', back: 'b' };
/** The picture of an item as a canvas, or null. small: for a tile. */
function picture(it, small) {
  try {
    const wear = WEAR[it.k], c = it.c || [];
    if (it.k === 'gun') { const q = { a: c[0], b: c[1], glow: GLOWS[it.r] }; if (!small) return gunIcon(it.id, q, tierOf(it.r)); const s = gunSprite(it.id, { ...q, glove: 'char', sleeve: 'char' }, tierOf(it.r)), n = (s.kind.dirs || 24); return cut(s, at(s, 'idle', R_(n * 0.89) % n, 0)); }
    if (wear) { const k = `h_${it.k}_${it.id}`; if (!kinds[k]) return null; const s = dress(k, { ...(c[0] ? { $a: c[0] } : {}), ...(c[1] ? { $b: c[1] } : {}), $glow: GLOWS[it.r] }), p = cut(s, at(s, 'idle', VIEW[it.k] || 'f', 0)); if (small && (p.width > 42 || p.height > 36)) return half(p); return p.width * 2 > (small ? 34 : 76) || p.height * 2 > (small ? 32 : 52) ? p : twice(p); }
    if (it.k === 'pet') { const k = `pet_${it.id}`; if (!kinds[k]) return null; const s = dress(k, { ...(c[0] ? { $a: c[0] } : {}), ...(c[1] ? { $b: c[1] } : {}) }, tierOf(it.r)), p = cut(s, at(s, 'idle', 'f', 0)); return small && (p.width > 17 || p.height > 16) ? p : twice(p); }
    if (it.k === 'shape') { const [w, h] = sizeOf(it.id), s = small ? Math.min(11, F(32 / w), F(28 / h)) : Math.min(15, F(66 / w), F(42 / h)); return blocks(it.id, it.b || 'brick', s); }
    const k = { gem: 'gem_', ench: 'ench_', tcard: 'tc_', bcard: 'bk_' }[it.k], s = k ? dress(k + it.id, {}, it.k === 'gem' ? it.r : 0) : dress('dye', { $a: DYE(it.id) }), p = cut(s, 0); return small || p.height > 27 ? p : twice(p);
  } catch { return null; }
}
const KIND = { gun: ['GUN', 'ic_aim'], helm: ['HEAD', 'ic_wardrobe'], chest: ['CHEST', 'ic_wardrobe'], arms: ['HANDS', 'ic_wardrobe'], feet: ['FEET', 'ic_wardrobe'], cape: ['CAPE', 'ic_wardrobe'], back: ['BACK', 'ic_wardrobe'], pet: ['PET', 'ic_pet'], shape: ['BLOCK', 'ic_block'], tcard: ['TOWER', 'ic_tower'], bcard: ['BRICK', 'ic_block'], ench: ['SPELL', 'ic_star'], gem: ['GEM', 'gem_ruby'], dye: ['DYE', 'dye'] };
const loaded = () => (kinds.h_body ? 1 : 0) + (kinds.rifle ? 2 : 0) + (kinds.pet_mutt ? 4 : 0) + (kinds.card_0 ? 8 : 0), keyOf = (it) => `${loaded()}|${it.k}|${it.id}|${it.r}|${it.lv}|${it.st}|${it.f || ''}|${it.b || ''}|${it.p || ''}|${it.ln || ''}|${it.c || ''}|${it.a || ''}|${it.e ? it.e.id + it.e.r + it.e.lv : ''}|${it.g ? it.g.map((q) => (q ? q.id + q.r + '.' + q.lv : '-')) : ''}`;

// ---- words on a card. A stat is a small picture, a number and one short word.
const WORD = { dmg: 'dmg', rate: 'rate', crit: 'crit', critDmg: 'crit x', range: 'range', proj: 'shots', pierce: 'pierce', splash: 'blast', knock: 'knock', hp: 'life', regen: 'regen', armor: 'armor', speed: 'speed', dodge: 'dodge', leech: 'leech', thorns: 'thorns', ammo: 'ammo', ammoMax: 'pouch', cash: 'cash', bucks: 'bucks', xp: 'xp', luck: 'luck', magnet: 'reach', stash: 'stash', boss: 'boss', tDmg: 'dmg', tRate: 'rate', tRange: 'range', tCrit: 'crit', tCritDmg: 'crit x', tArea: 'area', tCost: 'price', tXp: 'xp', tProj: 'shots', burn: 'burn', poison: 'poison', chill: 'chill', shock: 'shock', stun: 'stun', slow: 'slow', skill: 'skill', ult: 'ult', shake: 'shake', summon: 'bots', pet: 'pet', brick: 'brick', dbl: 'again', stunC: 'stun', coin: 'coins', exec: 'finish', mark: 'mark' }, XI = { dbl: 'rate', stunC: 'stun', coin: 'cash', exec: 'exec', mark: 'boss', splash: 'splash' };
const COUNT = new Set(['proj', 'pierce', 'tProj']), num = (s, v, x) => { const pct = x ? !(COUNT.has(s) || s === 'splash') : STATS[s]?.pct, n = pct ? v * 100 : v, a = Math.abs(n) >= 10 ? R_(n) : R_(n * 10) / 10; return `${a}${pct ? '%' : ''}`; };
function linesOf(it) { const m = modsOf(it), x = extrasOf(it), L = Object.entries(m).map(([s, v]) => ({ s, v, w: Math.abs(v) / (STATS[s]?.v || 1), n: num(s, v) })).sort((a, b) => b.w - a.w); for (const [s, v] of Object.entries(x)) L.unshift({ s: XI[s] || s, k: s, v, n: num(s, v, true) }); return L; }
const T_ = (it) => ({ pet: PETS, ench: ENCH, tcard: TCARDS }[it.k]?.[it.id]?.d);
/** The sentence on a card: the short one (`dc`) where there is one. */
const about = (it) => ({ pet: PETS, ench: ENCH, tcard: TCARDS }[it.k]?.[it.id]?.dc || T_(it) || (it.k === 'bcard' ? BRICKS[it.id].d : it.k === 'shape' ? (it.p ? PERKS[it.p] : BRICKS[it.b || 'brick'].d) : it.k === 'gem' ? 'Fits a socket.' : it.k === 'dye' ? 'Paint a thing you wear in this colour.' : ''));
const small = (s, w) => { const T = []; let cur = ''; for (const q of s.toUpperCase().split(' ')) { const t = cur ? cur + ' ' + q : q; if (tinyW(t) > w && cur) { T.push(cur); cur = q; } else cur = t; } T.push(cur); return T; };
/** Does what a card says fit on it to the last word? For the tests. */
export const saysAll = (it) => { const L = linesOf(it), d = about(it); return !d || L.length > 2 || small(d, 70).length * 6 <= (it.k === 'shape' ? 24 : L.length ? 16 : 31); };
function say(g, s, x, y, w, h, c, sh) { const L = wrap(s, w); if (L.length * 8 <= h) return L.forEach((l, i) => text(g, l, x + (w >> 1), y + F((h - L.length * 8) / 2) + i * 8, { align: 0.5, color: c, shadow: sh })); const T = small(s, w); T.slice(0, F(h / 6)).forEach((l, i) => tiny(g, l, x + ((w - tinyW(l)) >> 1), y + F((h - Math.min(T.length, F(h / 6)) * 6) / 2) + i * 6, c)); }
function statCell(g, q, x, y, C) { const im = kinds['im_' + q.s]; if (im) icon(g, 'im_' + q.s, x + 6, y + 7); text(g, q.n, Math.min(x + 14, 81 - textW(q.n)), y, { color: q.v < 0 && q.s !== 'tCost' ? C.bad : C.num, shadow: C.sh }); tiny(g, WORD[q.k || q.s] || (STATS[q.s]?.n || q.s).slice(0, 6), Math.min(x + 14, 80 - tinyW((WORD[q.k || q.s] || (STATS[q.s]?.n || q.s).slice(0, 6)).toUpperCase())), y + 9, C.word); }   // a long word on the right ends before the frame
const INKS = [{ name: '#3a2030', num: '#7a2a18', word: '#6a4a4a', say: '#4a2c38', bad: '#b02030', sh: '#e8d4b8', foot: '#f0dcb8' }, ...[1, 2, 3, 4, 5].map((r) => ({ name: col(rar(r).ramp, r === 1 ? 6 : 5), num: '#ffffff', word: ['', '#8fc8a0', '#7cc4e8', '#c0a0f0', '#ffc878', '#f0a8d8'][r], say: '#e8e0f8', bad: '#ff7a7a', sh: '#0d0718', foot: col(rar(r).ramp, 5) }))];
const star = (g, x, y, on = true) => { const c = on ? [col('gold', 1), col('gold', 5), col('gold', 6)] : [col('ink', 0), col('ink', 2), col('ink', 3)]; for (const [k, a, b, w, h] of [[0, 2, 0, 3, 7], [0, 0, 1, 7, 4], [0, 1, 4, 5, 3], [1, 3, 1, 1, 4], [1, 1, 2, 5, 2], [1, 2, 4, 3, 1], [1, 2, 5, 1, 1], [1, 4, 5, 1, 1], [2, 3, 1, 1, 2], [2, 2, 2, 1, 1]]) { g.fillStyle = c[k]; g.fillRect(x + a, y + b, w, h); } };
const tag = (g, s, x, y, c, bg) => { const w = tinyW(s) + 6; g.fillStyle = '#170c28'; g.fillRect(x, y, w, 9); g.fillStyle = bg; g.fillRect(x + 1, y + 1, w - 2, 7); tiny(g, s, x + 3, y + 2, c); return w; };
const PERKI = { coin: 'im_cash', crit: 'im_tCrit', echo: 'im_proj', tdmg: 'im_tDmg' };
/** The name, cut in two when it does not fit: the first part goes on a small tag over the plate. */
function nameParts(it) { const n = nameOf(it); if (textW(n) <= 72) return ['', n]; const pre = it.ln && n.startsWith(it.ln + ' ') ? it.ln : n.split(' ')[0]; let rest = n.slice(pre.length + 1); if (textW(rest) > 72) { const q = rest.lastIndexOf(' '); if (q > 0) return [`${pre} ${rest.slice(0, q)}`, rest.slice(q + 1)]; } return [pre, rest]; }

// Cards may be a little wider than their frame: a long gun sticks out of the window.
const CW = 88, CH = 124, PAD = 8, cards = new Shelf(120);
const face = (it, pic) => cards.get(keyOf(it) + (pic ? '|own' + pic.width : ''), () => page(CW + PAD * 2, CH, (g) => {
  g.translate(PAD, 0); const C = INKS[clamp(it.r, 0, 5)], p = pic || picture(it, false), K = KIND[it.k] || ['', 'ic_star'], cy = 36;
  if (p) { const x = R_(44 - p.width / 2), y = R_(Math.max(9, cy - p.height / 2)); if (it.k !== 'shape' && p.width < 80) { g.fillStyle = 'rgba(13,7,24,0.45)'; const w = R_(p.width * 0.36), by = Math.min(59, y + p.height - 1); for (const [d, a] of [[0, 1], [2, 0], [-2, 2], [-6, 3]]) if (w + d > 0) g.fillRect(44 - w - d, by - 1 + (a === 0 ? -1 : a === 1 ? 0 : a - 1), (w + d) * 2, 1); } g.drawImage(p, x, y); } else icon(g, K[1], 44, cy, { scale: 2 });
  if (it.k === 'shape') { if (it.b && it.b !== 'brick' && sizeOf(it.id)[0] < 4) icon(g, 'bk_' + it.b, 68, 46); if (it.p) { g.fillStyle = '#170c28'; box(g, 9, 45, 17, 16, 3); g.fillStyle = '#ffd84c'; box(g, 10, 46, 15, 14, 2); g.fillStyle = '#2c1a48'; box(g, 11, 47, 13, 12, 1); icon(g, PERKI[it.p], 17.5, 53); } }
  // sockets and spell, lower left of the window
  let sx = 11; const n = it.g ? gemSlots(it) : 0; for (let i = 0; i < n; i++) { const q = it.g[i], R = q ? P[GEMS[q.id].ramp] : null; g.fillStyle = '#170c28'; g.fillRect(sx, 53, 7, 7); g.fillStyle = q ? css(R[4]) : '#3a2a58'; g.fillRect(sx + 1, 54, 5, 5); if (q) { g.fillStyle = css(R[6]); g.fillRect(sx + 1, 54, 3, 2); g.fillStyle = css(R[2]); g.fillRect(sx + 3, 57, 3, 2); } sx += 8; } if (it.e) { g.fillStyle = '#170c28'; g.fillRect(sx, 53, 9, 7); g.fillStyle = col('psy', 4); g.fillRect(sx + 1, 54, 7, 5); g.fillStyle = col('psy', 6); g.fillRect(sx + 3, 54, 3, 5); g.fillRect(sx + 2, 56, 5, 1); }
  if (it.lv > 1 || ['gun', 'pet'].includes(it.k) || WEAR[it.k]) tag(g, 'LV ' + (it.lv || 1), 10, 10, '#fff4c8', '#3a1c58'); for (let i = 0; i < Math.min(5, it.st || 0); i++) star(g, (it.r === 3 ? 66 : 71) - i * 7, 10);
  const [pre, name] = nameParts(it); if (pre) { const w = tinyW(pre.toUpperCase()) + 6; tag(g, pre.toUpperCase(), 44 - (w >> 1), 56, it.r ? C.name : '#fff0d0', it.r ? '#170c28' : '#4a2c38'); } text(g, name, 44, 66, { align: 0.5, color: C.name, shadow: C.sh });
  const L = linesOf(it), d = about(it), rows = L.length > 2 || !d ? 2 : L.length ? 1 : 0; L.slice(0, rows * 2).forEach((q, i, A) => { const one = A.length === 1 || (i === A.length - 1 && !(i & 1)); statCell(g, q, (one ? 27 : 8 + (i & 1) * 36) + 1, 79 + (i >> 1) * 16, C); }); if (d && rows < 2) { const y = rows ? 94 : 79; if (it.k === 'shape') { const s = `${cellsOf(it.id).length} x ${(it.b || 'brick') === 'brick' ? 'brick' : BRICKS[it.b].n}`; tiny(g, s, 44 - (tinyW(s.toUpperCase()) >> 1), 80, C.word); say(g, d, 9, 86, 70, 24, C.say, it.r ? C.sh : false); } else say(g, d, 9, y, 70, 110 - y, C.say, it.r ? C.sh : false); }
  const ex = [9, 10, 11, 17, 14, 12][clamp(it.r, 0, 5)]; tiny(g, rar(it.r).name, ex, 114, C.foot); const kw = tinyW(K[0]); tiny(g, K[0], CW - ex - kw, 114, it.r ? '#b8a8d8' : '#c8a888');
}));
// ---- foil: bands of colour that slide over the card, and a few sparks. One strip for all cards.
let foilStrip = null; const FN = 16, HUE = ['magenta', 'fire', 'sun', 'lime', 'cyan', 'hairBlue', 'violet'];
const foil = () => (foilStrip ??= page(CW * FN, CH, (g) => { const id = g.createImageData(CW * FN, CH), D = new Uint32Array(id.data.buffer), put = (x, y, r, s, a) => { D[y * CW * FN + x] = (((P[r][s] & 0xffffff) | (a << 24)) >>> 0); }; for (let n = 0; n < FN; n++) for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const dx = Math.min(x, CW - 1 - x), dy = Math.min(y, CH - 1 - y); if (dx + dy < 4) continue; const u = (((x + y * 0.6) / 112 - n / FN) % 1 + 1) % 1, b = F(u * 14), z = (((x + y * 0.6) / 150 - (n / FN) * 1) % 1 + 1) % 1; if (z < 0.05) put(n * CW + x, y, 'snow', 6, 120); else if (z > 0.07 && z < 0.085) put(n * CW + x, y, 'snow', 6, 80); else put(n * CW + x, y, HUE[b % 7], 4, (b & 1 ? 66 : 36) >> (y > 62 ? 1 : 0)); }
  g.putImageData(id, 0, 0); for (let n = 0; n < FN; n++) for (let i = 0; i < 7; i++) { const q = (n + F(hash(i, 3) * FN)) % FN, x = n * CW + 8 + F(hash(i, 1) * 72), y = 8 + F(hash(i, 2) * 52), r = q < 5 ? [1, 2, 3, 2, 1][q] : 0; if (r) { g.fillStyle = '#ffffff'; g.fillRect(x - r, y, r * 2 + 1, 1); g.fillRect(x, y - r, 1, r * 2 + 1); } } }));
const halos = new Shelf(24), halo = (c, w, h) => halos.get(`${c}|${w}|${h}`, () => page(w + 24, h + 24, (g) => { [[12, 0.16], [8, 0.3], [4, 0.6]].forEach(([d, a]) => { g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; box(g, 12 - d, 12 - d, w + d * 2, h + d * 2, 5 + d); g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; g.fillStyle = c; box(g, 12 - d, 12 - d, w + d * 2, h + d * 2, 5 + d); }); })), box = (g, x, y, w, h, r) => { for (let i = 0; i < h; i++) { const e = Math.min(i, h - 1 - i), k = e < r ? R_(r - Math.sqrt(Math.max(0, r * r - (r - e - 0.5) ** 2))) : 0; g.fillRect(x + k, y + i, w - k * 2, 1); } };
/** A whole front at (x, y) = upper left of the frame. small: window and name only, 82 high. */
function front(g, it, x, y, t, o) {
  const s = dress('card_' + clamp(it.r, 0, 5)), n = clipLen(s, 'idle'), c = cut(s, n > 1 ? (it.r === 4 ? Math.max(0, F(t * 8) % 26 - 22) : F(t * 8) % n) : 0), f = face(it, o.picture), H = o.small ? 77 : CH; g.drawImage(c, 0, 0, CW, H, x, y, CW, H); if (o.small) g.drawImage(c, 0, CH - 5, CW, 5, x, y + H, CW, 5); g.drawImage(f, 0, 0, CW + PAD * 2, H, x - PAD, y, CW + PAD * 2, H);
  if (it.f) { const i = F(t * 9) % FN; g.drawImage(foil(), i * CW, 0, CW, H, x, y, CW, H); }
}
let desk = null;
/** A card, its middle on (x, y). o: { t seconds, flip 0 (back) .. 1 (front), tilt radians, glow 0..1 or a colour, small, picture: a canvas for the window } */
export function drawCard(g, it, x, y, o = {}) {
  if (!kinds.card_0) throw new Error('cards are not loaded'); const t = o.t || 0, fl = clamp(o.flip ?? 1), up = fl >= 0.5, k = Math.abs(Math.cos(fl * Math.PI)), H = o.small ? 82 : CH; x = R_(x); y = R_(y);
  if (o.glow) { const c = typeof o.glow === 'string' ? o.glow : rar(it.r).color, q = halo(c, CW, H), a = g.globalAlpha; g.globalAlpha = a * (typeof o.glow === 'string' ? 1 : clamp(o.glow)) * (0.82 + 0.18 * Math.sign(Math.sin(t * 7))); const w = Math.max(2, R_((CW + 24) * k)); g.drawImage(q, x - (w >> 1), y - (H >> 1) - 12, w, H + 24); g.globalAlpha = a; }
  if (k > 0.985 && !o.tilt && up) return front(g, it, x - 44, y - (H >> 1), t, o);
  desk ??= makeCanvas(CW + PAD * 2, CH); const d = desk.getContext('2d'); d.imageSmoothingEnabled = false; d.clearRect(0, 0, CW + PAD * 2, CH); if (up) front(d, it, PAD, 0, t, o); else { const b = cut(dress('card_back'), 0); d.drawImage(b, 0, 0, CW, H - 5, PAD, 0, CW, H - 5); d.drawImage(b, 0, CH - 5, CW, 5, PAD, H - 5, CW, 5); }
  const w = Math.max(2, R_((CW + PAD * 2) * k)); g.save(); g.imageSmoothingEnabled = false; g.translate(x, y); if (o.tilt) g.rotate(o.tilt); g.drawImage(desk, 0, 0, CW + PAD * 2, H, -(w >> 1), -(H >> 1), w, H);
  if (k < 0.55) { const e = Math.max(2, R_(CW * k)); g.globalAlpha *= 0.55 - k; g.fillStyle = up ? '#fff4c8' : '#0d0718'; g.fillRect(-(e >> 1), 2 - (H >> 1), e, H - 4); } g.restore();
}

// ---- the bag
const tiles = new Shelf(220), tileFace = (it) => tiles.get(keyOf(it), () => page(40, 40, (g) => {
  const p = picture(it, true); if (p) { const w = Math.min(36, p.width), h = Math.min(33, p.height); g.drawImage(p, (p.width - w) >> 1, (p.height - h) >> 1, w, h, 20 - (w >> 1), R_(19 - h / 2), w, h); } else icon(g, (KIND[it.k] || ['', 'ic_star'])[1], 20, 19);
  const n = it.st || 0; for (let i = 0; i < Math.min(5, n); i++) star(g, 3 + i * 6, 3); if (it.lv !== 0 && (it.lv > 1 || it.k === 'gun' || WEAR[it.k] || it.k === 'pet')) { const s = String(it.lv || 1); tag(g, s, 3, 28, '#fff4c8', '#3a1c58'); } if (it.k === 'shape' && it.p) icon(g, PERKI[it.p], 31, 31); if (it.g) { const m = gemSlots(it); for (let i = 0; i < m; i++) { const q = it.g[i]; g.fillStyle = '#170c28'; g.fillRect(33 - i * 4, 32, 4, 5); g.fillStyle = q ? css(P[GEMS[q.id].ramp][5]) : '#54407c'; g.fillRect(34 - i * 4, 33, 2, 3); } }
}));
/** A 40 x 40 tile, its middle on (x, y). o: { t, hot, used, dim } */
export function cardTile(g, it, x, y, o = {}) {
  if (!kinds.tile_0) throw new Error('cards are not loaded'); x = R_(x) - 20; y = R_(y) - 20; const t = o.t ?? performance.now() / 1000, s = dress('tile_' + clamp(it.r, 0, 5)), n = clipLen(s, 'idle'), c = cut(s, n > 1 ? (it.r === 4 ? Math.max(0, F(t * 8) % 26 - 22) : F(t * 8) % n) : 0);
  if (o.hot) { const b = F(t * 4) & 1; g.fillStyle = '#170c28'; box(g, x - 4, y - 4, 48, 48, 6); g.fillStyle = b ? '#fff4c8' : '#ffd84c'; box(g, x - 3, y - 3, 46, 46, 5); g.fillStyle = '#170c28'; box(g, x - 1, y - 1, 42, 42, 4); }
  g.drawImage(c, x, y); g.drawImage(tileFace(it), x, y); if (it.f) g.drawImage(foil(), (F(t * 9) % FN) * CW + 8, 10, 34, 34, x + 3, y + 3, 34, 34);
  if (o.dim) { g.fillStyle = 'rgba(13,7,24,0.62)'; box(g, x, y, 40, 40, 4); } if (it.n && !o.dim) { g.fillStyle = '#170c28'; box(g, x + 33, y - 2, 9, 9, 4); g.fillStyle = '#ff4fa3'; box(g, x + 34, y - 1, 7, 7, 3); g.fillStyle = '#ffd0e8'; g.fillRect(x + 35, y + 1, 2, 2); }
  if (o.used) { g.fillStyle = '#170c28'; box(g, x + 27, y + 2, 11, 11, 3); g.fillStyle = '#5fd06a'; box(g, x + 28, y + 3, 9, 9, 2); g.fillStyle = '#0c3028'; for (const [a, b] of [[30, 7], [31, 8], [32, 9], [33, 8], [34, 7], [35, 6]]) g.fillRect(x + a, y + b - 1, 1, 2); }
}

// ---- packs
const PW = 92, PH = 128;
/** Light through a slit bw wide: a fan of rays in hard steps, white at the root. */
const lights = new Shelf(90), light = (c, bw, reach, n) => lights.get(`${c}|${bw}|${reach}|${n}`, () => page(bw + reach + 4, reach + 6, (g, o) => { const W = o.width, H = o.height; for (let y = 0; y < H; y++) { const d = H - 1 - y, hw = bw / 2 + d * 0.46; for (let x = F(W / 2 - hw); x < W / 2 + hw; x++) { const u = (x + 0.5 - W / 2) / hw; if (Math.abs(u) > 1) continue; const k = (u * 0.5 + 0.5) * (4 + bw / 11) + n / 6, i = F(k * 2), ray = i & 1, r = reach * (ray ? 0.72 + hash(i >> 1, 4) * 0.28 : 0.5) * (1 - Math.abs(u) * 0.24), f = d < 7 ? d / r / 2 : d / r; if (f > 1 || (ray && Math.abs((k * 2 - i) * 2 - 1) > (1 - f) * 1.5)) continue;   /* a ray runs out to a point */
    const a = f < 0.22 ? 1 : f < 0.4 ? 0.92 : f < 0.65 ? 0.7 : 0.42; g.globalAlpha = ray ? a : a * 0.6; g.fillStyle = f < 0.22 ? '#fffbe8' : c; g.fillRect(x, y, 1, 1); } } }));
/** A pack, its middle on (x, y). o: { t, tear 0..1 (the top comes off from left to right, then flies away), shake px, glow: rarity 0-5 or a colour, leaking out of the tear } */
export function drawPack(g, id, x, y, o = {}) {
  const t = o.t || 0, tear = clamp(o.tear || 0), S = o.shake || 0; x = R_(x + S * Math.sin(t * 61) * 0.9); y = R_(y + S * Math.sin(t * 47 + 1) * 0.6); const s = dress('pack_' + id), q = F(t * 9) % 26, whole = q < 4 ? q : -1, L = x - PW / 2, T = y - PH / 2;
  const slice = (sp, i, a, b, dy = 0) => { const f = sp.f, k = i * 6, w = f[k + 2], ox = f[k + 4] + PW / 2, u = Math.max(a, ox), v = Math.min(b, ox + w); if (v > u) g.drawImage(sp.c, f[k] + u - ox, f[k + 1], v - u, f[k + 3], L + u, T + PH / 2 + f[k + 5] + dy, v - u, f[k + 3]); };
  const idle = (a, b) => slice(s, at(s, 'idle', 0, whole < 0 ? 3 : whole), a, b); if (tear <= 0) return idle(-2, PW + 2);
  const top = dress(`pack_${id}_top`), bot = dress(`pack_${id}_bot`), run = clamp(tear / 0.72), c = R_(-2 + run * (PW + 4)), fly = clamp((tear - 0.72) / 0.28), C = typeof o.glow === 'string' ? o.glow : rar(o.glow ?? 2).color, a0 = g.globalAlpha;
  // light first, then the foil in front of it
  if (o.glow !== undefined && o.glow !== null && o.glow !== false && c > 4) { const bw = clamp(R_(c / 8) * 8, 8, PW), q2 = light(C, bw, R_((28 + run * 76 + fly * 44) / 6) * 6, F(t * 10) % 6); g.drawImage(q2, L + (bw >> 1) - (q2.width >> 1), T + 20 - q2.height); }
  if (c < PW) idle(Math.max(c, -2), PW + 2); slice(bot, 0, -2, Math.min(c, PW + 2));
  if (fly <= 0) for (let i = -2; i < c; i += 3) { const k = (c - i) / PW, d = -R_(k * k * 15 + Math.min(k * 40, 2)); slice(top, 0, i, Math.min(i + 3, c), d); }
  else if (fly < 1) { g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = a0 * (fly > 0.7 ? (1 - fly) / 0.3 : 1); g.translate(x + R_(fly * 46), y - 60 - R_(Math.sin(fly * 2) * 54)); g.rotate(-0.16 + fly * 2.6); const f = top.f; g.drawImage(top.c, f[0], f[1], f[2], f[3], -(f[2] >> 1), -(f[3] >> 1), f[2], f[3]); g.restore(); }
  if (tear < 0.99) for (let i = 0; i < 7; i++) { const life = (run - hash(i, 8) * 0.8) * 2.4; if (life <= 0 || life >= 1) continue; const px = L + hash(i, 8) * 0.8 * PW + (hash(i, 9) - 0.4) * 46 * life, py = T + 14 - 34 * life + 52 * life * life; g.fillStyle = i & 1 ? '#ffffff' : C; g.fillRect(R_(px), R_(py), 2 + (i % 3 === 0), 2); }
}

// ---- which key does it
const KB = { up: 'W', down: 'S', left: 'A', right: 'D', ok: 'ENTER', back: 'BKSP', block: 'Q', tower: 'E', rot: 'R', rotL: 'SHIFT', hold: 'F', next: 'TAB', prev: '', skill: 'SPACE', ult: 'X', shake: 'H', ready: 'G', pause: 'ESC', sell: 'C', info: 'TAB', zoom: 'Z', w1: '1', w2: '2', w3: '3', w4: '4', w5: '5', w6: '6' }, KB2 = { up: '^', down: 'v', left: '<', right: '>', ok: '#0', back: '#.', block: '#1', tower: '#2', rot: '#3', prev: '#4', hold: '#5', next: '#6', skill: '#7', shake: '#8', ult: '#9', ready: '#+', sell: '#-', info: '#*', zoom: '#/', pause: 'END' };
const PADS = { ok: ['gb_a'], back: ['gb_b'], block: ['gb_x'], tower: ['gb_y'], prev: ['gb_lb'], next: ['gb_rb'], rot: ['gb_rb'], rotL: ['gb_lb'], skill: ['gb_lt'], ult: ['gb_rt'], sell: ['gb_lt'], info: ['gb_select'], pause: ['gb_start'], ready: ['gb_dpad', 1], zoom: ['gb_stick', 1], hold: ['gb_stick', 2], shake: ['gb_dpad', 3], up: ['gb_dpad', 1], right: ['gb_dpad', 2], down: ['gb_dpad', 3], left: ['gb_dpad', 4] };
const ARROW = { '^': [[2, 0, 1], [1, 1, 3], [0, 2, 5], [2, 3, 1], [2, 4, 1]], v: [[2, 0, 1], [2, 1, 1], [0, 2, 5], [1, 3, 3], [2, 4, 1]], '<': [[2, 0, 1], [1, 1, 2], [0, 2, 5], [1, 3, 2], [2, 4, 1]], '>': [[2, 0, 1], [2, 1, 2], [0, 2, 5], [2, 3, 2], [2, 4, 1]] }, keys = new Shelf(120);
const keycap = (s) => keys.get(s, () => { const pad = s[0] === '#' && s.length > 1, l = pad ? s.slice(1) : s, A = ARROW[l], w = Math.max(12, (A ? 5 : textW(l)) + 7 + (pad ? 13 : 0)); return page(w, 13, (g) => { panel(g, 'glyph_key', 0, 0, w, 13); let x = R_((w - (A ? 5 : textW(l)) - (pad ? 13 : 0)) / 2); if (pad) { tiny(g, 'NUM', x, 3, '#7a5cb8'); x += 13; } if (A) { g.fillStyle = '#2a1650'; for (const [a, b, q] of A) g.fillRect(x + a, 3 + b, q, 1); } else text(g, l, x, 2, { color: '#2a1650', shadow: false }); }); });
// Other makers print other things on the same buttons. Nintendo's A and B sit the other way round; PlayStation has shapes; the rest have numbers.
const SONY = { ok: ['x', '#8fb8ff'], back: ['o', '#ff8a96'], block: ['q', '#f4a2e6'], tower: ['t', '#7fe6c4'], prev: 'L1', next: 'R1', rotL: 'L1', rot: 'R1', skill: 'L2', ult: 'R2', sell: 'L2' }, NINT = { ok: ['gb_b'], back: ['gb_a'], block: ['gb_y'], tower: ['gb_x'], prev: 'L', next: 'R', rotL: 'L', rot: 'R', skill: 'ZL', ult: 'ZR', sell: 'ZL', info: '-', pause: '+' };
const SIGN = { x: ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'], o: ['.###.', '#...#', '#...#', '#...#', '.###.'], q: ['#####', '#...#', '#...#', '#...#', '#####'], t: ['..#..', '..#..', '.#.#.', '.#.#.', '#####'] };
const round = (s, c) => keys.get('()' + s + c, () => { const sg = SIGN[s], w = sg ? 13 : Math.max(13, textW(s) + 8); return page(w, 13, (g) => { for (const [i, q] of [[0, '#170c28'], [1, '#4c4568']]) for (let y = i; y < 13 - i; y++) { const d = Math.abs(y - 6), k = [0, 0, 0, 1, 1, 2, 4][d] + i; g.fillStyle = q; g.fillRect(k, y, w - k * 2, 1); } g.fillStyle = '#6d6592'; g.fillRect(4, 1, w - 8, 1); g.fillStyle = c; if (sg) sg.forEach((r, y) => [...r].forEach((v, x) => { if (v === '#') g.fillRect(4 + x, 4 + y, 1, 1); })); else text(g, s, R_((w - textW(s)) / 2), 3, { color: c, shadow: false }); }); });
function other(g, device, action, x, y) {
  const num = device.startsWith('num'), n = num && device.match(new RegExp(`\\|${action === 'rot' ? 'next' : action === 'rotL' ? 'prev' : action === 'sell' ? 'skill' : action}=(\\d+)`)), L = num ? n && n[1] : (device === 'ps' ? SONY : NINT)[action]; if (!L) return keyGlyph(g, 'pad', action, x, y + 2);
  if (typeof L === 'string') { const c = num ? round(L, '#ffffff') : keycap(L); g.drawImage(c, x, y); return c.width; } if (L.length === 1) { const s = cut(dress(L[0], {}, 0), 0); g.drawImage(s, x, y + 6 - (s.height >> 1)); return s.width; } const c = round(...L); g.drawImage(c, x, y); return c.width;
}
/** The key or button that does `action` on this kind of device ('kb', 'kb2', 'pad', 'ps', 'ns', 'num|ok=1|...', 'touch'). x: left edge, y: top of the line of text it stands beside. Returns its width. */
export function keyGlyph(g, device, action, x, y) {
  x = R_(x); y = R_(y) - 2; if (device === 'touch') return 0; if (device === 'ps' || device === 'ns' || device?.startsWith('num')) return other(g, device, action, x, y); if (device === 'pad') { const L = PADS[action]; if (!L) return 0; let w = 0; for (let i = 0; i < L.length; i += 2) { const s = cut(dress(L[i], {}, L[i + 1] || 0), 0); if (i) { g.fillStyle = '#170c28'; g.fillRect(x + w, y + 4, 5, 4); g.fillRect(x + w + 1, y + 3, 3, 6); g.fillStyle = '#ffffff'; g.fillRect(x + w + 1, y + 5, 3, 1); g.fillRect(x + w + 2, y + 4, 1, 3); w += 5; } g.drawImage(s, x + w, y + 6 - (s.height >> 1)); w += s.width; } return w; }
  const s = (device === 'kb2' ? KB2 : KB)[action]; if (!s) return 0; const c = keycap(s); g.drawImage(c, x, y); return c.width;
}
/** The logo, its middle on (x, y). small: the 124 px one. */
export function logo(g, x, y, t = 0, o = {}) { const s = dress(o.small ? 'logo_small' : 'logo'); draw(g, s, at(s, 'idle', 0, o.small ? 0 : [0, 1, 2, 3, 4, 5, 6, 7][F(t * 7) % 8]), x, y); }
