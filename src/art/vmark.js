// Velscour Corp's mark: the horned V. The owner's V from Bellmourn (bm: art/interior/cut/vel_a_0) two hundred years on, now a company
// logo: two forged blades that meet, heads swept up into horns, a dagger's point for a foot. The left blade is lit and the right one
// is in shade: never mirror it. It goes on everything of theirs (towers, trucks, soldiers, crates) and on nothing of the heroes'.
import { Img, sheet } from '../core/px.js';
import { P, INK } from '../core/palette.js';
const H = {
  5: ['h..', 'h#.', '.#.', '.#+', '..#'],
  7: ['h...', 'hh..', '.#+.', '.##.', '..#+', '..##', '...#'],
  11: ['h.....', 'hh....', '.hh+..', '..#+..', '..#+..', '..##+.', '..##+.', '...#+.', '...##+', '....#+', '.....#'],
  15: ['h.......', 'hh......', 'hhh.....', '.hhh++..', '..hh+...', '..h#+...', '...#+...', '...##+..', '..###+..', '....##+.', '....##+.', '.....#++', '.....##+', '......#+', '.......#'],
  23: ['h..........', 'h..........', 'hh.........', '.hh........', '.hhhh.++...', '..hhh+++...', '...h##++...', '....###+...', '..#..##+...', '...####++..', '.....##++..', '......##+..', '....#.##++.', '.....###++.', '......###+.', '.......##++', '.......##++', '........##+', '.....#..##+', '.....#####+', '......####+', '........##+', '........##+', '.........##', '.........##', '..........#', '..........#', '..........#'],
  31: ['.h.............', 'h..............', 'hh.............', 'hh.............', 'hhh............', '.hhh...........', '.hhhh....+++...', '..hhhhh++++....', '...hhhh+++.....', '....####+++....', '.....###++.....', '......##+++....', '....#.###++....', '....#####+++...', '......###+++...', '.......###++...', '.......###+++..', '.....#..##+++..', '.....##.###++..', '......#####+++.', '.........##+++.', '.........###++.', '..........#+++.', '..........##+++', '..........###++', '...........##++', '.......#...##++', '.......#####+++', '.........####++', '..........###+#', '...........##+#', '............#+#', '............#+#', '.............##', '.............##', '..............#', '..............#', '..............#', '..............#'],
};
const SIZES = [5, 7, 11, 15, 23, 31];
/** While a figure is baked that the game will flip, marks and letters are written backwards, so that they come out right. */
export const FLIP = { on: false };
export function vGrid(size) { const s = SIZES.filter((v) => v <= size).pop() || 5, half = H[s], n = half[0].length - 1; return half.map((r) => { const l = [...r.slice(0, n)]; return l.join('') + r[n] + l.reverse().map((c) => (c === '+' ? '-' : c === 'h' ? 'k' : c === '#' ? '=' : c)).join(''); }); }
/** Paint the V with its top at y, centred on cx. R: a ramp of four or more (steel unless told). */
export function vMark(img, cx, y, size, R = P.vSteel, shadow = null) {
  const g = vGrid(size), n = R.length - 1, m = { h: R[n - 1], '#': R[n - 1], '+': R[n], '-': R[Math.max(0, n - 3)], '=': R[Math.max(1, n - 2)], k: R[n - 1] }, x0 = Math.round(cx - g[0].length / 2);
  if (shadow != null) g.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') img.px(x0 + i + 1, y + j + 1, shadow); }));
  img.grid(g, x0, y, m); return { w: g[0].length, h: g.length };
}
/** Their banner: blood red cloth, black bands, the steel V, a hem in three tongues. */
export function vBanner(w = 26, h = 56, black = false) {
  const im = new Img(w + 6, h + 6), F = black ? P.vIron : P.vRed, B = black ? P.vRed : P.vIron, x0 = 3;
  for (let x = 0; x < w; x++) { const u = x / (w - 1), t = Math.abs(((u * 3) % 1) - 0.5) * 2, len = h - 4 - Math.floor((1 - t) * -9 + 9 + (x * 13 % 5)), f = Math.sin(u * 9) * 0.5 + 0.5; for (let y = 3; y < len; y++) { const e = Math.min(x, w - 1 - x), R = e < 3 ? B : F; im.px(x0 + x, y, R[Math.min(R.length - 1, 1 + Math.floor(f * 2.2) + (y < 6 ? -1 : 0))]); } }
  im.rect(0, 1, w + 6, 2, P.gun[4]); im.rect(0, 3, w + 6, 1, P.gun[1]); vMark(im, x0 + w / 2, 11, w > 22 ? 15 : 11, P.vSteel, F[0]); return im.ink(INK);
}
export const vSheet = () => sheet([vBanner()]);
