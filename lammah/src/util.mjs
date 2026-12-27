export function rng(str) {
  let h = 1779033703; for (const c of str) { h = Math.imul(h ^ c.codePointAt(0), 3432918353); h = h << 13 | h >>> 19; }
  const f = () => { h |= 0; h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const R = { f, i: (a, b) => a + Math.floor(f() * (b - a + 1)), p: x => f() < x, pick: a => a[Math.floor(f() * a.length)], sh: a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; } };
  R.some = (a, n) => R.sh(a).slice(0, n); return R;
}
export const range = n => Array.from({ length: n }, (_, i) => i);
// قيمة تتدرج مع الصعوبة D من 0 إلى 3
export const at = (D, ...v) => { const x = Math.min(D, 2.999) / 3 * (v.length - 1), i = Math.floor(x); return Math.round(v[i] + (v[i + 1] - v[i]) * (x - i)); };
export const uniq = a => [...new Set(a)];
export const sum = a => a.reduce((x, y) => x + y, 0);
export function tries(n, f) { for (let i = 0; i < n; i++) { const r = f(i); if (r) return r; } return null; }
