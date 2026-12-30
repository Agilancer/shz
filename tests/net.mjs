// Both ends of a network game in one process, and the real server with real sockets.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { World, DT } from '../src/sim/world.js';
import { Bot } from '../src/sim/bot.js';
import { Caster, Mirror } from '../src/net/sync.js';
import { newProfile, specOf } from '../src/meta/profile.js';
import { start } from '../server.js';
const spec = (n, c, i) => { const P = newProfile(n, c, {}), s = specOf(P); s.col = i; return s; }, wire = (o) => JSON.parse(JSON.stringify(o));
/** A host with two bots, and a guest who sees player 1 as their own. */
function pair(map, wave) {
  const specs = [spec('Rae', 'soldier', 0), spec('Bo', 'ninja', 1)], w = new World({ map, diff: 'normal', seed: 5, wave, stash: 0, specs }), C = new Caster(w), sent = [], m = new Mirror({ map, diff: 'normal', seed: 5, wave, stash: 0, specs: wire(specs) }, [1], (q) => sent.push(q)), B = [new Bot(0), new Bot(1)]; return { w, C, m, B, sent };
}
export default {
  'net: a guest sees the same world as the host'() {
    const { w, C, m, B } = pair('mall', 14); let bytes = 0, n = 0, worst = 0, off = 0, seen = 0, shot = 0; w.timer = 12;
    for (let k = 0; k < 60 * 45; k++) { const I = { 0: B[0].think(w, DT), 1: B[1].think(w, DT) }; w.step(I, DT); C.hear(w.events); w.events = []; m.fade(DT); m.step({ 1: I[1] }, DT); m.events = []; if (k % 3 === 2) { const s = JSON.stringify(C.snap([0, m.seq])); bytes += s.length; n++; worst = Math.max(worst, s.length); m.apply(JSON.parse(s), k * DT); shot += m.shots.length; for (const f of m.foes) { const h = w.foes.find((q) => q.id === f.id); if (h) { off = Math.max(off, Math.hypot(h.x - f.x1, h.y - f.y1)); seen++; } } } }
    assert.equal(m.phase, w.phase); assert.equal(m.wave, w.wave); assert.equal(m.foes.length, w.foes.length); assert.equal(m.towers.length, w.towers.length); assert.equal(m.blocks.length, w.blocks.length); assert.deepEqual([...m.grid.b].map((v) => (v ? 1 : 0)), [...w.grid.b].map((v) => (v ? 1 : 0))); assert.ok(seen > 500 && off < 0.2, `foes off by ${off}`); assert.equal(m.shots.length, w.shots.length); assert.ok(shot > 200, 'the guest saw no shots');
    assert.equal(m.players[0].cash, w.players[0].cash); assert.deepEqual(m.players[1].deck.hand.map((c) => c.s), w.players[1].deck.hand.map((c) => c.s)); const d = Math.hypot(m.players[1].x - w.players[1].x, m.players[1].y - w.players[1].y); assert.ok(d < 30, `own hero off by ${d.toFixed(1)}`); assert.ok(bytes / n < 14000, `${Math.round(bytes / n)} bytes a message`); console.log(`       ${Math.round(bytes / n)} bytes a message, ${Math.round((bytes / n) * 20 / 1024)} KB a second, largest ${worst}`);
  },
  'net: a guest builds through the host, and is told no'() {
    const { w, C, m, sent } = pair('rooftops', 1); m.apply(wire(C.snap([0, 0])), 0); w.players[1].cash = 500; m.apply(wire(C.snap([0, 0])), 0.05); const s = w.players[1].deck.hand[0].s; let at = null; for (let y = 2; y < w.grid.h - 2 && !at; y++) for (let x = 2; x < w.grid.w - 2; x++) if (m.test(s, 0, x, y).ok) { at = [x, y]; break; }
    assert.ok(m.act(1, { c: 'place', x: at[0], y: at[1], r: 0 }).ok); assert.equal(w.act(1, wire(sent.pop()).c).ok, true); m.apply(wire(C.snap([0, 0])), 0.1); const [x, y] = w.blocks[0].cells[0]; assert.ok(m.blockAt(x, y)); assert.equal(m.act(1, { c: 'tower', k: 'gate', x: 1, y: 1 }).ok, false); assert.ok(m.act(1, { c: 'tower', k: 'gate', x, y }).ok); w.act(1, sent.pop().c); m.apply(wire(C.snap([0, 0])), 0.15); assert.equal(m.towerAt(x, y).k, 'gate'); assert.ok(m.towerAt(x, y).range > 0);
  },
  'net: somebody can join in the middle and somebody can leave'() {
    const { w, C, m } = pair('suburb', 6); for (let i = 0; i < 300; i++) w.step({}, DT); w.events = []; m.apply(wire(C.snap()), 0); w.join(spec('Kit', 'engineer', 2)); m.apply(wire(C.snap()), 0.05); assert.equal(m.players.length, 3); assert.equal(m.players[2].cls, 'engineer'); assert.equal(m.players[2].cash, w.players[2].cash); w.act(0, { c: 'leave' }); m.apply(wire(C.snap()), 0.1); assert.equal(m.players[0].on, false);
    const late = new Mirror({ map: 'suburb', diff: 'normal', seed: 5, wave: 6, stash: 0, specs: w.players.map((p) => wire(p.spec)) }, [2], () => {}); C.reset(); late.apply(wire(C.snap()), 0); assert.equal(late.players.length, 3); assert.equal(late.players[2].hp > 0, true);
  },
  async 'net: the server passes messages, keeps saves and hands out nothing else'() {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shz-')), S = await start({ port: 18777, saves: dir, udp: false, bind: '127.0.0.1' }), U = `http://127.0.0.1:${S.port}`, W = (q) => new Promise((ok, no) => { const s = new WebSocket(`${U.replace('http', 'ws')}/ws?${q}`), L = [], wait = []; s.onmessage = (e) => { const r = wait.shift(); r ? r(e.data) : L.push(e.data); }; s.onopen = () => ok({ s, next: () => (L.length ? Promise.resolve(L.shift()) : new Promise((r) => wait.push(r))) }); s.onerror = no; });
    try {
      const get = async (p) => (await fetch(U + p)).status; assert.equal(await get('/'), 200); assert.equal(await get('/src/main.js'), 200); for (const p of ['/server.js', '/.git/config', '/saves/x.json', '/src/../server.js', '/src/%2e%2e/server.js', '/tests/run.mjs']) assert.equal(await get(p), 404, p);
      const h = await W('role=host&who=Rae'); assert.equal((await (await fetch(U + '/lan')).json()).room.who, 'Rae'); const g = await W('role=guest'), id = (await h.next()).slice(1); g.s.send('hello'); assert.equal(await h.next(), `${id}|hello`); const big = 'x'.repeat(90000); h.s.send(`*|${big}`); assert.equal(await g.next(), big); g.s.send(big); assert.equal((await h.next()).length, big.length + id.length + 1); g.s.close(); assert.equal(await h.next(), '-' + id); const g2 = await W('role=guest'); await h.next(); h.s.close(); assert.equal(await g2.next(), '!gone');
      const P = newProfile('Rae', 'soldier', {}); P.at = 5; assert.equal((await fetch(U + '/saves', { method: 'POST', body: JSON.stringify(P) })).status, 200); assert.equal((await (await fetch(U + '/saves')).json())[0].name, 'Rae'); P.at = 3; P.name = 'Old'; await fetch(U + '/saves', { method: 'POST', body: JSON.stringify(P) }); assert.equal((await (await fetch(U + '/saves')).json())[0].name, 'Rae'); assert.equal((await fetch(U + '/saves', { method: 'POST', body: '{"id":"../../x","name":"a","inv":[]}' })).status, 400); assert.equal((await fetch(U + '/saves', { method: 'POST', body: JSON.stringify(P), headers: { origin: 'http://evil.example' } })).status, 403);
    } finally { S.close(); fs.rmSync(dir, { recursive: true, force: true }); }
  },
  async 'net: no odd request ends the server'() {
    // it runs without a window and nobody starts it again; an error nobody catches would end this test run just as it would end the server
    const S = await start({ port: 18787, udp: false, bind: '127.0.0.1' }), H = `Host: 127.0.0.1:${S.port}\r\n`, up = (p, x = '') => `GET ${p} HTTP/1.1\r\n${H}Upgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: abc\r\n${x}\r\n`, ask = (p, m = 'GET') => `${m} ${p} HTTP/1.1\r\n${H}\r\n`;
    const say = (t) => new Promise((ok) => { let got = ''; const s = net.connect(S.port, '127.0.0.1', () => { s.write(t); setTimeout(() => { s.destroy(); ok(got); }, 60); }); s.on('data', (d) => { got += d; }); s.on('error', () => ok(got)); });
    try {
      for (const p of ['/src/%00', '/assets/a%00.png', '/%E0%A4%A']) assert.match(await say(ask(p)), /^HTTP\/1.1 400/, p);
      for (const t of [ask('//saves', 'DELETE'), up('//'), up('http://'), up('//a:b/ws'), up('/ws?role=guest', 'Content-Length: 5\r\n') + 'hello', up('/ws?role=guest', 'Transfer-Encoding: chunked\r\n') + '5\r\nhello\r\n0\r\n\r\n', up('/ws?role=guest') + '\xff\xff\xff', 'nonsense']) await say(t);
      assert.equal((await fetch(`http://127.0.0.1:${S.port}/lan`)).status, 200);
    } finally { S.close(); }
  },
};
