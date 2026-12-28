import { input } from './core/input.js';
import { loadPacks } from './art/atlas.js';
import { loadArt } from './ui/art.js';
import { wake, sleep, awake } from './audio/audio.js';
import { text } from './core/font.js';
import { Run } from './run.js';
import { newProfile, shelf } from './meta/profile.js';
import { CLASS_LOOKS } from './art/hero.js';
const cv = document.getElementById('c'), g = cv.getContext('2d', { alpha: false }), Q = new URLSearchParams(location.search);
let W = 0, H = 0, sc = 2; export const app = { scene: null, g, input, Q };
function size() { const d = Math.min(3, devicePixelRatio || 1); W = cv.width = Math.max(320, Math.round(innerWidth * d)); H = cv.height = Math.max(200, Math.round(innerHeight * d)); const touch = input.touchMode || matchMedia('(pointer: coarse)').matches, tall = touch ? 360 : 520; sc = Math.max(1, Math.floor(Math.min(H / tall, W / (touch ? 640 : 860)))); app.sc = sc; app.touch = touch; }
addEventListener('resize', size); document.addEventListener('visibilitychange', () => (document.hidden ? sleep() : awake()));
input.init(cv); input.onGesture = wake; size();
const PACKS = ['dead', 'velscour', 'bosses', 'heroes', 'guns', 'pets', 'towers', 'blocks', 'fx', 'world', 'town', 'cards'];
let done = 0; function loading() { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0d0718'; g.fillRect(0, 0, W, H); g.setTransform(sc, 0, 0, sc, 0, 0); const w = W / sc, h = H / sc; text(g, 'Digging everybody up...', w / 2, h / 2 - 16, { align: 0.5 }); g.fillStyle = '#33244f'; g.fillRect(w / 2 - 80, h / 2, 160, 6); g.fillStyle = '#a8ff3f'; g.fillRect(w / 2 - 80, h / 2, (160 * done) / PACKS.length, 6); }
loading(); shelf.load(); await Promise.all([loadArt(), ...PACKS.map((p) => loadPacks([p]).catch((e) => console.warn('pack', p, e.message)).then(() => { done++; loading(); }))]);
let last = performance.now(); app.fps = 60; app.set = (s) => { app.scene?.leave?.(); app.scene = s; };
function frame(now) { requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000); last = now; app.tick(dt); }
app.tick = (dt) => { app.fps += (1 / Math.max(dt, 0.001) - app.fps) * 0.05; input.poll(dt); const t0 = performance.now(); app.scene?.update(dt); g.setTransform(1, 0, 0, 1, 0, 0); app.scene?.draw(g, W, H, sc, dt); app.ms = performance.now() - t0; input.end(); };
app.quick = (o = {}) => { const cs = (o.c || 'soldier').split(','), devs = [input.kb1, input.kb2, ...input.pads]; return new Run(cs.map((c, i) => { const P = newProfile(['Rae', 'Bo', 'Kit', 'Moss'][i], c, CLASS_LOOKS[c]); P.opts.col = i; return { dev: o.touch ? input.touch : devs[i], P }; }), { map: o.map || 'suburb', diff: o.diff || 'normal', wave: +(o.wave || 1), seed: +(o.seed || 7), stash: o.stash ? +o.stash : undefined }); };
window.SHZ = app; if (Q.get('run')) { app.set(app.quick({ map: Q.get('run'), c: Q.get('c'), wave: Q.get('wave'), diff: Q.get('diff'), seed: Q.get('seed'), touch: Q.get('touch') })); if (Q.get('bot')) { const { Bot } = await import('./sim/bot.js'); const r = app.scene, B = r.world.players.map((p) => new Bot(p.i)); r.drive = (I, dt) => B.forEach((b, i) => { I[i] = b.think(r.world, dt); }); } }
/** For tests and photographs: run this many seconds of play as fast as possible, drawing the last few frames. */
app.skip = (sec) => { for (let i = 0; i < sec * 60; i++) { app.scene.update(1 / 60); if (i > sec * 60 - 40) app.scene.draw(g, W, H, sc, 1 / 60); } };
requestAnimationFrame((t) => { last = t; app.ready = true; frame(t); });
