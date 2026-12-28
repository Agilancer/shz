// Many photographs from one loaded page: node tools/tour.mjs <outdir> <url> <WxH> <step> <step> ...
// A step is 'name=code'; the code runs with S = window.SHZ and m = tools/scenes.mjs. 'gear' alone means the book page, '@garrick' that shop.
import path from 'node:path';
import fs from 'node:fs';
import { serve, launch } from './shoot.mjs';
const [out, url, size, ...steps] = process.argv.slice(2), [w, h] = size.split('x').map(Number); fs.mkdirSync(out, { recursive: true });
const s = await serve(), b = await launch(), p = await b.newPage({ viewport: { width: w, height: h } }), t0 = Date.now(), errs = new Set();
p.on('pageerror', (e) => errs.add((e.stack || e.message).slice(0, 400))); p.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load')) errs.add(m.text().slice(0, 300)); if (m.type() === 'log') console.log('  >', m.text().slice(0, 600)); });
await p.goto(s.url + url); await p.waitForFunction(() => window.SHZ?.ready, null, { timeout: 60000 }).catch((e) => errs.add(e.message)); console.log('loaded', Date.now() - t0, 'ms'); await p.evaluate(async () => { window.SCN = await import('./tools/scenes.mjs'); SHZ.hold = true; });
for (const q of steps) {
  const i = q.indexOf('='), plain = i < 0, name = plain ? q.replace('@', '').replace(/[:,]/g, '_') : q.slice(0, i), code = plain ? `return m.page(S, '${q}')` : q.slice(i + 1); let r;
  try { r = await p.evaluate(`(async (S, m) => { ${code} })(window.SHZ, window.SCN)`); await p.screenshot({ path: path.join(out, name + '.png') }); } catch (e) { r = 'FAILED ' + String(e).slice(0, 300); } console.log(name, JSON.stringify(r) ?? ''); if (errs.size) { console.log('  ! ' + [...errs].join('\n  ! ')); errs.clear(); }
}
await b.close(); s.close(); process.exit(0);
