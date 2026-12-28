// What newcomers are told and where they are led.
import assert from 'node:assert/strict';
import { newProfile, specOf } from '../src/meta/profile.js';
import { World } from '../src/sim/world.js';
import { Pilot } from '../src/ui/hud.js';
export default {
  'the first piece starts on a dotted line that is drawn, where it fits'() {
    let slow = 0; for (const map of ['rooftops', 'suburb', 'mall']) for (const wave of [1, 2, 5]) for (const seed of [1, 2, 3]) {
      const P = newProfile('Ada', 'soldier', {}), w = new World({ map, diff: 'easy', wave, seed, specs: [specOf(P)] }), t = new Pilot({ kind: 'pad' }, P, 0), p = w.players[0], G = w.grid, where = `${map}, wave ${wave}, seed ${seed}`; P.taught = {};
      t.cx = Math.floor(p.x / 32); t.cy = Math.floor(p.y / 32); const a = performance.now(); t.onWay(w); slow = Math.max(slow, performance.now() - a);
      const drawn = new Set(w.next.spawns.flatMap((n) => { const s = w.map.spawns[n]; return G.path(G.i(s.x, s.y)); })); assert.ok(drawn.has(G.i(t.cx, t.cy)), `${where}: beside the line`);
      const [x, y] = t.at0(p.deck.hand[0]), r = w.act(0, { c: 'place', r: t.rot, x, y }); assert.ok(r.ok, `${where}: ${r.why}`);
    }
    assert.ok(slow < 120, `it took ${Math.round(slow)} ms`);
  },
};
