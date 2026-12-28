// Several controllers at once, without a browser: the input layer fed with made-up gamepads.
import assert from 'node:assert/strict';
const fake = { slots: [null, null, null, null], pad(i, id = 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', mapping = 'standard') { return (this.slots[i] = { index: i, id, mapping, connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), buzzed: 0, vibrationActuator: { playEffect() { fake.slots[i].buzzed++; return Promise.resolve(); } } }); } };
globalThis.addEventListener ??= () => {}; Object.defineProperty(globalThis.navigator, 'getGamepads', { configurable: true, value: () => fake.slots });
const input_ = await import('../src/core/input.js'), { input } = input_; const cv = { addEventListener() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 1, height: 1 }) };
const fresh = () => { fake.slots = [null, null, null, null]; input.maps = {}; input.init(cv); }, set = (i, b, v) => { fake.slots[i].buttons[b] = { pressed: v, value: +v }; }, step = (n = 1) => { for (let k = 0; k < n; k++) input.poll(1 / 60); }, P = (i) => input.pads[i];
export default {
  'both people on one keyboard have a key for everything'() { const { KB1, KB2 } = input_, all = ['up', 'down', 'left', 'right', 'ok', 'back', 'block', 'tower', 'rot', 'hold', 'skill', 'ult', 'shake', 'ready', 'pause', 'sell', 'info', 'zoom']; for (const a of all) for (const [n, K] of [['first', KB1], ['second', KB2]]) assert.ok(Object.values(K).includes(a), `the ${n} person has no key for ${a}`); for (const a of all) assert.ok(Object.entries(KB2).some(([k, v]) => v === a && !k.startsWith('Numpad')), 'no number pad, no ' + a); assert.deepEqual(Object.keys(KB1).filter((k) => KB2[k]), []); },
  'four controllers move and press on their own'() {
    fresh(); for (let i = 0; i < 4; i++) fake.pad(i); step(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach((a, i) => { fake.slots[i].axes = [...a, 0, 0]; }); set(2, 0, true); step(); assert.deepEqual([0, 1, 2, 3].map((i) => [Math.round(P(i).mx), Math.round(P(i).my)]), [[1, 0], [-1, 0], [0, 1], [0, -1]].map((q) => q.map((v) => v + 0))); assert.deepEqual([0, 1, 2, 3].map((i) => !!P(i).hit.ok), [false, false, true, false]); step(); assert.equal(!!P(2).hit.ok, false, 'a press counts once');
  },
  'the little cross walks on pads without a stick, and does its own jobs on the others'() {
    fresh(); fake.pad(0); fake.pad(1); fake.slots[1].axes = [1, 0, 0, 0]; step(); fake.slots[1].axes = [0, 0, 0, 0]; step(); set(0, 12, true); set(1, 12, true); step(); assert.equal(P(0).my, -1); assert.equal(!!P(0).hit.dup, false); assert.equal(P(1).my, 0); assert.equal(P(1).hit.dup, true);
  },
  'a controller that goes to sleep lets go of everything and comes back to the same person'() {
    fresh(); fake.pad(0, 'Pad A'); fake.pad(1, 'Pad B'); step(); P(0).taken = P(1).taken = true; fake.slots[1].axes = [1, 0, 0, 0]; set(1, 0, true); step(); assert.equal(P(1).mx, 1); fake.slots[1] = null; step(); assert.equal(P(1).mx, 0); assert.equal(P(1).lost, true); assert.equal(!!P(1).st.right, false); assert.equal(P(0).lost ?? false, false);
    fake.pad(3, 'Pad B'); step(); assert.equal(P(1).live, true); assert.equal(P(1).lost, false); fake.slots[3].axes = [-1, 0, 0, 0]; step(); assert.equal(P(1).mx, -1);
    fake.slots[3] = null; step(); fake.pad(3, 'Pad C'); step(); assert.equal(P(1).lost, true, 'another model does not slip in unasked'); const c = input.pads.find((d) => d.live && d !== P(0)); assert.ok(c && !c.taken); assert.equal(input.pads.filter((d) => d.pad === fake.slots[3]).length, 1);
  },
  'one pad shown twice by its driver gets one seat, two people get two'() {
    fresh(); fake.pad(0); fake.pad(1); step(9); set(0, 0, true); set(1, 0, true); step(); assert.equal(!!P(0).echo, false); assert.equal(P(1).echo, true); P(0).taken = true; set(0, 0, false); set(1, 0, false); step(20); set(0, 0, true); step(); set(1, 0, true); step(); assert.equal(P(1).echo, true, 'the copy is a frame late'); set(0, 0, false); set(1, 0, false); step(20); set(1, 0, true); step(); assert.equal(!!P(1).echo, false); assert.equal(P(1).hit.ok, true);
  },
  'an unknown controller can be taught, and shows its own buttons'() {
    fresh(); fake.pad(0, 'USB Gamepad (Vendor: 0079 Product: 0011)', ''); fake.slots[0].axes = [0, 0, 0, 0, 0, 0, 0, 0, 0, 1.28]; step(); assert.equal(P(0).known, false); set(0, 2, true); step(); assert.deepEqual(P(0).raw, [2]); set(0, 2, false); step(); input.learn(P(0), { 2: 'ok', 1: 'back' }); set(0, 2, true); step(); assert.equal(P(0).hit.ok, true); assert.equal(P(0).known, true); assert.match(P(0).face, /\|ok=3/); fake.slots[0].axes[9] = -1; step(); assert.equal(P(0).st.up, true); fake.slots[0].axes[9] = 0.14; step(); assert.equal(P(0).st.down, true); fake.slots[0].axes[9] = 1.28; step(); assert.equal(!!P(0).st.down, false);
  },
  'makers are told apart, and the right hands shake'() {
    fresh(); fake.pad(0, 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)'); fake.pad(1, 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)'); fake.pad(2, 'Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)'); step(); assert.deepEqual([0, 1, 2].map((i) => P(i).face), ['pad', 'ps', 'ns']); P(1).buzz(100); assert.deepEqual([0, 1, 2].map((i) => fake.slots[i].buzzed), [0, 1, 0]); input.rumble = false; P(1).buzz(100); assert.equal(fake.slots[1].buzzed, 1); input.rumble = true;
  },
};
