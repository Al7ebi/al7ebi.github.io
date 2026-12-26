// مولّد الرسومات: كل لوحة تُرسم من بذرة ثابتة، طبقة فوق طبقة، وكل شكل = منطقة لها لون.
const PI = Math.PI, TAU = PI * 2, f1 = v => Math.round(v * 10) / 10;

export function rng(seed) {
  let s = seed >>> 0;
  const f = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  for (let i = 0; i < 4; i++) f();
  f.i = (a, b) => a + Math.floor(f() * (b - a + 1));
  f.r = (a, b) => a + f() * (b - a);
  f.p = a => a[Math.floor(f() * a.length)];
  f.sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return f;
}
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- لوح الرسم ---------- */
export class Art {
  constructor(w, h, lw) { this.w = w; this.h = h; this.lw = lw; this.items = []; this.m = new DOMMatrix(); this.clip = null; }
  path(d) { const p = new Path2D(); p.addPath(new Path2D(d), this.m); return p; }
  add(d, c) { this.items.push({ p: this.path(d), c, clip: this.clip }); }
  line(d, k = 1) { this.items.push({ p: this.path(d), line: k, clip: this.clip }); }
  at(x, y, rot, sx, sy, fn) { const o = this.m; this.m = o.translate(x, y).rotate(rot).scale(sx, sy); fn(); this.m = o; }
  within(d, fn) { const o = this.clip; this.clip = [...(o || []), this.path(d)]; fn(); this.clip = o; this.line(d); }
}

