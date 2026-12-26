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

/* ---------- مشاهد الدفعة الثانية ---------- */
const lvl = q => q > .6 ? 2 : q > .25 ? 1 : 0;
function bars(g, clip, x0, y0, x1, y1, n, cs, up) { g.within(clip, () => { for (let i = 0; i < n; i++) g.add(up ? rect(x0 + (x1 - x0) * i / n, y0, x1 - x0, y1 - y0) : rect(x0, y0 + (y1 - y0) * i / n, x1 - x0, y1 - y0), cs(i)); }); }
function scales(g, clip, x0, y0, x1, y1, R, cs) { g.within(clip, () => { g.add(rect(x0 - R, y0 - R, x1 - x0 + 2 * R, y1 - y0 + 2 * R), cs(0)); for (let i = Math.ceil((y1 - y0) / R); i >= 0; i--) for (let x = x0 + (i % 2) * R, k = 0; x < x1 + R; x += 2 * R, k++) g.add(circ(x, y0 + i * R, R), cs(i + (i % 2 ? k : 0))); }); }
function fan(g, x, y, R, n, cs, rot = 0) { for (let i = 0; i < n; i++) g.at(x, y, rot + i * 360 / n, 1, 1, () => g.add(wedge(0, R, PI / n), cs(i))); }
function eye(g, x, y, R, C) { g.add(circ(x, y, R), C.lt); g.add(circ(x + R * .12, y + R * .1, R * .56), C.dk); }
function skyBits(g, C, d, pts) { for (const [i, [x, y, k]] of pts.slice(0, 2 + d * 2).entries()) k === 'c' ? cloud(g, x, y, 1, C.lt) : k === 's' ? star(g, x, y, 46, C.gold) : flower(g, x, y, 62, 6, C.ac(i + 1), C.ac(i + 2), C.gold, d ? 1 : 0); }
const arch = (x, y, w, h) => `M${f1(x - w)} ${y}V${f1(y - h * .55)}C${f1(x - w)} ${f1(y - h * .85)} ${f1(x - w * .3)} ${f1(y - h * .9)} ${x} ${f1(y - h)}C${f1(x + w * .3)} ${f1(y - h * .9)} ${f1(x + w)} ${f1(y - h * .85)} ${f1(x + w)} ${f1(y - h * .55)}V${y}Z`;

