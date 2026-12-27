// Photograph pages: node tools/shoot.mjs <out dir> "<url>|<name>|<WxH>|<script>" ... Serves the repo itself, all pages at once, and prints console errors.
import { createRequire } from 'node:module';
import path from 'node:path';
import http from 'node:http';
import fs from 'node:fs';
export const root = path.resolve(import.meta.dirname, '..');
const globalMods = [process.env.NODE_PATH, process.env.APPDATA && path.join(process.env.APPDATA, 'npm/node_modules'), '/usr/lib/node_modules', '/usr/local/lib/node_modules'].filter((p) => p && fs.existsSync(path.join(p, 'playwright')));
export const { chromium } = createRequire(path.join(globalMods[0] || root, 'x.js'))('playwright');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/json' };
export const serve = () => new Promise((ok) => {
  const s = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])), p = f.endsWith(path.sep) ? f + 'index.html' : f; if (!p.startsWith(root) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); r.end(fs.readFileSync(p)); });
  s.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}/`, close: () => s.close() }));
});
export const launch = () => chromium.launch({ args: ['--use-angle=default', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
if (process.argv[1].endsWith('shoot.mjs')) {
  const [out, ...jobs] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const s = await serve(), b = await launch();
  await Promise.all(jobs.map(async (j, i) => {
    const [u, name, size, script] = j.split('|'), [w, h] = (size || '1440x840').split('x').map(Number), p = await b.newPage({ viewport: { width: w, height: h } }), errs = [];
    p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.stack || e.message));
    try { await p.goto(s.url + u); await p.waitForFunction(() => document.title === 'ready' || window.SHZ?.ready, null, { timeout: 25000 }); if (script) await p.evaluate(script); await p.waitForTimeout(script ? 700 : 50); await p.screenshot({ path: path.join(out, (name || 'shot' + i) + '.png') }); } catch (e) { errs.push(String(e).slice(0, 300)); }
    console.log(name || u, errs.length ? '\n  ' + errs.slice(0, 5).join('\n  ') : 'ok');
  }));
  await b.close(); s.close();
}
