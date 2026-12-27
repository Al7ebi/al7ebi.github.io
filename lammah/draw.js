// رسم الأشكال
import { COL, cross } from './geom.js';
export const S = (t, a = {}, ...k) => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); for (const x in a) if (a[x] !== undefined) e.setAttribute(x, a[x]); e.append(...k.flat().filter(x => x !== null && x !== undefined)); return e; };
export const H = (t, a = {}, ...k) => { const e = document.createElement(t); for (const x in a) { if (x.startsWith('on')) e[x] = a[x]; else if (x.startsWith('aria-')) e.setAttribute(x, a[x]); else if (a[x] !== undefined && a[x] !== false) e.setAttribute(x, a[x] === true ? '' : a[x]); } e.append(...k.flat().filter(x => x !== null && x !== undefined)); return e; };
export const svg = (w, h, cls, ...k) => S('svg', { viewBox: `0 0 ${w} ${h}`, class: cls || '' }, ...k);
// الأرقام تطلع نازلة عن الوسط بهذا الخط، فنرفعها شوي
export const digitUp = e => e.setAttribute('dy', /^[\d٠-٩]+$/.test(e.textContent) ? '-.09em' : 0);
export const T = (x, y, s, t, c, o = {}) => { const e = S('text', { x, y, 'font-size': s, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: c || 'tx', ...o }); e.textContent = t; digitUp(e); return e; };
const star = (n, R, q, o = 0) => 'M' + Array.from({ length: 2 * n }, (_, i) => { const a = o + i * Math.PI / n, r = i % 2 ? q : R; return (12 + r * Math.sin(a)).toFixed(2) + ' ' + (12 - r * Math.cos(a)).toFixed(2); }).join('L') + 'Z';
const ng = (n, R = 10, o = 0) => star(n, R, R * Math.cos(Math.PI / n), o);
export const ICONS = [ // ٢٤ رمزاً في مربع 24×24
  'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0Z', 'M3 3H21V21H3Z', 'M12 2L22.5 21H1.5Z', star(5, 11, 4.6), 'M12 21.5C2 14 1.5 9.5 1.5 8a5.4 5.4 0 0 1 10.5-2A5.4 5.4 0 0 1 22.500 8c0 1.500-.5 6-10.500 13.500Z', 'M15 2.200A10 10 0 1 0 21.800 15A8.200 8.200 0 0 1 15 2.200Z',
  'M12 1.500C17 8 19.500 11.500 19.500 15a7.500 7.500 0 0 1-15 0C4.500 11.500 7 8 12 1.500Z', 'M8.500 2h7v6.500H22v7h-6.500V22h-7v-6.500H2v-7h6.500Z', 'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0ZM7 12a5 5 0 1 1 10 0a5 5 0 1 1-10 0Z', ng(4, 11), ng(6, 11), 'M2 9h10V2.500L22.500 12L12 21.500V15H2Z',
  'M14 1L4 14h6.500L9 23L20 9.500h-7Z', 'M2 17A10 10 0 0 1 22 17Z', 'M3 2H21L14 12L21 22H3L10 12Z', star(8, 11, 7), star(4, 11.500, 3.800), 'M12 2L22 11H19V21.500H14V15H10V21.500H5V11H2Z',
  'M1.500 12C6 5 13 5 17 11L22.500 6V18L17 13C13 19 6 19 1.500 12Z', 'M6.500 19a5 5 0 0 1-.5-10A6.500 6.500 0 0 1 18.500 9.500A4.800 4.800 0 0 1 18 19Z', 'M3 21C1.500 9 9 2.500 21.500 2.500C21.500 15 15 22.500 3 21Z', 'M2.500 19.500L1.500 6L7.500 11.500L12 3.500L16.500 11.500L22.500 6L21.500 19.500Z', 'M12 2a4.800 4.800 0 0 1 4.500 6.500a4.800 4.800 0 1 1-3 8.700L15 22H9l1.500-4.800a4.800 4.800 0 1 1-3-8.700A4.800 4.800 0 0 1 12 2Z', 'M2 2H12V12H22V22H2Z'];
