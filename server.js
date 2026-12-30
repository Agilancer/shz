// The host: node server.js [port] [--open | --hide]. Serves the game to every device in the house, passes messages between them, finds other hosts on the
// network and keeps a second copy of everybody's save in saves/. No dependencies. Nothing here leaves the local network.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import dgram from 'node:dgram';
import { createHash, randomUUID } from 'node:crypto';
import { exec, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT = path.dirname(fileURLToPath(import.meta.url)), UDP = 47474, MAGIC = 'SHZ1';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.css': 'text/css', '.svg': 'image/svg+xml', '.md': 'text/plain; charset=utf-8' };
const OPEN = ['index.html', 'manifest.webmanifest', 'src', 'assets'];                 // the only things that are handed out
/** The addresses other devices can reach, most likely one first (real cards before virtual ones). */
export function addresses() {
  const L = []; for (const [n, A] of Object.entries(os.networkInterfaces())) for (const a of A || []) if (a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.')) L.push({ a: a.address, m: a.netmask, bad: /virtual|vmware|vbox|hyper-v|vethernet|wsl|docker|tailscale|zerotier|vpn|loopback/i.test(n) ? 1 : 0, home: a.address.startsWith('192.168.') ? 0 : a.address.startsWith('10.') ? 1 : 2 });
  return L.sort((x, y) => x.bad - y.bad || x.home - y.home);
}
const spread = ({ a, m }) => a.split('.').map((v, i) => (+v | (~+m.split('.')[i] & 255))).join('.');
/** Start serving. o: { port, saves (folder), udp: false to stay silent } → { port, close, room } */
export function start(o = {}) {
  const saves = o.saves || path.join(ROOT, 'saves'), room = { host: null, who: '', place: '', n: 0, guests: new Map() }, others = new Map(), ID = randomUUID().slice(0, 8); let next = 1, port = o.port || 7777;
  const local = (q) => { const h = String(q.headers.host || '').replace(/:\d+$/, ''); return h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || addresses().some((x) => x.a === h) || h.toLowerCase() === os.hostname().toLowerCase() || h.endsWith('.local') || !!o.anyHost; };
  const json = (r, v, code = 200) => { r.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); r.end(JSON.stringify(v)); };
  // whatever somebody asks, the worst that may happen is that they get no answer
  const web = http.createServer((q, r) => { try { serve(q, r); } catch { if (r.headersSent) r.destroy(); else { r.writeHead(400); r.end(); } } });
  function serve(q, r) {
    let p; try { p = decodeURIComponent(q.url.split('?')[0]); if (p.includes('\0')) throw 0; } catch { r.writeHead(400); return r.end(); } if (!local(q)) { r.writeHead(403); return r.end('Open this game by its address.'); }
    if (p === '/lan') { const now = Date.now(); for (const [k, v] of others) if (now - v.t > 7000) others.delete(k); return json(r, { shz: 1, urls: addresses().map((x) => `http://${x.a}:${port}`), room: { on: !!room.host, who: room.who, place: room.place, n: room.n }, others: [...others.values()].map(({ who, place, url }) => ({ who, place, url })) }); }
    if (p === '/saves') {
      if (q.method === 'GET') { const L = []; try { for (const f of fs.readdirSync(saves)) if (/^[\w-]{3,40}\.json$/.test(f)) try { L.push(JSON.parse(fs.readFileSync(path.join(saves, f), 'utf8'))); } catch { /* a broken file stays where it is */ } } catch { /* nobody has saved yet */ } return json(r, L); }
      if (q.method === 'POST') {
        if (q.headers.origin && q.headers.origin !== `http://${q.headers.host}`) return json(r, { ok: false }, 403); let s = '', big = false; q.setEncoding('utf8'); q.on('data', (d) => { s += d; if (s.length > 3e6) { big = true; q.destroy(); } });
        q.on('end', () => { if (big) return; try { const P = JSON.parse(s); if (!/^[\w-]{3,40}$/.test(P.id) || typeof P.name !== 'string' || !Array.isArray(P.inv)) throw 0; fs.mkdirSync(saves, { recursive: true }); const f = path.join(saves, P.id + '.json'); let old = null; try { old = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { /* new here */ } if (!old && fs.readdirSync(saves).length > 200) throw 0; if (!old || (P.at || 0) >= (old.at || 0)) { fs.writeFileSync(f + '.new', s); fs.renameSync(f + '.new', f); } json(r, { ok: true }); } catch { json(r, { ok: false }, 400); } }); return;
      }
      if (q.method === 'DELETE') { const id = new URL(q.url, 'http://x').searchParams.get('id') || ''; if (q.headers.origin && q.headers.origin !== `http://${q.headers.host}`) return json(r, { ok: false }, 403); if (/^[\w-]{3,40}$/.test(id)) try { fs.renameSync(path.join(saves, id + '.json'), path.join(saves, id + '.forgotten')); } catch { /* not here */ } return json(r, { ok: true }); }
    }
    if (p === '/') p = '/index.html'; const f = path.normalize(path.join(ROOT, p)), rel = path.relative(ROOT, f), top = rel.split(path.sep)[0]; if (rel.startsWith('..') || path.isAbsolute(rel) || !OPEN.includes(top)) { r.writeHead(404); return r.end('Not here.'); }
    fs.stat(f, (e, st) => { if (e || !st.isFile()) { r.writeHead(404); return r.end('Not here.'); } const tag = `"${st.size.toString(36)}-${Math.round(st.mtimeMs).toString(36)}"`, H = { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', etag: tag, 'cache-control': 'no-cache' }; if (q.headers['if-none-match'] === tag) { r.writeHead(304, H); return r.end(); } r.writeHead(200, { ...H, 'content-length': st.size }); if (q.method === 'HEAD') return r.end(); fs.createReadStream(f).on('error', () => r.destroy()).pipe(r); });
  }
  // ---- WebSocket by hand (RFC 6455): text messages, pieces, ping, close ----
  web.on('upgrade', (q, s) => { s.on('error', () => s.destroy()); try { hello(q, s); } catch { s.destroy(); } });
  function hello(q, s) {
    if (q.headers['content-length'] || q.headers['transfer-encoding']) { s.destroy(); return; } // a hello brings nothing along
    const u = new URL(q.url, 'http://x'), k = q.headers['sec-websocket-key']; if (u.pathname !== '/ws' || !k || !local(q) || (q.headers.origin && q.headers.origin !== `http://${q.headers.host}` && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(q.headers.origin))) { s.destroy(); return; }
    s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + createHash('sha1').update(k + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64') + '\r\n\r\n'); s.setNoDelay(true);
    const me = { s, id: next++, host: u.searchParams.get('role') === 'host', open: true, seen: Date.now(), send(t) { if (this.open) frame(s, 1, Buffer.from(t)); } }; let buf = Buffer.alloc(0), parts = [], size = 0;
    const bye = () => { if (!me.open) return; me.open = false; s.destroy(); if (room.host === me) { room.host = null; room.who = room.place = ''; room.n = 0; for (const g of room.guests.values()) g.send('!gone'); } else if (room.guests.delete(me.id)) room.host?.send('-' + me.id); };
    me.bye = bye; s.on('close', bye); s.on('error', bye); s.on('data', (d) => {
      me.seen = Date.now(); buf = buf.length ? Buffer.concat([buf, d]) : d; for (;;) {
        if (buf.length < 2) return; const op = buf[0] & 15, fin = buf[0] & 128, masked = buf[1] & 128; let n = buf[1] & 127, at = 2; if (n === 126) { if (buf.length < 4) return; n = buf.readUInt16BE(2); at = 4; } else if (n === 127) { if (buf.length < 10) return; n = Number(buf.readBigUInt64BE(2)); at = 10; } if (!masked || n > 4e6) return bye(); if (buf.length < at + 4 + n) return;
        const m = buf.subarray(at, at + 4), b = Buffer.from(buf.subarray(at + 4, at + 4 + n)); for (let i = 0; i < n; i++) b[i] ^= m[i & 3]; buf = buf.subarray(at + 4 + n); if (op === 8) { frame(s, 8, b.subarray(0, 2)); return bye(); } if (op === 9) { frame(s, 10, b); continue; } if (op === 10) continue; parts.push(b); size += n; if (size > 4e6) return bye(); if (!fin) continue; const t = Buffer.concat(parts).toString('utf8'); parts = []; size = 0; try { said(me, t); } catch { /* nonsense from a guest harms nobody */ }
      }
    });
    if (me.host) { if (room.host) { me.send('!busy'); setTimeout(bye, 200); return; } room.host = me; room.who = (u.searchParams.get('who') || 'Somebody').slice(0, 20); for (const g of room.guests.values()) me.send('+' + g.id); } else if (room.guests.size > 7) { me.send('!full'); setTimeout(bye, 200); } else { room.guests.set(me.id, me); if (room.host) room.host.send('+' + me.id); else me.send('!gone'); }
  }
  /** The host writes 'id|text' or '*|text', and '#{...}' about the room. What a guest writes goes to the host as 'id|text'. */
  function said(me, t) { if (me === room.host) { if (t[0] === '#') { const v = JSON.parse(t.slice(1)); room.who = String(v.who || '').slice(0, 40); room.place = String(v.place || '').slice(0, 40); room.n = v.n | 0; return; } const i = t.indexOf('|'), to = t.slice(0, i), m = t.slice(i + 1); if (to === '*') { const b = Buffer.from(m); for (const g of [...room.guests.values()]) if (g.s.writableLength > 3e6) g.bye(); else frame(g.s, 1, b); } else room.guests.get(+to)?.send(m); } else if (room.guests.has(me.id)) room.host?.send(me.id + '|' + t); }
  const beat = setInterval(() => { const now = Date.now(); for (const c of [room.host, ...room.guests.values()]) if (c) { if (now - c.seen > 25000) c.bye(); else if (c.open) frame(c.s, 9, Buffer.alloc(0)); } }, 8000); beat.unref?.();
  // ---- finding each other ----
  let udp = null, shout = null; if (o.udp !== false) { udp = dgram.createSocket({ type: 'udp4', reuseAddr: true }); udp.on('error', () => { try { udp.close(); } catch { /* it was closed */ } udp = null; }); udp.on('message', (b, from) => { try { const [m, t] = [b.toString('utf8', 0, 4), b.toString('utf8', 4)]; if (m !== MAGIC) return; const v = JSON.parse(t); if (!Number.isInteger(v.port) || v.port < 1 || v.port > 65535 || (addresses().some((x) => x.a === from.address) && v.port === port)) return; const url = `http://${from.address}:${v.port}`; const id = String(v.id || url).slice(0, 40), was = others.get(id); if (id === ID) return; others.set(id, { url: was && Date.now() - was.t < 7000 ? was.url : url, who: String(v.who || '').slice(0, 40), place: String(v.place || '').slice(0, 40), t: Date.now() }); } catch { /* not ours */ } }); udp.bind(UDP, () => { try { udp.setBroadcast(true); } catch { /* then we only listen */ } });
    shout = setInterval(() => { if (!udp || !room.host) return; const m = Buffer.from(MAGIC + JSON.stringify({ id: ID, port, who: room.who, place: room.place })); for (const a of addresses()) udp.send(m, UDP, spread(a), () => {}); }, 2000); shout.unref?.(); }
  return new Promise((ok, no) => { let tries = 0; web.on('error', (e) => { if (e.code === 'EADDRINUSE' && !o.exact && tries++ < 20) { port++; web.listen(port, o.bind || '0.0.0.0'); } else { clearInterval(beat); clearInterval(shout); try { udp?.close(); } catch { /* closed */ } no(e); } }); web.listen(port, o.bind || '0.0.0.0', () => { port = web.address().port; ok({ port, room, close: () => { clearInterval(beat); clearInterval(shout); try { udp?.close(); } catch { /* closed */ } room.host?.bye(); for (const g of [...room.guests.values()]) g.bye(); web.close(); web.closeAllConnections?.(); } }); }); });
}
function frame(s, op, b) { if (s.destroyed) return; const n = b.length, h = n < 126 ? Buffer.from([128 | op, n]) : n < 65536 ? Buffer.from([128 | op, 126, n >> 8, n & 255]) : Buffer.alloc(10); if (n >= 65536) { h[0] = 128 | op; h[1] = 127; h.writeBigUInt64BE(BigInt(n), 2); } s.write(h); if (n) s.write(b); }
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const A = process.argv.slice(2), want = +A.find((a) => /^\d+$/.test(a)) || 7777; const open = (port) => { const u = `http://localhost:${port}`; exec(process.platform === 'win32' ? `start "" "${u}"` : process.platform === 'darwin' ? `open "${u}"` : `xdg-open "${u}"`); };
  // --hide: go on without a window (tools/autostart.mjs starts it like that when somebody signs in)
  if (A.includes('--hide')) { spawn(process.execPath, [fileURLToPath(import.meta.url), String(want), '--stay'], { cwd: ROOT, detached: true, windowsHide: true, stdio: 'ignore' }).unref(); process.exit(0); }
  // --stay: always this very address. Is it taken, by a game started by hand for example? Then wait, and take over when it is free.
  // Nobody sees this one and nobody starts it again, so nothing may end it: what goes wrong is written down in saves/server.log
  if (A.includes('--stay')) {
    const LOG = path.join(ROOT, 'saves', 'server.log'), note = (e) => { try { fs.mkdirSync(path.dirname(LOG), { recursive: true }); if ((fs.statSync(LOG, { throwIfNoEntry: false })?.size || 0) < 1e5) fs.appendFileSync(LOG, `${new Date().toISOString()} ${e?.stack || e}\n`); } catch { /* no room to write: then not */ } };
    process.on('uncaughtException', note); process.on('unhandledRejection', note); let last = '';
    for (;;) { try { await start({ port: want, exact: true }); break; } catch (e) { if (e.code !== 'EADDRINUSE' && e.code !== last) note(e); last = e.code; await new Promise((ok) => setTimeout(ok, 3000)); } } await new Promise(() => {});
  }
  // started twice? then the first one does the work and this one only opens the page
  if (A.includes('--open')) { const on = await fetch(`http://localhost:${want}/lan`, { signal: AbortSignal.timeout(1500) }).then((r) => r.json()).catch(() => null); if (on?.shz) { console.log('\n  Secret Handshake Z is running already. Opening it.\n'); open(want); setTimeout(() => process.exit(0), 1500); await new Promise(() => {}); } }
  const { port } = await start({ port: want }), L = addresses();
  console.log(`\n  SECRET HANDSHAKE Z\n\n  On this computer:   http://localhost:${port}\n${L.length ? L.slice(0, 3).map((a, i) => `  ${i ? '                or' : 'On other devices:  '} http://${a.a}:${port}`).join('\n') : '  (no network found: this computer only)'}\n\n  Every device has to be on the same Wi-Fi or cable network. If Windows asks,\n  allow Node.js on private networks. Leave this window open while you play.\n`);
  if (A.includes('--open')) open(port);
}
