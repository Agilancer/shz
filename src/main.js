import { input } from './core/input.js';
import { loadPacks } from './art/atlas.js';
import { loadArt } from './ui/art.js';
import { wake, sleep, awake, music, sfx } from './audio/audio.js';
import { text } from './core/font.js';
import { Run } from './run.js';
import { Town } from './town.js';
import { Title, opts } from './ui/menu.js';
import { newProfile, shelf } from './meta/profile.js';
import { CLASS_LOOKS } from './art/hero.js';
import { CLASSES } from './data/arsenal.js';
import { Lan } from './net/lan.js';
import { Choose } from './ui/menu.js';
const cv = document.getElementById('c'), g = cv.getContext('2d', { alpha: false }), Q = new URLSearchParams(location.search);
let W = 0, H = 0, sc = 2; export const app = { scene: null, g, input, Q };
function size() { const d = Math.min(3, devicePixelRatio || 1); W = cv.width = Math.max(320, Math.round(innerWidth * d)); H = cv.height = Math.max(200, Math.round(innerHeight * d)); const touch = input.touchMode || matchMedia('(pointer: coarse)').matches, many = (app.scene?.pilots?.length || 0) > 2, up = touch && H > W, tall = up ? 600 : touch ? 360 : many ? 500 : 460, k = Math.min(H / tall, W / (up ? 390 : touch ? 640 : many ? 900 : 820)); /* up: a phone held upright gets the same size of letters, on a narrower page */ sc = Math.max(1, Math.floor(k * 2) / 2); app.sc = sc; app.many = many; app.touch = touch; }
addEventListener('resize', size); document.addEventListener('visibilitychange', () => (document.hidden ? sleep() : awake()));
input.init(cv); input.onGesture = wake; size();
const PACKS = ['dead', 'velscour', 'bosses', 'heroes', 'guns', 'pets', 'towers', 'witch', 'chef', 'rocker', 'blocks', 'fx', 'world', 'town', 'cards'];
let done = 0; function loading() { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0d0718'; g.fillRect(0, 0, W, H); g.setTransform(sc, 0, 0, sc, 0, 0); const w = W / sc, h = H / sc; text(g, 'Digging everybody up...', w / 2, h / 2 - 16, { align: 0.5 }); g.fillStyle = '#33244f'; g.fillRect(w / 2 - 80, h / 2, 160, 6); g.fillStyle = '#a8ff3f'; g.fillRect(w / 2 - 80, h / 2, (160 * done) / PACKS.length, 6); }
loading(); shelf.load(); await Promise.all([loadArt(), ...PACKS.map((p) => loadPacks([p]).catch((e) => console.warn('pack', p, e.message)).then(() => { done++; loading(); }))]);
let last = performance.now(); app.fps = 60; app.set = (s) => { app.scene?.leave?.(); app.scene = s; app.lan.moved(s); }; app.lan = new Lan(app); Object.defineProperty(app, 'guest', { get: () => app.lan.guest }); await app.lan.look(); await app.lan.saves();
function frame(now) { requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000); last = now; if (!app.hold) app.tick(dt); }
app.tick = (dt) => { app.lan.tick(dt); if (app.many !== (app.scene?.pilots?.length || 0) > 2) size(); app.H = H; app.fps += (1 / Math.max(dt, 0.001) - app.fps) * 0.05; input.poll(dt); const t0 = performance.now(); app.scene?.update(dt); g.setTransform(1, 0, 0, 1, 0, 0); app.scene?.draw(g, W, H, sc, dt); app.ms = performance.now() - t0; input.end(); };
// ---- from place to place ----
const look = () => ({ gore: opts.gore / 2, numbers: opts.numbers }), RUN = 'shz.run', ready = (s) => { s.app = app; if (s.stage) s.stage.fx.quake = opts.shake; return s; };
/** A world that plays itself behind the title. */
async function demo() { const { Bot } = await import('./sim/bot.js'), C = Object.keys(CLASSES).sort(() => Math.random() - 0.5), maps = ['rooftops', 'suburb', 'mall'], m = maps[(Math.random() * 3) | 0]; try { const r = new Run(C.slice(0, 2).map((c, i) => { const P = newProfile('Rae', c, CLASS_LOOKS[c]); P.opts.col = i; return { dev: { hit: {}, st: {}, kind: 'none' }, P }; }), { map: m, diff: 'easy', wave: 8, seed: (Math.random() * 1e6) | 0, look: look() }); r.quiet = true; const B = r.world.players.map((p) => new Bot(p.i)); r.drive = (I, dt) => B.forEach((b, i) => { I[i] = b.think(r.world, dt); }); for (let i = 0; i < 60 * 9; i++) { r.world.step(Object.fromEntries(B.map((b, k) => [k, b.think(r.world, 1 / 60)])), 1 / 60); } r.world.timer = Math.min(r.world.timer, 4); return r; } catch (e) { console.warn('demo', e.message); return null; } }
app.title = async () => { app.lan.stop(); for (const d of input.devices) d.taken = false; app.people = null; const T = new Title(app); app.set(T); music('title'); T.demo = await demo(); };
app.start = (people) => { const L = app.lan.offers, T = app.scene; if (L.length && T.seats) { for (const s of T.seats) s.go = false; T.pilots = people; T.overlay = new Choose(app, people, L); return; } app.begin(people); };
/** Our own game. Others in the house may join it, unless somebody else is the host on this very server. */
app.begin = (people, alone) => { people.forEach((q, i) => { q.P.opts.col = i; }); app.people = people; app.home(); if (!alone) app.lan.host(people.map((q) => q.P.name).join(' and ')); };
app.visitAt = (offer, people) => { people.forEach((q, i) => { q.P.opts.col = i; }); app.people = people; app.lan.join(offer, people); };
/** A guest is taken along to wherever the host is. */
app.visit = (L, o) => { app.people = L; const r = ready(o.map === 'town' ? new Town(L, app, { ...o, look: look() }) : new Run(L, { ...o, look: look() })); app.set(r); return r; };
app.leave = () => { if (app.scene?.pilots?.length && app.scene.bank) app.scene.bank(true); app.title(); };
app.joined = (dev, P) => { if (app.guest) app.lan.add(dev, P); else { app.scene.add(dev, P); app.lan.tell(); } };
app.home = () => { if (app.scene?.world) sfx('return_town'); const L = app.scene?.pilots?.length ? app.scene.pilots.map((t) => ({ dev: t.dev, P: t.P })) : app.people; if (app.scene?.bank && !app.scene.world.isTown) { app.scene.bank(true); } for (const q of L) if (app.scene && !app.scene.world?.isTown && q.P.brew && app.scene.world) q.P.brew = null; app.people = L; const G = app.lan.people(); app.set(ready(new Town([...L, ...G], app, { look: look() }))); };
app.run = (o) => { sfx(o.save ? 'load' : 'run_start', { top: 1 }); const L = app.scene?.pilots?.length ? app.scene.pilots.map((t) => ({ dev: t.dev, P: t.P })) : app.people; app.people = L; app.last = { ...o, seed: o.seed || (Math.random() * 1e9) | 0 }; const r = ready(new Run([...L, ...app.lan.people()], { fly: 1, ...app.last, look: look() })); r.keep = () => { try { const S = r.world.saved || null; if (S) localStorage.setItem(RUN, JSON.stringify(S)); if (S && S.wave !== r.kept) { r.kept = S.wave; sfx('save', { v: 0.4, wait: 1.6 }); } } catch { /* no room */ } }; app.set(r); };
/** From the last cleared wave, or from the start. */
app.again = () => { const S = app.scene.world.saved; app.run(S ? { ...app.last, save: S, map: S.map, diff: S.diff, seed: S.seed, stash: S.stashAt } : app.last); };
app.savedRun = () => { try { return JSON.parse(localStorage.getItem(RUN) || 'null'); } catch { return null; } };
app.quick = (o = {}) => { const cs = (o.c || 'soldier').split(','), devs = [input.kb1, input.kb2, ...input.pads]; return cs.map((c, i) => { const P = newProfile(['Rae', 'Bo', 'Kit', 'Moss'][i], c, CLASS_LOOKS[c]); P.opts.col = i; if (o.bucks) P.bucks = +o.bucks; return { dev: o.touch ? input.touch : devs[i], P }; }); };
window.SHZ = app;
if (Q.get('run')) { const q = Object.fromEntries(Q); app.people = app.quick(q); if (q.run === 'town') app.home(); else app.run({ map: q.run, diff: q.diff || 'normal', wave: +(q.wave || 1), seed: +(q.seed || 7), stash: q.stash ? +q.stash : undefined }); if (q.bot) { const { Bot } = await import('./sim/bot.js'), r = app.scene, B = r.world.players.map((p) => new Bot(p.i)); r.drive = (I, dt) => B.forEach((b, i) => { I[i] = b.think(r.world, dt); }); } } else app.title();
/** For tests and photographs: run this many seconds of play as fast as possible, drawing the last few frames. */
app.skip = (sec) => { for (let i = 0; i < sec * 60; i++) { app.scene.update(1 / 60); if (i > sec * 60 - 40) app.scene.draw(g, W, H, sc, 1 / 60); } };
// A host whose window is in the background keeps the world going for the others: browsers stop drawing then, but not a worker's clock.
try { const k = new Worker(URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 33)'], { type: 'text/javascript' }))); let t0 = performance.now(); k.onmessage = () => { const t = performance.now(), dt = Math.min(0.1, (t - t0) / 1000); t0 = t; if (document.hidden && app.lan.role === 'host' && app.lan.guests.size && !app.hold) { app.scene?.update(dt); input.end(); } }; } catch { /* then they wait */ }
requestAnimationFrame((t) => { last = t; app.ready = true; frame(t); });
