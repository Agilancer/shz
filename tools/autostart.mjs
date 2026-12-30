// The game's server comes up by itself when somebody signs in to this computer (Windows), so that nobody has to start anything.
//   node tools/autostart.mjs on      from now on, and right away
//   node tools/autostart.mjs off     not any more; stops the one in the background
//   node tools/autostart.mjs         how does it stand?
// It is one shortcut in the Startup folder of whoever runs this. Nothing else on the computer is changed.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { addresses } from '../server.js';
const SERVER = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'server.js'), PORT = 7777, what = process.argv[2] || '';
if (process.platform !== 'win32') { console.log('This one is for Windows. Elsewhere, add "node server.js --hide" to the things that start when you sign in.'); process.exit(1); }
/** Values go in as variables of the process, so a space or a quote in a folder's name does no harm; the answer is UTF-8, for names like José. */
const ps = (s, v = {}) => execFileSync('powershell', ['-NoProfile', '-Command', '[Console]::OutputEncoding = [Text.Encoding]::UTF8; ' + s], { env: { ...process.env, ...v }, encoding: 'utf8' }).trim();
const LINK = path.join(ps("[Environment]::GetFolderPath('Startup')"), 'Secret Handshake Z.lnk'), on = async () => (await fetch(`http://localhost:${PORT}/lan`, { signal: AbortSignal.timeout(1500) }).then((r) => r.json()).catch(() => null))?.shz === 1;
const MINE = "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Where-Object { $_.CommandLine -like '*server.js*--stay*' -and $_.CommandLine.Contains($env:SHZ_SERVER) } | ", mine = (then) => ps(MINE + then, { SHZ_SERVER: SERVER }), PID = 'Select-Object -ExpandProperty ProcessId';
if (what === 'on') {
  ps("$l = (New-Object -ComObject WScript.Shell).CreateShortcut($env:SHZ_LINK); $l.TargetPath = $env:SHZ_NODE; $l.Arguments = '\"' + $env:SHZ_SERVER + '\" --hide'; $l.WorkingDirectory = Split-Path $env:SHZ_SERVER; $l.WindowStyle = 7; $l.Description = 'The server of Secret Handshake Z'; $l.Save()", { SHZ_LINK: LINK, SHZ_NODE: process.execPath, SHZ_SERVER: SERVER });
  // the desktop itself opens it: so it belongs to nobody's window and outlives this one
  if (!mine(PID)) { try { execFileSync('explorer.exe', [LINK]); } catch { /* it always says 1 */ } }
  for (let i = 0; i < 12 && !(mine(PID) && await on()); i++) await new Promise((ok) => setTimeout(ok, 500));
} else if (what === 'off') {
  fs.rmSync(LINK, { force: true }); mine('ForEach-Object { Stop-Process -Id $_.ProcessId -Force }');
}
const set = fs.existsSync(LINK), pid = mine(PID);
console.log(`\n  Starts when you sign in:   ${set ? 'yes' : 'no'}\n  In the background now:     ${pid ? 'yes' : 'no'}\n  The game answers now:      ${(await on()) ? 'yes' : 'no'}`);
if (set) console.log(`\n  On this computer:          http://localhost:${PORT}\n  On everything else:        ${[...addresses().slice(0, 1).map((x) => x.a), os.hostname().toLowerCase() + '.local'].map((a) => `http://${a}:${PORT}`).join('\n                             ')}\n`);
process.exit(0);