export const icon = (i, c, x = 0, y = 0, s = 24) => S('path', { d: ICONS[i], fill: c === undefined ? 'currentColor' : COL[c], 'fill-rule': 'evenodd', transform: `translate(${x} ${y}) scale(${s / 24})`, class: c === undefined ? '' : 'ik', 'vector-effect': 'non-scaling-stroke' });
// بلاطة منطق
const GL = ['M-10 0a10 10 0 1 0 20 0a10 10 0 1 0-20 0Z', 'M-9 -9H9V9H-9Z', 'M0 -10L10 8H-10Z', 'M0 -11L10 0H4V10H-4V0H-10Z', 'M-4.500 -11H4.500V11H-4.500Z', 'M-10 5A10 10 0 0 1 10 5Z', 'M0 -11L11 0L0 11L-11 0Z'];
export function glyph(g, x, y, s) {
  const o = S('g', { transform: `translate(${x} ${y}) scale(${s / 40})` }), P = [[[0, 0]], [[-8.500, 0], [8.500, 0]], [[0, -8.500], [-8.500, 7.500], [8.500, 7.500]], [[-8.500, -8.500], [8.500, -8.500], [-8.500, 8.500], [8.500, 8.500]]][g.n - 1], k = [.62, .95, 1.350][g.z] * (g.n > 1 ? .68 : 1), c = COL[g.c];
  for (const [a, b] of P) { const q = S('g', { transform: `translate(${a} ${b}) rotate(${g.r * 90}) scale(${k})` }), at = { 'vector-effect': 'non-scaling-stroke', stroke: c, 'stroke-width': 2.200, 'stroke-linejoin': 'round' }; q.append(S('path', { d: GL[g.s], fill: g.f === 0 ? c : 'none', ...at })); if (g.f === 2) q.append(S('path', { d: { 0: 'M-10 0H10', 1: 'M-9 0H9', 2: 'M-5.500 0H5.500', 3: 'M-4 3H4', 4: 'M-4.500 0H4.500', 5: 'M0 5V-5', 6: 'M-11 0H11' }[g.s], ...at }), S('circle', { r: 3, fill: c })); o.append(q); }
  return o;
}
export function polyomino(c, col, u, x = 0, y = 0) { return S('g', {}, c.map(([a, b]) => S('rect', { x: x + a * u, y: y + b * u, width: u, height: u, fill: COL[col], class: 'ik' }))); }
export const polySvg = (c, col, box) => { const w = Math.max(...c.map(p => p[0])) + 1, h = Math.max(...c.map(p => p[1])) + 1, m = box || Math.max(w, h); return svg(m * 10 + 2, m * 10 + 2, '', polyomino(c, col, 10, 1 + (m - w) * 5, 1 + (m - h) * 5)); };
const shade = (h, k) => '#' + [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16); return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)).toString(16).padStart(2, '0'); }).join('');
export function iso(h, col, mark) {
  const c = COL[col], d = h.length, w = h[0].length, mz = Math.max(...h.flat()), A = 8.660, B = 5, U = 10, P = (x, y, z) => [(x - y) * A, (x + y) * B - z * U], f = (ps, k) => S('path', { d: 'M' + ps.map(p => P(...p).map(v => v.toFixed(2)).join(' ')).join('L') + 'Z', fill: shade(c, k), class: 'ik' }), g = [];
  for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) for (let z = 0; z < h[y][x]; z++) g.push(f([[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], .35), f([[x, y + 1, z + 1], [x + 1, y + 1, z + 1], [x + 1, y + 1, z], [x, y + 1, z]], 0), f([[x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x + 1, y + 1, z], [x + 1, y, z]], -.32));
  const l = -d * A, r = w * A, t = -mz * U, b = (w + d) * B, m = mark ? 13 : 2;
  if (mark) { const s = mark === 'side', [cx, cy] = s ? P(w, d / 2, 0) : P(w / 2, d, 0), q = s ? 1 : -1; g.push(S('path', { d: `M${cx + q * 13} ${cy + 9}L${cx + q * 4} ${cy + 3.500}M${cx + q * 4} ${cy + 8}V${cy + 3.500}H${cx + q * 9}`, class: 'arr' })); }
  return S('svg', { viewBox: `${l - m} ${t - 2} ${r - l + 2 * m} ${b - t + (mark ? 14 : 4)}`, class: 'iso' }, g);
}
export function foldSteps(n, f, holes) {
  const u = 40 / n; let b = [0, 0, n, n]; const out = [], sheet = (b, k) => svg(46, 46, 'step', S('rect', { x: 3, y: 3, width: 40, height: 40, class: 'ghost' }), S('rect', { x: 3 + b[0] * u, y: 3 + b[1] * u, width: (b[2] - b[0]) * u, height: (b[3] - b[1]) * u, class: 'pap' }), k);
  for (const d of f) {
    const mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2, h = 'LR'.includes(d), c = [3 + mx * u, 3 + my * u], q = d === 'R' || d === 'D' ? 1 : -1, r = Math.min(9, (h ? b[2] - b[0] : b[3] - b[1]) * u * .28);
    out.push(sheet(b, [S('path', { d: h ? `M${c[0]} ${3 + b[1] * u}V${3 + b[3] * u}` : `M${3 + b[0] * u} ${c[1]}H${3 + b[2] * u}`, class: 'crease' }), S('path', { d: h ? `M${c[0] - q * r} ${c[1]}Q${c[0]} ${c[1] - r * 1.300} ${c[0] + q * r} ${c[1]}m${-q * 4.200} -.6l${q * 4.200} .6l${-q * 1} -4.200` : `M${c[0]} ${c[1] - q * r}Q${c[0] + r * 1.300} ${c[1]} ${c[0]} ${c[1] + q * r}m-.6 ${-q * 4.200}l.6 ${q * 4.200}l4.200 ${-q}`, class: 'arr' })]));
    b = d === 'R' ? [mx, b[1], b[2], b[3]] : d === 'L' ? [b[0], b[1], mx, b[3]] : d === 'D' ? [b[0], my, b[2], b[3]] : [b[0], b[1], b[2], my];
  }
  out.push(sheet(b, holes.map(i => S('circle', { cx: 3 + (i % n + .5) * u, cy: 3 + (((i / n) | 0) + .5) * u, r: u * .3, class: 'hole' })))); return H('div', { class: 'steps' }, out);
}
export { cross };