/* ---------- أشكال ---------- */
const circ = (x, y, r) => ell(x, y, r, r);
const ell = (x, y, a, b) => `M${f1(x - a)} ${f1(y)}A${f1(a)} ${f1(b)} 0 1 1 ${f1(x + a)} ${f1(y)}A${f1(a)} ${f1(b)} 0 1 1 ${f1(x - a)} ${f1(y)}Z`;
const poly = p => 'M' + p.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L') + 'Z';
const rect = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
const rrect = (x, y, w, h, r) => `M${f1(x + r)} ${f1(y)}h${f1(w - 2 * r)}q${r} 0 ${r} ${r}v${f1(h - 2 * r)}q0 ${r} ${-r} ${r}h${f1(-(w - 2 * r))}q${-r} 0 ${-r} ${-r}v${f1(-(h - 2 * r))}q0 ${-r} ${r} ${-r}Z`;
function smooth(p, close = true) {
  const n = p.length, g = i => close ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2);
    d += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)} ${f1(c[1] - (e[1] - b[1]) / 6)} ${f1(c[0])} ${f1(c[1])}`;
  }
  return close ? d + 'Z' : d;
}
const sym = p => smooth([...p, ...p.slice().reverse().filter(q => Math.abs(q[0]) > 1).map(q => [-q[0], q[1]])]);
const starP = (x, y, R, r, n, rot = -PI / 2) => Array.from({ length: n * 2 }, (_, i) => { const a = rot + i * PI / n, k = i % 2 ? r : R; return [x + Math.cos(a) * k, y + Math.sin(a) * k]; });
const polar = (r, a) => [Math.sin(a) * r, -Math.cos(a) * r];
function wedge(a, b, h) { // قطاع حلقي حول الأعلى
  const [x1, y1] = polar(b, -h), [x2, y2] = polar(b, h), [x3, y3] = polar(a, h), [x4, y4] = polar(a, -h), L = h > PI / 2 ? 1 : 0;
  return `M${f1(x1)} ${f1(y1)}A${f1(b)} ${f1(b)} 0 ${L} 1 ${f1(x2)} ${f1(y2)}L${f1(x3)} ${f1(y3)}` + (a > 1 ? `A${f1(a)} ${f1(a)} 0 ${L} 0 ${f1(x4)} ${f1(y4)}Z` : 'Z');
}
const petal = (a, b, w) => { const h = b - a; return `M0 ${f1(-a)}C${f1(w * 1.3)} ${f1(-a - h * .3)} ${f1(w * 1.25)} ${f1(-a - h * .7)} 0 ${f1(-b)}C${f1(-w * 1.25)} ${f1(-a - h * .7)} ${f1(-w * 1.3)} ${f1(-a - h * .3)} 0 ${f1(-a)}Z`; };
const petalH = (a, b, w, s) => { const h = b - a; return `M0 ${f1(-a)}C${f1(s * w * 1.3)} ${f1(-a - h * .3)} ${f1(s * w * 1.25)} ${f1(-a - h * .7)} 0 ${f1(-b)}Z`; };
const drop = (a, b, w) => { const h = b - a; return `M0 ${f1(-a)}C${f1(w * .8)} ${f1(-a - h * .3)} ${f1(w * 1.5)} ${f1(-b)} 0 ${f1(-b)}C${f1(-w * 1.5)} ${f1(-b)} ${f1(-w * .8)} ${f1(-a - h * .3)} 0 ${f1(-a)}Z`; };
const ogee = (a, b, w) => { const h = b - a; return `M0 ${f1(-a)}C${f1(w * 1.4)} ${f1(-a - h * .1)} ${f1(w * 1.3)} ${f1(-a - h * .62)} ${f1(w * .35)} ${f1(-a - h * .8)}Q${f1(w * .08)} ${f1(-a - h * .88)} 0 ${f1(-b)}Q${f1(-w * .08)} ${f1(-a - h * .88)} ${f1(-w * .35)} ${f1(-a - h * .8)}C${f1(-w * 1.3)} ${f1(-a - h * .62)} ${f1(-w * 1.4)} ${f1(-a - h * .1)} 0 ${f1(-a)}Z`; };

/* ---------- تقسيم مضلعات محدبة ---------- */
const area = p => { let s = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; }); return Math.abs(s / 2); };
const cen = p => { let x = 0, y = 0; for (const q of p) { x += q[0]; y += q[1]; } return [x / p.length, y / p.length]; };
function cut(p, o, nx, ny) {
  const A = [], B = [], s = p.map(q => (q[0] - o[0]) * nx + (q[1] - o[1]) * ny);
  p.forEach((q, i) => {
    const j = (i + 1) % p.length, r = p[j];
    if (s[i] >= -1e-6) A.push(q); if (s[i] <= 1e-6) B.push(q);
    if ((s[i] > 1e-6 && s[j] < -1e-6) || (s[i] < -1e-6 && s[j] > 1e-6)) { const t = s[i] / (s[i] - s[j]), m = [lerp(q[0], r[0], t), lerp(q[1], r[1], t)]; A.push(m); B.push(m); }
  });
  return [A, B].filter(x => x.length > 2 && area(x) > 2);
}
function shatter(list, n, r) {
  list = list.slice();
  while (list.length < n) {
    let k = 0; list.forEach((p, i) => { if (area(p) > area(list[k])) k = i; });
    const p = list[k]; let bi = 0, bl = 0;
    p.forEach((a, i) => p.forEach((b, j) => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (l > bl) { bl = l; bi = [i, j]; } }));
    const a = p[bi[0]], b = p[bi[1]], t = Math.atan2(b[1] - a[1], b[0] - a[0]) + r.r(-.55, .55), c = cen(p);
    const q = cut(p, [c[0] + (b[0] - a[0]) * r.r(-.1, .1), c[1] + (b[1] - a[1]) * r.r(-.1, .1)], Math.cos(t), Math.sin(t));
    if (q.length < 2) break; list.splice(k, 1, ...q);
  }
  return list;
}

/* ---------- الألوان ---------- */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
export const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => lerp(v, y[i], t))); };
const lab = h => { let [r, g, b] = rgb(h).map(v => { v /= 255; return v > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92; }); const f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, x = f((r * .4124 + g * .3576 + b * .1805) / .9505), y = f(r * .2126 + g * .7152 + b * .0722), z = f((r * .0193 + g * .1192 + b * .9505) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
export const dE = (a, b) => { const x = lab(a), y = lab(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
const PALS = [
  ['#F25C54', '#F7B267', '#2EC4B6', '#1D5C96', '#FFE28A', '#8E5BB5', '#F49AC2', '#5FAE5B'],
  ['#0F7C8A', '#F2A541', '#E4572E', '#76C7C0', '#F7DC8C', '#A23B72', '#2B3A67', '#C6D86B'],
  ['#C2185B', '#FFB74D', '#4DB6E2', '#5E35B1', '#FFD9E3', '#2E9C74', '#FF7F6B', '#33428A'],
  ['#2A6F97', '#F4D35E', '#EE6C4D', '#9AD1D4', '#7B3E6D', '#F8B4A6', '#4F9D69', '#D1495B'],
  ['#8A4FBE', '#59C9A5', '#FFD23F', '#EE4266', '#3BCEEB', '#F7A072', '#254E8F', '#C9E48B'],
  ['#B5402F', '#E9B44C', '#1B7F79', '#F2DDA4', '#6A2E49', '#7FB7BE', '#DB7C4B', '#3F5E8C'],
  ['#E85D9E', '#7CC6F2', '#FFC93C', '#6D4FC2', '#38B28A', '#FF8A5B', '#B9E3C6', '#A02F6B'],
  ['#3355B8', '#FF9A8B', '#17A398', '#FFE066', '#B23A6F', '#A7C7F9', '#F27935', '#7F5AA8'],
];
function palette(r, k) {
  const base = r.sh(r.p(PALS)), out = base.slice(0, k);
  const cand = [...base, ...base.map(c => mix(c, '#FFFFFF', .52)), ...base.map(c => mix(c, '#1B1433', .42))];
  while (out.length < k) { let b = null, bd = 0; for (const c of cand) { const d = Math.min(...out.map(o => dE(o, c))); if (d > bd) { bd = d; b = c; } } if (bd < 13) break; out.push(b); }
  return out;
}
const THEMES = {
  day: { sky: ['#BFE8FF', '#7CC8F2', '#E9F5D8', '#A9B8F0'], sea: ['#2E86C1', '#66C6D9', '#1B5488', '#A6E3DC'], land: ['#F6D58A', '#DE9A45', '#FBEBC3', '#B8743A'], ac: ['#F2545B', '#FFB01F', '#7B5EA7', '#1F9E8F', '#FF8FB8', '#2F5FB5'], leaf: ['#6BBF59', '#2F7D3E', '#B4DC7C'], dk: '#3B3355', lt: '#FFF6DF' },
  sunset: { sky: ['#FFC8A2', '#F98B76', '#FFE5B8', '#D9688A'], sea: ['#6A5ACD', '#9C8CEB', '#40348F', '#C9BFF7'], land: ['#C9705A', '#8E3B4E', '#EBA878', '#5E2A45'], ac: ['#FFD447', '#E8335F', '#3FB8AF', '#FF8A3D', '#5B2A86', '#F9A8C9'], leaf: ['#4F9D77', '#235F4F', '#98D0A3'], dk: '#2D1E4A', lt: '#FFF4DE' },
  night: { sky: ['#33478F', '#5470C4', '#1E2A5E', '#8AA4E6'], sea: ['#1F7A8C', '#48B4C2', '#125064', '#9ADEE2'], land: ['#8C6BB1', '#5B3F85', '#BFA5DE', '#3D2A60'], ac: ['#FFD166', '#EF476F', '#14C99A', '#FF9F6B', '#F2A6F0', '#72DDF7'], leaf: ['#4CAF7D', '#23694B', '#9FDDB0'], dk: '#14182F', lt: '#F6F2E4' },
  candy: { sky: ['#FFD6E8', '#CFBEFA', '#BDE9F2', '#FFF0C2'], sea: ['#6FD0CB', '#3A9FB5', '#BDF0E6', '#22708A'], land: ['#FFB5A7', '#E5798A', '#FCD9A6', '#B64F78'], ac: ['#FF4F86', '#7A6FF0', '#FFC145', '#2FBF98', '#FF8552', '#4D9DE0'], leaf: ['#7CC96F', '#3F8F50', '#C3E896'], dk: '#4B2E5E', lt: '#FFFBEA' },
};
function theme(r, q, only) {
  const T = THEMES[r.p(only || Object.keys(THEMES))], n = (a, b) => Math.round(lerp(a, b, q)), ac = r.sh(T.ac);
  const pick = (a, k) => i => a[((i % k) + k) % k];
  return { sky: pick(T.sky, n(1.6, 4)), sea: pick(T.sea, n(1.6, 4)), land: pick(T.land, n(1.6, 4)), ac: pick(ac, n(3, 6)), leaf: pick(T.leaf, n(1, 3)), dk: T.dk, lt: T.lt, gold: T.ac[T === THEMES.day ? 1 : T === THEMES.candy ? 2 : 0], T };
}

/* ---------- عناصر مشتركة ---------- */
function flower(g, x, y, R, n, c1, c2, c3, det = 0, rot = 0) {
  const w = Math.tan(PI / n) * R * .62;
  g.at(x, y, rot, 1, 1, () => {
    for (let i = 0; i < n; i++) g.at(0, 0, i * 360 / n, 1, 1, () => { g.add(drop(R * .1, R, w), c1); if (det) g.add(drop(R * .3, R * .78, w * .45), c2); });
    g.add(circ(0, 0, R * .28), c3); if (det > 1) g.add(circ(0, 0, R * .13), c1);
  });
}
function leaf(g, x, y, len, ang, c1, c2, w = .3) { g.at(x, y, ang, 1, 1, () => { g.add(petalH(0, len, len * w, 1), c1); g.add(petalH(0, len, len * w, -1), c2 || c1); }); }
function star(g, x, y, R, c, c2) {
  const p = starP(x, y, R, R * .5, 5);
  if (!c2 || R < 62) return g.add(poly(p), c);
  for (let i = 0; i < 5; i++) { const a = p[i * 2], l = p[(i * 2 + 9) % 10], m = p[i * 2 + 1]; g.add(poly([[x, y], l, a]), c); g.add(poly([[x, y], a, m]), c2); }
}
function cloud(g, x, y, s, c) { g.at(x, y, 0, s, s, () => g.add('M-90 30C-130 30 -130 -20 -85 -22C-85 -65 -25 -75 -8 -45C15 -75 70 -55 65 -18C110 -20 115 30 75 30Z', c)); }
function moon(g, x, y, R, c, holes, r) {
  g.at(x, y, -25, 1, 1, () => { g.add(`M${f1(R * .35)} ${f1(-R * .94)}A${R} ${R} 0 1 0 ${f1(R * .35)} ${f1(R * .94)}A${f1(R * .98)} ${f1(R * .98)} 0 0 1 ${f1(R * .35)} ${f1(-R * .94)}Z`, c); if (holes) for (const [a, b, k] of [[-.72, -.1, .13], [-.5, .5, .1], [-.42, -.55, .11]]) g.add(circ(a * R, b * R, k * R), holes); });
}
function planet(g, x, y, R, cs, n, ring) {
  g.at(x, y, -18, 1, 1, () => {
    if (ring) g.add(ell(0, 0, R * 1.75, R * .5), ring);
    const b = circ(0, 0, R);
    g.within(b, () => { for (let i = 0; i < n; i++) { const t = -R + i * 2 * R / n; g.add(i ? `M${-R} ${f1(t)}Q${f1(-R / 2)} ${f1(t - R * .16)} 0 ${f1(t)}T${R} ${f1(t)}V${R}H${-R}Z` : rect(-R, -R, 2 * R, 2 * R), cs[i % cs.length]); } });
    if (ring) g.add(`M${f1(-R * 1.75)} 0A${f1(R * 1.75)} ${f1(R * .5)} 0 0 0 ${f1(R * 1.75)} 0L${f1(R * 1.35)} 0A${f1(R * 1.35)} ${f1(R * .24)} 0 0 1 ${f1(-R * 1.35)} 0Z`, ring);
  });
}
function waveRow(g, y, h, n, amp, ph, cs, cuts) { // صف أمواج مقسوم عمودياً
  const W = g.w, top = x => y + Math.sin(x / W * TAU * n + ph) * amp;
  for (let j = 0; j < cuts; j++) {
    const x0 = W * j / cuts, x1 = W * (j + 1) / cuts, p = []; for (let i = 0; i <= 14; i++) p.push([lerp(x0, x1, i / 14), top(lerp(x0, x1, i / 14))]);
    g.add(smooth(p, false) + `L${f1(x1)} ${f1(y + h)}L${f1(x0)} ${f1(y + h)}Z`, cs(j));
  }
}
function crest(g, y, n, amp, cs, off, bottom) { // قمم أمواج متراكبة كالحراشف
  const s = g.w / n;
  for (let i = -1; i <= n; i++) {
    const x = (i + off) * s + s / 2;
    g.add(circ(x, y + s * .55, s * .55) , cs(i + 1));
    if (amp > 0) g.add(circ(x, y + s * .55, s * .36), cs(i + 2)); if (amp > 1) g.add(circ(x, y + s * .55, s * .17), cs(i + 3));
  }
}
function rays(g, x, y, n, cs, rings = [], rot = 0) {
  for (const [k, R] of [2200, ...rings].entries()) for (let i = 0; i < n; i++) g.at(x, y, rot + i * 360 / n, 1, 1, () => g.add(wedge(0, R, PI / n), cs(i % 2 + k)));
}
function backdrop(g, r, q, cs, o = {}) {
  const W = g.w, H = g.h, kind = o.kind || r.p(['bands', 'rays', 'glass', 'bands', 'rings']);
  if (q < .12) return g.add(rect(0, 0, W, H), cs(0));
  if (kind === 'bands') {
    const n = Math.round(lerp(2, q > .6 ? 10 : 7, q)), cuts = Math.round(lerp(1, q > .6 ? 7 : 4, q)), ph = r.r(0, 6), wn = r.p([.5, 1, 1.5]);
    for (let i = 0; i < n; i++) if (i) waveRow(g, H * i / n, H, wn, lerp(40, 22, q), ph + i * .9, j => cs(i + j), cuts); else for (let j = 0; j < cuts; j++) g.add(rect(W * j / cuts, 0, W / cuts, H), cs(j));
  } else if (kind === 'rays') rays(g, o.x ?? W / 2, o.y ?? H / 2, 2 * Math.round(lerp(4, 11, q)), cs, q > .55 ? [520, ...(q > .8 ? [360] : [])] : [], r.r(0, 20));
  else if (kind === 'rings') rays(g, o.x ?? W / 2, o.y ?? H / 2, 2 * Math.round(lerp(1, 5, q)) + 2, (i) => cs(i), q > .3 ? [640, 470, ...(q > .7 ? [330] : [])] : [500], 9);
  else shatter([[[0, 0], [W, 0], [W, H], [0, H]]], Math.round(lerp(5, 46, q)), r).forEach((p, i) => g.add(poly(p), cs(i)));
}

/* ---------- زخرفة دائرية ---------- */
function motif(g, t, a, b, w, K, det, k) {
  const h = b - a, c = i => K(k + i), body = t === 'drop' ? drop : t === 'ogee' ? ogee : petal;
  if (t === 'petal' || t === 'drop' || t === 'ogee') {
    if (det === 2 && t === 'petal') { g.add(petalH(a, b, w, 1), c(0)); g.add(petalH(a, b, w, -1), c(1)); return; }
    if (det >= 4 && h > 95) {
      g.add(body(a, b, w), c(0));
      const A = a + h * .1, B = b - h * .17, W = w * .72, n = det > 4 ? 5 : 4, hh = B - A;
      g.within(body(A, B, W), () => { for (let i = 0; i < n; i++) for (const s of [1, -1]) { const y = -A - hh * i / n * 1.02; g.add(poly([[0, y + hh * .02], [s * W * 1.6, y - hh * .22], [s * W * 1.6, y - hh * 1.4], [0, y - hh * 1.4]]), c(1 + i % 2)); } });
      return;
    }
    g.add(body(a, b, w), c(0));
    if (det) g.add(body(a + h * .16, b - h * .24, w * .56), c(1));
    if (det > 2 && w > 24) g.add(circ(0, -(a + h * (t === 'drop' ? .58 : .48)), Math.min(w * .27, h * .12)), c(2));
  } else if (t === 'kite') {
    const m = a + h * .42; for (const s of [1, -1]) { if (det > 1) { g.add(poly([[0, -a], [s * w, -m], [0, -m]]), c(0)); g.add(poly([[0, -m], [s * w, -m], [0, -b]]), c(1)); } else if (s > 0) g.add(poly([[0, -a], [w, -m], [0, -b], [-w, -m]]), c(0)); }
    if (det === 1) g.add(poly([[0, -a - h * .2], [w * .5, -m], [0, -b + h * .28], [-w * .5, -m]]), c(1));
  } else if (t === 'spike') {
    for (const s of [1, -1]) g.add(poly([[0, -a], [s * w, -a - h * .06], [0, -b]]), c(s > 0 ? 0 : 1));
  } else if (t === 'disc') {
    const R = Math.min(w, h / 2) * .96; g.add(circ(0, -(a + h / 2), R), c(0)); if (det && R > 20) g.add(circ(0, -(a + h / 2), R * .56), c(1)); if (det > 2 && R > 44) g.add(circ(0, -(a + h / 2), R * .26), c(2));
  } else if (t === 'fan') {
    const R = Math.min(w, h * .9), y = -a - h * .08, n = det > 2 ? 6 : 4;
    g.at(0, y, 0, 1, 1, () => { g.add(wedge(0, R, PI / 2 * .98), c(0)); for (let i = 0; i < n; i++) g.at(0, 0, -90 + 180 * (i + .5) / n, 1, 1, () => g.add(wedge(0, R * .84, PI / 2 / n), c(1 + i % 2))); g.add(wedge(0, R * .4, PI / 2), c(3)); });
  }
}
function mandala(g, cx, cy, R, n, rings, K, r, q, o = {}) {
  let e = [0]; const ws = Array.from({ length: rings }, () => r.r(.8, 1.3)); const tot = ws.reduce((a, b) => a + b, .75);
  let acc = .75; for (const w of ws) { e.push(acc / tot * R); acc += w; } e.push(R); e = e.slice(1);
  const types = ['petal', 'drop', 'ogee', 'petal', 'kite', 'disc', 'fan', 'spike'];
  g.at(cx, cy, o.rot || 0, 1, 1, () => {
    for (let i = rings - 1; i >= 0; i--) {
      const a = e[i], b = e[i + 1], h = b - a, outer = i === rings - 1, inner = i === 0;
      const mult = (n <= 8 && a > R * .5 && q > .5 && r() < .6) ? 2 : 1, N = n * mult, off = (i % 2) * .5, k = r.i(0, 9);
      const ang = j => (j + off) * 360 / N, each = (fn, d = 0) => { for (let j = 0; j < N; j++) g.at(0, 0, ang(j + d), 1, 1, () => fn(j)); };
      const band = !outer && !inner && h < R * .3 && r() < lerp(.12, .4, q);
      if (band) {
        const m = N * (N * 2 * 26 < TAU * a && q > .45 ? 2 : 1), sub = q > .7 && h > 70;
        for (let j = 0; j < m; j++) g.at(0, 0, (j + .5) * 360 / m, 1, 1, () => { g.add(wedge(0, b, PI / m), K(k + j % 2)); if (sub) g.add(wedge(0, a + h * .5, PI / m), K(k + 1 + (j + 1) % 2)); });
        if (h > 60 && r() < .5) for (let j = 0; j < m; j++) g.at(0, 0, (j + .5) * 360 / m, 1, 1, () => g.add(circ(0, -(a + h * (sub ? .75 : .5)), Math.min(h * (sub ? .16 : .26), PI * a / m * .6)), K(k + 3)));
        continue;
      }
      if (!outer || o.plate) { const rb = outer ? a + h * .62 : a + h * r.r(.55, .78); each(() => g.add(wedge(0, rb, PI / N), K(k + 4)), .5); if (o.plate && outer && q > .4) each(() => g.add(circ(0, -rb, Math.min(TAU * rb / N * .2, h * .16)), K(k + 5)), .5); }
      const mid = a + h * .55, W = Math.min(Math.tan(PI / N) * mid * .97, h * .62);
      let t = r.p(types); if (inner && (t === 'fan' || t === 'disc')) t = 'petal'; if (outer && t === 'fan') t = 'ogee';
      if (t === 'spike' && n > 12) t = 'kite';
      const det = q < .15 ? r.i(0, 1) : q < .4 ? r.i(0, 2) : q < .7 ? r.i(1, 4) : r.i(1, 5);
      if (q > .2 && r() < lerp(.45, .95, q)) { const bt = r.p(['petal', 'ogee', 'drop']), bw = Math.min(Math.tan(PI / N) * mid * .8, h * .5); each(j => motif(g, bt, a * .9, b * (outer ? .97 : .95), bw, K, q > .5 ? 1 : 0, k + 6), .5); }
      each(() => motif(g, t, inner ? a * .55 : a * .86, b, W, K, det, k));
    }
    const c0 = e[0]; g.add(circ(0, 0, c0 * .92), K(1)); if (q > .1) { const m = n > 8 ? 8 : n; if (c0 > 48) for (let j = 0; j < m; j++) g.at(0, 0, j * 360 / m, 1, 1, () => g.add(petal(c0 * .2, c0 * .84, Math.min(c0 * .2, Math.tan(PI / m) * c0 * .5)), K(2))); g.add(circ(0, 0, c0 * (c0 > 48 ? .27 : .45)), K(3)); }
  });
}
function genMandala(r, q) {
  const sq = r() < .45, W = 1000, H = sq ? 1000 : 1250, g = new Art(W, H, lerp(4.2, 2.4, q));
  const k = Math.round(lerp(4, 14, q)), P = palette(r, k), bgc = P[P.length - 1], K0 = r.i(0, 9), K = i => P[(i + K0) % (P.length - 1)];
  const lay = q < .25 ? r.p(['full', 'full', 'half']) : r.p(['full', 'corners', 'edge', 'half', 'full']);
  const n = q < .15 ? r.p([5, 6, 6]) : q < .4 ? r.p([6, 8, 8]) : q < .7 ? r.p([8, 10, 12]) : r.p([10, 12, 12, 16]), rg = Math.max(2, Math.round(lerp(1.7, 4.4, q) + r.r(-.3, .3)));
  const light = mix(bgc, '#FFFFFF', .55), B = i => i % 2 ? light : bgc;
  if (lay === 'full') {
    if (q > .35) backdrop(g, r, q * .5, B, { kind: r.p(['rays', 'rings', 'glass']) }); else g.add(rect(0, 0, W, H), bgc);
    mandala(g, W / 2, H / 2, 480, n, rg, K, r, q, { plate: r() < .5 });
  } else if (lay === 'corners') {
    g.add(rect(0, 0, W, H), bgc); const s = r.i(1, 1e6), cr = Math.max(2, rg - 1);
    for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]]) mandala(g, x, y, sq ? 330 : 400, 8, cr, K, rng(s), q * .8, { rot: 22.5 });
    mandala(g, W / 2, H / 2, sq ? 400 : 440, n, rg, i => K(i + 2), r, q, { plate: 1 });
  } else if (lay === 'edge') {
    g.add(rect(0, 0, W, H), bgc); const s = r.i(1, 1e6), s2 = r.i(1, 1e6);
    mandala(g, W / 2, 0, H * .39, n, rg, K, rng(s), q, { plate: 1 }); mandala(g, W / 2, H, H * .39, n, rg, K, rng(s), q, { plate: 1, rot: n % 4 ? 180 : 0 });
    for (const x of [0, W]) mandala(g, x, H / 2, H * .235, 8, Math.max(2, rg - 1), i => K(i + 3), rng(s2), q * .7);
    for (const [i, R] of [[0, 34], [1, 26], [-1, 26], [2, 18], [-2, 18]]) g.add(circ(W / 2 + i * 68, H / 2, R), K(i + 5));
  } else {
    backdrop(g, r, .15 + q * .5, B, { kind: 'rays', x: W / 2, y: H }); mandala(g, W / 2, H, H * .74, r.p([12, 16]), rg + 1, K, r, q, { plate: 1 });
    g.add(circ(W / 2, 120, 74), K(2)); g.add(circ(W / 2, 120, 46), K(3)); for (const s of [-1, 1]) { g.add(circ(W / 2 + s * 130, 135, 36), K(4)); g.add(circ(W / 2 + s * 215, 165, 24), K(5)); }
  }
  g.name = lay === 'half' ? 'مروحة' : lay === 'edge' ? 'بستان' : lay === 'corners' ? 'سجادة' : 'زهرة دائرية'; return g;
}

/* ---------- مشكال ---------- */
function genKaleido(r, q) {
  const W = 1000, H = 1000, g = new Art(W, H, lerp(4.2, 2.4, q)), k = Math.round(lerp(4, 13, q)), P = palette(r, k), n = q < .2 ? r.p([3, 4]) : q < .6 ? r.p([4, 5, 6]) : r.p([6, 8]);
  const m = Math.round(lerp(3, 15, q)), R = 480, shape = r.p(['circle', 'poly', 'star']), th = PI / n, C = i => P[i % (P.length - 1)], bg = P[P.length - 1];
  if (q > .3) backdrop(g, r, q * .35, i => i % 2 ? mix(bg, '#FFFFFF', .5) : bg, { kind: 'rays' }); else g.add(rect(0, 0, W, H), bg);
  const e0 = R, e1 = shape === 'star' ? R * .8 : shape === 'poly' ? R * Math.cos(th) : R, c = 95, tri = [[0, 0], polar(e0, 0), ...(shape === 'circle' ? [polar(R * 1.005, th / 3), polar(R * 1.005, th * 2 / 3)] : []), polar(e1, th)];
  const ps = shatter([tri], m, r), cs = ps.map((_, i) => C(i + (i / 3 | 0)));
  g.at(W / 2, H / 2, r.p([0, 180 / n]), 1, 1, () => {
    for (let i = 0; i < n; i++) for (const s of [1, -1]) g.at(0, 0, i * 360 / n, s, 1, () => ps.forEach((p, j) => g.add(poly(p), cs[j])));
    const st = starP(0, 0, c * 1.5, c * .75, n); for (let i = 0; i < n; i++) { const a = st[i * 2], l = st[(i * 2 + 2 * n - 1) % (2 * n)], b = st[i * 2 + 1]; g.add(poly([[0, 0], l, a]), C(1)); g.add(poly([[0, 0], a, b]), C(2)); }
    g.add(circ(0, 0, c * .4), C(3));
  });
  g.name = 'مشكال'; return g;
}

/* ---------- نجمة هندسية (تقاطع أوتار) ---------- */
const STARS = [[6, [2]], [8, [2]], [8, [3]], [10, [3]], [10, [4]], [12, [4]], [12, [5]], [8, [3, 2]], [16, [6]], [12, [5, 3]], [16, [7]], [10, [4, 2]], [12, [4, 2]], [16, [5]], [16, [6, 3]], [20, [7]], [12, [5, 4]]];
function genStar(r, q) {
  const tall = r() < .5, W = 1000, H = tall ? 1250 : 1000, g = new Art(W, H, lerp(4.2, 2.4, q)), P = palette(r, Math.round(lerp(4, 12, q))), bg = P[P.length - 1];
  const idx = Math.max(0, Math.min(STARS.length - 1, Math.round(q * 13 + r.r(-1.2, 2)))), [n, ks] = STARS[idx], R = 470, B = i => i % 2 ? mix(bg, '#FFFFFF', .5) : bg;
  if (q > .25) backdrop(g, r, q * .45, B, { kind: r.p(['rays', 'glass']) }); else g.add(rect(0, 0, W, H), bg);
  const pt = i => polar(R, (i + .5) * TAU / n); let F = [Array.from({ length: n }, (_, i) => pt(i))];
  for (const k of ks) for (let i = 0; i < n; i++) { const a = pt(i), b = pt(i + k), l = Math.hypot(b[0] - a[0], b[1] - a[1]); F = F.flatMap(p => cut(p, a, (b[1] - a[1]) / l, -(b[0] - a[0]) / l)); }
  const seen = new Map(), key = p => { const c = cen(p); return Math.round(Math.hypot(...c) / 6) + ':' + Math.round(area(p) / 90); }, o = r.i(0, 5);
  F.sort((a, b) => Math.hypot(...cen(b)) - Math.hypot(...cen(a)));
  if (tall || q > .5) for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]]) { const s = tall ? 250 : 190; g.at(x, y, 0, 1, 1, () => { for (let i = 0; i < 8; i++) g.at(0, 0, i * 45 + 22.5, 1, 1, () => motif(g, 'kite', 20, s, s * .3, i => P[(i + 1) % (P.length - 1)], q > .4 ? 2 : 0, 0)); g.add(circ(0, 0, s * .32), P[0]); }); }
  g.at(W / 2, H / 2, r.p([0, 180 / n]), 1, 1, () => {
    if (q > .3) for (let i = 0; i < n; i++) g.at(0, 0, (i + .5) * 360 / n, 1, 1, () => g.add(circ(0, -R + 4, Math.min(24, 260 / n)), P[1]));
    for (const p of F) { const k = key(p); if (!seen.has(k)) seen.set(k, seen.size); g.add(poly(p), P[(seen.get(k) + o) % (P.length - 1)]); }
    const c = F[F.length - 1], cr = Math.min(...c.map(p => Math.hypot(...p))) * .8; if (cr > 50) flower(g, 0, 0, cr, Math.min(n, 8), P[(o + 2) % (P.length - 1)], P[(o + 3) % (P.length - 1)], P[(o + 1) % (P.length - 1)], q > .4 ? 1 : 0);
  });
  g.name = 'نجمة هندسية'; return g;
}

/* ---------- كائنات ---------- */
function butterfly(g, c, d) { // c: دالة لون، d: تفصيل 0-4
  for (const s of [1, -1]) g.at(0, 0, 0, s, 1, () => {
    const lo = 'M6 10C150 0 330 70 285 225C250 335 120 320 6 60Z', up = 'M4 -30C60 -230 270 -390 385 -320C455 -250 370 -20 8 22Z';
    g.add(lo, c(2)); g.at(18, 26, 0, .74, .74, () => { if (d < 1) return g.add(lo, c(3)); const n = [0, 2, 3, 4, 5][d]; g.within(lo, () => { for (let i = 0; i < n; i++) g.at(0, 20, 92 + (i + .5) * 82 / n, 1, 1, () => g.add(wedge(0, 480, 82 / n / 360 * PI * 1.04), c(3 + i % 2))); }); });
    g.add(up, c(0)); g.at(14, -14, 0, .74, .74, () => { if (d < 1) return g.add(up, c(1)); const n = [0, 2, 3, 4, 6][d]; g.within(up, () => { for (let i = 0; i < n; i++) g.at(0, 10, 12 + (i + .5) * 82 / n, 1, 1, () => g.add(wedge(0, 620, 82 / n / 360 * PI * 1.04), c(1 + (i % 2) * 3))); if (d > 2) g.at(0, 10, 53, 1, 1, () => { for (let i = 0; i < 3; i++) g.at(0, 0, (i - 1) * 27, 1, 1, () => g.add(wedge(0, 190, 27 / 360 * PI), c(5 + i))); }); }); });
    if (d > 1) for (const [x, y, R] of [[330, -308, 17], [385, -262, 16], [372, -196, 14], [270, 170, 15], [240, 238, 15]]) g.add(circ(x, y, R), c(6));
  });
  g.line('M4 -100C20 -190 70 -230 110 -222M-4 -100C-20 -190 -70 -230 -110 -222', 1.3);
  g.add(ell(0, 40, 21, 115), c(7)); if (d > 1) for (const y of [20, 62, 104]) g.line(`M-20 ${y}Q0 ${y + 12} 20 ${y}`); g.add(circ(0, -88, 27), c(7)); g.add(circ(110, -222, 9), c(6)); g.add(circ(-110, -222, 9), c(6));
}
const S = {};
S.butterfly = ['فراشة', (g, r, q, C) => {
  backdrop(g, r, q, i => C.sky(i)); const c = i => i === 7 ? C.dk : C.ac(i);
  const fl = [[120, 1120], [880, 1130], [500, 1180], [110, 130], [890, 140], [300, 1070], [700, 1070]].slice(0, Math.round(lerp(2, 7, q)));
  for (const [i, [x, y]] of fl.entries()) { leaf(g, x, y, 165, -50, C.leaf(0), C.leaf(1)); leaf(g, x, y, 165, 50, C.leaf(1), C.leaf(2)); }
  for (const [i, [x, y]] of fl.entries()) flower(g, x, y, i > 4 ? 72 : 100, r.p([5, 6, 7]), C.ac(i + 1), C.ac(i + 2), C.gold, q > .3 ? 1 : 0);
  g.at(500, 610, r.r(-12, 12), 1.08, 1.12, () => butterfly(g, c, Math.round(lerp(0, 4, q))));
}];
S.butterflies = ['حلقة فراشات', (g, r, q, C) => {
  backdrop(g, r, q * .55, i => C.sky(i), { kind: r.p(['rays', 'rings']) }); const n = q < .3 ? 4 : 6, c = i => i === 7 ? C.dk : C.ac(i), c2 = i => i === 7 ? C.dk : C.ac(i + 2);
  for (let i = 0; i < n; i++) g.at(500, 625, (i + .5) * 360 / n, 1, 1, () => leaf(g, 0, -90, 360, n === 4 ? 45 : 0, C.leaf(0), C.leaf(1), .2));
  for (let i = 0; i < n; i++) g.at(500, 625, (i + (n === 4 ? .5 : 0)) * 360 / n, 1, 1, () => g.at(0, -355, 0, n === 4 ? .52 : .4, n === 4 ? .52 : .4, () => butterfly(g, i % 2 ? c : c2, q > .8 ? 2 : 1)));
  mandala(g, 500, 625, 165, n * (q > .4 ? 2 : 1), 2, i => C.ac(i), r, q * .5, { plate: 1 });
}];
S.fish = ['سمكة ملوّنة', (g, r, q, C) => {
  backdrop(g, r, q, i => C.sea(i), { kind: r.p(['bands', 'bands', 'glass']) });
  for (let i = 0; i < Math.round(lerp(2, 6, q)); i++) { const x = [90, 910, 240, 790, 400, 620][i]; g.at(x, 1230, 0, 1, 1, () => { for (let j = 0; j < 4; j++) leaf(g, 0, -j * 75, 150 - j * 8, (j % 2 ? 26 : -26), C.leaf(j), C.leaf(j + 1), .22); }); }
  g.add(`M0 1250V1170Q250 1110 500 1175T1000 1160V1250Z`, C.land(0));
  const body = 'M150 0C230 -230 560 -260 760 -20C780 0 780 0 760 20C560 260 230 230 150 0Z', d = q > .6 ? 2 : q > .25 ? 1 : 0;
  g.at(12, 600, r.r(-6, 5), .93, 1.06, () => {
    const tail = 'M700 0C800 -60 880 -210 960 -200C920 -90 920 90 960 200C880 210 800 60 700 0Z'; g.within(tail, () => { const n = [2, 4, 6][d]; for (let i = 0; i < n; i++) g.at(690, 0, 52 + (i + .5) * 76 / n, 1, 1, () => g.add(wedge(0, 420, 76 / n / 360 * PI * 1.05), C.ac(i % 2))); });
    for (const s of [1, -1]) { const f = `M330 ${s * -150}C400 ${s * -330} 600 ${s * -330} 680 ${s * -250}C620 ${s * -200} 600 ${s * -150} 600 ${s * -120}Z`; g.within(f, () => { const n = [1, 3, 5][d]; for (let i = 0; i < n; i++) g.add(rect(320 + i * 370 / n, -340, 370, 680), C.ac(i % 2 + 1)); }); }
    g.within(body, () => {
      if (!d) { for (const [i, x] of [100, 330, 440, 560, 670].entries()) g.add(`M${x} -260Q${x + 70} 0 ${x} 260H900V-260Z`, C.ac(i % 2 ? 2 : 0)); }
      else { g.add(rect(100, -260, 700, 520), C.ac(2)); const R = d > 1 ? 50 : 70; for (let x = 800, k = 0; x > 330; x -= R * 1.02, k++) for (let y = -270 + (k % 2) * R; y < 280; y += R * 2) g.add(circ(x, y, R), C.ac(2 + (k + Math.round(y / R)) % (d + 1))); }
      g.add('M120 -260H340Q440 0 340 260H120Z', C.ac(3)); if (d) g.add('M340 -260Q440 0 340 260H376Q480 0 376 -260Z', C.lt);
    });
    g.add('M430 40C520 0 590 60 610 130C530 160 450 130 430 40Z', C.ac(1)); g.add(circ(285, -55, 40), C.lt); g.add(circ(278, -52, 20), C.dk); g.line('M160 30Q200 62 240 48', 1.3);
  });
  for (const [x, y, R] of [[120, 420, 34], [180, 320, 24], [90, 250, 40], [800, 180, 34], [870, 260, 22], [620, 130, 28]].slice(0, Math.round(lerp(3, 6, q)))) g.add(circ(x, y, R), C.lt);
}];
S.turtle = ['سلحفاة', (g, r, q, C) => {
  backdrop(g, r, q, i => C.sea(i)); g.at(500, 640, r.r(-20, 20), 1.08, 1.08, () => {
    const sk = C.leaf(0), sk2 = C.leaf(1), d = q > .55 ? 2 : q > .2 ? 1 : 0;
    const fr = 'M190 -190C330 -330 440 -300 450 -170C420 -110 330 -70 250 -60Z', bk = 'M170 230C260 250 330 320 300 400C230 420 150 360 120 300Z';
    for (const s of [1, -1]) g.at(0, 0, 0, s, 1, () => { for (const f of [fr, bk]) if (!d) g.add(f, sk); else g.within(f, () => shatter([[[60, -400], [480, -400], [480, 440], [60, 440]]], d > 1 ? 74 : 36, r).forEach((p, i) => g.add(poly(p), i % 2 ? sk : sk2))); });
    g.add('M-28 330L0 440L28 330Z', sk); g.add(sym([[0, -500], [62, -470], [78, -400], [50, -300], [0, -280]]), sk); if (d) g.add(sym([[0, -480], [34, -455], [36, -410], [0, -390]]), sk2);
    for (const s of [-1, 1]) g.add(circ(s * 46, -430, 14), C.dk);
    const sh = sym([[0, -345], [170, -300], [285, -120], [290, 90], [190, 290], [0, 360]]); g.add(sh, C.land(1));
    g.at(0, 5, 0, .84, .85, () => g.within(sh, () => {
      const cells = [[0, -190], [0, 0], [0, 190]]; const m = 12; for (let i = 0; i < m; i++) g.at(0, 0, (i + .5) * 360 / m, 1, 1, () => g.add(wedge(0, 520, PI / m), C.ac(i % 2)));
      for (const [i, [x, y]] of cells.entries()) { const hx = k => Array.from({ length: 6 }, (_, j) => [x + Math.cos(j * PI / 3) * 118 * k, y + Math.sin(j * PI / 3) * 108 * k]); g.add(poly(hx(1)), C.ac(2)); if (d) g.add(poly(hx(.66)), C.ac(3 + i % 2)); if (d > 1) flower(g, x, y, 58, 6, C.ac(0), C.ac(1), C.gold, 0); }
    }));
  });
  for (let i = 0; i < Math.round(lerp(3, 8, q)); i++) g.add(circ([90, 900, 130, 880, 60, 940, 250, 760][i], [180, 220, 1090, 1130, 330, 700, 90, 80][i], [44, 34, 40, 48, 24, 28, 30, 34][i]), C.lt);
}];
S.owl = ['بومة الليل', (g, r, q, C) => {
  backdrop(g, r, q, i => C.sky(i)); const d = q > .6 ? 2 : q > .25 ? 1 : 0;
  moon(g, 850, 150, 100, C.gold, d ? C.land(2) : null); for (const [x, y, R] of [[150, 170, 52], [110, 480, 40], [900, 520, 44], [420, 100, 34], [880, 800, 34]].slice(0, 2 + d * 2)) star(g, x, y, R, C.gold, d > 1 ? C.lt : null);
  g.add('M0 1040C300 990 700 1090 1000 1020V1100C700 1160 300 1060 0 1110Z', C.land(1)); for (const [x, y, a] of [[100, 1060, -30], [220, 1080, 150], [880, 1050, 20], [780, 1100, 160], [60, 1100, 190], [940, 1080, 170]].slice(0, 2 + d * 2)) leaf(g, x, y, 130, a, C.leaf(0), C.leaf(1));
  g.at(500, 650, 0, 1.08, 1.08, () => {
    const body = sym([[0, -330], [190, -340], [262, -400], [270, -200], [290, 60], [220, 330], [0, 400]]);
    g.add(body, C.ac(0)); for (const s of [1, -1]) g.at(0, 0, 0, s, 1, () => { const w = 'M225 -120C330 -40 340 200 235 350C190 250 180 60 225 -120Z'; if (!d) g.add(w, C.ac(1)); else g.within(w, () => { for (let i = 6; i >= 0; i--) for (let j = 0; j < (d > 1 ? 2 : 1); j++) g.add(d > 1 ? circ(225 + j * 75, -110 + i * 74, 62) : ell(255, -110 + i * 74, 110, 80), C.ac(1 + (i + j) % 2)); }); });
    const bl = sym([[0, -120], [140, -90], [165, 100], [110, 300], [0, 355]]); g.within(bl, () => { g.add(rect(-200, -140, 400, 520), C.lt); const R = [80, 58, 42][d], rows = Math.ceil(480 / (R * .95)); for (let i = rows; i >= 0; i--) for (let x = -200 + (i % 2) * R; x < 240; x += 2 * R) g.add(circ(x, -110 + i * R * .95 - R * .3, R), i % 2 ? C.ac(2) : C.lt); });
    for (const s of [1, -1]) { g.add(circ(s * 108, -215, 108), C.ac(3)); if (d) for (let i = 0; i < 8 * d; i++) g.at(s * 108, -215, i * 45 / d, 1, 1, () => g.add(wedge(0, 100, PI / 8 / d), C.ac(3 + i % 2))); g.add(circ(s * 108, -215, 62), C.gold); g.add(circ(s * 104, -215, 34), C.dk); g.add(circ(s * 104 + 12, -227, 11), C.lt); }
    g.add('M0 -210L36 -160L0 -105L-36 -160Z', C.land(1)); for (const s of [1, -1]) for (let i = 0; i < 3; i++) g.add(ell(s * 85 + (i - 1) * 32, 398, 17, 30), C.land(0));
  });
}];
S.peacock = ['طاووس', (g, r, q, C) => {
  backdrop(g, r, q * .8, i => C.sky(i), { kind: r.p(['rays', 'rings', 'bands']), x: 500, y: 900 }); const d = q > .6 ? 2 : q > .25 ? 1 : 0;
  const lay = [[[640, 7]], [[660, 9], [480, 8]], [[700, 13], [540, 12], [385, 9]]][d];
  g.add('M0 1250V1120Q260 1070 500 1110T1000 1100V1250Z', C.leaf(0));
  for (const [li, [R, n]] of lay.entries()) for (let i = 0; i < n; i++) g.at(500, 930, -92 + 184 * i / (n - 1), 1, 1, () => { const w = Math.min(R * 1.55 / n, 105); g.add(drop(60, R, w), C.leaf(li + 1)); g.add(ell(0, -R + w * .98, w * .68, w * .78), C.ac(li)); if (d || 1) g.add(ell(0, -R + w * 1.05, w * .43, w * .5), C.ac(li + 1)); if (d) g.add(circ(0, -R + w * 1.12, w * .2), C.gold); });
  const b = sym([[0, -330], [52, -320], [66, -260], [48, -170], [100, -40], [135, 110], [90, 220], [0, 245]]);
  g.at(500, 900, 0, 1.05, 1.05, () => {
    for (const s of [-1, 0, 1]) { g.line(`M0 -320L${s * 45} -400`, 1.4); g.add(circ(s * 48, -408, 17), C.ac(2)); }
    for (const s of [-1, 1]) g.add(`M${s * 35} 230L${s * 35} 290L${s * 75} 300L${s * 20} 312L${s * 18} 235Z`, C.gold);
    g.add(b, C.ac(3)); if (d) g.within(b, () => { g.add(rect(-150, -180, 300, 450), C.ac(3)); const R = d > 1 ? 36 : 50; for (let i = Math.ceil(400 / R); i >= 0; i--) for (let x = -160 + (i % 2) * R; x < 180; x += 2 * R) g.add(circ(x, -165 + i * R, R), C.ac(3 + i % 2)); });
    g.add(circ(-28, -272, 14), C.lt); g.add(circ(28, -272, 14), C.lt); g.add('M-16 -245H16L0 -205Z', C.gold);
  });
}];
S.balloon = ['منطاد', (g, r, q, C) => {
  backdrop(g, r, q, i => C.sky(i)); const d = q > .6 ? 2 : q > .25 ? 1 : 0;
  for (const [x, y, s] of [[150, 200, 1.2], [860, 330, 1.1], [130, 780, 1], [880, 800, 1.15]].slice(0, 2 + d)) cloud(g, x, y, s, C.lt);
  const hill = (y, a, ph, c) => waveRow(g, y, 500, 1, a, ph, c, 1 + d); hill(1040, 45, 1, j => C.leaf(j)); hill(1120, 40, 3.5, j => C.leaf(j + 1)); if (d) hill(1190, 22, 5, j => C.land(j));
  const bal = (x, y, s, k, dd) => g.at(x, y, 0, s, s, () => {
    const e = sym([[0, -330], [170, -285], [265, -140], [250, 30], [140, 190], [62, 262], [0, 268]]), n = [3, 5, 7][dd];
    for (const s of [-1, 1]) g.line(`M${s * 55} 262L${s * 42} 352`, 1.2);
    g.within(e, () => { for (let i = 0; i < n; i++) { const t = 1 - 2 * i / n, w = 285 * t; g.add(`M0 -345C${f1(w * 1.33)} -320 ${f1(w * 1.33)} 120 ${f1(w * .22)} 290H-300V-345Z`, C.ac(k + i % (dd > 1 ? 3 : 2))); }
      if (dd) { const bnd = y => { for (let i = 0; i < n; i++) { const x0 = -285 + 570 * i / n; g.add(`M${f1(x0)} ${y}Q${f1(x0 + 285 / n)} ${y + 40} ${f1(x0 + 570 / n)} ${y}V${y + 72}Q${f1(x0 + 285 / n)} ${y + 112} ${f1(x0)} ${y + 72}Z`, C.ac(k + 2 + i % 2)); } }; bnd(-110); if (dd > 1) bnd(40); } });
    g.add(rrect(-52, 350, 104, 78, 14), C.land(1)); if (dd) { g.add(rrect(-60, 340, 120, 26, 10), C.land(0)); for (const y of [392]) g.line(`M-52 ${y}H52`); }
  });
  if (d) { bal(180, 480, .42, 3, 0); if (d > 1) bal(835, 610, .36, 1, 0); } bal(520, 500, 1.12, 0, d);
}];
S.desert = ['ليل الصحراء', (g, r, q, C) => {
  const d = q > .6 ? 2 : q > .25 ? 1 : 0; backdrop(g, r, q, i => C.sky(i), { kind: r.p(['rings', 'bands', 'rays']), x: 700, y: 250 }); moon(g, 700, 250, 140, C.gold, d ? C.lt : null);
  for (const [x, y, R] of [[160, 160, 46], [330, 330, 34], [90, 420, 34], [480, 120, 30], [900, 480, 38], [420, 520, 26]].slice(0, 2 + d * 2)) star(g, x, y, R, C.gold, d > 1 ? C.lt : null);
  const dune = (y, a, ph, k, cuts) => { waveRow(g, y, 700, .8, a, ph, j => C.land(k + j), cuts); };
  dune(720, 70, 0, 0, 1 + d);
  const tent = (x, y, s) => g.at(x, y, 0, s, s, () => { const n = [3, 5, 7][d]; g.within('M0 -230C60 -120 180 -40 290 0L250 150H-250L-290 0C-180 -40 -60 -120 0 -230Z', () => { for (let i = 0; i < n; i++) g.add(poly([[0, -240], [-300 + 600 * i / n, 160], [320, 160], [320, -240]]), C.ac(i % 2)); }); g.add('M0 -60Q-20 60 -75 150H75Q20 60 0 -60Z', C.dk); g.add('M0 -230V-300L70 -272L0 -246Z', C.ac(2)); });
  tent(330, 790, .85); dune(900, 60, 2.2, 1, 1 + d);
  const palm = (x, y, s) => g.at(x, y, 0, s, s, () => { const m = 5 + d; for (let i = 0; i < m; i++) { const w = 26 - i * 1.6; g.add(poly([[-w, -i * 330 / m], [w, -i * 330 / m], [w - 5, -(i + 1) * 330 / m], [-w + 5, -(i + 1) * 330 / m]]), C.land(i % 2 ? 1 : 3)); } for (const [i, a] of [-118, 118, -80, 80, -42, 42, 0].entries()) leaf(g, 0, -335, 215, a, C.leaf(i % 2), C.leaf(i % 2 + 1), .2); for (const x of [-22, 22]) g.add(circ(x, -315, 18), C.ac(3)); });
  palm(790, 1010, 1.05); if (d) palm(120, 1060, .75); dune(1040, 45, 4.4, 2, 1 + d); if (d) dune(1140, 35, 1, 3, 1 + d);
}];
S.vase = ['مزهرية ورد', (g, r, q, C) => {
  backdrop(g, r, q, i => C.sky(i)); const d = q > .6 ? 2 : q > .25 ? 1 : 0; g.add(rect(0, 1090, 1000, 160), C.land(0)); if (d) for (let i = 0; i < 5 * d; i++) if (i % 2) g.add(rect(i * 200 / d, 1090, 200 / d, 160), C.land(1));
  const fs = [[500, 260, 150], [265, 380, 135], [735, 380, 135], [380, 560, 120], [630, 565, 120], [140, 590, 95], [860, 590, 95], [500, 440, 95]].slice(0, [3, 6, 8][d]);
  for (const [x, y] of fs) g.line(`M${x} ${y}Q500 ${y + 180} 500 780`, 2.2);
  for (const [i, a] of [-75, 75, -48, 48, -100, 100, -20, 20].slice(0, [4, 6, 8][d]).entries()) leaf(g, 500, 760, i < 4 ? 340 : 390, a, C.leaf(i % 2), C.leaf(i % 2 + 1), .19);
  for (const [i, [x, y, R]] of fs.entries()) if (d > 0 && R > 125) mandala(g, x, y, R, 8, 2, j => C.ac(j + i), rng(i + 9), d * .12, { plate: 1 }); else flower(g, x, y, R, [6, 7, 8][i % 3], C.ac(i), C.ac(i + 1), C.gold, 1);
  const v = sym([[0, 740], [110, 735], [85, 800], [190, 920], [170, 1080], [90, 1150], [0, 1155]]);
  g.at(500, 0, 0, 1, 1, () => { g.within(v, () => { const n = [3, 5, 6][d]; for (let i = 0; i < n; i++) g.add(rect(-220, 730 + i * 430 / n, 440, 440), C.ac(i + 2)); if (d) { const m = d > 1 ? 7 : 5; for (let i = 0; i < m; i++) g.add(poly([[-200 + i * 400 / m, 945], [-200 + (i + .5) * 400 / m, 895], [-200 + (i + 1) * 400 / m, 945], [-200 + (i + .5) * 400 / m, 995]]), i % 2 ? C.gold : C.lt); } }); });
}];
S.cactus = ['صبّار', (g, r, q, C) => {
  backdrop(g, r, q, i => C.sky(i)); const d = q > .6 ? 2 : q > .25 ? 1 : 0; g.add(rect(0, 1080, 1000, 170), C.land(0)); if (d) g.add(rect(0, 1160, 1000, 90), C.land(1));
  const pot = (x, y, w, h, k) => g.at(x, y, 0, 1, 1, () => { const p = poly([[-w, 0], [w, 0], [w * .74, h], [-w * .74, h]]); g.within(p, () => { g.add(rect(-w, 0, 2 * w, h), C.ac(k)); if (d) { const n = 4 + d * 2; for (let i = 0; i < n; i++) g.add(poly([[-w + i * 2 * w / n, h * .3], [-w + (i + 1) * 2 * w / n, h * .3], [-w + (i + .5) * 2 * w / n, h * .72]]), C.ac(k + 1 + i % 2)); } }); g.add(rrect(-w * 1.12, -30, w * 2.24, 54, 14), C.ac(k + 1)); });
  const ribs = (e, w, y0, y1, n, k) => g.within(e, () => { for (let i = 0; i < n; i++) { const t = 1 - 2 * i / n; g.add(i ? `M0 ${y0}C${f1(w * t * 1.33)} ${y0} ${f1(w * t * 1.33)} ${y1} 0 ${y1}H${-w - 50}V${y0}Z` : rect(-w - 40, y0 - 40, 2 * w + 80, y1 - y0 + 90), C.leaf(i % 2 + k)); } });
  g.at(500, 900, 0, 1, 1, () => { for (const s of [1, -1]) g.at(0, s > 0 ? 0 : -90, 0, s, 1, () => { const a = 'M60 -200H190V-330C190 -400 290 -400 290 -330V-190C290 -120 260 -100 200 -100H60Z'; g.add(a, C.leaf(0)); if (d) g.line('M80 -150H200Q240 -150 240 -200V-340'); flower(g, 240, -385, 52, 6, C.ac(4), C.ac(3), C.gold, 0); }); ribs(rrect(-120, -620, 240, 640, 118), 120, -620, 60, [3, 5, 7][d], 0); flower(g, 0, -625, 105, 8, C.ac(0), C.ac(1), C.gold, 1); pot(0, 0, 170, 230, 2); });
  g.at(185, 960, 0, 1, 1, () => { ribs(circ(0, -95, 125), 125, -225, 40, [3, 5, 6][d], 1); flower(g, 0, -215, 62, 6, C.ac(1), C.ac(2), C.gold, d ? 1 : 0); pot(0, 0, 108, 160, 0); });
  g.at(815, 960, 0, 1, 1, () => { for (const a of [-64, 64, -34, 34, 0]) leaf(g, 0, 20, 300 - Math.abs(a), a, C.leaf(0), C.leaf(1), .17); pot(0, 0, 108, 160, 1); });
}];
S.rocket = ['صاروخ الفضاء', (g, r, q, C) => {
  backdrop(g, r, q, i => C.sky(i)); const d = q > .6 ? 2 : q > .25 ? 1 : 0;
  planet(g, 190, 250, 120, [C.ac(0), C.ac(1), C.ac(2)], 3 + d * 2, d ? C.gold : null); planet(g, 830, 900, 135, [C.ac(3), C.ac(4)], 3 + d * 2, null); if (d) planet(g, 860, 200, 72, [C.ac(2), C.ac(5)], 3 + d, null);
  for (const [x, y, R] of [[110, 560, 44], [880, 480, 46], [130, 1130, 50], [600, 110, 36], [420, 1180, 32], [90, 800, 30], [720, 1160, 34]].slice(0, 3 + d * 2)) star(g, x, y, R, C.gold, d > 1 ? C.lt : null);
  g.at(490, 620, 22, 1.08, 1.08, () => {
    for (const [i, k] of [1, .68, .38].entries()) g.add(`M${-88 * k} 290C${-110 * k} ${290 + 130 * k} -30 ${290 + 180 * k} 0 ${290 + 290 * k}C30 ${290 + 180 * k} ${110 * k} ${290 + 130 * k} ${88 * k} 290Z`, [C.ac(0), C.gold, C.lt][i]);
    for (const s of [1, -1]) { g.add(`M${s * 125} 60C${s * 250} 130 ${s * 270} 260 ${s * 250} 370L${s * 95} 270Z`, C.ac(0)); if (d) g.add(`M${s * 125} 120C${s * 190} 170 ${s * 215} 240 ${s * 215} 310L${s * 105} 245Z`, C.ac(1)); }
    const b = sym([[0, -440], [70, -350], [138, -130], [140, 110], [90, 290], [0, 296]]);
    g.within(b, () => { g.add(rect(-180, -460, 360, 780), C.lt); g.add('M-200 -260Q0 -200 200 -260V-460H-200Z', C.ac(0)); const n = [1, 2, 4][d]; for (let i = 0; i < n; i++) g.add(`M-200 ${110 + i * 48}Q0 ${160 + i * 48} 200 ${110 + i * 48}V330H-200Z`, C.ac(1 + i)); if (d) for (const s of [-1, 1]) g.add(s > 0 ? `M96 -300Q70 0 96 330H200V-300Z` : `M-96 -300Q-70 0 -96 330H-200V-300Z`, C.sky(1)); });
    g.add(circ(0, -80, 82), C.ac(2)); if (d) for (let i = 0; i < 8; i++) g.at(0, -80, i * 45, 1, 1, () => g.add(wedge(0, 82, PI / 8), C.ac(2 + i % 2))); g.add(circ(0, -80, 54), C.sea(1)); if (d) g.add('M-46 -108Q0 -70 50 -100A54 54 0 0 0 -46 -108Z', C.lt); g.add(rrect(-60, 280, 120, 34, 10), C.dk);
  });
}];
S.jar = ['قارورة الأحلام', (g, r, q, C) => {
  const d = q > .6 ? 2 : q > .25 ? 1 : 0, inside = r.p(['space', 'sea', 'garden']); backdrop(g, r, q * .7, i => i % 2 ? C.land(2) : C.land(0), { kind: r.p(['rays', 'rings', 'glass']) });
  g.add(rrect(330, 70, 340, 130, 26), C.land(1)); if (d) for (let i = 1; i < 3 + d; i += 2) g.add(rect(330 + i * 340 / (3 + d), 70, 340 / (3 + d), 130), C.land(3));
  const b = 'M330 250C330 300 150 330 140 480V1050C140 1130 190 1170 260 1170H740C810 1170 860 1130 860 1050V480C850 330 670 300 670 250Z';
  g.within(b, () => {
    if (inside === 'space') {
      const n = 3 + d * 3; for (let i = 0; i < n; i++) if (i) waveRow(g, 230 + i * 950 / n, 1000, 1, 34, i * 1.3, j => C.sky(i + j), 1 + d); else g.add(rect(100, 200, 800, 1000), C.sky(0));
      planet(g, 350, 820, 130, [C.ac(0), C.ac(1)], 3 + d * 2, null); planet(g, 640, 600, 100, [C.ac(2), C.ac(3)], 3 + d, C.gold); moon(g, 390, 480, 105, C.gold, d ? C.lt : null); for (const [x, y, R] of [[620, 380, 44], [240, 620, 38], [700, 860, 46], [520, 1010, 40], [760, 720, 28], [500, 700, 26]].slice(0, 3 + d * 2)) star(g, x, y, R, C.lt, null); if (d) planet(g, 690, 1020, 66, [C.ac(4), C.ac(1)], 3, null);
    } else if (inside === 'sea') {
      g.add(rect(100, 200, 800, 1000), C.sky(0)); g.add(circ(640, 430, 90), C.gold); const n = 4 + d * 2; for (let i = 0; i < n; i++) crest(g, 560 + i * 620 / n, 5 + d, d, j => C.sea(i + j), i % 2 / 2);
      const fsh = (x, y, s, k) => g.at(x, y, 0, s, s, () => { g.add('M70 0L150 -62V62Z', C.ac(k + 1)); g.add(ell(0, 0, 100, 62), C.ac(k)); if (d) g.add('M10 -62Q50 0 10 62H40Q80 0 40 -58Z', C.ac(k + 1)); g.add(circ(-50, -12, 15), C.lt); }); fsh(360, 860, 1.05, 0); fsh(650, 1000, .9, 2); g.at(380, 520, 0, .8, .8, () => { g.add('M-10 -250V20H-170Z', C.lt); g.add('M10 -220V20H130Z', C.ac(1)); g.add('M-180 40H170L120 120H-130Z', C.ac(0)); });
    } else {
      const n = 3 + d * 2; for (let i = 0; i < n; i++) if (i) waveRow(g, 230 + i * 700 / n, 1000, 1, 30, i, j => C.sky(i + j), 1 + d); else g.add(rect(100, 200, 800, 1000), C.sky(0)); for (const [i, [x, y, R]] of [[300, 640, 105], [500, 480, 125], [700, 660, 105], [400, 840, 80], [610, 850, 80]].slice(0, 3 + d).entries()) { g.line(`M${x} ${y}V1100`, 2.4); leaf(g, x, 1010, 150, i % 2 ? 42 : -42, C.leaf(0), C.leaf(1)); leaf(g, x, 1060, 140, i % 2 ? -46 : 46, C.leaf(1), C.leaf(0)); flower(g, x, y, R, 6 + i % 3, C.ac(i), C.ac(i + 1), C.gold, 1); } waveRow(g, 1050, 300, 1.5, 22, 0, j => C.land(1 + j), 1 + d);
    }
  });
  g.add(rrect(300, 190, 400, 64, 26), C.ac(5)); g.add(poly([[560, 236], [640, 330], [600, 345], [540, 250]]), C.ac(1)); g.add(poly([[440, 236], [360, 330], [400, 345], [460, 250]]), C.ac(1)); for (const s of [-1, 1]) g.add(`M500 230C${500 + s * 40} 170 ${500 + s * 130} 170 ${500 + s * 125} 230C${500 + s * 125} 290 ${500 + s * 40} 285 500 230Z`, C.ac(1)); g.add(circ(500, 230, 27), C.ac(0));
}];
S.boat = ['قارب في البحر', (g, r, q, C) => {
  const d = q > .6 ? 2 : q > .25 ? 1 : 0; rays(g, 500, 640, q < .15 ? 8 : 12 + d * 4, i => C.sky(i), d ? [430] : [], 7); g.add(circ(500, 640, 210), C.gold); if (d) g.add(circ(500, 640, 150), C.lt);
  g.at(500, 760, -4, 1.1, 1.1, () => { const sail = 'M-14 -520C-60 -330 -170 -150 -260 -20H-14Z', s2 = 'M18 -470C110 -330 190 -160 210 -20H18Z', n = [2, 4, 6][d]; for (const [k, s] of [sail, s2].entries()) g.within(s, () => { for (let i = 0; i < n; i++) g.add(rect(-300, -530 + i * 520 / n, 560, 560), i % 2 ? C.lt : C.ac(k)); }); g.add(rect(-10, -540, 22, 580), C.land(3)); g.add('M2 -540L95 -575L2 -610Z', C.ac(2)); const h = 'M-300 30C-150 60 150 60 300 10C270 130 220 190 150 200H-170C-240 180 -290 110 -300 30Z'; g.within(h, () => { g.add(rect(-320, 0, 640, 230), C.ac(3)); g.add('M-320 90C-150 120 150 120 320 80V240H-320Z', C.land(1)); if (d) g.add('M-320 145C-150 165 150 165 320 140V240H-320Z', C.land(3)); }); if (d) for (let i = 0; i < 4; i++) g.add(circ(-150 + i * 95, 72, 15), C.gold); });
  const n = 3 + d; for (let i = 0; i < n; i++) crest(g, 890 + i * 330 / n, 4 + d * 2, d, j => C.sea(i + j), i % 2 / 2);
  for (const [x, y, s] of [[170, 190, 1.05], [840, 270, 1]].slice(0, 2)) cloud(g, x, y, s, C.lt);
}];
S.compass = ['بوصلة', (g, r, q, C) => {
  const d = q > .6 ? 2 : q > .25 ? 1 : 0; backdrop(g, r, q, i => C.sky(i), { kind: r.p(['bands', 'glass']) }); g.at(500, 560, 0, 1, 1, () => {
    g.add(circ(0, 0, 440), C.land(1)); if (d) for (let i = 0; i < 16 * d; i++) g.at(0, 0, i * 22.5 / d, 1, 1, () => g.add(wedge(0, 425, PI / 16 / d), C.land(i % 2 ? 0 : 2))); g.add(circ(0, 0, 355), C.lt); const m = d ? 8 * d : 4; for (let i = 0; i < m; i++) g.at(0, 0, (i + .5) * 360 / m, 1, 1, () => g.add(wedge(0, 335, PI / m), C.sea(i % 2)));
    const pt = (a, R, w, c1, c2) => g.at(0, 0, a, 1, 1, () => { g.add(poly([[0, 0], [w, -w], [0, -R]]), c1); g.add(poly([[0, 0], [-w, -w], [0, -R]]), c2); }); if (d > 1) for (let i = 0; i < 8; i++) pt(22.5 + i * 45, 250, 44, C.ac(4), C.ac(3)); for (let i = 0; i < 4; i++) pt(45 + i * 90, 300, 62, C.ac(2), C.ac(1)); for (let i = 0; i < 4; i++) pt(i * 90, 500, 82, C.ac(0), C.gold); g.add(circ(0, 0, 52), C.dk); g.add(circ(0, 0, 28), C.gold);
  }); const n = 2 + d; for (let i = 0; i < n; i++) crest(g, 985 + i * 250 / n, 5 + d * 2, d, j => C.sea(i + j), i % 2 / 2);
}];
S.lantern = ['فانوس', (g, r, q, C) => {
  const d = q > .6 ? 2 : q > .25 ? 1 : 0; backdrop(g, r, q, i => C.sky(i)); for (const [x, y, R] of [[150, 200, 52], [850, 260, 56], [120, 700, 40], [890, 720, 44], [200, 1050, 40], [820, 1080, 42]].slice(0, 2 + d * 2)) star(g, x, y, R, C.gold, d > 1 ? C.lt : null);
  g.at(500, 640, 0, 1.12, 1.1, () => {
    g.add('M-46 -470A46 46 0 1 1 46 -470A46 46 0 1 1 -46 -470ZM-26 -470A26 26 0 1 0 26 -470A26 26 0 1 0 -26 -470Z', C.gold); const dome = 'M0 -430C40 -350 170 -330 180 -220H-180C-170 -330 -40 -350 0 -430Z', n = [3, 5, 7][d]; g.within(dome, () => { for (let i = 0; i < n; i++) g.add(poly([[0, -470], [-190 + i * 380 / n, -210], [240, -210], [240, -470]]), C.ac(i % 2)); });
    g.add(rrect(-215, -225, 430, 46, 16), C.gold); const bd = poly([[-190, -180], [190, -180], [250, 60], [170, 290], [-170, 290], [-250, 60]]); g.add(bd, C.ac(2));
    const X = [[-190, -250, -170], [-63, -84, -57], [63, 84, 57], [190, 250, 170]], pan = (i, k) => { const a = X[i], b = X[i + 1], ins = 16, sh = (u, v) => [[u[0] + ins, -164], [v[0] - ins, -164], [v[1] - ins, 60], [v[2] - ins, 274], [u[2] + ins, 274], [u[1] + ins, 60]]; return sh(a, b); };
    for (let i = 0; i < 3; i++) { const p = pan(i); if (!d) g.add(poly(p), i === 1 ? C.gold : C.ac(3)); else { const c = [(p[0][0] + p[1][0] + p[2][0] + p[5][0]) / 4, 50]; g.within(poly(p), () => { rays2(c[0], c[1], d > 1 ? 12 : 8, k => C.ac(3 + k % 2)); g.add(poly(starP(c[0], c[1], 78, 48, 8)), C.gold); if (d > 1) { g.add(circ(c[0], c[1], 28), C.ac(0)); for (const y of [-120, 220]) g.add(circ(c[0], y, 30), C.ac(1)); } }); } }
    function rays2(x, y, n, cs) { for (let i = 0; i < n; i++) g.at(x, y, i * 360 / n, 1, 1, () => g.add(wedge(0, 420, PI / n), cs(i))); }
    g.add(rrect(-200, 285, 400, 46, 16), C.gold); g.add('M-170 331H170L120 390H-120Z', C.ac(0)); g.add(circ(0, 416, 28), C.gold);
  });
}];
S.dallah = ['دلّة وفنجال', (g, r, q, C) => {
  const d = q > .6 ? 2 : q > .25 ? 1 : 0; backdrop(g, r, q, i => C.sky(i)); g.add(rect(0, 1010, 1000, 240), C.ac(0)); const m = 4 + d * 4; for (let i = 0; i < m; i++) { const w = 1000 / m; g.add(poly([[i * w, 1010], [(i + 1) * w, 1010], [(i + .5) * w, 1125]]), C.ac(1)); if (d) g.add(poly([[i * w, 1250], [(i + 1) * w, 1250], [(i + .5) * w, 1135]]), C.ac(2)); }
  g.at(430, 640, 0, 1.12, 1.12, () => {
    g.add('M120 -150C330 -200 370 60 250 200L190 260L165 225C270 110 260 -60 125 -80Z', C.land(1)); g.add('M-100 -110C-190 -150 -240 -230 -350 -235C-330 -180 -300 -150 -290 -100C-260 -30 -210 40 -120 60Z', C.land(0));
    const b = sym([[0, -200], [92, -195], [84, -120], [120, -40], [205, 110], [215, 250], [150, 340], [0, 350]]); g.within(b, () => { g.add(rect(-240, -210, 480, 580), C.land(0)); g.add('M-240 -70Q0 -30 240 -70V400H-240Z', C.land(2)); g.add('M-240 90Q0 140 240 90V400H-240Z', C.ac(3)); if (d) { const n = 5 + d * 2; for (let i = 0; i < n; i++) g.add(poly([[-220 + i * 440 / n, 180], [-220 + (i + .5) * 440 / n, 128], [-220 + (i + 1) * 440 / n, 180], [-220 + (i + .5) * 440 / n, 232]]), i % 2 ? C.gold : C.lt); for (let i = 0; i < n; i++) g.add(circ(-190 + i * 380 / (n - 1), -5, 17), C.ac(4)); } g.add('M-240 245Q0 295 240 245V400H-240Z', C.land(1)); if (d > 1) g.add('M-240 295Q0 340 240 295V400H-240Z', C.land(3)); });
    g.add(rrect(-105, -225, 210, 36, 14), C.gold); const lid = 'M0 -420C20 -350 95 -330 100 -225H-100C-95 -330 -20 -350 0 -420Z'; g.within(lid, () => { const n = [1, 3, 5][d]; for (let i = 0; i < n; i++) g.add(poly([[0, -430], [-110 + i * 220 / n, -220], [120, -220], [120, -430]]), C.ac(3 + i % 2)); }); g.add(circ(0, -425, 24), C.gold);
  });
  const cup = (x, y, s, k) => g.at(x, y, 0, s, s, () => { const p = 'M-95 0H95C90 110 60 150 38 160H-38C-60 150 -90 110 -95 0Z'; g.within(p, () => { g.add(rect(-100, 0, 200, 170), C.lt); g.add(rect(-100, 40, 200, 50), C.ac(k)); if (d) for (let i = 0; i < 4; i++) g.add(circ(-66 + i * 44, 65, 15), C.gold); }); g.add(ell(0, 0, 95, 24), C.land(3)); }); cup(820, 940, 1.05, 1); if (d) cup(640, 1040, .95, 2);
  if (d) for (const x of [785, 850]) g.line(`M${x} 890C${x - 35} 840 ${x + 35} 800 ${x} 750`, 1.6);
}];
S.whale = ['حوت', (g, r, q, C) => {
  const d = q > .6 ? 2 : q > .25 ? 1 : 0; backdrop(g, r, q, i => C.sky(i), { kind: r.p(['bands', 'rays', 'glass']) }); for (const [x, y, s] of [[180, 190, 1.05], [830, 160, 1]]) cloud(g, x, y, s, C.lt);
  crest(g, 700, 5 + d * 2, d, j => C.sea(j + 1), .5);
  g.at(500, 760, -4, 1.12, 1.12, () => {
    for (const s of [1, -1]) { g.add(`M-150 -205C-150 -330 ${-150 + s * 40} -400 ${-150 + s * 130} -370C${-150 + s * 150} -310 ${-150 + s * 110} -280 ${-150 + s * 70} -290C${-150 + s * 60} -340 -140 -300 -150 -205Z`, C.sea(1)); }
    g.add('M330 -40C380 -120 360 -200 290 -260C360 -270 400 -240 410 -200C430 -250 480 -270 540 -250C480 -190 460 -100 400 10Z'.replace('540', '440'), C.ac(0));
    const b = 'M-400 0C-400 -180 -230 -220 -80 -210C120 -200 200 -60 330 -60C400 -50 420 0 380 60C300 200 100 230 -80 230C-300 230 -400 140 -400 0Z';
    g.within(b, () => { g.add(rect(-420, -230, 860, 480), C.ac(1)); if (d) { const R = d > 1 ? 52 : 74; for (let i = 5; i >= 0; i--) for (let x = -420 + (i % 2) * R; x < 460; x += 2 * R) g.add(circ(x, -225 + i * R * .9, R), C.ac(1 + i % 2)); } const n = [3, 5, 7][d]; g.add('M-420 70C-200 130 150 110 420 20V260H-420Z', C.lt); for (let i = 1; i < n; i++) g.add(`M${-420} ${70 + i * 170 / n}C-200 ${130 + i * 120 / n} 150 ${110 + i * 120 / n} 420 ${20 + i * 190 / n}V260H-420Z`, i % 2 ? C.sky(1) : C.lt); });
    g.add('M-60 90C40 90 90 170 60 260C-30 250 -80 180 -60 90Z', C.ac(0)); g.add(circ(-255, 0, 36), C.lt); g.add(circ(-258, 2, 19), C.dk); g.line('M-395 50Q-320 95 -240 78', 1.4);
  });
  const n = 3 + d; for (let i = 0; i < n; i++) crest(g, 945 + i * 290 / n, 4 + d * 2, d, j => C.sea(i + j), i % 2 / 2);
}];
S.pineapple = ['أناناس', (g, r, q, C) => {
  const d = q > .6 ? 2 : q > .25 ? 1 : 0; backdrop(g, r, q, i => C.sky(i)); for (const [x, y, a] of [[90, 1150, 40], [910, 1150, -40], [90, 100, 140], [910, 100, -140]].slice(0, d ? 4 : 2)) { for (const k of [-34, 34, 0]) leaf(g, x, y, 270, a + k, C.leaf(k ? 0 : 1), C.leaf(k ? 1 : 2), .24); flower(g, x, y, 85, 6, C.ac(1), C.ac(2), C.gold, d ? 1 : 0); }
  g.at(500, 760, 0, 1, 1, () => { for (const [i, [a, l]] of [[-70, 330], [70, 330], [-48, 420], [48, 420], [-24, 480], [24, 480], [0, 520]].entries()) leaf(g, 0, -190, l, a, C.leaf(i % 2), C.leaf(i % 2 + 1), .16); const b = sym([[0, -290], [170, -250], [250, -60], [240, 180], [150, 350], [0, 385]]);
    g.within(b, () => { g.add(rect(-280, -300, 560, 720), C.land(0)); const s = [120, 86, 66][d], rows = Math.ceil(740 / s); for (let i = 0; i <= rows; i++) for (let j = -3 - d; j <= 3 + d; j++) { const x = (j + (i % 2) / 2) * s * 1.9, y = -300 + i * s; if (Math.abs(x) > 330) continue; g.add(poly([[x, y - s], [x + s * .95, y], [x, y + s], [x - s * .95, y]]), C.T.land[(i + (j & 1)) % (d ? 2 : 1) ? 1 : 0]); g.add(d ? poly([[x, y - s * .5], [x + s * .45, y], [x, y + s * .5], [x - s * .45, y]]) : circ(x, y, s * .3), d > 1 && (i + j) % 2 ? C.ac(3) : C.gold); } }); });
}];
S.mushroom = ['فطر الغابة', (g, r, q, C) => {
  const d = q > .6 ? 2 : q > .25 ? 1 : 0; backdrop(g, r, q, i => C.sky(i)); waveRow(g, 960, 400, 1, 34, 1, j => C.leaf(j), 1 + d);
  const mu = (x, y, s, k, dd) => g.at(x, y, 0, s, s, () => { const st = 'M-62 -160C-55 -40 -85 60 -100 150Q0 190 100 150C85 60 55 -40 62 -160Z'; g.within(st, () => { g.add(rect(-120, -170, 240, 350), C.lt); if (dd) { const n = 2 + dd; for (let i = 0; i < n; i++) if (i % 2) g.add(rect(-120, -90 + i * 270 / n, 240, 270 / n), C.land(2)); } }); g.within('M-215 -170Q0 -70 215 -170Q0 -250 -215 -170Z', () => { const n = 4 + dd * 3; for (let i = 0; i < n; i++) g.at(0, -330, 130 + (i + .5) * 100 / n, 1, 1, () => g.add(wedge(0, 400, 50 / n / 180 * PI * 1.03), C.land(i % 2 * 2))); });
    const cap = 'M-280 -170C-290 -400 -120 -480 0 -480C120 -480 290 -400 280 -170C190 -210 -190 -210 -280 -170Z'; g.within(cap, () => { g.add(rect(-300, -490, 600, 330), C.ac(k)); if (dd) g.add('M-300 -270Q0 -340 300 -270V-150H-300Z', C.ac(k + 1)); for (const [x, y, R] of [[-10, -385, 58], [-160, -330, 44], [150, -320, 50], [-60, -260, 32], [70, -262, 30], [-220, -230, 30], [225, -225, 28]].slice(0, 3 + dd * 2)) { g.add(circ(x, y, R), C.lt); if (dd > 1 && R > 40) g.add(circ(x, y, R * .52), C.gold); } }); });
  mu(230, 950, .72, 2, d ? 1 : 0); mu(800, 980, .62, 4, 0); mu(520, 1000, 1.3, 0, d); waveRow(g, 1130, 300, 1.5, 22, 3, j => C.leaf(j + 1), 1 + d); for (const [i, [x, y]] of [[100, 1130], [860, 1150], [330, 1180], [650, 1190]].slice(0, 2 + d).entries()) flower(g, x, y, 56, 5 + i % 2, C.ac(i + 1), C.ac(i), C.gold, 0); if (d) g.at(850, 330, 18, .36, .36, () => butterfly(g, i => i === 7 ? C.dk : C.ac(i + 3), 1));
}];
S.icecream = ['آيس كريم', (g, r, q, C) => {
  const d = q > .6 ? 2 : q > .25 ? 1 : 0; backdrop(g, r, q, i => C.sky(i)); g.at(500, 620, 0, 1.1, 1.1, () => {
    const cone = 'M-190 40H190L20 540Q0 570 -20 540Z'; g.within(cone, () => { g.add(rect(-200, 30, 400, 550), C.land(0)); const s = [105, 74, 56][d]; for (let i = 0; i < 560 / s; i++) for (let j = -4; j <= 4; j++) { const x = (j + (i % 2) / 2) * s * 1.3, y = 40 + i * s; if (i % 2 || 1) g.add(poly([[x, y - s], [x + s * .65, y], [x, y + s], [x - s * .65, y]]), C.T.land[i % 2]); } });
    const sc = (x, y, R, k) => { const p = `M${x - R} ${y}A${R} ${R} 0 0 1 ${x + R} ${y}Q${x + R * 1.12} ${y + R * .42} ${x + R * .72} ${y + R * .34}Q${x + R * .55} ${y + R * .72} ${x + R * .25} ${y + R * .4}Q${x} ${y + R * .8} ${x - R * .25} ${y + R * .4}Q${x - R * .55} ${y + R * .72} ${x - R * .72} ${y + R * .34}Q${x - R * 1.12} ${y + R * .42} ${x - R} ${y}Z`; g.within(p, () => { g.add(rect(x - R * 1.2, y - R * 1.1, R * 2.4, R * 2.2), C.ac(k)); const n = d; for (let i = 0; i < n; i++) g.add(`M${x - R * 1.2} ${y - R * .35 + i * R * .4}Q${x - R * .5} ${y - R * .7 + i * R * .4} ${x} ${y - R * .35 + i * R * .4}T${x + R * 1.2} ${y - R * .35 + i * R * .4}V${y + R}H${x - R * 1.2}Z`, C.ac(k + 1 + i)); }); if (d) for (const [a, b, t] of [[-.5, -.5, 30], [.1, -.75, -20], [.55, -.4, 60], [-.1, -.1, 10], [.4, .1, -50], [-.6, .1, 80]].slice(0, 2 + d * 2)) g.at(x + a * R, y + b * R, t, 1, 1, () => g.add(rrect(-24, -9, 48, 18, 8), C.lt)); };
    sc(-105, -20, 140, 1); sc(110, -20, 140, 3); sc(0, -210, 155, 0); g.add(circ(0, -395, 46), C.ac(4)); g.line('M0 -438Q20 -500 70 -510', 1.8); leaf(g, 66, -508, 90, 80, C.leaf(0), C.leaf(1)); });
  for (const [i, [x, y]] of [[130, 200], [870, 230], [140, 900], [860, 920], [110, 560], [900, 580]].slice(0, 2 + d * 2).entries()) i % 2 ? star(g, x, y, 56, C.gold, d > 1 ? C.lt : null) : flower(g, x, y, 66, 6, C.ac(i + 1), C.ac(i + 2), C.gold, d ? 1 : 0);
}];
S.garden = ['بلاط الزهور', (g, r, q, C) => {
  const n = q < .25 ? 2 : q < .6 ? 3 : 4, m = q < .25 ? 3 : q < .6 ? 4 : 5, s = 1000 / n, t = 1250 / m, kinds = [r.i(0, 3), r.i(0, 3)];
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = (i + .5) * s, y = (j + .5) * t, k = i + j, R = Math.min(s, t) * .46; g.add(rect(i * s, j * t, s, t), C.sky(k)); if (q > .12) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.add(`M${f1(x + a * s / 2)} ${f1(y + b * t / 2)}h${f1(-a * s * .3)}Q${f1(x + a * s * .24)} ${f1(y + b * t * .24)} ${f1(x + a * s / 2)} ${f1(y + b * t * .2)}Z`, C.leaf(k)); const kd = (kinds[k % 2] + (k % 2)) % 4; if (kd === 0) flower(g, x, y, R, 8, C.ac(k), C.ac(k + 1), C.gold, 1); else if (kd === 1) { g.add(poly(starP(x, y, R, R * .62, 8)), C.ac(k + 1)); flower(g, x, y, R * .6, 6, C.ac(k + 2), C.lt, C.gold, 0); } else if (kd === 2) for (let z = 0; z < 4; z++) leaf(g, x, y, R * 1.05, 45 + z * 90, C.ac(k), C.ac(k + 1), .34); else { for (let z = 0; z < 6; z++) g.at(x, y, z * 60, 1, 1, () => { g.add(petal(R * .12, R, R * .33), C.ac(k + z % 2)); }); g.add(circ(x, y, R * .26), C.gold); } }
}];
export const SCENES = Object.keys(S);

export function make(style, seed, q) {
  const r = rng(seed); let g;
  if (style === 'mandala') g = genMandala(r, q); else if (style === 'kaleido') g = genKaleido(r, q); else if (style === 'star') g = genStar(r, q);
  else { const [name, fn] = S[style]; g = new Art(1000, 1250, lerp(4.4, 2.6, q)); const C = theme(r, q); fn(g, r, q, C); g.name = name; }
  return g;
}

/* ---------- التحليل: ما الظاهر فعلاً من كل شكل، وأين يوضع رقمه ---------- */
export function analyse(g, S = 640) {
  const k = S / g.w, w = S, h = Math.round(g.h * k), cv = new OffscreenCanvas(w, h), x = cv.getContext('2d', { willReadFrequently: true }), n = g.items.length;
  x.setTransform(k, 0, 0, k, 0, 0); x.lineJoin = 'round'; x.strokeStyle = '#000';
  g.items.forEach((it, i) => {
    if (it.clip) { x.save(); for (const c of it.clip) x.clip(c); }
    x.lineWidth = g.lw * (it.line || 1);
    if (!it.line) { const id = i + 1, a = id & 255, b = id >> 8; x.fillStyle = `rgb(${a},${b + 40},${(a * 7 + b * 13 + 91) & 255})`; x.fill(it.p); }
    x.stroke(it.p); if (it.clip) x.restore();
  });
  const D = x.getImageData(0, 0, w, h).data, N = w * h, L = new Uint16Array(N);
  for (let i = 0, j = 0; i < N; i++, j += 4) { const a = D[j], b = D[j + 1] - 40; if (b >= 0 && b < 20 && D[j + 2] === ((a * 7 + b * 13 + 91) & 255)) { const id = a | b << 8; if (id <= n) L[i] = id; } }
  const T = new Float32Array(N), q2 = Math.SQRT2; // بُعد كل نقطة عن أقرب حدّ
  for (let y = 0, i = 0; y < h; y++) for (let X = 0; X < w; X++, i++) { const l = L[i]; if (!l) continue; let m = 1e3; if (!X || !y || X === w - 1) m = 1; else { const f = (j, c) => { const v = L[j] === l ? T[j] + c : 1; if (v < m) m = v; }; f(i - 1, 1); f(i - w, 1); f(i - w - 1, q2); f(i - w + 1, q2); } T[i] = m; }
  for (let i = N - 1; i >= 0; i--) { const l = L[i]; if (!l) continue; const X = i % w; let m = T[i]; if (X === w - 1 || i >= N - w || !X) m = Math.min(m, 1); else { const f = (j, c) => { const v = L[j] === l ? T[j] + c : 1; if (v < m) m = v; }; f(i + 1, 1); f(i + w, 1); f(i + w + 1, q2); f(i + w - 1, q2); } T[i] = m; }
  const seen = new Uint8Array(N), st = new Int32Array(N), R = g.items.map(() => ({ labels: [], r: 0 }));
  for (let i = 0; i < N; i++) if (L[i] && !seen[i]) {
    const l = L[i]; let sp = 0, best = i, cnt = 0, sx = 0, sy = 0; st[sp++] = i; seen[i] = 1;
    const mem = [];
    while (sp) { const p = st[--sp]; cnt++; if (T[p] > T[best]) best = p; const X = p % w; sx += X; sy += (p / w | 0); mem.push(p); if (X && L[p - 1] === l && !seen[p - 1]) { seen[p - 1] = 1; st[sp++] = p - 1; } if (X < w - 1 && L[p + 1] === l && !seen[p + 1]) { seen[p + 1] = 1; st[sp++] = p + 1; } if (p >= w && L[p - w] === l && !seen[p - w]) { seen[p - w] = 1; st[sp++] = p - w; } if (p < N - w && L[p + w] === l && !seen[p + w]) { seen[p + w] = 1; st[sp++] = p + w; } }
    if (cnt < 8) continue;
    const cx = sx / cnt, cy = sy / cnt, lim = T[best] * .93; let bd = 1e9, bp = best; // من بين النقاط الأوسع خذ الأقرب للمنتصف
    for (const p of mem) if (T[p] >= lim) { const e = (p % w - cx) ** 2 + ((p / w | 0) - cy) ** 2; if (e < bd) { bd = e; bp = p; } }
    const rr = T[bp] / k, o = R[l - 1]; o.labels.push([(bp % w + .5) / k, ((bp / w | 0) + .5) / k, rr]); if (rr > o.r) o.r = rr;
  }
  const MIN = 5.2; const cols = []; let total = 0;
  g.items.forEach((it, i) => { if (it.line) return; const o = R[i]; it.r = o.r; it.labels = o.labels.filter(l => l[2] >= Math.max(MIN, o.r * .3)); it.hidden = o.r < 1.2; it.auto = !it.hidden && o.r < MIN; });
  const use = new Map(); g.items.forEach(it => { if (!it.line && !it.hidden && !it.auto) { use.set(it.c, (use.get(it.c) || 0) + 1); total++; } });
  cols.push(...[...use].sort((a, b) => b[1] - a[1]).map(e => e[0]));
  g.items.forEach(it => { if (it.line || it.hidden) return; let i = cols.indexOf(it.c); if (i < 0) { let bd = 1e9; cols.forEach((c, j) => { const d = dE(c, it.c); if (d < bd) { bd = d; i = j; } }); } it.n = i; });
  g.cols = cols; g.total = total; g.count = cols.map(c => use.get(c)); return g;
}

/* ---------- الرسم ---------- */
export function paint(x, g, colorOf, o = {}) {
  x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = o.ink || '#26222E';
  for (const [i, it] of g.items.entries()) {
    if (it.hidden) continue;
    if (it.clip) { x.save(); for (const c of it.clip) x.clip(c); }
    if (!it.line) { x.fillStyle = colorOf(it, i); x.fill(it.p); o.after?.(it, i, x); }
    x.lineWidth = g.lw * (it.line || 1) * (o.lw || 1); x.stroke(it.p);
    if (it.clip) x.restore();
  }
}
