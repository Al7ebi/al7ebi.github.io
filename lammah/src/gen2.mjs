// الأرقام، الحروف، المتاهات، الذاكرة
import { range, at, uniq, tries, sum } from './util.mjs';
import { mazeGeo } from '../geom.js';
import { WORDS, ALPHA, LOOK } from './words.mjs';
import { ham, dset, walk, blob, geo } from './gen1.mjs';
const DIR8 = [[1, 0], [0, 1], [1, 1], [-1, 1], [-1, 0], [0, -1], [-1, -1], [1, -1]];
// حلّال مربعات لاتينية: صناديق + علامات أكبر/أصغر
function latin(n, given, bx, by, lt, lim = 2, r) {
  const a = [...given], N = n * n, peers = range(N).map(i => range(N).filter(j => j !== i && ((i % n === j % n) || ((i / n) | 0) === ((j / n) | 0) || (bx && (((i % n) / bx) | 0) === (((j % n) / bx) | 0) && ((((i / n) | 0) / by) | 0) === ((((j / n) | 0) / by) | 0)))));
  const L = range(N).map(() => []); (lt || []).forEach(([x, y]) => { L[x].push([y, 1]); L[y].push([x, -1]); }); let f = 0, sol = null, it = 0;
  const can = (i, v) => !peers[i].some(j => a[j] === v) && L[i].every(([j, s]) => !a[j] || (s > 0 ? v < a[j] : v > a[j]));
  const go = () => { if (f >= lim) return; if (++it > 6e4) { f = 9; return; } let b = -1, bc = null; for (let i = 0; i < N; i++) if (!a[i]) { const c = []; for (let v = 1; v <= n; v++) if (can(i, v)) c.push(v); if (!bc || c.length < bc.length) { b = i; bc = c; if (c.length < 2) break; } } if (b < 0) { f++; sol = [...a]; return; } for (const v of r ? r.sh(bc) : bc) { a[b] = v; go(); a[b] = 0; if (f >= lim) return; } };
  go(); return { f, sol };
}
const gridCells = (n, given, ans) => range(n * n).map(i => given[i] ? { x: i % n, y: (i / n) | 0, v: given[i] } : { x: i % n, y: (i / n) | 0, a: ans[i] });
function place(r, W, H, list, dirs, fill) { // زرع كلمات/أعداد بالشبكة
  const g = Array(W * H).fill(null), at = [];
  for (const w of [...list].sort((a, b) => b.length - a.length)) { const c = [...w], ok = tries(300, () => { const [dx, dy] = r.pick(dirs), x = r.i(0, W - 1), y = r.i(0, H - 1), ex = x + dx * (c.length - 1), ey = y + dy * (c.length - 1); if (ex < 0 || ey < 0 || ex >= W || ey >= H) return; const p = c.map((_, i) => (y + dy * i) * W + x + dx * i); return p.every((q, i) => g[q] === null || g[q] === c[i]) && p; }); if (!ok) return null; ok.forEach((q, i) => g[q] = c[i]); at.push([w, ok]); }
  const out = g.map(v => v === null ? r.pick(fill) : v);
  for (const w of list) { let n = 0; const c = [...w]; for (let i = 0; i < W * H; i++) for (const [dx, dy] of DIR8) { const x = i % W, y = (i / W) | 0, ex = x + dx * (c.length - 1), ey = y + dy * (c.length - 1); if (ex < 0 || ey < 0 || ex >= W || ey >= H) continue; if (c.every((h, k) => out[(y + dy * k) * W + x + dx * k] === h)) n++; } if (n !== 1) return null; }
  return { g: out, p: list.map(w => at.find(a => a[0] === w)[1]) };
}
// يرفض السلسلة إذا كانت قاعدة ثانية معروفة تعطي جواباً مختلفاً
function twoRules(s, miss) {
  const n = s.length, K = range(n).filter(i => !miss.includes(i)), F = [i => [1, i], i => [1, i, i * i], i => [1, (i + 1) >> 1, i >> 1], i => i % 2 ? [0, 0, 1, i >> 1] : [1, i >> 1, 0, 0]];
  return F.some(f => {
    const k = f(0).length, M = K.map(i => [...f(i), s[i]]); if (K.length <= k) return false; let r = 0;
    for (let c = 0; c < k; c++) { const p = M.findIndex((m, j) => j >= r && Math.abs(m[c]) > 1e-9); if (p < 0) return false; [M[r], M[p]] = [M[p], M[r]]; const d = M[r][c]; M[r] = M[r].map(v => v / d); M.forEach((m, j) => { if (j !== r) { const q = m[c]; M[j] = m.map((v, t) => v - q * M[r][t]); } }); r++; }
    if (M.slice(r).some(m => Math.abs(m[k]) > 1e-6)) return false; return miss.some(i => Math.abs(sum(f(i).map((v, j) => v * M[j][k])) - s[i]) > 1e-6);
  });
}
export const nums = {
  search(r, D) {
    const n = at(D, 6, 8, 9, 10), k = at(D, 5, 8, 12, 16), len = D < 1 ? 3 : 4;
    return tries(200, () => { const l = uniq(range(k).map(() => range(len).map(() => r.i(0, 9)).join(''))).filter(s => s !== [...s].reverse().join('')); if (l.length < k || l.some(s => l.includes([...s].reverse().join('')))) return; l.sort(); const p = place(r, n, n, l, DIR8.slice(0, D < 1 ? 2 : D < 2 ? 5 : 8), [...'0123456789']); return p && { b: 'words', w: n, h: n, g: p.g, list: l, num: 1, ans: p.p }; });
  },
  sudoku(r, D) {
    const [n, bx, by] = D < 1 ? [4, 2, 2] : D < 2.2 ? [6, 3, 2] : [9, 3, 3], s = latin(n, Array(n * n).fill(0), bx, by, null, 1, r).sol, g = [...s], keep = n === 4 ? at(D * 3, 9, 7, 6, 5) : n === 6 ? at((D - 1) * 2.5, 20, 17, 14, 12) : at((D - 2) * 3, 40, 36, 32, 30);
    for (const i of r.sh(range(n * n))) { if (g.filter(Boolean).length <= keep) break; const v = g[i]; g[i] = 0; if (latin(n, g, bx, by).f !== 1) g[i] = v; } return { b: 'fill', w: n, h: n, grid: [bx, by], cells: gridCells(n, g, s), keys: range(n).map(i => i + 1) };
  },
  futo(r, D) {
    const n = D < 1.2 ? 4 : 5, s = latin(n, Array(n * n).fill(0), 0, 0, null, 1, r).sol, all = range(n * n).flatMap(i => [i % n < n - 1 && [i, i + 1], i < n * n - n && [i, i + n]].filter(Boolean)).map(([a, b]) => s[a] < s[b] ? [a, b] : [b, a]), lt = r.some(all, Math.round(all.length * (.3 + r.f() * .15))), g = [...s];
    for (const i of r.sh(range(n * n))) { const v = g[i]; g[i] = 0; if (latin(n, g, 0, 0, lt).f !== 1) g[i] = v; if (D < 1 && g.filter(Boolean).length < 5) break; } return { b: 'fill', w: n, h: n, gap: 1, lt, cells: gridCells(n, g, s), keys: range(n).map(i => i + 1) };
  },
  pyramid(r, D) {
    const h = at(D, 3, 4, 5, 5), rows = [range(h).map(() => r.i(1, at(D, 5, 9, 12, 20)))]; while (rows[0].length > 1) rows.unshift(range(rows[0].length - 1).map(i => rows[0][i] + rows[0][i + 1]));
    const all = rows.flatMap((R, y) => R.map((v, i) => [y, i])), slv = K => { const k = new Set(K); let c = 1; while (c) { c = 0; for (let y = 0; y < h - 1; y++) for (let i = 0; i <= y; i++) { const t = [`${y},${i}`, `${y + 1},${i}`, `${y + 1},${i + 1}`], m = t.filter(x => !k.has(x)); if (m.length === 1) { k.add(m[0]); c = 1; } } } return k.size === all.length; };
    let K = all.map(a => a.join()); const want = h + (D < 1 ? 1 : 0); for (const x of r.sh(K)) { if (K.length <= want) break; const q = K.filter(y => y !== x); if (slv(q)) K = q; }
    return { b: 'fill', w: h, h, wide: 1, cells: all.map(([y, i]) => ({ x: i + (h - 1 - y) / 2, y, ...(K.includes(`${y},${i}`) ? { v: rows[y][i] } : { a: rows[y][i] }) })), max: 1 };
  },
  sums(r, D) {
    const p = r.sh(range(9)).map(i => i + 1), R = [0, 1, 2].map(y => sum(p.slice(y * 3, y * 3 + 3))), C = [0, 1, 2].map(x => p[x] + p[x + 3] + p[x + 6]);
    const slv = g => { const a = [...g], u = new Set(g.filter(Boolean)); let f = 0; const go = i => { if (f > 1) return; if (i === 9) { f++; return; } const chk = () => (i % 3 < 2 || a[i] + a[i - 1] + a[i - 2] === R[(i / 3) | 0]) && (i < 6 || a[i] + a[i - 3] + a[i - 6] === C[i % 3]); if (g[i]) { if (chk()) go(i + 1); return; } for (let v = 1; v < 10; v++) if (!u.has(v)) { a[i] = v; u.add(v); if (chk()) go(i + 1); u.delete(v); a[i] = 0; } }; go(0); return f; };
    const g = [...p], keep = at(D, 6, 4, 2, 1); for (const i of r.sh(range(9))) { if (g.filter(Boolean).length <= keep) break; const v = g[i]; g[i] = 0; if (slv(g) !== 1) g[i] = v; } return { b: 'fill', w: 4, h: 4, cells: [...range(9).map(i => ({ x: i % 3, y: (i / 3) | 0, ...(g[i] ? { v: g[i] } : { a: p[i] }) })), ...R.map((v, y) => ({ x: 3, y, t: v })), ...C.map((v, x) => ({ x, y: 3, t: v }))], keys: range(9).map(i => i + 1) };
  },
  series(r, D) {
    const a = r.i(1, 12), d = r.i(2, at(D, 5, 9, 12, 15)), e = r.i(1, 5), n = 6, F = [
      [() => range(n).map(i => a + i * d), () => range(n).map(i => a + 60 + d * 5 - i * d), () => { let v = a; return range(n).map(i => i ? v += i % 2 ? d : d + e : v); }],
      [() => { let v = a; return range(n).map(i => i ? v += i * e : v); }, () => { let v = r.i(1, 4); return range(n).map(i => i ? v *= 2 : v); }, () => { let v = a + 20; return range(n).map(i => i ? v += i % 2 ? d + e : -d : v); }, () => { const b = [r.i(1, 5), r.i(2, 7)]; while (b.length < n) b.push(b[b.length - 1] + b[b.length - 2]); return b; }],
      [() => range(n).map(i => (i + 1 + (a % 4)) ** 2 + e), () => { let v = r.i(1, 4); return range(n).map(i => i ? v = v * 2 + (e % 4 + 1) : v); }, () => range(8).map(i => i % 2 ? 50 - (i >> 1) * e : a + (i >> 1) * d), () => { let v = r.i(2, 5); return range(n).map(i => i ? v = i % 2 ? v + e : v * 2 : v); }, () => range(n).map(i => (i + 1) * (i + 2) + (a % 5)), () => { let v = r.i(1, 3); return range(5).map(i => i ? v = v * 3 - (e % 3) : v); }]][Math.floor(D)];
    const s = r.pick(F)(), miss = D < .5 ? [s.length - 1] : D < 2 ? [s.length - 1, ...(r.p(.5) ? [r.i(2, s.length - 3)] : [])] : [s.length - 1, s.length - 2].slice(0, r.i(1, 2)); return s.every(v => v >= 0 && v < 1000) && uniq(s).length === s.length && !twoRules(s, miss) && { b: 'fill', w: s.length, h: 1, wide: 1, ser: 1, cells: s.map((v, x) => ({ x, y: 0, ...(miss.includes(x) ? { a: v } : { v }) })), max: 1 };
  },
  algebra(r, D) {
    const k = at(D, 2, 3, 3, 4), sh = r.some(range(6), k), v = uniq(range(20).map(() => r.i(1, at(D, 9, 12, 15, 20)))).slice(0, k); if (v.length < k) return; const eq = [], S = i => ({ s: sh[i] }), C = r.i(2, 3);
    eq.push([...range(C).flatMap(i => i ? ['+', S(0)] : [S(0)]), '=', v[0] * C]);
    for (let i = 1; i < k; i++) { const j = r.i(0, i - 1), t = r.i(0, D < 1 ? 1 : 3); if (t === 0) eq.push([S(i), '+', S(j), '=', v[i] + v[j]]); else if (t === 1) eq.push([S(i), '+', S(i), '+', S(j), '=', 2 * v[i] + v[j]]); else if (t === 2 && v[i] > v[j]) eq.push([S(i), '−', S(j), '=', v[i] - v[j]]); else eq.push([S(i), '×', 2, '+', S(j), '=', 2 * v[i] + v[j]]); }
    let q, a; if (D < 1) { q = [S(0), '+', S(1), '+', S(1)]; a = v[0] + 2 * v[1]; } else { const [x, y, z] = r.sh(range(k)); if (D < 2 || r.p(.4)) { q = [S(x), '+', S(y), ...(z !== undefined ? ['+', S(z)] : [])]; a = v[x] + v[y] + (z !== undefined ? v[z] : 0); } else { q = [S(x), '+', S(y), '×', S(z)]; a = v[x] + v[y] * v[z]; } }
    return { b: 'fill', deco: { t: 'alg', eq: r.p(D / 4) ? r.sh(eq) : eq, q }, w: 1, cells: [{ x: 0, y: 0, a }], max: 1 };
  },
  route(r, D) {
    const n = at(D, 3, 4, 5, 6), g = range(n * n).map(() => r.i(1, 9)), G = mazeGeo({ t: 'sq', w: n, h: n }), e = n * n - 1; g[0] = r.i(1, 5);
    return tries(200, () => { const p = [0]; while (p[p.length - 1] !== e) { const o = G.nb[p[p.length - 1]].filter(x => !p.includes(x)); if (!o.length) return; p.push(r.pick(o)); } if (p.length < 2 * n || p.length > n * n * .8) return; return { b: 'path', m: { t: 'sq', w: n, h: n }, open: 1, txt: g, num: 1, s: 0, e, goal: sum(p.map(i => g[i])), ans: p }; });
  },
};
// ——— الحروف (نسختان: عربي وإنجليزي) ———
const flat = Object.fromEntries(['ar', 'en'].map(L => [L, Object.entries(WORDS[L]).flatMap(([c, s]) => s.split(' ').map(w => ({ c, w, n: [...w].length })))]));
const used = {};
function word(r, L, tag, lo, hi) { const u = used[tag + L] ||= new Set, o = flat[L].filter(x => x.n >= lo && x.n <= hi && !u.has(x.w)); const x = r.pick(o.length ? o : flat[L].filter(x => x.n >= lo && x.n <= hi)); u.add(x.w); return x; }
const LEN = { ar: D => D < 1 ? [3, 4] : D < 2 ? [4, 5] : [5, 8], en: D => D < 1 ? [3, 4] : D < 2 ? [5, 6] : [6, 11] };
const both = f => (r, D) => { const ar = f(r, D, 'ar'), en = f(r, D, 'en'); return ar && en && { b: ar.b, L: 1, ar, en }; };
export const letters = {
  lcolor: both((r, D, L) => {
    const G = LOOK[L], set = D < 1 ? r.pick(G.slice(0, 6)) : D < 2 ? r.pick(G.slice(6, 11)).slice(0, 5) : r.pick(G.slice(6)), w = at(D, 5, 5, 6, 7), h = at(D, 5, 6, 8, 9), P = r.some([0, 1, 9, 6, 5, 2, 3], Math.min(set.length, at(D, 4, 4, 5, 6))), key = P.map((c, i) => [set[i], c]), a = range(w * h).map(() => r.pick(key));
    return { b: 'paint', g: { t: 'g', w, h }, txt: a.map(k => k[0]), lkey: key, ans: a.map(k => k[1]), pal: P };
  }),
  lodd: both((r, D, L) => {
    const A = { ar: [['ح', 'خ'], ['ب', 'ت'], ['ع', 'غ'], ['س', 'ش'], ['ت', 'ث'], ['ف', 'ق'], ['ر', 'ز'], ['ص', 'ض'], ['ط', 'ظ'], ['د', 'ذ'], ['ج', 'ح'], ['ن', 'ت'], ['ة', 'ه']], en: [['b', 'd'], ['p', 'q'], ['O', 'Q'], ['m', 'n'], ['E', 'F'], ['C', 'G'], ['u', 'v'], ['M', 'N'], ['V', 'Y'], ['i', 'j'], ['P', 'R'], ['h', 'n']] }, [x, y] = r.sh(r.pick(A[L])), w = at(D, 5, 7, 8, 9), h = at(D, 5, 7, 9, 11), k = at(D, 3, 5, 7, 9), o = new Set(r.some(range(w * h), k)); return { b: 'cells', w, h, s: 2, txt: range(w * h).map(i => o.has(i) ? y : x), find: y, cn: k, ans: range(w * h).map(i => +o.has(i)) };
  }),
  lsearch: both((r, D, L) => {
    const n = at(D, 6, 7, 8, 9), k = at(D, 4, 6, 8, 10), dirs = D < 1 ? [[L === 'ar' ? -1 : 1, 0], [0, 1]] : D < 2 ? [[L === 'ar' ? -1 : 1, 0], [0, 1], [1, 1], [-1, 1]] : DIR8;
    return tries(300, () => { const l = []; const cs = D < 1.5 && r.p(.7) ? r.some(Object.keys(WORDS[L]), 2) : null; const pool = flat[L].filter(x => x.n >= 3 && x.n <= n - 1 && (!cs || cs.includes(x.c))).map(x => x.w); for (const w of r.sh(pool)) { if (l.length === k) break; if (!l.some(q => q.includes(w) || w.includes(q))) l.push(w); } if (l.length < k) return; const p = place(r, n, n, l, dirs, ALPHA[L]); return p && { b: 'words', w: n, h: n, g: p.g, list: l, ans: p.p }; });
  }),
  lanag: both((r, D, L) => { const x = word(r, L, 'an', ...LEN[L](D)), c = [...x.w]; return { b: 'anag', cat: x.c, tiles: tries(99, () => { const s = r.sh(c); return s.join('') !== x.w && s; }), ans: c }; }),
  lcode: both((r, D, L) => {
    const x = word(r, L, 'co', ...LEN[L](D)), c = [...x.w], us = uniq(c), ex = r.some(ALPHA[L].filter(a => !us.includes(a)), at(D, 3, 5, 6, 8)), all = r.sh([...us, ...ex]), sy = r.some(range(20), all.length); return { b: 'fill', deco: { t: 'code', key: all.map((a, i) => [sy[i], a]), msg: c.map(a => sy[all.indexOf(a)]) }, w: c.length, rtl: L === 'ar', cells: c.map((a, i) => ({ x: i, y: 0, a })), keys: [...all].sort((p, q) => p.localeCompare(q, 'ar')) };
  }),
  labc: both((r, D, L) => {
    const n = at(D, 4, 5, 6, 7), A = ALPHA[L], len = Math.min(at(D, 8, 13, 20, 28), A.length), st = r.i(0, A.length - len), seq = A.slice(st, st + len);
    return tries(200, () => { const h = ham(r, n, n, n * n * 9), k = r.i(0, h.length - len), p = h.slice(k, k + len), g = range(n * n).map(i => p.includes(i) ? seq[p.indexOf(i)] : r.pick(A)); if (g.filter(c => c === seq[0]).length > 1) return; return { b: 'path', m: { t: 'sq', w: n, h: n }, open: 1, txt: g, s: p[0], seq, ans: p }; });
  }),
  lmiss: both((r, D, L) => {
    return tries(60, () => { const x = word(r, L, 'mi', LEN[L](D)[0], LEN[L](D)[1]), c = [...x.w], k = at(D, 1, 1, 2, 3), h = r.some(range(c.length), Math.min(k, c.length - 2)); if (flat[L].filter(o => o.c === x.c && o.n === x.n && [...o.w].every((q, i) => h.includes(i) || q === c[i])).length > 1) return; const need = uniq(h.map(i => c[i])); return { b: 'fill', deco: { t: 'cat', cat: x.c }, w: c.length, rtl: L === 'ar', cells: c.map((a, i) => ({ x: i, y: 0, ...(h.includes(i) ? { a } : { v: a }) })), keys: [...need, ...r.some(ALPHA[L].filter(a => !need.includes(a) && !(x.w === 'WAVE' && a === 'C')), at(D, 4, 6, 8, 10))].sort((p, q) => p.localeCompare(q, 'ar')) }; });
  }),
};
// ——— المتاهات ———
function carve(r, G, bias = .7) { const E = new Set, k = (a, b) => a < b ? a + '-' + b : b + '-' + a, st = [r.i(0, G.c.length - 1)], s = new Set(st); while (st.length) { const j = r.p(bias) ? st.length - 1 : r.i(0, st.length - 1), i = st[j], o = G.nb[i].filter(x => !s.has(x)); if (!o.length) { st.splice(j, 1); continue; } const n = r.pick(o); s.add(n); E.add(k(i, n)); st.push(n); } return E; }
export const key2 = (a, b) => a < b ? a + '-' + b : b + '-' + a;
export function bfs(G, E, s, e) { const pr = new Map([[s, -1]]), q = [s]; for (const i of q) { if (i === e) break; for (const j of G.nb[i]) if (!pr.has(j) && E.has(key2(i, j))) { pr.set(j, i); q.push(j); } } if (e === undefined) return q; if (!pr.has(e)) return null; const p = [e]; while (pr.get(p[0]) >= 0) p.unshift(pr.get(p[0])); return p; }
const mz = (r, m, D) => { const G = mazeGeo(m), E = carve(r, G, .6 + r.f() * .35), a = m.t === 'pl' ? 0 : r.pick([0, m.w - 1]), far = bfs(G, E, a), e = m.t === 'pl' ? [...far].reverse().find(i => i >= G.st[m.r]) : G.c.length - 1 - a, s = m.t === 'pl' ? e : a, t = m.t === 'pl' ? 0 : e; return { b: 'path', m, E: [...E], s, e: t, ans: bfs(G, E, s, t) }; };
export const mazes = {
  mrect(r, D) { const w = at(D, 6, 9, 13, 17); return tries(40, () => { const p = mz(r, { t: 'sq', w, h: Math.round(w * 1.1) }, D); return p.ans.length > w * 2.4 && p; }); },
  mcirc(r, D) { return mz(r, { t: 'pl', r: at(D, 3, 5, 7, 8) }, D); },
  mhex(r, D) { const w = at(D, 5, 7, 10, 13); return tries(40, () => { const p = mz(r, { t: 'hx', w, h: Math.round(w * 1.1) }, D); return p.ans.length > w * 1.8 && p; }); },
  mstars(r, D) {
    const w = at(D, 5, 6, 8, 10), m = { t: 'sq', w, h: w }, G = mazeGeo(m), k = at(D, 2, 3, 5, 6);
    return tries(300, () => { const E = carve(r, G, .8); for (let i = 0; i < w * w; i++) for (const j of G.nb[i]) if (j > i && r.p(.16)) E.add(key2(i, j)); const e = w * w - 1, p = [0]; while (p[p.length - 1] !== e) { const o = G.nb[p[p.length - 1]].filter(x => !p.includes(x) && E.has(key2(p[p.length - 1], x))); if (!o.length) return; p.push(r.pick(o)); } const sh = bfs(G, E, 0, e); if (p.length < sh.length * 1.25 || p.length < 2.5 * w) return; const off = p.filter(i => !sh.includes(i)), st = r.some(off, k); if (st.length < k) return; return { b: 'path', m, E: [...E], s: 0, e, must: st, ans: p }; });
  },
  mzip(r, D) {
    const n = at(D, 4, 5, 6, 7), k = at(D, 5, 6, 8, 9), p = ham(r, n, n, n * n * 14), mid = r.some(range(n * n - 2).map(i => i + 1), k - 2).sort((a, b) => a - b), at2 = [0, ...mid, n * n - 1], nm = {}; at2.forEach((q, i) => nm[p[q]] = i + 1); return { b: 'path', m: { t: 'sq', w: n, h: n }, open: 1, nums: nm, all: 1, s: p[0], e: p[n * n - 1], ans: p };
  },
  mrobot(r, D) {
    const n = at(D, 5, 6, 7, 8), k = at(D, 4, 7, 10, 13), rel = D > 1.2; return tries(300, () => { let x = r.i(0, n - 1), y = r.i(0, n - 1), d = r.i(0, 3); const s = [x, y, d], c = [], DR = [[0, -1], [1, 0], [0, 1], [-1, 0]]; let last = '';
      while (c.length < k) { if (rel) { const t = c.length % 2 === 1 ? r.pick(['L', 'R']) : 'F'; if (t === 'F') { const o = r.i(1, 3); if (x + DR[d][0] * o < 0 || y + DR[d][1] * o < 0 || x + DR[d][0] * o >= n || y + DR[d][1] * o >= n) return; x += DR[d][0] * o; y += DR[d][1] * o; c.push('F' + o); } else { d = (d + (t === 'R' ? 1 : 3)) % 4; c.push(t); } } else { const q = r.i(0, 3); if (last !== '' && (q + 2) % 4 === last) continue; const nx = x + DR[q][0], ny = y + DR[q][1]; if (nx < 0 || ny < 0 || nx >= n || ny >= n) return; x = nx; y = ny; last = q; c.push('U,R,D,L'.replaceAll(',', '')[q] + '1'); } }
      if (rel && !/F/.test(c[c.length - 1])) c.pop(); if (Math.abs(x - s[0]) + Math.abs(y - s[1]) < 2) return; return { b: 'cells', w: n, h: n, s: 2, one: 1, bot: s, rel: +rel, cmd: c.map(v => rel ? v : 'A' + 'URDL'.indexOf(v[0])), ans: range(n * n).map(i => +(i === y * n + x)) }; });
  },
  mice(r, D) {
    const n = at(D, 6, 7, 9, 10), lo = at(D, 3, 5, 8, 10); return tries(5000, i => { const l = Math.max(3, lo - ((i / 1500) | 0)), w = new Set(r.some(range(n * n), Math.round(n * n * (.13 + r.f() * .1)))), s = r.i(0, n * n - 1); if (w.has(s)) return; const pr = new Map([[s, null]]), q = [s]; for (const c of q) for (let d = 0; d < 4; d++) { const e = slide(n, w, c, d); if (!pr.has(e)) { pr.set(e, [c, d]); q.push(e); } } const e = q[q.length - 1], m = []; let c = e; while (pr.get(c)) { m.unshift(pr.get(c)[1]); c = pr.get(c)[0]; } return m.length >= l && { b: 'slide', n, rock: [...w].sort((a, b) => a - b), s, e, ans: m }; });
  },
};
export function slide(n, w, c, d) { const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][d]; let x = c % n, y = (c / n) | 0; for (; ;) { const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= n || b >= n || w.has(b * n + a)) return y * n + x; x = a; y = b; } }
// ——— الذاكرة ———
export const memory = {
  mcells(r, D) { const n = at(D, 3, 4, 5, 6), k = at(D, 3, 5, 8, 11), a = r.p(.5) ? blob(r, n, n, k) : (() => { const s = new Set(r.some(range(n * n), k)); return range(n * n).map(i => +s.has(i)); })(); return { b: 'cells', w: n, h: n, s: 2, m: a, ans: a, mem: at(D, 3, 4, 4, 5) }; },
  mdots(r, D) { const s = D > .5 && r.p(.25) ? { t: '8' } : { t: 'g', w: D < 2 ? 3 : 4, h: D < 1.3 ? 3 : 4 }, m = walk(r, s, at(D, 3, 5, 7, 9), D < 1 ? 1 : 2, .05); return { b: 'dots', s, m, ans: m, mem: at(D, 4, 5, 6, 7) }; },
  mcolor(r, D) { const w = at(D, 2, 3, 4, 4), h = at(D, 2, 3, 3, 4), P = r.some([0, 1, 9, 6, 4, 5, 7], at(D, 3, 4, 4, 5)), a = range(w * h).map(() => r.pick(P)); return uniq(a).length > 1 && { b: 'paint', g: { t: 'g', w, h }, m: a, ans: a, pal: P, mem: at(D, 4, 6, 8, 11) }; },
  mseq(r, D) { return sq(r, D, 0); }, mrev(r, D) { return sq(r, D, 1); },
  mpairs(r, D) { const k = at(D, 3, 6, 8, 10), g = r.some(range(24), k); return { b: 'pairs', w: k === 3 ? 3 : k <= 6 ? 4 : k <= 8 ? 4 : 5, ans: r.sh([...g, ...g]) }; },
  mchange(r, D) { const w = at(D, 3, 4, 4, 5), h = at(D, 2, 3, 4, 5), n = w * h, g = r.some(range(24), Math.min(24, n)); while (g.length < n) g.push(r.i(0, 23)); const c = g.map(() => r.i(0, 7)), k = D < 1.4 ? 1 : D < 2.4 ? 2 : 3, ch = r.some(range(n), k), g2 = [...g], c2 = [...c]; ch.forEach(i => { if (r.p(.5)) c2[i] = (c[i] + r.i(1, 7)) % 8; else g2[i] = tries(99, () => { const x = r.i(0, 23); return x !== g[i] && !g.includes(x) && { x }; })?.x ?? (g[i] + 1) % 24; }); return { b: 'cells', w, h, s: 2, cn: k, ic: g.map((v, i) => [v, c[i]]), ic2: g2.map((v, i) => [v, c2[i]]), ans: range(n).map(i => +ch.includes(i)), mem: at(D, 5, 7, 9, 11) }; },
};
function sq(r, D, rev) { const n = D < 1 ? 3 : D < 2 ? 4 : 5, k = at(D, 3, 5, 7, 9), s = []; while (s.length < k) { const c = r.i(0, n * n - 1); if (!s.includes(c)) s.push(c); } return { b: 'seq', n, s, ...(rev && { rev: 1 }), ans: rev ? [...s].reverse() : s }; }
