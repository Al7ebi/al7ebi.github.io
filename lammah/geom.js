// هندسة مشتركة بين مولّد الألغاز والواجهة
export const COL = ['#E5533D', '#2257B5', '#F08A1D', '#1FA095', '#8440A8', '#EE8FC0', '#7DB93D', '#5BB8EA', '#8A5A3B', '#F9D834'];
export const COLN = ['أحمر', 'أزرق', 'برتقالي', 'فيروزي', 'بنفسجي', 'وردي', 'أخضر', 'سماوي', 'بني', 'أصفر'];
// قطع اللحاف: كل قطعة = مناطق، وكل منطقة = أوامر رسم في مربع 1×1
const P = (...a) => [['M', a[0], a[1]], ...Array.from({ length: a.length / 2 - 1 }, (_, i) => ['L', a[2 * i + 2], a[2 * i + 3]]), ['Z']];
const box = P(0, 0, 1, 0, 1, 1, 0, 1);
export const TILES = [
  [box],
  [P(0, 0, 1, 0, 0, 1), P(1, 0, 1, 1, 0, 1)],
  [P(0, 0, 1, 0, .5, .5), P(1, 0, 1, 1, .5, .5), P(1, 1, 0, 1, .5, .5), P(0, 1, 0, 0, .5, .5)],
  [[['M', 0, 0], ['L', .72, 0], ['A', .72, 0, .72, 1], ['Z']], [['M', .72, 0], ['L', 1, 0], ['L', 1, 1], ['L', 0, 1], ['L', 0, .72], ['A', .72, .72, 0, 0], ['Z']]],
  [[['M', 0, 0], ['A', 1, 1, 1, 1], ['A', 1, 0, 0, 1], ['Z']], [['M', 0, 0], ['L', 1, 0], ['L', 1, 1], ['A', 1, 0, 0, 0], ['Z']], [['M', 0, 0], ['L', 0, 1], ['L', 1, 1], ['A', 1, 0, 0, 1], ['Z']]],
  [P(.5, .08, .92, .5, .5, .92, .08, .5), [...box, ...P(.5, .08, .08, .5, .5, .92, .92, .5)]],
  [P(0, 0, .5, 0, .5, 1, 0, 1), P(.5, 0, 1, 0, 1, 1, .5, 1)],
  [P(.27, .27, .73, .27, .73, .73, .27, .73), [...box, ...P(.27, .27, .27, .73, .73, .73, .73, .27)]],
  [P(0, 1, .5, 0, 1, 1), P(0, 0, .5, 0, 0, 1), P(1, 0, .5, 0, 1, 1)],
  [P(0, 0, 1, 0, .67, .33, .33, .33), P(1, 0, 1, 1, .67, .67, .67, .33), P(1, 1, 0, 1, .33, .67, .67, .67), P(0, 1, 0, 0, .33, .33, .33, .67), P(.33, .33, .67, .33, .67, .67, .33, .67)],
];
const f2 = v => +v.toFixed(2);
function path(cmds, T, k, flip) {
  return cmds.map(c => {
    if (c[0] === 'Z') return 'Z';
    if (c[0] === 'A') { const [x, y] = T(c[2], c[3]); return `A${f2(c[1] * k)} ${f2(c[1] * k)} 0 0 ${flip ? 1 - c[4] : c[4]} ${f2(x)} ${f2(y)}`; }
    const [x, y] = T(c[1], c[2]); return `${c[0]}${f2(x)} ${f2(y)}`;
  }).join('');
}
const pol = (r, a) => [50 + r * Math.sin(a), 50 - r * Math.cos(a)];
const poly = ps => 'M' + ps.map(p => f2(p[0]) + ' ' + f2(p[1])).join('L') + 'Z';
// يرجع {r:[مسارات], line:خطوط إضافية}
export function regions(g) {
  const r = [];
  if (g.t === 'q') {
    const s = 50 / g.h;
    for (let q = 0; q < 4; q++) g.c.forEach(([ty, rot, fl], i) => {
      const cx = i % g.h, cy = (i / g.h) | 0, flip = fl ^ (g.s === 'm' && (q === 1 || q === 2));
      const T = (x, y) => {
        if (fl) x = 1 - x;
        for (let k = 0; k < rot; k++)[x, y] = [1 - y, x];
        x = (cx + x) * s; y = (cy + y) * s;
        if (g.s === 'm') { if (q & 1) x = 100 - x; if (q & 2) y = 100 - y; } else for (let k = 0; k < q; k++)[x, y] = [100 - y, x];
        return [x, y];
      };
      for (const c of TILES[ty]) r.push(path(c, T, s, flip));
    });
    return { r };
  }
  if (g.t === 'r') { // حلقات وقطاعات
    const w = 49 / (g.r + (g.o ? .55 : 0)), r0 = g.o ? .55 * w : 0;
    if (g.o) r.push(`M50 ${f2(50 - r0)}A${f2(r0)} ${f2(r0)} 0 1 1 49.99 ${f2(50 - r0)}Z`);
    for (let k = 0; k < g.r; k++) for (let i = 0; i < g.s; i++) {
      const off = g.w ? k * .5 : 0, a = (i + off) * 2 * Math.PI / g.s, b = (i + 1 + off) * 2 * Math.PI / g.s, x = r0 + k * w, y = x + w;
      const [A, B, C, D] = [pol(x, a), pol(y, a), pol(y, b), pol(x, b)].map(p => p.map(f2).join(' '));
      r.push(`M${A}L${B}A${f2(y)} ${f2(y)} 0 0 1 ${C}L${D}` + (x ? `A${f2(x)} ${f2(x)} 0 0 0 ${A}` : '') + 'Z');
    }
    return { r };
  }
  if (g.t === 's') { // نجمة داخل دائرة
    const n = g.n, R = 49, q = g.q || 22, st = 2 * Math.PI / n;
    for (let i = 0; i < n; i++) {
      const t = pol(R, i * st), a = pol(q, (i - .5) * st), b = pol(q, (i + .5) * st), t2 = pol(R, (i + 1) * st);
      r.push(poly([[50, 50], a, t]), poly([[50, 50], t, b]), `M${f2(t[0])} ${f2(t[1])}A49 49 0 0 1 ${f2(t2[0])} ${f2(t2[1])}L${f2(b[0])} ${f2(b[1])}Z`);
    }
    return { r };
  }
  if (g.t === 'h') { // سداسي من مثلثات
    const n = g.r, u = 49 / n, H = Math.sqrt(3) / 2, X = (a, b) => [50 + (a + b / 2) * u, 50 + b * H * u], inn = (a, b) => Math.max(Math.abs(a), Math.abs(b), Math.abs(a + b)) <= n;
    for (let b = -n; b < n; b++) for (let a = -n; a <= n; a++) {
      if (inn(a, b) && inn(a + 1, b) && inn(a, b + 1)) r.push(poly([X(a, b), X(a + 1, b), X(a, b + 1)]));
      if (inn(a + 1, b) && inn(a, b + 1) && inn(a + 1, b + 1)) r.push(poly([X(a + 1, b), X(a, b + 1), X(a + 1, b + 1)]));
    }
    return { r };
  }
  if (g.t === 'm') { // خريطة مناطق على شبكة
    const n = g.n, s = 100 / n, k = Math.max(...g.c) + 1, out = Array.from({ length: k }, () => ''); let line = 'M0 0H100V100H0Z';
    g.c.forEach((v, i) => {
      const x = i % n, y = (i / n) | 0; out[v] += `M${f2(x * s)} ${f2(y * s)}h${f2(s)}v${f2(s)}h${f2(-s)}Z`;
      if (x < n - 1 && g.c[i + 1] !== v) line += `M${f2((x + 1) * s)} ${f2(y * s)}v${f2(s)}`;
      if (y < n - 1 && g.c[i + n] !== v) line += `M${f2(x * s)} ${f2((y + 1) * s)}h${f2(s)}`;
    });
    return { r: out, line };
  }
  if (g.t === 'g') { // شبكة مربعات
    const w = g.w, s = 100 / w;
    for (let i = 0; i < w * g.h; i++) r.push(`M${f2(i % w * s)} ${f2(((i / w) | 0) * s)}h${f2(s)}v${f2(s)}h${f2(-s)}Z`);
    return { r, H: g.h * s };
  }
}
// مجموعات النقاط
export function points(s) {
  if (s.t === 'g') return Array.from({ length: s.w * s.h }, (_, i) => [i % s.w, (i / s.w) | 0]);
  if (s.t === 'o') { // محيط مربع
    const n = s.n, a = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!x || !y || x === n - 1 || y === n - 1) a.push([x, y]); return a;
  }
  if (s.t === '8') { const a = 1, b = 2.4, o = []; for (const y of [-b, -a, a, b]) for (const x of [-b, -a, a, b]) if (!(Math.abs(x) === b && Math.abs(y) === b)) o.push([x + b, y + b]); o.push([b, b]); return o; }
  if (s.t === '6') { const n = s.r, o = [], H = Math.sqrt(3) / 2; for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (Math.abs(a + b) <= n) o.push([+(a + b / 2 + n).toFixed(4), +((b + n) * H).toFixed(4)]); return o; }
}
export function guides(s) {
  const p = points(s), e = [];
  const lim = s.t === '8' ? 2.01 : 1.01;
  if (s.t === 'g' || s.t === 'o') return null;
  for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) { const d = Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]); if (d <= lim && split(p, i, j).length === 1 && !(s.t === '8' && d > 1.42 && d < 1.9)) e.push([i, j]); }
  return e;
}
export const segKey = (a, b) => a < b ? a + '-' + b : b + '-' + a;
export function split(p, a, b) { // يقسم الخط عند النقاط اللي يمر فيها
  const [ax, ay] = p[a], [bx, by] = p[b], L = Math.hypot(bx - ax, by - ay), on = [];
  p.forEach(([x, y], i) => { const t = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / (L * L); if (t > -1e-6 && t < 1 + 1e-6 && Math.abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / L < 1e-3) on.push([t, i]); });
  on.sort((x, y) => x[0] - y[0]); return on.slice(1).map((o, i) => segKey(on[i][1], o[1]));
}
export function tfPt(s, tf) { // خريطة النقاط بعد التحويل
  const p = points(s), W = Math.max(...p.map(a => a[0])), H = Math.max(...p.map(a => a[1]));
  return p.map(([x, y]) => { const q = tf === 'mx' ? [W - x, y] : tf === 'my' ? [x, H - y] : tf === 'r90' ? [H - y, x] : tf === 'r180' ? [W - x, H - y] : tf === 'r270' ? [y, W - x] : [x, y]; return p.findIndex(a => Math.hypot(a[0] - q[0], a[1] - q[1]) < .01); });
}
// متاهات: خلايا بمراكز وجيران
export function mazeGeo(m) {
  const c = [], nb = [];
  if (m.t === 'sq') {
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { c.push([x + .5, y + .5]); const i = y * m.w + x, a = []; if (y) a.push(i - m.w); if (x < m.w - 1) a.push(i + 1); if (y < m.h - 1) a.push(i + m.w); if (x) a.push(i - 1); nb.push(a); }
    return { c, nb, W: m.w, H: m.h };
  }
  if (m.t === 'hx') {
    const H = Math.sqrt(3) / 2, id = (x, y) => x < 0 || y < 0 || x >= m.w || y >= m.h ? -1 : y * m.w + x;
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { c.push([x + .5 + (y & 1) * .5, y * H + .58]); const o = y & 1; nb.push([id(x + 1, y), id(x - 1, y), id(x + o, y - 1), id(x + o - 1, y - 1), id(x + o, y + 1), id(x + o - 1, y + 1)].filter(v => v >= 0)); }
    return { c, nb, W: m.w + .5, H: (m.h - 1) * H + 1.16 };
  }
  // دائرية: الحلقة 0 مركز، وعدد الخلايا يتضاعف كل ما توسعت
  const cnt = [1], st = [0]; for (let r = 1; r <= m.r; r++) { cnt.push(r === 1 ? 6 : 2 * Math.PI * r / cnt[r - 1] > 1.6 ? cnt[r - 1] * 2 : cnt[r - 1]); st.push(st[r - 1] + cnt[r - 1]); }
  const R = m.r + .5;
  for (let r = 0; r <= m.r; r++) for (let i = 0; i < cnt[r]; i++) { const a = (i + .5) * 2 * Math.PI / cnt[r]; c.push(r ? [R + r * Math.sin(a), R - r * Math.cos(a)] : [R, R]); nb.push([]); }
  const link = (a, b) => { nb[a].push(b); nb[b].push(a); };
  for (let r = 1; r <= m.r; r++) for (let i = 0; i < cnt[r]; i++) { link(st[r] + i, st[r] + (i + 1) % cnt[r]); link(st[r] + i, r === 1 ? 0 : st[r - 1] + Math.floor(i * cnt[r - 1] / cnt[r])); }
  return { c, nb, W: 2 * R, H: 2 * R, cnt, st };
}
// مكعبات بإسقاط متساوي القياس؛ h[y][x] ارتفاعات
export const rotCells = (c, k, m) => { let a = c.map(([x, y]) => m ? [-x, y] : [x, y]); for (let i = 0; i < k; i++) a = a.map(([x, y]) => [-y, x]); const mx = Math.min(...a.map(p => p[0])), my = Math.min(...a.map(p => p[1])); return a.map(([x, y]) => [x - mx, y - my]).sort((p, q) => p[1] - q[1] || p[0] - q[0]); };
export const cross = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
export const PIPE = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export const pipeRot = (v, k) => { for (let i = 0; i < k; i++) v = (v << 1 | v >> 3) & 15; return v; };
