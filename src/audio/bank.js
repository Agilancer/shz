// The recorded sounds: assets/sound, packed by tools/sounds.mjs. Everything here may fail or be late; audio.js then plays the sound it makes itself.
import { clamp } from '../core/util.js';
const ROOT = new URL('../../assets/sound/', import.meta.url), FIRST = ['interface', 'cards', 'loot', 'build', 'weapons', 'combat', 'field', 'hero', 'handshake', 'towers', 'movement', 'score', 'progress', 'town'];
let C = null, bus = null, book = null; const packs = new Map(), last = new Map(), turn = new Map(), voices = new Set();
/** How it stands: for tests. */
export const state = { played: {}, late: 0, music: [], get packs() { return packs.size; }, get of() { return book?.packs.length || 0; } };
const bring = async (file) => { const r = await fetch(new URL(file, ROOT)); if (!r.ok) throw new Error(`${file}: ${r.status}`); return C.decodeAudioData(await r.arrayBuffer()); };
/** Decoders put different amounts of silence in front. Every pack starts with a tick at half its lead: where it is heard tells how far everything has moved. */
function shift(b) { const d = b.getChannelData(0), n = Math.min(d.length, Math.round(book.lead * 1.6 * b.sampleRate)); for (let i = 0; i < n; i++) if (Math.abs(d[i]) > 0.3) return i / b.sampleRate - book.lead * 0.5; return 0; }
/** Fetch everything once, what is needed first first. onReady: the music may start. */
export async function open(ctx, out, onReady) {
  C = ctx; bus = out; try { book = await (await fetch(new URL('index.json', ROOT))).json(); } catch (e) { console.warn('no recorded sound', e.message); onReady?.(); return; } onReady?.();
  const L = [...book.packs].sort((a, b) => (FIRST.indexOf(a) + 1 || 99) - (FIRST.indexOf(b) + 1 || 99)); let n = 0; await Promise.all([0, 1, 2].map(async () => { while (n < L.length) { const g = L[n++]; try { const b = await bring(`fx_${g}.mp3`); packs.set(book.packs.indexOf(g), [b, shift(b)]); } catch (e) { console.warn('sound', g, e.message); } } }));
}
export const has = (id) => !!book?.cues[id];
/** Play a cue. true: it is taken care of (or it was too soon for another). false: not here (yet). o: v loud, p pitch, pan, top (always heard), gap (seconds between two), wait (seconds until it sounds), as (counts as this cue when it comes to gaps). */
export function play(id, o = {}) {
  const Q = book?.cues[id]; if (!Q) return false; const t = C.currentTime, me = o.as || id, gap = o.gap ?? Q[0] / 1000; if (t - (last.get(me) ?? -99) < gap || voices.size >= (o.top ? 34 : 26)) return true;
  const n = Q.length - 1, i = turn.get(id) ?? (Math.random() * n) | 0, [k, at, len] = Q[1 + (i % n)], B = packs.get(k); if (!B) { state.late++; return false; } last.set(me, t); turn.set(id, i + 1); state.played[id] = (state.played[id] || 0) + 1;
  const s = C.createBufferSource(), g = C.createGain(); s.buffer = B[0]; s.playbackRate.value = clamp((o.p || 1) * (o.same ? 1 : 0.97 + Math.random() * 0.06), 0.45, 1.85); g.gain.value = 0.84 * (o.v ?? 1); s.connect(g); let end = g;
  if (o.pan && C.createStereoPanner) { end = C.createStereoPanner(); end.pan.value = clamp(o.pan, -0.8, 0.8); g.connect(end); } end.connect(bus); voices.add(s); s.onended = () => { voices.delete(s); end.disconnect(); }; s.start(t + (o.wait || 0), Math.max(0, at + B[1] - 0.001), len + 0.012); return true;
}
// ---- music and places ----
let on = [], ticket = 0, now = null, slow = 0; const loops = new Map();
async function loop(id) { let b = loops.get(id); if (!b) { b = bring(id + '.mp3'); loops.set(id, b); b.catch(() => loops.delete(id)); } else { loops.delete(id); loops.set(id, b); } for (const k of loops.keys()) { if (loops.size <= 3) break; if (!on.some((q) => q.id === k) && k !== id) loops.delete(k); } return b; }
const fade = (q, T = 0.7) => { const t = C.currentTime, p = q.g.gain; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(0, t + T); try { q.s.stop(t + T + 0.05); } catch { /* already */ } };
/** ids: what should be heard, the tune first and then the place. Something already playing plays on. fallback(true): the made tune, until this one is here. */
export async function score(ids, out, fallback) {
  const key = ids.join(); if (!C || !book) { fallback(true); return; } if (key === now) return; now = key; const my = ++ticket; if (!ids.length) { on.forEach((q) => fade(q)); on = []; state.music = []; fallback(false); return; }
  clearTimeout(slow); if (!on.length) slow = setTimeout(() => fallback(true), 2500); const got = await Promise.all(ids.map((id) => (book.loops[id] ? loop(id).catch((e) => { console.warn('music', id, e.message); return null; }) : null))); if (my !== ticket) return;
  clearTimeout(slow); fallback(!got[0]); const t = C.currentTime, next = []; ids.forEach((id, i) => {
    const was = on.find((q) => q.id === id); if (was) { next.push(was); return; } if (!got[i]) return; const s = C.createBufferSource(), g = C.createGain(); s.buffer = got[i]; s.loop = true; s.loopStart = book.wrap * 0.6; s.loopEnd = s.loopStart + book.loops[id][0]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(i ? 0.5 : 1, t + 0.8); s.connect(g); g.connect(out); s.onended = () => g.disconnect(); s.start(t + 0.01, s.loopStart); next.push({ id, s, g });
  }); on.filter((q) => !next.includes(q)).forEach((q) => fade(q)); on = next; state.music = on.map((q) => q.id); if (!got[0]) now = null;
}
