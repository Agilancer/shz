// Set scenes for photographs. In the page: (await import('./tools/scenes.mjs')).hop(SHZ)
import { cellsOf, SHAPES } from '../src/data/shapes.js';
/** An open stretch of build ground near the stockpile: [x, y] of its top left cell. */
export function field(w, cw, ch) { const G = w.grid; let best = null, bd = 1e9; for (let y = 1; y < G.h - ch; y++) for (let x = 1; x < G.w - cw; x++) { let ok = true; for (let b = 0; b < ch && ok; b++) for (let a = 0; a < cw; a++) { const i = G.i(x + a, y + b); if (G.c[i] || G.b[i]) { ok = false; break; } } const d = Math.hypot(x - w.stash.x, y - w.stash.y); if (ok && d < bd) { bd = d; best = [x, y]; } } return best; }
const settle = (S, n = 30) => { for (let i = 0; i < n; i++) { S.scene.update(1 / 60); S.tick(1 / 60); } };
/** One hero in the air, one on the wall behind a tower, one on the floor behind a tower, one walking free. */
export function hop(S) {
  const r = S.scene, w = r.world, [x, y] = field(w, 9, 5), p = w.players, mk = (cells, b = 'brick', own = 0) => w.addBlock({ cells, b, lv: 1, own }); mk([0, 1, 2, 3, 4, 5].map((i) => [x + 1 + i, y + 2])); w.rebuild(); const T = { soldier: 'gatling', engineer: 'coil' }; for (const [i, k] of [[2, T.soldier], [4, T.engineer]]) w.addTower({ k, x: x + 1 + i, y: y + 2, own: 0, lv: 25 });
  w.phase = 'build'; w.timer = 99; settle(S, 40); const at = (i, a, b) => { if (p[i]) { p[i].x = (x + a) * 32; p[i].y = (y + b) * 32; p[i].z = 0; p[i].air = 0; } }; at(0, 0.62, 2.5); at(1, 3.5, 2.2); at(2, 5.5, 1.75); at(3, 7.6, 3); const drive = r.drive; r.drive = (I) => { for (const q of w.players) I[q.i] = {}; I[0] = { mx: 1, my: 0 }; }; for (let i = 0; i < 9; i++) S.tick(1 / 60); S.tick = () => {}; r.drive = drive; return p.map((q) => [Math.round(q.x), Math.round(q.z), q.air]);
}
/** A long piece held over a wall that already has a tower on it. */
export function lap(S) {
  const r = S.scene, w = r.world, [x, y] = field(w, 9, 5), p = w.players[0], t = r.pilots[0]; w.addBlock({ cells: [[x + 2, y + 2], [x + 3, y + 2], [x + 3, y + 3]], b: 'brick', lv: 1, own: 0 }); w.rebuild(); w.addTower({ k: 'gatling', x: x + 3, y: y + 2, own: 0, lv: 1 }); p.x = (x + 1) * 32; p.y = (y + 4) * 32; const s = Object.keys(SHAPES).find((q) => SHAPES[q].n === 4 && String(cellsOf(q, 0)) === String([[0, 0], [1, 0], [2, 0], [3, 0]])) || Object.keys(SHAPES).find((q) => SHAPES[q].n === 4); p.deck.hand = [{ s, b: 'brick' }, { s, b: 'brick' }]; w.phase = 'build'; w.timer = 99; t.mode = 'block'; t.rot = 0; t.cx = x + 4; t.cy = y + 2; for (let i = 0; i < 30; i++) S.tick(1 / 60); const T = w.test(s, 0, x + 2, y + 2); S.tick = () => {}; return [T.ok, T.why, T.cells, w.towers.map((q) => [q.k, q.x, q.y, q.px, q.py, q.lv]), [x, y], S.scene.stage.cam];
}
