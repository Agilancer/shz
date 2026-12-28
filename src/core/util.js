// Small shared helpers. Pure: safe in the browser, the headless tests and the host server.
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);
export const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
export const dist2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
export const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
export const turnTo = (a, b, max) => { const d = angDiff(a, b); return a + clamp(d, -max, max); };
export const sign = (v) => (v < 0 ? -1 : 1);

export const hash = (x, y = 0, s = 0) => {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export const vnoise = (x, y, s = 0) => {
  const xi = Math.floor(x), yi = Math.floor(y), fx = smooth(x - xi), fy = smooth(y - yi);
  return lerp(lerp(hash(xi, yi, s), hash(xi + 1, yi, s), fx), lerp(hash(xi, yi + 1, s), hash(xi + 1, yi + 1, s), fx), fy);
};
export const fbm = (x, y, s = 0, oct = 3) => { let a = 0.5, v = 0, n = 0; for (let i = 0; i < oct; i++) { v += a * vnoise(x, y, s + i * 17); n += a; x *= 2; y *= 2; a *= 0.5; } return v / n; };

export function strSeed(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; }
export class RNG {
  constructor(seed = 1) { this.s = (typeof seed === 'string' ? strSeed(seed) : seed) >>> 0; }
  f() { this.s = (this.s + 0x6d2b79f5) >>> 0; let t = this.s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  range(a, b) { return a + (b - a) * this.f(); }
  int(a, b) { return a + Math.floor(this.f() * (b - a + 1)); }
  chance(p) { return this.f() < p; }
  pick(arr) { return arr[Math.floor(this.f() * arr.length)]; }
  weighted(pairs) { let t = 0; for (const p of pairs) t += p[1]; let r = this.f() * t; for (const p of pairs) { r -= p[1]; if (r < 0) return p[0]; } return pairs[pairs.length - 1][0]; }
  shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
}

export function fmt(n) {
  n = Math.floor(n);
  if (n < 1000) return String(n);
  if (n < 10000) return (n / 1000).toFixed(2).replace(/0$/, '') + 'K';
  const u = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx'];
  let i = 0, v = n; while (v >= 1000 && i < u.length - 1) { v /= 1000; i++; }
  return (v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : String(Math.floor(v))) + u[i];
}
export const pct = (v) => `${v >= 0 ? '+' : ''}${Math.round(v * 1000) / 10}%`;
export const NAME_MAX = 12;
/** A name as our lettering can write it: accents go, odd signs go, never longer than fits. Empty when nothing is left. */
export const cleanName = (s) => String(s ?? '').replace(/ß/g, 'ss').replace(/[øØ]/g, (c) => (c === 'ø' ? 'o' : 'O')).replace(/[łŁ]/g, (c) => (c === 'ł' ? 'l' : 'L')).replace(/æ/g, 'ae').replace(/Æ/g, 'Ae').replace(/[\u2018\u2019]/g, '\'').normalize('NFD').replace(/[^ -~]/g, '').replace(/ +/g, ' ').trim().slice(0, NAME_MAX).trim();
export const uid = () => Date.now().toString(36) + Math.floor(Math.random() * 1679616).toString(36).padStart(4, '0');
export const ease = {
  out: (k) => 1 - Math.pow(1 - k, 3), in: (k) => k * k * k,
  inOut: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  back: (k) => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2),
  elastic: (k) => (k === 0 || k === 1 ? k : Math.pow(2, -10 * k) * Math.sin((k * 10 - 0.75) * (TAU / 3)) + 1),
};
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
