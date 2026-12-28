// Pack the owner's sound library for the game: node tools/sounds.mjs "<folder with index.json>"   (needs ffmpeg; the game itself does not)
// Effects: one mono MP3 a group with every take in a row. Music and places: one stereo MP3 each, with a little of the loop's end before it and of its start after it,
// so that the loop is seamless wherever a browser's decoder happens to begin.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
const from = process.argv[2], root = path.resolve(import.meta.dirname, '..'), out = path.join(root, 'assets/sound'), RATE = 48000, LEAD = 0.1, GAP = 0.08, WRAP = 0.25;
if (!from || !fs.existsSync(path.join(from, 'index.json'))) { console.log('node tools/sounds.mjs "<folder with index.json>"'); process.exit(1); }
const clips = JSON.parse(fs.readFileSync(path.join(from, 'index.json'), 'utf8')).clips; fs.mkdirSync(out, { recursive: true });
/** The samples of a 16 bit WAV. */
function wav(f) { const b = fs.readFileSync(f); let at = 12, ch = 1; for (;;) { const id = b.toString('latin1', at, at + 4), n = b.readUInt32LE(at + 4); if (id === 'fmt ') { ch = b.readUInt16LE(at + 10); if (b.readUInt32LE(at + 12) !== RATE || b.readUInt16LE(at + 22) !== 16) throw new Error(f + ': not 48 kHz 16 bit'); } if (id === 'data') return { ch, d: b.subarray(at + 8, at + 8 + n) }; at += 8 + n + (n & 1); } }
const mp3 = (d, ch, rate, file) => new Promise((ok, no) => { const p = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', String(RATE), '-ac', String(ch), '-i', 'pipe:0', '-c:a', 'libmp3lame', '-b:a', rate, '-map_metadata', '-1', file], { stdio: ['pipe', 'ignore', 'inherit'] }); p.on('error', no); p.on('close', (c) => (c ? no(new Error(file)) : ok())); p.stdin.end(d); });
const quiet = (s, ch = 1) => Buffer.alloc(Math.round(s * RATE) * 2 * ch), jobs = [], book = { lead: LEAD, wrap: WRAP, loops: {}, packs: [], cues: {} }, groups = new Map();
for (const c of clips) if (c.kind === 'sfx' || c.file.startsWith('sfx/')) { if (!groups.has(c.group)) groups.set(c.group, []); groups.get(c.group).push(c); } else {
  jobs.push(async () => { const { ch, d } = wav(path.join(from, c.file)), n = Math.round(WRAP * RATE) * 2 * ch; await mp3(Buffer.concat([d.subarray(d.length - n), d, d.subarray(0, n)]), ch, c.kind === 'music' ? '128k' : '80k', path.join(out, c.id + '.mp3')); }); book.loops[c.id] = [+(c.frames / RATE).toFixed(5), c.title];
}
for (const [g, L] of groups) {
  const k = book.packs.push(g) - 1, parts = [quiet(LEAD)]; let t = LEAD;
  // a short loud tick at the very start tells the game where this browser's decoder begins to count
  for (let i = 0; i < 96; i++) parts[0].writeInt16LE(Math.round(Math.sin((i / 24) * Math.PI * 2) * 26000), i * 2 + Math.round(LEAD * 0.5 * RATE) * 2);
  for (const c of L) { const { d } = wav(path.join(from, c.file)), s = d.length / 2 / RATE, q = (book.cues[c.id] ??= [c.cooldown_ms || 0]); q.push([k, +t.toFixed(5), +s.toFixed(5)]); parts.push(d, quiet(GAP)); t += s + GAP; }
  jobs.push(() => mp3(Buffer.concat(parts), 1, '96k', path.join(out, 'fx_' + g + '.mp3')));
}
let n = 0; await Promise.all(Array.from({ length: Math.max(1, Math.min(8, os.cpus().length - 2)) }, async () => { while (n < jobs.length) await jobs[n++](); }));
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(book)); const size = fs.readdirSync(out).reduce((s, f) => s + fs.statSync(path.join(out, f)).size, 0);
console.log(`${Object.keys(book.cues).length} cues, ${clips.length - Object.keys(book.loops).length} takes, ${Object.keys(book.loops).length} loops, ${(size / 1e6).toFixed(1)} MB`);
