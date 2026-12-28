// What people are called: typed, spelled with a stick, changed later, cut to size, and safe when they come from another house.
import assert from 'node:assert/strict';
import { cleanName } from '../src/core/util.js';
import { newProfile, mend, specOf } from '../src/meta/profile.js';
import { World } from '../src/sim/world.js';
import { Speller } from '../src/ui/spell.js';
const say = (name, own, o = {}) => { const r = { got: null, left: false }; r.s = new Speller({ kind: 'pad' }, name, { own, done: (n) => { r.got = n; }, back: () => { r.left = true; }, ...o }); r.type = (t) => { for (const c of t) r.s.feed.key(c); return r; }; return r; };
export default {
  'names are cut to what the lettering can write'() { for (const [a, b] of [['Zoë', 'Zoe'], ['  Bo   Li ', 'Bo Li'], ['Jean-Luc!', 'Jean-Luc!'], ['Søren', 'Soren'], ['O’Hara', 'O\'Hara'], ['🦄', ''], ['\u0000\n', ''], [null, ''], ['Bartholomew the Great', 'Bartholomew']]) assert.equal(cleanName(a), b); },
  'the first letter replaces a suggested name, a second try mends your own'() {
    let r = say('Rae').type('Mia'); r.s.done(); assert.equal(r.got, 'Mia'); r = say('Rae'); r.s.done(); assert.equal(r.got, 'Rae', 'one press keeps it'); r = say('Rae'); r.s.back(); assert.equal(r.left, true); r = say('Mia', 1); r.s.rub(); r.type('lo'); r.s.done(); assert.equal(r.got, 'Milo');
  },
  'letters from the board: capitals start words'() { const r = say('Rae'); for (const c of 'ANNA-LI BO') r.s.pick(c); assert.equal(r.s.v, 'Anna-Li Bo'); r.s.back(); assert.equal(r.s.v, 'Anna-Li B', 'no takes a letter away'); r.s.back(true); assert.equal(r.got, 'Anna-Li B', 'pause is done'); },
  'nobody is called nothing, and nobody is called too much'() { const r = say('Rae'); r.s.rub(); assert.equal(r.s.v, ''); r.type('   '); r.s.done(); assert.equal(r.got, null); assert.ok(r.s.bad > 0); r.type('ABCDEFGHIJKLMNOP'); r.s.done(); assert.equal(r.got, 'ABCDEFGHIJKL'); },
  'old saves and guests from other houses get a proper name'() {
    const P = newProfile('  Zoë ', 'ninja', {}); assert.equal(P.name, 'Zoe'); P.name = 'x'.repeat(500); assert.equal(mend(P).name.length, 12); P.name = ''; assert.equal(mend(P).name, 'Nobody'); const w = new World({ map: 'suburb', seed: 3, specs: [{ ...specOf(P), name: 'W'.repeat(900) }] }); assert.equal(w.players[0].name.length, 12);
    P.name = 'Pia'; const q = w.players[0], hp = q.hp; assert.equal(w.act(0, { c: 'respec', spec: specOf(P) }).ok, true); assert.equal(q.name, 'Pia'); assert.equal(q.hp, hp); w.act(0, { c: 'respec', spec: { ...specOf(P), name: 7 } }); assert.equal(q.name, '7');
  },
};
