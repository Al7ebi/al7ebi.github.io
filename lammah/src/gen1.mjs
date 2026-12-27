// التلوين، النقط، الخطوط
import { regions, points, guides, split, segKey, tfPt, cross, pipeRot, PIPE, mazeGeo } from '../geom.js';
import { range, at, uniq, tries, sum } from './util.mjs';
const PALS = [[0, 1, 2, 3, 4, 5, 6, 7], [3, 0, 1, 2, 4, 6, 5], [1, 5, 9, 3, 0, 4], [4, 6, 2, 7, 0, 1], [0, 9, 1, 6, 4, 2]];
const pal = (r, n) => r.some(r.pick(PALS), n).sort((a, b) => a - b);
export function geo(r, D) {
  const k = r.f();
  if (k < .16) return { t: 'r', r: at(D, 1, 2, 3, 3), s: r.pick(D < 1 ? [6, 8] : [8, 10, 12]), w: +r.p(.4), o: 1 };
  if (k < .28) return { t: 's', n: r.pick(D < 1 ? [5, 6] : [6, 7, 8, 9]), q: r.i(18, 27) };
  if (k < .38) return { t: 'h', r: D < .8 ? 1 : D < 2.2 ? 2 : 3 };
  const h = D < .7 ? 1 : 2, simple = [1, 3, 4, 5, 6, 7, 8], rich = [1, 1, 2, 3, 4, 4, 5, 6, 7, 8, 9];
  return { t: 'q', h, s: r.p(.6) ? 'm' : 'r', c: range(h * h).map(() => [r.pick(h === 1 ? [2, 4, 8, 9, 3, 5] : D < 1.5 ? [0, ...simple] : rich), r.i(0, 3), r.i(0, 1)]) };
}
function paintCols(r, g, n, P, orb, fill) { // تلوين جميل: جزء متناظر وجزء حر
  let per = n, a;
  if (g.t === 'q') per = n / 4; else if (g.t === 'r') per = 0; else if (g.t === 's') per = 3;
  if (per && per < n) { const o = range(per).map(() => r.p(fill) ? r.pick(P) : -1); a = range(n).map(i => r.p(orb) ? o[i % per] : r.p(fill) ? r.pick(P) : -1); }
  else if (g.t === 'r') { const o = range(g.r * 2 + 2).map(() => r.p(fill) ? r.pick(P) : -1); a = range(n).map(i => i < g.o ? r.pick(P) : r.p(orb) ? o[(((i - g.o) / g.s) | 0) * 2 + (i - g.o) % 2] : r.p(fill) ? r.pick(P) : -1); }
  else a = range(n).map(() => r.p(fill) ? r.pick(P) : -1);
  return a;
}
const okPaint = a => a.filter(v => v >= 0).length >= Math.max(3, a.length * .3) && uniq(a.filter(v => v >= 0)).length > 1;
function basePaint(r, D, orb) {
  return tries(200, () => { const g = geo(r, D), n = regions(g).r.length; if (n < at(D, 6, 10, 18, 26) || n > at(D, 14, 28, 44, 60)) return; const P = pal(r, at(D, 3, 4, 5, 6)), a = paintCols(r, g, n, P, orb, .62); return okPaint(a) && { g, a, P: uniq(a.filter(v => v >= 0)).sort((x, y) => x - y) }; });
}
export const paint = {
  pcopy(r, D) { const b = basePaint(r, D, .7); return { b: 'paint', g: b.g, m: b.a, ans: b.a, pal: b.P }; },
  pmir(r, D) { const b = basePaint(r, D, .25); return { b: 'paint', g: b.g, m: b.a, ans: b.a, pal: b.P, tf: D > 1.3 && r.p(.4) ? 'my' : 'mx' }; },
  pturn(r, D) { const b = basePaint(r, D, .3); return { b: 'paint', g: b.g, m: b.a, ans: b.a, pal: b.P, tf: D < 1 ? 'r90' : r.pick(['r90', 'r180', 'r270']) }; },
  pkey(r, D) {
    const b = basePaint(r, D, .6), P = b.P, all = r.sh([0, 1, 2, 3, 4, 5, 6, 7]);
    const to = D < 1 ? all.filter(c => !P.includes(c)).slice(0, P.length) : tries(99, () => { const s = r.sh(P); return s.every((c, i) => c !== P[i]) && s; });
    if (to.length < P.length) return null;
    return { b: 'paint', g: b.g, m: b.a, key: P.map((c, i) => [c, to[i]]), ans: b.a.map(v => v < 0 ? -1 : to[P.indexOf(v)]), pal: [...to].sort((x, y) => x - y) };
  },
  phalf(r, D) {
    return tries(200, () => {
      const g = geo(r, D); if (g.t !== 'q') return; g.s = D < 2 ? 'm' : r.pick(['m', 'r']); const n = regions(g).r.length, k = n / 4; if (n < at(D, 8, 16, 24, 28)) return;
      const P = pal(r, at(D, 3, 4, 5, 6));
      let col, fix; const full = D < 1 || (g.s === 'm' && r.p(.4));
      if (full) { const h = range(2 * k).map(() => r.p(.7) ? r.pick(P) : -1); const id = i => { const q = (i / k) | 0, j = i % k; return j + (q > 1 ? k : 0); }; col = range(n).map(i => h[id(i)]); fix = range(n).map(i => ((i / k) | 0) % 2 === 0 ? col[i] : -1); }
      else { const h = range(k).map(() => r.p(.75) ? r.pick(P) : -1); col = range(n).map(i => h[i % k]); fix = col.map((c, i) => i < k ? c : -1); }
      if (!okPaint(col) || fix.filter(v => v >= 0).length < 2) return;
      return { b: 'paint', g, ans: col, fix, lock: range(n).filter(i => full ? ((i / k) | 0) % 2 === 0 : i < k), ax: full ? 'v' : g.s === 'm' ? '+' : 'o', pal: uniq(col.filter(v => v >= 0)).sort((a, b) => a - b) };
    });
  },
  pmap(r, D) {
    return tries(300, () => {
      const n = at(D, 4, 6, 8, 9), k = at(D, 6, 10, 15, 20), c = Array(n * n).fill(-1), fr = r.some(range(n * n), k); fr.forEach((x, i) => c[x] = i);
      const nb = i => [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i < n * n - n ? i + n : -1].filter(v => v >= 0);
      let left = n * n - k; while (left) { const i = r.i(0, n * n - 1); if (c[i] < 0) { const o = nb(i).filter(j => c[j] >= 0); if (o.length) { c[i] = c[r.pick(o)]; left--; } } }
      // الجيران بالخط وبالزاوية
      const nb8 = i => range(n * n).filter(j => j !== i && Math.abs(i % n - j % n) < 2 && Math.abs(((i / n) | 0) - ((j / n) | 0)) < 2), adj = range(k).map(() => new Set); c.forEach((v, i) => nb8(i).forEach(j => c[j] !== v && adj[v].add(c[j])));
      const sol = m => { const a = Array(k).fill(-1), P = pal(r, m); let cnt = 0; const go = d => { if (++cnt > 2e4) return false; if (d === k) return true; let bi = -1, bs = -1; for (let i = 0; i < k; i++) if (a[i] < 0) { const s = new Set([...adj[i]].map(j => a[j]).filter(v => v >= 0)).size * 100 + adj[i].size; if (s > bs) bs = s, bi = i; } for (const p of r.sh(P)) if (![...adj[bi]].some(j => a[j] === p)) { a[bi] = p; if (go(d + 1)) return true; a[bi] = -1; } return false; }; return go(0) && { a, P }; };
      const s = sol(3) || sol(4) || (D > 1 && sol(5)); if (!s) return; const lock = r.some(range(k), at(D, 1, 2, 4, 5)), fix = s.a.map((v, i) => lock.includes(i) ? v : -1);
      return { b: 'paint', g: { t: 'm', n, c }, ans: s.a, fix, lock, rule: 'map', adj: adj.map(x => [...x]), pal: s.P };
    });
  },
  pmix(r, D) {
    const M = { '0,1': 4, '0,9': 2, '1,9': 6 };
    return tries(200, () => {
      const g = geo(r, D), n = regions(g).r.length; if (n < at(D, 6, 10, 16, 22) || n > at(D, 14, 28, 40, 54)) return;
      const f = () => paintCols(r, g, n, [0, 1, 9], .6, .6), A = f(), B = f(), ans = A.map((x, i) => { const y = B[i]; return x < 0 ? y : y < 0 || x === y ? x : M[[x, y].sort((p, q) => p - q).join()]; });
      if (!okPaint(A) || !okPaint(B) || !ans.some(v => [2, 4, 6].includes(v))) return; return { b: 'paint', g, m: A, m2: B, ans, mix: 1, pal: [0, 1, 9, 2, 6, 4] };
    });
  },
};
// ——— النقط ———
export function dset(r, D) { const k = r.f(); if (D > .4 && k < .13) return { t: '8' }; if (D > .7 && k < .24) return { t: '6', r: D < 2 ? 1 : 2 }; if (D > .5 && k < .38) return { t: 'o', n: D < 1.6 ? 4 : 5 }; return D < 1.1 ? { t: 'g', w: 3, h: 3 } : D < 2.1 ? { t: 'g', w: 4, h: 4 } : { t: 'g', w: 5, h: 5 }; }
export function walk(r, s, n, mx, breakP = .15) {
  const p = points(s), G = guides(s), o = new Set; let c = r.i(0, p.length - 1), g = 0;
  while (o.size < n && g++ < 600) {
    let nx = G ? G.filter(e => e.includes(c)).map(e => e[0] === c ? e[1] : e[0]) : range(p.length).filter(j => { const dx = Math.abs(p[j][0] - p[c][0]), dy = Math.abs(p[j][1] - p[c][1]); if (j === c) return false; if (s.t === 'o') { const m = s.n - 1; return !((dx === 0 && (p[j][0] === 0 || p[j][0] === m)) || (dy === 0 && (p[j][1] === 0 || p[j][1] === m))); } return Math.max(dx, dy) <= mx; });
    nx = nx.filter(j => split(p, c, j).every(e => !o.has(e))); if (!nx.length || r.p(breakP)) { c = r.i(0, p.length - 1); continue; }
    const j = r.pick(nx); split(p, c, j).forEach(e => o.add(e)); c = j;
  }
  return [...o].sort();
}
const tfSeg = (s, segs, tf) => { const m = tfPt(s, tf); return segs.map(e => { const [a, b] = e.split('-'); return segKey(m[a], m[b]); }).sort(); };
const cnt = D => at(D, 3, 5, 8, 11), mxl = D => D < .5 ? 1 : 2;
const canon = (s, e) => ['id', 'mx', 'my', 'r90', 'r180', 'r270'].map(t => tfSeg(s, e, t).join()).sort()[0];
export const dots = {
  dcopy(r, D) { const s = dset(r, D), m = walk(r, s, cnt(D) + 1, mxl(D)); return { b: 'dots', s, m, ans: m, sig: canon(s, m) }; },
  dmir(r, D) { const s = dset(r, D), m = walk(r, s, cnt(D), mxl(D)), tf = D > 1.4 && r.p(.4) ? 'my' : 'mx', ans = tfSeg(s, m, tf); return ans.join() !== m.join() && { b: 'dots', s, m, tf, ans, sig: canon(s, m) }; },
  dturn(r, D) { const s = tries(99, () => { const x = dset(r, D); return x.t !== '6' && x; }), m = walk(r, s, cnt(D) - (D > .5), mxl(D)), tf = D < 1.2 ? 'r90' : r.pick(['r90', 'r180', 'r270']), ans = tfSeg(s, m, tf); return ans.join() !== m.join() && { b: 'dots', s, m, tf, ans, sig: canon(s, m) }; },
  dadd(r, D) { const s = dset(r, D), k = cnt(D) - 1, m = walk(r, s, k, mxl(D)), n = walk(r, s, k, mxl(D)).filter(e => !m.includes(e)); return n.length > 1 && { b: 'dots', s, m, m2: n, op: '+', ans: [...m, ...n].sort() }; },
  dsub(r, D) { const s = dset(r, D), m = walk(r, s, cnt(D) + 3, mxl(D)), n = r.some(m, Math.floor(m.length * (.3 + r.f() * .3))); return n.length > 1 && m.length - n.length > 1 && { b: 'dots', s, m, m2: n.sort(), op: '−', ans: m.filter(e => !n.includes(e)) }; },
  dxor(r, D) { const s = dset(r, D), c = walk(r, s, at(D, 2, 3, 4, 5), mxl(D)), f = () => uniq([...c, ...walk(r, s, at(D, 2, 3, 5, 7), mxl(D))]).sort(), m = f(), n = f(), ans = [...m.filter(e => !n.includes(e)), ...n.filter(e => !m.includes(e))].sort(); return ans.length > 2 && { b: 'dots', s, m, m2: n, op: '⊕', ans }; },
  dtrail(r, D) {
    const w = D < 1 ? 3 : 4, h = at(D, 5, 7, 9, 11), s = { t: 'g', w, h }, p = points(s), id = (x, y) => y * w + x; let e = [], x = r.i(0, w - 1), y = 0, used = new Set([id(x, 0)]);
    for (let g = 0; g < 200 && y < h - 1; g++) { const nx = r.i(0, w - 1), ny = Math.min(h - 1, Math.max(0, y + r.pick(D < .6 ? [0, 1] : [0, 1, 1, 2, -1]))); if (used.has(id(nx, ny)) || (nx === x && ny === y) || Math.abs(nx - x) > 3) continue; const a = id(x, y), b = id(nx, ny), q = split(p, a, b); if (q.length > 1 || e.some(k => k[0] !== a && k[1] !== a && cross(p[k[0]], p[k[1]], p[a], p[b]))) continue; e.push([a, b]); used.add(b); x = nx; y = ny; }
    if (y < h - 1) return; const m = e.map(k => segKey(...k)).sort(), tf = D > 1 && r.p(.5) ? 'mx' : null; return { b: 'dots', s, m, ...(tf && { tf }), ans: tf ? tfSeg(s, m, tf) : m };
  },
  dhalf(r, D) {
    const n = D < 1 ? 5 : D < 2 ? 5 : 7, h = at(D, 3, 4, 5, 6), s = { t: 'g', w: n, h }, L = { t: 'g', w: (n + 1) / 2, h }, k = walk(r, L, at(D, 4, 6, 9, 12), mxl(D)), q = i => { i = +i; return ((i / L.w) | 0) * n + i % L.w; };
    const fix = k.map(e => segKey(...e.split('-').map(q))).sort(), ans = uniq([...fix, ...tfSeg(s, fix, 'mx')]).sort(); return ans.length - fix.length > 2 && { b: 'dots', s, fix, ans, ax: 'v' };
  },
  dbig(r, D) {
    const n = D < 1.5 ? 3 : 4, s = { t: 'g', w: n, h: n }, S = { t: 'g', w: 2 * n - 1, h: 2 * n - 1 }, m = walk(r, s, at(D, 3, 5, 6, 8), mxl(D)), p = points(S), ans = uniq(m.flatMap(e => { const [a, b] = e.split('-').map(i => ((i / n) | 0) * 2 * S.w + (i % n) * 2); return split(p, a, b); })).sort();
    return { b: 'dots', s: S, ms: s, m, ans };
  },
  ccopy(r, D) { return cel(r, D, 'copy'); }, cinv(r, D) { return cel(r, D, 'inv'); }, cmir(r, D) { return cel(r, D, 'mir'); }, cadd(r, D) { return cel(r, D, 'add'); },
};
export function blob(r, w, h, k) { // شكل فيه ترابط مو عشوائي بحت
  const o = new Set; let c = r.i(0, w * h - 1), g = 0; while (o.size < k && g++ < 999) { o.add(c); const x = c % w, y = (c / w) | 0, nx = x + r.i(-1, 1), ny = y + r.i(-1, 1); if (nx >= 0 && ny >= 0 && nx < w && ny < h) c = ny * w + nx; if (r.p(.08)) c = r.i(0, w * h - 1); }
  return range(w * h).map(i => +o.has(i));
}
function cel(r, D, kind) {
  const n = at(D, 4, 5, 6, 8), two = D > .8 ? 2 : 1, k = Math.round(n * n * (.3 + r.f() * .15)), a = blob(r, n, n, k).map(v => v ? (two > 1 && r.p(.45) ? 2 : 1) : 0), o = { b: 'cells', w: n, h: n, dot: 1, s: two + 1, m: a };
  if (kind === 'copy') return { ...o, ans: a };
  if (kind === 'inv') return { ...o, s: 2, m: a.map(v => +!!v), ans: a.map(v => +!v) };
  if (kind === 'mir') { const ans = a.map((_, i) => a[((i / n) | 0) * n + n - 1 - i % n]); return ans.join() !== a.join() && { ...o, tf: 'mx', ans }; }
  const b = blob(r, n, n, k).map((v, i) => a[i] ? 0 : v ? (two > 1 && r.p(.45) ? 2 : 1) : 0); return b.some(Boolean) && { ...o, m2: b, op: '+', ans: a.map((v, i) => v || b[i]) };
}
// ——— الخطوط ———
function ham(r, w, h, it) { // مسار يغطي كل الخلايا
  const p = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) p.push([y & 1 ? w - 1 - x : x, y]);
  let q = p; for (let i = 0; i < it; i++) { if (r.p(.5)) q.reverse(); const [x, y] = q[0], [dx, dy] = r.pick(PIPE), k = q.findIndex(a => a[0] === x + dx && a[1] === y + dy); if (k > 1) q = [...q.slice(0, k).reverse(), ...q.slice(k)]; }
  return q.map(([x, y]) => y * w + x);
}
export { ham };
export const lines = {
  flow(r, D) {
    const n = at(D, 5, 6, 7, 8), k = at(D, 4, 5, 6, 7);
    return tries(400, () => {
      const p = ham(r, n, n, n * n * 12), cut = r.some(range(p.length - 1).map(i => i + 1), k - 1).sort((a, b) => a - b), seg = []; let s = 0; for (const c of [...cut, p.length]) { seg.push(p.slice(s, c)); s = c; }
      if (seg.some(a => a.length < 3 || a.length > n * n * .42)) return;
      const adj = (a, b) => Math.abs(a % n - b % n) + Math.abs(((a / n) | 0) - ((b / n) | 0)) === 1; if (seg.filter(a => adj(a[0], a[a.length - 1])).length) return;
      return { b: 'flow', n, ends: seg.map(a => [a[0], a[a.length - 1]]), ans: seg };
    });
  },
  stroke(r, D) {
    const s = r.p(.3) ? { t: '8' } : r.p(.3) ? { t: '6', r: 1 } : D < 1 ? { t: 'g', w: 3, h: 3 } : D < 2 ? { t: 'g', w: 4, h: 3 } : { t: 'g', w: 4, h: 4 }, p = points(s), G = guides(s) || range(p.length).flatMap(i => range(p.length).filter(j => j > i && Math.max(Math.abs(p[i][0] - p[j][0]), Math.abs(p[i][1] - p[j][1])) === 1).map(j => [i, j])), want = at(D, 6, 10, 15, 20);
    return tries(200, () => { let c = r.i(0, p.length - 1), w = [c], u = new Set; while (u.size < want) { const o = G.filter(e => e.includes(c) && !u.has(segKey(...e)) && !G.some(f => u.has(segKey(...f)) && cross(p[f[0]], p[f[1]], p[e[0]], p[e[1]]) && r.p(.7))); if (!o.length) break; const e = r.pick(o); u.add(segKey(...e)); c = e[0] === c ? e[1] : e[0]; w.push(c); } return u.size >= want - 1 && { b: 'stroke', s, e: [...u].sort(), ...(D < 1 && { st: w[0] }), ans: w }; });
  },
  slither(r, D) {
    const n = at(D, 4, 5, 6, 6);
    return tries(300, () => {
      const N = n * n, a = Array(N).fill(0), X = (i, d) => { const x = i % n + PIPE[d][0], y = ((i / n) | 0) + PIPE[d][1]; return x < 0 || y < 0 || x >= n || y >= n ? -1 : y * n + x; };
      a[r.i(0, N - 1)] = 1; let k = 1, g = 0; const want = Math.round(N * (.45 + r.f() * .15));
      while (k < want && g++ < 900) { const i = r.i(0, N - 1); if (a[i] || !range(4).some(d => X(i, d) >= 0 && a[X(i, d)])) continue; a[i] = 1; if (good(a, n)) k++; else a[i] = 0; } if (k < want * .85) return;
      const clue = a.map((v, i) => sum(range(4).map(d => +((X(i, d) < 0 ? 0 : a[X(i, d)]) !== v)))); let c = [...clue]; if (slSolve(c, n) !== 1) return;
      const keep = Math.round(N * [.72, .6, .5][Math.floor(D)]); for (const i of r.sh(range(N))) { if (c.filter(v => v >= 0).length <= keep) break; const v = c[i]; c[i] = -1; if (slSolve(c, n) !== 1) c[i] = v; }
      const W = n + 1, ans = []; for (let y = 0; y < n; y++) for (let x = 0; x <= n; x++) if ((x ? a[y * n + x - 1] : 0) !== (x < n ? a[y * n + x] : 0)) ans.push(segKey(y * W + x, (y + 1) * W + x)); for (let y = 0; y <= n; y++) for (let x = 0; x < n; x++) if ((y ? a[(y - 1) * n + x] : 0) !== (y < n ? a[y * n + x] : 0)) ans.push(segKey(y * W + x, y * W + x + 1));
      return { b: 'dots', s: { t: 'g', w: W, h: W }, adj: 1, clue: c, ans: ans.sort() };
    });
  },
  pipes(r, D) {
    const n = at(D, 4, 5, 6, 7), N = n * n, v = Array(N).fill(0), seen = new Set, src = ((n / 2) | 0) * n + ((n / 2) | 0), st = [src]; seen.add(src);
    while (seen.size < N) { const i = r.p(.6) ? st[st.length - 1] : r.pick(st), o = range(4).filter(d => { const x = i % n + PIPE[d][0], y = ((i / n) | 0) + PIPE[d][1]; return x >= 0 && y >= 0 && x < n && y < n && !seen.has(y * n + x); }); if (!o.length || (v[i].toString(2).match(/1/g) || []).length > 2) { const q = st.filter(j => { const c = (v[j].toString(2).match(/1/g) || []).length; return c < 4 && range(4).some(d => { const x = j % n + PIPE[d][0], y = ((j / n) | 0) + PIPE[d][1]; return x >= 0 && y >= 0 && x < n && y < n && !seen.has(y * n + x); }); }); if (!o.length || i !== st[st.length - 1]) { if (!q.length) return; } if (!o.length) { const j = st.indexOf(i); st.splice(j, 1); continue; } } const d = r.pick(o), j = i + PIPE[d][1] * n + PIPE[d][0]; v[i] |= 1 << d; v[j] |= 1 << ((d + 2) % 4); seen.add(j); st.push(j); }
    const k = v.map(x => { const o = [0, 1, 2, 3].filter(q => pipeRot(x, q) !== x); return o.length && r.p(.85) ? r.pick(o) : 0; }); return { b: 'pipes', n, src, v: v.map((x, i) => pipeRot(x, k[i])), ans: k.map((x, i) => tries(4, q => pipeRot(pipeRot(v[i], x), q) === v[i] && { q }).q) };
  },
  threads(r, D) {
    const n = at(D, 3, 4, 5, 7), rows = at(D, 2, 3, 3, 4), lv = [range(n)]; for (let i = 0; i < rows; i++) lv.push(tries(99, () => { const s = r.sh(range(n)); return n < 4 || s.filter((v, j) => v === lv[lv.length - 1][j]).length < 2 ? s : null; }) || r.sh(range(n)));
    const end = lv[lv.length - 1]; if (end.every((v, i) => v === i)) return; const names = r.sh(range(9)).slice(0, n).map(v => v + 1);
    return { b: 'fill', deco: { t: 'thr', n, lv, names, col: D < 1 ? 1 : 0 }, w: n, cells: range(n).map(i => ({ x: i, y: 0, a: names[end[i]] })), keys: names.slice().sort((a, b) => a - b) };
  },
  untangle(r, D) {
    const n = at(D, 5, 8, 11, 15);
    return tries(100, () => {
      const p = []; let g = 0; while (p.length < n && g++ < 2000) { const q = [r.i(8, 92), r.i(8, 92)]; if (p.every(o => Math.hypot(o[0] - q[0], o[1] - q[1]) > 72 / Math.sqrt(n))) p.push(q); } if (p.length < n) return;
      const c = range(n).flatMap(i => range(n).filter(j => j > i).map(j => [i, j])).sort((a, b) => Math.hypot(p[a[0]][0] - p[a[1]][0], p[a[0]][1] - p[a[1]][1]) - Math.hypot(p[b[0]][0] - p[b[1]][0], p[b[0]][1] - p[b[1]][1])), e = [], dg = Array(n).fill(0);
      for (const q of c) if (dg[q[0]] < 4 && dg[q[1]] < 4 && e.length < n * 1.75 && !e.some(o => cross(p[o[0]], p[o[1]], p[q[0]], p[q[1]]))) { e.push(q); dg[q[0]]++; dg[q[1]]++; } if (dg.some(d => d < 2)) return;
      const o = r.sh(range(n)), s = range(n).map(i => { const a = o[i] * 2 * Math.PI / n; return [Math.round(50 + 42 * Math.sin(a)), Math.round(50 - 42 * Math.cos(a))]; }); let x = 0; e.forEach((a, i) => e.slice(i + 1).forEach(b => x += cross(s[a[0]], s[a[1]], s[b[0]], s[b[1]]))); return x >= n / 2 && { b: 'untangle', e, p: s, ans: p };
    });
  },
};
function good(a, n) { // داخل وخارج متصلين وبدون تلامس بالزاوية
  const N = n + 2, g = Array(N * N).fill(0); a.forEach((v, i) => g[((i / n) | 0) * N + N + 1 + i % n] = v);
  for (let y = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++) { const p = g[y * N + x], q = g[y * N + x + 1], s = g[y * N + N + x], t = g[y * N + N + x + 1]; if (p === t && q === s && p !== q) return false; }
  for (const c of [0, 1]) { const st = [g.indexOf(c)], s = new Set(st); if (st[0] < 0) return false; while (st.length) { const i = st.pop(); for (const [dx, dy] of PIPE) { const x = i % N + dx, y = ((i / N) | 0) + dy, j = y * N + x; if (x >= 0 && y >= 0 && x < N && y < N && g[j] === c && !s.has(j)) { s.add(j); st.push(j); } } } if (s.size !== g.filter(v => v === c).length) return false; } return true;
}
export function slSolve(c, n) { // عدد الحلول حتى ٢
  const N = n * n, a = Array(N).fill(0); let f = 0, it = 0;
  const g = (x, y) => x < 0 || y < 0 || x >= n || y >= n ? 0 : a[y * n + x], ok = i => { if (c[i] < 0) return true; const x = i % n, y = (i / n) | 0; return (g(x - 1, y) !== a[i]) + (g(x + 1, y) !== a[i]) + (g(x, y - 1) !== a[i]) + (g(x, y + 1) !== a[i]) === c[i]; };
  const go = i => { if (f > 1 || ++it > 4e5) { if (it > 4e5) f = 9; return; } if (i === N) { if (good(a, n)) f++; return; } const x = i % n, y = (i / n) | 0; for (const v of [0, 1]) { a[i] = v; if (y && x) { const p = a[i - n - 1], q = a[i - n], s = a[i - 1]; if (p === v && q === s && p !== q) continue; } if (y && !ok(i - n)) continue; if (y === n - 1 && x && !ok(i - 1)) continue; if (i === N - 1 && !ok(i)) continue; go(i + 1); } a[i] = 0; };
  go(0); return f;
}
