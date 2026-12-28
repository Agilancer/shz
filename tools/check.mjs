// Syntax check of every script, in one process: node tools/check.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';
if (!vm.SourceTextModule) { try { process.stdout.write(execFileSync(process.execPath, ['--experimental-vm-modules', '--no-warnings', ...process.argv.slice(1)], { encoding: 'utf8' })); process.exit(0); } catch (e) { process.stdout.write(e.stdout || String(e)); process.exit(1); } }
const root = new URL('../', import.meta.url); let bad = 0, n = 0; const files = ['server.js', ...['src', 'tests', 'tools'].flatMap((d) => readdirSync(new URL(d, root), { recursive: true }).filter((f) => /\.m?js$/.test(f)).map((f) => d + '/' + f.replaceAll('\\', '/')))];
for (const f of files) { n++; try { new vm.SourceTextModule(readFileSync(new URL(f, root), 'utf8'), { identifier: f }); } catch (e) { bad++; console.log(`BAD ${f}: ${e.message}\n${String(e.stack).split('\n').slice(0, 3).join('\n')}`); } }
console.log(`${n - bad} of ${n} scripts read well`); process.exit(bad ? 1 : 0);