S.car = ['سيارة', (g, r, q, C) => {
  const d = lvl(q); backdrop(g, r, q, i => C.sky(i)); skyBits(g, C, d, [[190, 190, 'c'], [800, 260, 'c'], [480, 130, 'c']]);
  const b = [2, 4, 6][d]; for (let i = 0; i < b; i++) { const w = 1000 / b, h = [330, 430, 270, 480, 360, 300][i]; bars(g, rect(i * w, 830 - h, w, h + 40), i * w, 830 - h, i * w + w, 870, 1 + d, j => C.land(i + j)); if (d) for (let y = 0; y < d + 1; y++) for (const s of [.3, .7]) g.add(rect(i * w + w * s - 20, 860 - h + y * 90, 40, 50), C.gold); }
  g.add(rect(0, 860, 1000, 390), C.land(3)); const m = 3 + d; for (let i = 0; i < m; i++) g.add(rect(40 + i * 960 / m, 1120, 600 / m, 34), C.lt); if (d) for (let i = 0; i < 6 * d; i++) g.add(rect(i * 1000 / (6 * d), 1200, 1000 / (6 * d), 50), i % 2 ? C.lt : C.ac(0));
  g.at(500, 860, 0, 1.12, 1.12, () => {
    const top = 'M-230 -60C-190 -190 -150 -240 -60 -245H80C170 -240 210 -160 250 -60Z'; g.add(top, C.ac(0)); g.add('M-190 -70C-160 -170 -130 -208 -55 -210H-15V-70Z', C.sky(2)); g.add('M20 -210H75C140 -206 170 -150 200 -70H20Z', C.sky(2)); if (d) { g.add('M-150 -70L-90 -208H-55L-110 -70Z', C.lt); g.add('M70 -70L95 -205L125 -195L110 -70Z', C.lt); }
    const body = 'M-390 80C-410 -20 -360 -60 -260 -66H250C360 -56 400 -20 395 80Q390 110 350 110H-350Q-390 110 -390 80Z'; g.within(body, () => { g.add(rect(-420, -80, 840, 220), C.ac(0)); if (d) { g.add(rect(-420, 0, 840, 34), C.ac(1)); g.add(rect(-420, 62, 840, 60), C.ac(2)); } if (d > 1) for (let i = 0; i < 9; i++) g.add(circ(-370 + i * 92, 17, 14), C.lt); }); g.line('M2 -66V100', 1); g.add(rrect(30, -40, 60, 18, 8), C.lt); g.add(ell(368, -5, 24, 32), C.gold); g.add(ell(-370, -5, 18, 28), C.ac(3));
    for (const x of [-220, 225]) { g.add(circ(x, 110, 92), C.dk); g.add(circ(x, 110, 60), C.lt); if (d) fan(g, x, 110, 58, d > 1 ? 10 : 6, i => i % 2 ? C.lt : C.land(1)); g.add(circ(x, 110, 22), C.gold); }
  });
}];
S.mosque = ['مسجد', (g, r, q, C) => {
  const d = lvl(q); backdrop(g, r, q, i => C.sky(i), { x: 500, y: 640 }); moon(g, 200, 190, 90, C.gold, null); for (const [x, y] of [[800, 150], [330, 330], [690, 330], [860, 380]].slice(0, 1 + d)) star(g, x, y, 42, C.gold);
  for (const x of [130, 870]) { g.add(rect(x - 48, 480, 96, 620), C.lt); if (d) for (let i = 0; i < 2 + d * 2; i++) if (i % 2) g.add(rect(x - 48, 480 + i * 620 / (2 + d * 2), 96, 620 / (2 + d * 2)), C.land(0)); g.add(rect(x - 70, 640, 140, 34), C.land(1)); g.add(rect(x - 70, 460, 140, 34), C.land(1)); g.add(arch(x, 600, 24, 90), C.sea(1)); g.add(`M${x - 56} 460C${x - 56} 390 ${x - 10} 380 ${x} 310C${x + 10} 380 ${x + 56} 390 ${x + 56} 460Z`, C.sea(0)); g.add(circ(x, 300, 15), C.gold); }
  const dome = 'M250 700C190 520 420 480 500 350C580 480 810 520 750 700Z', n = [3, 7, 9][d]; g.within(dome, () => { for (let i = 0; i < n; i++) { const t = 1 - 2 * i / n, w = 300 * t; g.add(i ? `M500 340C${f1(500 + w * 1.35)} 520 ${f1(500 + w * 1.2)} 600 ${f1(500 + w * .85)} 710H150V340Z` : rect(150, 330, 700, 390), i % 2 ? C.sea(1) : C.sea(0)); } }); g.line('M500 350V300', 2); moon(g, 500, 270, 34, C.gold);
  g.add(rect(210, 700, 580, 44), C.land(1)); if (d) for (let i = 0; i < 8 * d; i++) g.add(poly([[210 + i * 580 / 8 / d, 744], [210 + (i + 1) * 580 / 8 / d, 744], [210 + (i + .5) * 580 / 8 / d, 706]]), C.gold); g.add(rect(190, 744, 620, 360), C.lt); if (d > 1) for (let i = 0; i < 6; i++) if (i % 2) g.add(rect(190, 744 + i * 60, 620, 60), C.land(0));
  g.add(arch(500, 1104, 120, 330), C.land(1)); g.add(arch(500, 1104, 88, 275), C.ac(0)); if (d) { g.within(arch(500, 1104, 88, 275), () => { g.add(rect(400, 960, 200, 160), C.ac(1)); fan(g, 500, 960, 130, 12, i => i > 2 && i < 9 ? C.ac(1) : C.ac(i % 2 ? 0 : 2)); g.add(rect(400, 985, 200, 140), C.land(3)); }); g.line('M500 985V1104'); }
  for (const x of [280, 720]) { g.add(arch(x, 1010, 56, 200), C.land(1)); g.add(arch(x, 1010, 38, 160), C.sea(1)); if (d) fan(g, x, 940, 34, 8, i => i % 2 ? C.gold : C.ac(2)); }
  g.add(rect(0, 1104, 1000, 146), C.leaf(0)); const k = [2, 5, 9][d]; for (let i = 0; i < k; i++) g.add(poly([[i * 1000 / k, 1250], [(i + 1) * 1000 / k, 1250], [(i + .5) * 1000 / k, 1130]]), C.leaf(1));
}];
S.cat = ['قطة', (g, r, q, C) => {
  const d = lvl(q); backdrop(g, r, q, i => C.sky(i)); g.add(rect(0, 1110, 1000, 140), C.land(0)); if (d) for (let i = 0; i < 4 * d; i++) if (i % 2) g.add(rect(i * 250 / d, 1110, 250 / d, 140), C.land(1));
  g.at(500, 640, 0, 1.08, 1.08, () => {
    const F = C.ac(0), G2 = C.ac(1); g.add('M190 420C330 440 400 330 350 210C330 160 270 170 285 225C310 300 270 350 170 330Z', G2);
    const b = sym([[0, 30], [150, 60], [215, 260], [200, 430], [0, 445]]); g.within(b, () => { g.add(rect(-260, 0, 520, 480), F); const n = [0, 3, 5][d]; for (const s of [1, -1]) for (let i = 0; i < n; i++) g.add(`M${s * 260} ${130 + i * 300 / n}L${s * 95} ${160 + i * 300 / n}L${s * 260} ${190 + i * 290 / n}Z`, G2); }); g.add(sym([[0, 120], [85, 170], [100, 330], [0, 420]]), C.lt);
    for (const s of [1, -1]) g.add(ell(s * 85, 430, 70, 36), G2);
    for (const s of [1, -1]) { g.add(poly([[s * 225, -120], [s * 210, -370], [s * 60, -265]]), F); g.add(poly([[s * 190, -190], [s * 187, -315], [s * 105, -255]]), C.ac(2)); }
    const h = sym([[0, -290], [150, -265], [245, -130], [190, 30], [0, 85]]); g.within(h, () => { g.add(rect(-280, -310, 560, 420), F); for (const x of d ? [-60, 0, 60] : [0]) g.add(poly([[x - 26, -310], [x + 26, -310], [x, -190]]), G2); if (d) for (const s of [1, -1]) for (const y of d > 1 ? [-90, -30, 30] : [-60, 10]) g.add(poly([[s * 270, y - 22], [s * 270, y + 22], [s * 165, y]]), G2); });
    for (const s of [1, -1]) { g.add(ell(s * 98, -110, 52, 58), C.leaf(0)); g.add(ell(s * 98, -110, 18, 46), C.dk); g.add(circ(s * 98 + 14, -132, 11), C.lt); g.add(ell(s * 42, -5, 50, 38), C.lt); g.line(`M${s * 80} 0L${s * 270} -30M${s * 80} 12L${s * 270} 25`); } g.add('M-26 -45H26L0 -14Z', C.ac(2));
    g.add('M-150 62Q0 130 150 62L142 100Q0 168 -142 100Z', C.ac(3)); g.add(circ(0, 142, 30), C.gold);
  });
  const ball = (x, y, R) => { g.add(circ(x, y, R), C.ac(4)); g.within(circ(x, y, R), () => { for (let i = 0; i < 2 + d; i++) if (i % 2 === 0) g.add(`M${x - R} ${y - R + i * R * .6}Q${x} ${y - R * .3 + i * R * .6} ${x + R} ${y - R + i * R * .6}V${y - R * .7 + i * R * .6}Q${x} ${y + i * R * .6} ${x - R} ${y - R * .7 + i * R * .6}Z`, C.ac(5)); }); }; ball(150, 1090, 90); if (d) { ball(870, 1130, 72); skyBits(g, C, d - 1, [[130, 200, 'f'], [870, 220, 'f'], [110, 560, 'f'], [890, 600, 'f']]); }
}];
S.train = ['قطار', (g, r, q, C) => {
  const d = lvl(q); backdrop(g, r, q, i => C.sky(i)); for (const [x, y, R] of [[330, 420, 62], [250, 300, 82], [140, 170, 100]]) g.add(circ(x, y, R), C.lt); waveRow(g, 760, 500, 1, 45, 1, j => C.leaf(j), 1 + d);
  g.add(rect(0, 1075, 1000, 175), C.land(0)); const m = [5, 8, 11][d]; for (let i = 0; i < m; i++) g.add(rect((i + .2) * 1000 / m, 1096, 600 / m, 62), C.land(1)); g.add(rect(0, 1072, 1000, 26), C.land(3));
  const wh = (x, R) => { g.add(circ(x, 1072 - R, R), C.ac(3)); if (d) fan(g, x, 1072 - R, R * .74, d > 1 ? 8 : 6, i => i % 2 ? C.lt : C.gold); g.add(circ(x, 1072 - R, R * .3), C.dk); };
  g.add(rect(690, 700, 290, 270), C.ac(4)); bars(g, rect(690, 850, 290, 120), 690, 850, 980, 970, 2 + d, i => C.ac(4 + i % 2)); for (let i = 0; i < 2 + d; i++) g.add(rrect(710 + i * 270 / (2 + d), 730, 220 / (2 + d), 90, 10), C.sky(2)); g.add(rrect(670, 670, 320, 44, 14), C.ac(1)); g.add(rect(655, 930, 40, 28), C.dk);
  g.add(rect(400, 610, 260, 360), C.ac(0)); g.add(rrect(370, 570, 320, 56, 18), C.ac(1)); g.add(rrect(440, 660, 180, 130, 14), C.sky(2)); if (d) { g.line('M530 660V790'); bars(g, rect(400, 830, 260, 140), 400, 830, 660, 970, 2 + d, i => C.ac(i % 2 * 2)); }
  const bo = rrect(110, 740, 300, 230, 40); bars(g, bo, 110, 740, 410, 970, [2, 4, 6][d], i => C.ac(i % 2 ? 1 : 2), 1); g.add(poly([[190, 740], [270, 740], [258, 620], [202, 620]]), C.ac(3)); g.add(rrect(172, 575, 116, 50, 14), C.gold); g.add('M320 740C320 680 390 680 390 740Z', C.gold); g.add(circ(110, 850, 52), C.gold); g.add(circ(110, 850, 28), C.lt); g.add(poly([[120, 970], [30, 1066], [200, 1066], [200, 970]]), C.ac(0)); if (d) for (const x of [95, 145]) g.line(`M${x + 40} 972L${x - 20} 1064`);
  g.add(rect(110, 955, 560, 30), C.dk); wh(270, 62); wh(400, 62); wh(570, 90); wh(770, 56); wh(910, 56); if (d) { cloud(g, 800, 210, 1.1, C.lt); g.add(circ(560, 170, 74), C.gold); }
}];
S.house = ['بيت الحديقة', (g, r, q, C) => {
  const d = lvl(q); backdrop(g, r, q, i => C.sky(i)); g.add(circ(850, 170, 88), C.gold); if (d) g.add(circ(850, 170, 56), C.lt); cloud(g, 180, 200, 1.1, C.lt); waveRow(g, 960, 400, 1, 26, 0, j => C.leaf(j), 1 + d);
  const tree = (x, y) => { g.add(rect(x - 20, y - 150, 40, 170), C.land(3)); if (!d) g.add(circ(x, y - 230, 120), C.leaf(1)); else scales(g, circ(x, y - 230, 120), x - 120, y - 350, x + 120, y - 110, d > 1 ? 40 : 58, i => C.leaf(i % 2 + 1)); for (const [a, b] of [[-45, -260], [40, -290], [30, -190], [-50, -180]].slice(0, 2 + d)) g.add(circ(x + a, y + b, 19), C.ac(3)); }; tree(110, 1010); if (d) tree(900, 1010);
  g.add(rect(660, 380, 80, 180), C.land(3)); g.add(rect(645, 365, 110, 34), C.land(1)); const wl = rect(240, 640, 520, 400); g.add(wl, C.lt); if (d) bars(g, wl, 240, 640, 760, 1040, 4 * d, i => i % 2 ? C.lt : C.land(2));
  const rf = poly([[500, 330], [820, 650], [180, 650]]); if (!d) g.add(rf, C.ac(0)); else scales(g, rf, 180, 340, 820, 650, d > 1 ? 40 : 54, i => C.ac(i % 2)); g.add(circ(500, 540, 58), C.lt); fan(g, 500, 540, 44, d ? 8 : 4, i => i % 2 ? C.sky(1) : C.gold);
  g.add('M430 1040V850C430 770 570 770 570 850V1040Z', C.ac(2)); if (d) { g.add(rrect(452, 850, 40, 70, 8), C.gold); g.add(rrect(508, 850, 40, 70, 8), C.gold); g.add(rrect(452, 940, 96, 80, 8), C.ac(4)); } g.add(circ(552, 930, 9), C.dk);
  for (const x of [330, 670]) { g.add(rect(x - 62, 730, 124, 130), C.ac(3)); for (const a of [0, 1]) for (const b of [0, 1]) g.add(rect(x - 50 + a * 52, 742 + b * 56, 48, 50), C.sky(1)); g.add(rect(x - 74, 860, 148, 30), C.land(1)); for (const k of [-46, 0, 46]) g.add(circ(x + k, 852, 22), C.ac(k ? 1 : 0)); }
  g.add('M440 1040H560L680 1250H320Z', C.land(0)); if (d) for (let i = 1; i < 3 + d; i += 2) g.add(poly([[440 - i * 24, 1040 + i * 42], [560 + i * 24, 1040 + i * 42], [584 + i * 24, 1082 + i * 42], [416 - i * 24, 1082 + i * 42]]), C.land(1)); for (const [i, [x, y]] of [[110, 1160], [890, 1160], [230, 1200], [770, 1200], [280, 1090], [720, 1090]].slice(0, 2 + d * 2).entries()) flower(g, x, y, 52, 6, C.ac(i), C.ac(i + 1), C.gold, d > 1 ? 1 : 0);
}];
S.castle = ['قلعة', (g, r, q, C) => {
  const d = lvl(q); backdrop(g, r, q, i => C.sky(i)); for (const [x, y] of [[140, 170], [870, 220]]) cloud(g, x, y, .95, C.lt); waveRow(g, 1000, 300, 1, 30, 2, j => C.leaf(j), 1 + d);
  const brick = (x, y, w, h, k) => { const c = rect(x, y, w, h); g.within(c, () => { g.add(c, C.land(k)); if (!d) return; const m = d > 1 ? 58 : 84, R = Math.ceil(h / m); for (let i = 0; i < R; i++) for (let j = -1; j < w / m / 1.6 + 1; j++) if ((i + j) % (d > 1 ? 2 : 3) === 0) g.add(rect(x + (j + (i % 2) / 2) * m * 1.6, y + i * m, m * 1.6, m), C.land(k + 1)); }); };
  const cone = (x, y, w, h, k) => { bars(g, poly([[x - w, y], [x + w, y], [x, y - h]]), x - w, y - h, x + w, y, [2, 3, 4][d], i => C.ac(k + i % 2)); g.line(`M${x} ${y - h}V${y - h - 60}`, 1.5); g.add(poly([[x, y - h - 62], [x + 62, y - h - 38], [x, y - h - 14]]), C.ac(k + 2)); };
  brick(400, 430, 200, 300, 0); cone(500, 440, 130, 210, 0); g.add(arch(500, 640, 34, 120), C.gold); brick(250, 700, 500, 360, 0); for (let i = 0; i < 6; i++) if (i % 2 === 0) g.add(rect(250 + i * 100, 650, 100, 56), C.land(1));
  for (const [x, k] of [[190, 1], [810, 1]]) { brick(x - 85, 560, 170, 510, 0); g.add(rect(x - 100, 545, 200, 36), C.land(3)); cone(x, 550, 118, 230, k); g.add(arch(x, 740, 30, 110), C.gold); g.add(arch(x, 940, 30, 110), C.gold); }
  g.add(arch(500, 1062, 105, 270), C.land(3)); g.within(arch(500, 1062, 80, 225), () => { bars(g, rect(400, 830, 200, 240), 400, 830, 600, 1070, 2 + d * 2, i => C.ac(3 + i % 2), 1); }); if (d) for (const x of [345, 655]) g.add(arch(x, 900, 28, 110), C.gold); g.add('M420 1062H580L720 1250H280Z', C.land(2)); if (d) for (let i = 0; i < 3; i++) g.line(`M${400 - i * 38} ${1100 + i * 50}H${600 + i * 38}`); for (const [i, [x, y]] of [[110, 1160], [890, 1170], [230, 1210], [790, 1100]].slice(0, 2 + d).entries()) flower(g, x, y, 54, 6, C.ac(i), C.ac(i + 1), C.gold, d ? 1 : 0);
}];
S.fruits = ['سلة فواكه', (g, r, q, C) => {
  const d = lvl(q); backdrop(g, r, q, i => C.sky(i)); g.add(rect(0, 1060, 1000, 190), C.land(2)); if (d) for (let i = 0; i < 5 * d; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) g.add(rect(i * 200 / d, 1060 + j * 95, 200 / d, 95), C.ac(0));
  g.line('M170 800C200 180 800 180 830 800', 9); g.add('M150 800C180 150 820 150 850 800H800C780 215 220 215 200 800Z', C.land(1)); if (d) for (let i = 0; i < 9; i++) { const a = PI + PI * (i + .5) / 9; g.line(`M${f1(500 + Math.cos(a) * 303)} ${f1(790 + Math.sin(a) * 440)}L${f1(500 + Math.cos(a) * 350)} ${f1(790 + Math.sin(a) * 490)}`); }
  g.at(330, 610, -14, 1, 1, () => { g.add('M0 -140C60 -190 170 -150 165 -20C160 90 80 160 0 130C-80 160 -160 90 -165 -20C-170 -150 -60 -190 0 -140Z', C.T.ac[0]); if (d) g.add('M-105 -90C-140 -50 -140 20 -110 60C-90 20 -90 -50 -105 -90Z', C.lt); g.line('M0 -140Q0 -190 25 -215', 2.4); leaf(g, 12, -180, 110, 65, C.leaf(0), C.leaf(1)); });
  g.at(690, 620, 0, 1, 1, () => { g.add(circ(0, 0, 145), C.T.ac[1]); if (d) { g.add(circ(0, 0, 120), C.lt); fan(g, 0, 0, 108, d > 1 ? 12 : 8, i => i % 2 ? C.gold : C.T.ac[3]); g.add(circ(0, 0, 18), C.lt); } });
  g.at(500, 500, 0, 1, 1, () => { const R = [66, 52, 46][d], rows = [2, 3, 4][d]; for (let i = rows; i >= 0; i--) for (let j = 0; j <= rows - i; j++) g.add(circ((j - (rows - i) / 2) * R * 1.8, i * R * 1.5 - 60, R), C.ac((i + j) % 2 + 2)); g.line('M0 -100V-190', 2.5); leaf(g, 0, -170, 130, -70, C.leaf(1), C.leaf(0)); leaf(g, 0, -170, 130, 70, C.leaf(0), C.leaf(1)); });
  const b = 'M140 780H860L780 1110Q770 1150 730 1150H270Q230 1150 220 1110Z'; g.within(b, () => { g.add(rect(120, 770, 760, 400), C.land(0)); const m = [5, 8, 12][d], n = [3, 4, 5][d]; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if ((i + j) % 2) g.add(rect(120 + j * 760 / m, 800 + i * 360 / n, 760 / m, 360 / n), C.land(1)); }); g.add(rrect(115, 760, 770, 58, 26), C.land(3)); if (d) for (let i = 0; i < 7; i++) g.add(circ(185 + i * 105, 789, 18), C.gold);
}];
S.elephant = ['فيل', (g, r, q, C) => {
  const d = lvl(q); backdrop(g, r, q, i => C.sky(i)); waveRow(g, 1030, 300, 1, 20, 1, j => C.leaf(j), 1 + d); skyBits(g, C, d, [[180, 170, 'c'], [820, 200, 'c'], [90, 1150, 'f'], [910, 1160, 'f'], [500, 1180, 'f'], [500, 120, 'c']]);
  g.at(530, 680, 0, 1.06, 1.06, () => {
    const B = C.sea(0), B2 = C.sea(1); g.add('M330 -60C400 -40 410 60 390 130L370 130C380 60 370 0 320 -10Z', B2); for (const x of [40, 270]) g.add(rrect(x - 60, 150, 120, 260, 24), B2);
    g.add('M-150 60C-160 -170 0 -250 150 -240C300 -230 370 -110 360 60C350 200 260 240 120 240C-40 240 -140 190 -150 60Z', B); for (const x of [-70, 165]) { g.add(rrect(x - 62, 150, 124, 270, 24), B); for (const k of [-36, 0, 36]) g.add(`M${x + k - 17} 420V400Q${x + k} 372 ${x + k + 17} 400V420Z`, C.lt); }
    const bl = 'M-10 -226C80 -262 220 -262 290 -190C310 -60 300 40 270 90C180 130 80 120 0 90C-30 0 -30 -130 -10 -226Z'; g.within(bl, () => { g.add(rect(-60, -270, 400, 420), C.ac(0)); if (d) { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { if (d > 1) g.add(poly([[40 + j * 105, -210 + i * 105], [92 + j * 105, -158 + i * 105], [40 + j * 105, -106 + i * 105], [-12 + j * 105, -158 + i * 105]]), C.ac(1 + (i + j) % 2)); g.add(circ(40 + j * 105, -158 + i * 105, 24), C.gold); } } g.add('M-60 40C60 90 200 90 340 30V160H-60Z', C.ac(3)); }); if (d) for (let i = 0; i < 6; i++) g.add(circ(18 + i * 48, 112 - Math.abs(i - 2.5) * 5, 16), C.gold);
    g.add('M-330 40C-370 160 -390 270 -330 320C-280 355 -220 320 -235 280C-245 255 -275 275 -290 268C-320 240 -270 150 -250 80Z', B2); if (d) for (let i = 0; i < 2 + d; i++) g.line(`M${-348 - i * 6} ${110 + i * 42}Q${-315 - i * 4} ${128 + i * 40} ${-276 - i * 9} ${120 + i * 38}`);
    g.add('M-120 -120C-130 -250 -370 -250 -375 -60C-380 60 -300 130 -220 110C-150 90 -115 0 -120 -120Z', B); g.add('M-250 80C-290 130 -350 130 -400 90C-360 160 -270 170 -225 105Z', C.lt);
    const er = 'M-190 -190C-60 -260 60 -180 40 -20C20 100 -90 120 -140 40C-170 -20 -190 -100 -190 -190Z'; g.add(er, B2); g.at(-75, -60, 0, .68, .68, () => g.at(75, 60, 0, 1, 1, () => { if (d > 1) g.within(er, () => rays2(g, -190, -190, 14, i => C.ac(3 + i % 2))); else g.add(er, C.ac(4)); })); eye(g, -270, -80, 24, C); g.add('M-340 -190C-300 -270 -200 -270 -160 -210C-210 -170 -290 -160 -340 -190Z', C.ac(1)); if (d) g.add(circ(-250, -205, 18), C.gold);
  });
}];
function rays2(g, x, y, n, cs) { for (let i = 0; i < n; i++) g.at(x, y, i * 360 / n, 1, 1, () => g.add(wedge(0, 520, PI / n), cs(i))); }
S.cupcake = ['كب كيك', (g, r, q, C) => {
  const d = lvl(q); backdrop(g, r, q, i => C.sky(i)); g.add(rect(0, 1080, 1000, 170), C.land(2)); skyBits(g, C, d, [[140, 220, 'f'], [870, 260, 'f'], [120, 640, 's'], [890, 660, 's'], [250, 90, 's'], [760, 90, 's']]);
  g.add(ell(500, 1090, 370, 60), C.lt); if (d) g.add(ell(500, 1084, 300, 38), C.ac(2));
  const cup = 'M250 770H750L670 1070Q500 1110 330 1070Z', n = [5, 9, 13][d]; g.within(cup, () => { for (let i = 0; i < n; i++) g.add(poly([[240 + i * 520 / n, 760], [770, 760], [690, 1110], [325 + i * 350 / n, 1110]]), C.ac(i % 2)); if (d > 1) { g.add('M230 900Q500 950 770 900V950Q500 1000 230 950Z', C.gold); } });
  const L = [[760, 330, 100], [640, 260, 95], [520, 185, 88], [410, 108, 80]]; for (const [i, [y, w, h]] of L.entries()) { const p = `M${500 - w} ${y}C${500 - w - 60} ${y - h * 1.2} ${500 - w * .5} ${y - h * 1.6} 500 ${y - h * 1.5}C${500 + w * .5} ${y - h * 1.6} ${500 + w + 60} ${y - h * 1.2} ${500 + w} ${y}C${500 + w * .6} ${y + 50} ${500 - w * .6} ${y + 50} ${500 - w} ${y}Z`; g.within(p, () => { g.add(rect(100, 100, 800, 800), C.ac(2 + i % 2)); if (d) for (let j = 0; j < d; j++) g.add(`M100 ${y - 10 - j * 55}Q500 ${y + 50 - j * 55} 900 ${y - 60 - j * 55}V${y - 30 - j * 55}Q500 ${y + 84 - j * 55} 100 ${y + 20 - j * 55}Z`, C.ac(4 + j)); }); }
  for (const [x, y, t] of [[300, 730, 30], [420, 700, -40], [600, 735, 15], [690, 690, 70], [370, 590, 60], [560, 610, -20], [640, 560, 40], [440, 480, -50], [560, 470, 20]].slice(0, 3 + d * 3)) g.at(x, y, t, 1, 1, () => g.add(rrect(-30, -11, 60, 22, 10), C.lt)); g.line('M500 240Q520 140 590 110', 2); g.add(circ(500, 262, 58), C.T.ac[0]); g.add(circ(480, 242, 15), C.lt); leaf(g, 585, 112, 110, 100, C.leaf(0), C.leaf(1));
}];
S.robot = ['روبوت', (g, r, q, C) => {
  const d = lvl(q); backdrop(g, r, q, i => C.sky(i)); g.add(rect(0, 1100, 1000, 150), C.land(0)); if (d) for (let i = 0; i < 5 * d; i++) g.add(poly([[i * 200 / d, 1250], [(i + .5) * 200 / d, 1100], [(i + 1) * 200 / d, 1250]]), C.land(1)); skyBits(g, C, d, [[140, 190, 's'], [860, 190, 's'], [120, 420, 's'], [890, 430, 's']]);
  g.line('M500 260V170', 2.6); g.add(circ(500, 150, 38), C.ac(0)); for (const x of [400, 600]) { g.add(rect(x - 45, 930, 90, 150), C.land(3)); if (d) for (let i = 0; i < 3; i++) g.line(`M${x - 45} ${965 + i * 34}H${x + 45}`); g.add(`M${x - 90} 1130V1100Q${x - 80} 1050 ${x} 1050Q${x + 80} 1050 ${x + 90} 1100V1130Z`, C.ac(1)); }
  for (const s of [-1, 1]) g.at(500, 0, 0, s, 1, () => { const n = [2, 4, 6][d]; for (let i = 0; i < n; i++) g.at(230 + i * 100 / n, 640 + i * 190 / n, -28, 1, 1, () => g.add(rrect(-34, -4, 78, 210 / n + 8, 14), C.ac(2 + i % 2))); g.add(circ(355, 865, 52), C.ac(1)); g.add('M318 900L300 960L345 935L360 975L385 930L425 945L400 890Z', C.gold); g.add(circ(222, 640, 46), C.ac(1)); g.add(rect(186, 340, 48, 110), C.ac(3)); });
  g.add(rrect(290, 260, 420, 290, 56), C.ac(4)); g.add(rrect(330, 305, 340, 200, 36), C.lt); for (const x of [420, 580]) { g.add(circ(x, 380, 52), C.sea(1)); if (d) fan(g, x, 380, 50, 8, i => C.sea(i % 2)); g.add(circ(x, 380, 24), C.dk); } bars(g, rrect(410, 448, 180, 38, 16), 410, 440, 590, 490, 3 + d, i => i % 2 ? C.lt : C.ac(0), 1); g.add(rect(440, 550, 120, 44), C.land(3));
  g.add(rrect(270, 590, 460, 360, 50), C.ac(0)); g.add(rrect(320, 635, 360, 180, 26), C.gold); if (!d) g.add('M500 780C390 700 440 650 500 690C560 650 610 700 500 780Z', C.ac(1)); else { fan(g, 410, 725, 68, d > 1 ? 12 : 8, i => C.ac(2 + i % 2)); g.add(circ(410, 725, 24), C.lt); for (let i = 0; i < 3; i++) for (let j = 0; j < 2 + d; j++) g.add(rect(500 + j * 164 / (2 + d), 660 + i * 46, 164 / (2 + d) - 6, 38), C.ac((i + j) % 5 + 1)); } const k = 3 + d; for (let i = 0; i < k; i++) g.add(circ(500 + (i - (k - 1) / 2) * 82, 880, 28), C.ac(1 + i % 4));
}];
S.snail = ['حلزون', (g, r, q, C) => {
  const d = lvl(q); backdrop(g, r, q, i => C.sky(i)); waveRow(g, 1010, 300, 1, 16, 1, j => C.leaf(j), 1 + d); for (const x of d ? [90, 910] : [910]) { for (let i = 0; i < 4; i++) leaf(g, x, 1040 - i * 90, 170 - i * 14, i % 2 ? 48 : -48, C.leaf(i), C.leaf(i + 1), .26); flower(g, x, 620, 90, 7, C.ac(1), C.ac(2), C.gold, d ? 1 : 0); }
  g.add('M110 1080C110 1000 200 980 240 900C190 800 210 660 300 650C390 650 410 760 370 870C420 960 700 960 860 1040C900 1064 890 1100 850 1100H150Q110 1100 110 1080Z', C.land(0)); if (d) g.add('M150 1100Q160 1060 240 1062Q560 1090 880 1075Q880 1100 850 1100Z', C.land(1)); for (const [x, y] of [[215, 520], [350, 500]]) { g.line(`M${x < 300 ? 270 : 325} 665Q${x} 610 ${x} ${y + 30}`, 4); eye(g, x, y, 34, C); } g.line('M225 800Q255 835 300 815', 1.5);
  g.at(590, 760, -8, 1, 1, () => { const R = [260, 195, 130, 68], n = [[6, 5, 4], [12, 9, 6], [18, 14, 10]][d]; for (const [i, k] of R.entries()) { const ox = i * 9, oy = i * 10; if (i < 3) fan(g, ox, oy, k, n[i], j => C.ac(j % 2 + i), i * 8); else { g.add(circ(ox, oy, k), C.gold); g.add(circ(ox, oy, k * .5), C.ac(0)); } if (d && i < 3) for (let j = 0; j < n[i]; j++) { const a = (j * 360 / n[i] + i * 8) * PI / 180, rr = (k + R[i + 1]) / 2, z = Math.min(20, k * 3 / n[i] * .5); g.add(circ(ox + Math.sin(a) * rr, oy - Math.cos(a) * rr, z), C.lt); } } });
  skyBits(g, C, d, [[190, 190, 'c'], [790, 180, 'c'], [500, 330, 's'], [130, 400, 's']]);
}];
S.ladybug = ['دعسوقة', (g, r, q, C) => {
  const d = lvl(q); backdrop(g, r, q, i => C.sky(i)); g.at(500, 1290, 0, 1, 1, () => { const lf = petal(0, 1290, 520); g.within(lf, () => { g.add(rect(-520, -1300, 1040, 1300), C.leaf(0)); const n = [4, 7, 10][d]; for (const s of [1, -1]) for (let i = 0; i < n; i++) { const y = -i * 1300 / n; g.add(poly([[0, y], [s * 520, y - 330], [s * 520, y - 330 - 650 / n], [0, y - 650 / n]]), C.leaf(1)); } g.add('M-16 0L-7 -1280H7L16 0Z', C.leaf(2)); }); });
  g.at(500, 650, r.r(-22, 22), 1.05, 1.05, () => { for (const s of [1, -1]) { for (const [y, a] of [[-90, -40], [40, 0], [170, 45]]) g.line(`M${s * 230} ${y}L${s * 320} ${y + a}L${s * 350} ${y + a + 50}`, 4); g.line(`M${s * 50} -330Q${s * 70} -420 ${s * 140} -440`, 2.5); g.add(circ(s * 148, -442, 20), C.ac(1)); }
    g.add('M-150 -220C-140 -400 140 -400 150 -220Z', C.dk); for (const s of [1, -1]) eye(g, s * 70, -285, 32, C); g.add('M-215 -120C-190 -270 190 -270 215 -120Z', C.ac(1)); if (d) for (const s of [1, -1]) g.add(circ(s * 105, -178, 26), C.lt);
    const w = 'M0 -190C260 -210 320 40 230 210C170 310 60 330 0 330Z'; for (const s of [1, -1]) g.at(0, 0, 0, s, 1, () => g.within(w, () => { g.add(rect(-10, -220, 340, 580), C.T.ac[0]); if (d) g.add('M330 -220C200 -60 210 160 330 340Z', C.ac(3)); if (d > 1) g.add('M-10 230Q150 260 330 150V360H-10Z', C.ac(4)); for (const [x, y, R] of [[95, -80, 50], [185, 50, 42], [80, 90, 46], [150, 200, 36], [45, 235, 28], [190, -90, 30]].slice(0, 3 + d)) { g.add(circ(x, y, R), C.dk); if (d) g.add(circ(x, y, R * .55), C.gold); } })); });
  for (const [i, [x, y]] of [[130, 170], [870, 180], [120, 1100], [880, 1090], [90, 640], [920, 640]].slice(0, 2 + d * 2).entries()) flower(g, x, y, 82, 5 + i % 3, C.ac(i), C.ac(i + 1), C.gold, d ? 1 : 0);
}];
S.umbrella = ['مظلة ومطر', (g, r, q, C) => {
  const d = lvl(q); backdrop(g, r, q, i => C.sky(i)); for (const [x, y, s] of [[220, 170, 1.7], [760, 150, 1.8], [500, 240, 1.2]].slice(0, 2 + (d ? 1 : 0))) cloud(g, x, y, s, C.lt);
  const P = [[100, 380], [260, 330], [420, 370], [600, 350], [760, 340], [910, 400], [60, 580], [940, 600], [110, 800], [900, 820], [180, 950], [830, 980]]; for (const [i, [x, y]] of P.slice(0, 6 + d * 3).entries()) g.at(x, y, 0, .9, .9, () => { g.add('M0 -58C40 0 46 20 34 40A40 40 0 0 1 -34 40C-46 20 -40 0 0 -58Z', C.sea(i)); if (d) g.add(circ(8, 28, 13), C.lt); });
  g.add(rect(488, 420, 24, 600), C.land(3)); g.add('M488 1010V1040C488 1090 420 1090 420 1040H396C396 1120 512 1120 512 1040V1010Z', C.ac(0)); const cn = 'M130 760C130 330 870 330 870 760C840 700 760 700 722 760C690 700 610 700 574 760C545 705 455 705 426 760C390 700 310 700 278 760C240 700 160 700 130 760Z'; g.within(cn, () => { const X = [130, 278, 426, 574, 722, 870]; for (let i = 0; i < 5; i++) { g.add(`M500 430C${X[i] * .75 + 125} 470 ${X[i]} 600 ${X[i]} 780H900V400Z`, C.ac(i % 3)); } if (d) for (const [k, t] of (d > 1 ? [.45, .72] : [.6]).entries()) for (let i = 0; i < 5; i++) { const m = (X[i] + X[i + 1]) / 2; g.add(circ(lerp(500, m, t + .1), lerp(440, 740, t), 26 + k * 8), C.ac(3 + i % 2)); } }); g.add('M485 440L500 370L515 440Z', C.gold);
  g.add('M0 1250V1150Q250 1110 500 1150T1000 1140V1250Z', C.leaf(0)); for (const [i, x] of [250, 750, 90, 910].slice(0, 2 + d).entries()) { g.add(ell(x, 1190, 100, 34), C.sea(1)); g.add(ell(x, 1190, 56, 17), C.sea(i)); }
}];
S.penguin = ['بطريق', (g, r, q, C) => {
  const d = lvl(q); backdrop(g, r, q, i => C.sky(i)); waveRow(g, 1010, 300, 1, 26, 2, () => C.lt, 1 + d * 2); if (d) waveRow(g, 1130, 200, 1, 20, 0, j => C.sea(1 + j), 1 + d * 2);
  const flake = (x, y, R) => { for (let i = 0; i < 6; i++) g.at(x, y, i * 60, 1, 1, () => g.add(petal(R * .15, R, R * .26), C.lt)); g.add(circ(x, y, R * .24), C.sea(1)); }; for (const [x, y, R] of [[130, 190, 66], [860, 170, 70], [120, 560, 56], [890, 540, 58], [300, 90, 50], [700, 80, 50]].slice(0, 2 + d * 2)) flake(x, y, R);
  g.at(500, 640, 0, 1.08, 1.08, () => { for (const s of [1, -1]) { g.add(ell(s * 90, 415, 92, 36), C.gold); g.at(0, 0, 0, s, 1, () => g.add('M190 -60C300 0 340 150 300 240C250 220 200 120 180 40Z', C.sea(2))); }
    g.add(sym([[0, -340], [130, -300], [175, -170], [215, 40], [220, 260], [140, 390], [0, 410]]), C.dk); const bl = sym([[0, -40], [120, -10], [160, 150], [140, 310], [0, 370]]); if (!d) g.add(bl, C.lt); else scales(g, bl, -170, -40, 170, 380, d > 1 ? 42 : 60, i => i % 2 ? C.lt : C.sky(2)); for (const s of [1, -1]) { g.add(ell(s * 58, -190, 72, 80), C.lt); eye(g, s * 50, -205, 27, C); g.add(circ(s * 92, -140, 20), C.ac(1)); } g.add('M-42 -168H42L0 -112Z', C.gold);
    const sc = 'M-175 -90Q0 -20 175 -90L190 -25Q0 55 -190 -25Z'; bars(g, sc, -190, -100, 190, 60, [3, 6, 9][d], i => C.ac(i % 2), 1); g.within('M70 -10L150 -30L185 190L95 205Z', () => { for (let i = 0; i < 2 + d; i++) g.add(rect(50, -40 + i * 250 / (2 + d), 150, 260), C.ac(i % 2)); });
    const ht = 'M-150 -275C-130 -430 130 -430 150 -275Z'; bars(g, ht, -150, -400, 150, -270, [1, 3, 4][d], i => C.ac(2 + i % 2)); g.add(rrect(-168, -300, 336, 56, 24), C.ac(0)); if (d) for (let i = 0; i < 7; i++) g.add(circ(-132 + i * 44, -272, 13), C.lt); g.add(circ(0, -418, 40), C.ac(0)); });
}];
S.crab = ['سلطعون', (g, r, q, C) => {
  const d = lvl(q); backdrop(g, r, q, i => C.sky(i), { x: 500, y: 330 }); g.add(circ(500, 300, 130), C.gold); if (d) { fan(g, 500, 300, 130, 12, i => i % 2 ? C.gold : C.lt); g.add(circ(500, 300, 78), C.gold); } for (let i = 0; i < 2 + d; i++) crest(g, 440 + i * 210 / (2 + d), 5 + d * 2, d, j => C.sea(i + j), i % 2 / 2); waveRow(g, 660, 700, 1, 24, 1, j => C.land(j), 1 + d); if (d) waveRow(g, 1070, 300, 1, 20, 4, j => C.land(1 + j), 1 + d);
  g.at(500, 850, 0, 1.05, 1.05, () => { const F = C.T.ac[0], F2 = C.T.ac[1]; for (const s of [1, -1]) g.at(0, 0, 0, s, 1, () => { for (const [i, y] of [30, 80, 125].entries()) g.add(`M170 ${y - 18}L${330 - i * 22} ${y + 10 + i * 20}L${350 - i * 24} ${y + 90 + i * 22}L${312 - i * 22} ${y + 44 + i * 20}L160 ${y + 20}Z`, F2); g.add('M170 -60L290 -150L320 -120L200 -20Z', F2); g.add('M290 -130C200 -240 270 -370 370 -340L330 -250L410 -300C450 -200 390 -110 290 -130Z', F); if (d) g.add(circ(318, -190, 30), C.ac(3)); g.line('M80 -150V-220', 4); eye(g, 80, -245, 36, C); });
    const b = 'M-250 20C-250 -130 -130 -170 0 -170C130 -170 250 -130 250 20C250 130 130 175 0 175C-130 175 -250 130 -250 20Z'; g.within(b, () => { g.add(rect(-260, -180, 520, 370), F); if (d) { for (let i = 0; i < 5 + d * 2; i++) { const n = 5 + d * 2; g.add(circ(-230 + i * 460 / (n - 1), -160, 52), i % 2 ? F2 : C.ac(3)); } g.add('M-260 60Q0 140 260 60V200H-260Z', C.lt); if (d > 1) for (let i = 0; i < 6; i++) if (i % 2) g.add(rect(-260 + i * 87, 60, 87, 140), F2); } }); g.line('M-70 10Q0 70 70 10', 2); for (const s of [1, -1]) g.add(circ(s * 130, 0, 26), C.ac(4)); });
  for (const [i, [x, y]] of [[130, 1140], [870, 1150], [500, 1170], [300, 1190], [700, 1190]].slice(0, 2 + d).entries()) { if (i % 2) star(g, x, y, 72, C.ac(2), d ? C.ac(3) : null); else g.at(x, y + 45, 0, 1, 1, () => { const n = 3 + d * 2; for (let j = 0; j < n; j++) g.at(0, 0, -70 + 140 * (j + .5) / n, 1, 1, () => g.add(wedge(0, 105, 70 / n / 180 * PI), C.ac(j % 2 + 4))); g.add(circ(0, 0, 22), C.lt); }); }
}];
S.lighthouse = ['منارة', (g, r, q, C) => {
  const d = lvl(q); backdrop(g, r, q, i => C.sky(i)); for (const s of [-1, 1]) g.add(`M500 300L${500 + s * 600} 150V430Z`, C.gold); if (d) for (const s of [-1, 1]) g.add(`M500 300L${500 + s * 600} 235V350Z`, C.lt); cloud(g, 160, 560, 1.1, C.lt); cloud(g, 850, 640, 1.1, C.lt); if (d) { moon(g, 860, 110, 60, C.gold); star(g, 130, 100, 44, C.gold); }
  const t = poly([[415, 420], [585, 420], [650, 1010], [350, 1010]]); bars(g, t, 340, 420, 660, 1010, [4, 6, 8][d], i => i % 2 ? C.lt : C.ac(0)); if (d > 1) g.line('M500 420V1010'); for (const y of [540, 700].slice(0, 1 + (d ? 1 : 0))) { g.add(arch(500, y + 40, 32, 100), C.dk); g.add(arch(500, y + 32, 18, 74), C.gold); } g.add(arch(500, 1010, 50, 150), C.ac(1)); g.add(circ(525, 950, 8), C.gold);
  g.add(rect(385, 392, 230, 36), C.land(3)); if (d) for (let i = 0; i < 6; i++) g.add(rect(392 + i * 37, 346, 30, 46), i % 2 ? C.ac(2) : C.lt); else g.add(rect(392, 360, 216, 32), C.ac(2)); g.add(rect(430, 230, 140, 130), C.gold); g.line('M477 230V360M523 230V360'); g.add('M410 232C420 150 470 130 500 90C530 130 580 150 590 232Z', C.ac(0)); if (d) g.add('M470 232C475 160 490 140 500 90C510 140 525 160 530 232Z', C.ac(1)); g.add(circ(500, 84, 18), C.gold);
  for (const [i, [x, y, a, b]] of [[300, 1040, 130, 80], [690, 1050, 140, 85], [500, 1070, 150, 80], [170, 1080, 100, 60], [830, 1085, 100, 60]].slice(0, 3 + d).entries()) { g.add(ell(x, y, a, b), C.land(i)); if (d) g.add(ell(x - a * .2, y - b * .3, a * .5, b * .35), C.land(i + 1)); } for (let i = 0; i < 2 + d; i++) crest(g, 1050 + i * 180 / (2 + d), 5 + d * 2, d, j => C.sea(i + j), i % 2 / 2);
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
