// رسوم الأسئلة SVG — مولّدة بالكامل
import { ar, n } from './core.js';
const C = { a: '#d9622b', b: '#0f7c86', ink: '#2a1742', soft: '#ffe2b8', line: '#8d7a9c' };
const svg = (w, h, b, label = '') => `<svg class="fig" viewBox="0 0 ${w} ${h}" style="--w:${w}" role="img" aria-label="${label}">${b}</svg>`;
const T = (x, y, s, z = 15, an = 'middle', c = C.ink) => `<text x="${x}" y="${y}" font-size="${z}" text-anchor="${an}" fill="${c}" direction="rtl" font-weight="600">${typeof s === 'number' ? n(s) : s}</text>`;
const tx = (x, y, s, z) => T(x, y, s, z);

export const grid100 = (k) => { let b = ''; for (let c = 0; c < 10; c++) for (let r = 0; r < 10; r++) b += `<rect x="${3 + c * 16}" y="${3 + r * 16}" width="16" height="16" fill="${c * 10 + r < k ? C.a : '#fff'}" stroke="${C.ink}" stroke-width=".8"/>`; return svg(166, 166, b, 'شبكة من ١٠٠ مربع مظلل جزء منها'); };
export const bars = (k, d) => { const whole = Math.ceil(k / d); let b = ''; for (let w = 0; w < whole; w++) for (let i = 0; i < d; i++) b += `<rect x="${4 + (i * 240) / d}" y="${4 + w * 42}" width="${240 / d}" height="34" fill="${w * d + i < k ? C.b : '#fff'}" stroke="${C.ink}" stroke-width="1.5"/>`; return svg(248, whole * 42 + 2, b, 'شريط مقسم إلى أجزاء متساوية مظلل بعضها'); };
export const pie = (k, d, x0 = 80) => { let b = ''; for (let i = 0; i < d; i++) { const a = (i / d) * 2 * Math.PI - Math.PI / 2, e = ((i + 1) / d) * 2 * Math.PI - Math.PI / 2; b += `<path d="M${x0} 80L${x0 + 72 * Math.cos(a)} ${80 + 72 * Math.sin(a)}A72 72 0 0 1 ${x0 + 72 * Math.cos(e)} ${80 + 72 * Math.sin(e)}Z" fill="${i < k ? C.a : '#fff'}" stroke="${C.ink}" stroke-width="1.5"/>`; } return svg(160, 160, b, 'دائرة مقسمة إلى أجزاء متساوية مظلل بعضها'); };
export const spinner = (parts) => { const d = parts.length; let b = ''; parts.forEach(([name, col], i) => { const a = (i / d) * 2 * Math.PI, e = ((i + 1) / d) * 2 * Math.PI, m = (a + e) / 2; b += `<path d="M90 90L${90 + 82 * Math.cos(a)} ${90 + 82 * Math.sin(a)}A82 82 0 0 1 ${90 + 82 * Math.cos(e)} ${90 + 82 * Math.sin(e)}Z" fill="${col}" stroke="#fff" stroke-width="2"/>` + T(90 + 54 * Math.cos(m), 95 + 54 * Math.sin(m), name, 13, 'middle', '#fff'); }); return svg(180, 180, b + `<path d="M90 90 L118 52" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/><circle cx="90" cy="90" r="7" fill="${C.ink}"/>`, 'قرص دوار'); };
export function chart(labels, vals, step) {
  const max = Math.ceil(Math.max(...vals) / step) * step, H = 170, u = H / max; let b = '';
  for (let v = 0; v <= max; v += step) b += `<path d="M44 ${190 - v * u}H380" stroke="#d9cfe0"/>` + T(34, 195 - v * u, v, 13);
  const w = 336 / vals.length;
  vals.forEach((v, i) => { const x = 380 - (i + 1) * w; b += `<rect x="${x + w * 0.2}" y="${190 - v * u}" width="${w * 0.6}" height="${v * u}" fill="${i % 2 ? C.b : C.a}"/>` + T(x + w / 2, 210, labels[i], 14); });
  return svg(390, 220, b + `<path d="M44 14V190H380" fill="none" stroke="${C.ink}" stroke-width="2"/>`, 'تمثيل بالأعمدة');
}
export function plane(pts, o = {}) {
  const m = o.max || 8, u = 24, X = (x) => 30 + x * u, Y = (y) => 16 + (m - y) * u; let b = '';
  for (let i = 0; i <= m; i++) b += `<path d="M${X(i)} ${Y(0)}V${Y(m)}M${X(0)} ${Y(i)}H${X(m)}" stroke="#d9cfe0"/>` + T(X(i), Y(0) + 18, i, 12) + (i ? T(X(0) - 13, Y(i) + 5, i, 12) : '');
  b += `<path d="M${X(0)} ${Y(m)}V${Y(0)}H${X(m)}" fill="none" stroke="${C.ink}" stroke-width="2"/>` + T(X(m) + 14, Y(0) + 5, 'س', 14) + T(X(0), 11, 'ص', 14);
  if (o.mirror != null) b += `<path d="M${X(o.mirror)} ${Y(0)}V${Y(m)}" stroke="${C.a}" stroke-width="3" stroke-dasharray="7 5"/>`;
  (o.polys || []).forEach((p, i) => { b += `<path d="M${p.map(([x, y]) => `${X(x)} ${Y(y)}`).join('L')}Z" fill="${i ? C.a : C.b}" fill-opacity=".45" stroke="${i ? C.a : C.b}" stroke-width="2.5"/>`; });
  if (o.line) b += `<path d="M${o.line.map(([x, y]) => `${X(x)} ${Y(y)}`).join('L')}" fill="none" stroke="${C.b}" stroke-width="2.5"/>`;
  pts.forEach(([x, y, l]) => { b += `<circle cx="${X(x)}" cy="${Y(y)}" r="5" fill="${C.a}"/>` + (l ? T(X(x) + 12, Y(y) - 7, l, 16) : ''); });
  return svg(m * u + 60, m * u + 42, b, 'مستوى إحداثي');
}
export const rect = (w, h, lw, lh) => { const k = Math.min(200 / w, 110 / h), W = Math.max(w * k, 40), H = Math.max(h * k, 34); return svg(W + 90, H + 40, `<rect x="10" y="10" width="${W}" height="${H}" fill="${C.soft}" stroke="${C.ink}" stroke-width="2.5"/>` + T(10 + W / 2, H + 32, lw) + T(W + 48, 15 + H / 2, lh), 'مستطيل'); };
export function cells(list) { const mx = Math.max(...list.map((c) => c[0])) + 1, my = Math.max(...list.map((c) => c[1])) + 1; let b = ''; for (let x = 0; x < mx + 1; x++) for (let y = 0; y < my + 1; y++) b += `<rect x="${2 + x * 24}" y="${2 + y * 24}" width="24" height="24" fill="${list.some((c) => c[0] === x && c[1] === y) ? C.b : '#fff'}" stroke="#b9abc4"/>`; return svg(mx * 24 + 28, my * 24 + 28, b, 'شكل مظلل على شبكة مربعات'); }
export function poly(sides) { const k = sides.length; if (k === 3) return svg(230, 150, `<path d="M20 120H210L90 20Z" fill="${C.soft}" stroke="${C.ink}" stroke-width="2.5"/>` + T(115, 143, sides[0]) + T(176, 66, sides[1]) + T(34, 66, sides[2]), 'مثلث');
  const pt = Array.from({ length: k }, (_, i) => { const a = (i / k) * 2 * Math.PI - Math.PI / 2; return [110 + 70 * Math.cos(a), 95 + 70 * Math.sin(a)]; }); let b = `<path d="M${pt.map((p) => p.join(' ')).join('L')}Z" fill="${C.soft}" stroke="${C.ink}" stroke-width="2.5"/>`; pt.forEach((p, i) => { const q = pt[(i + 1) % k], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; b += T(110 + (mx - 110) * 1.38, 100 + (my - 95) * 1.3, sides[i]); }); return svg(220, 190, b, 'مضلع'); }
export function prism(l, w, h, lab) {
  const u = Math.min(26, 150 / (l + w * 0.5), 110 / (h + w * 0.5)), dx = w * u * 0.5, X = 14, Y = 12 + dx; let b = '';
  const P = (x, y, z) => `${X + x * u + z * u * 0.5} ${Y + (h - y) * u - z * u * 0.5}`;
  const face = (p, c) => { b += `<path d="M${p.join('L')}Z" fill="${c}" stroke="${C.ink}" stroke-width="2"/>`; };
  face([P(0, 0, 0), P(l, 0, 0), P(l, h, 0), P(0, h, 0)], '#f4b13e'); face([P(0, h, 0), P(l, h, 0), P(l, h, w), P(0, h, w)], '#ffe2b8'); face([P(l, 0, 0), P(l, h, 0), P(l, h, w), P(l, 0, w)], '#d9622b');
  if (!lab) { for (let i = 1; i < l; i++) b += `<path d="M${P(i, 0, 0)}L${P(i, h, 0)}L${P(i, h, w)}" fill="none" stroke="${C.ink}"/>`; for (let i = 1; i < h; i++) b += `<path d="M${P(0, i, 0)}L${P(l, i, 0)}L${P(l, i, w)}" fill="none" stroke="${C.ink}"/>`; for (let i = 1; i < w; i++) b += `<path d="M${P(0, h, i)}L${P(l, h, i)}L${P(l, 0, i)}" fill="none" stroke="${C.ink}"/>`; }
  else b += T(X + (l * u) / 2, Y + h * u + 20, lab[0]) + T(X + l * u + dx / 2 + 24, Y + h * u - dx / 2 + 12, lab[1], 15) + T(X + l * u + dx + 26, Y + (h * u) / 2 - dx, lab[2]);
  return svg(X + l * u + dx + 62, Y + h * u + 30, b, 'منشور رباعي');
}
const S3 = {
  'مكعب': () => prism(3, 3, 3, ['', '', '']),
  'أسطوانة': () => svg(130, 160, `<path d="M20 30V130A45 16 0 0 0 110 130V30" fill="${C.soft}" stroke="${C.ink}" stroke-width="2.5"/><ellipse cx="65" cy="30" rx="45" ry="16" fill="#f4b13e" stroke="${C.ink}" stroke-width="2.5"/>`, 'مجسم'),
  'مخروط': () => svg(130, 160, `<path d="M65 12L20 130A45 16 0 0 0 110 130Z" fill="${C.soft}" stroke="${C.ink}" stroke-width="2.5"/><path d="M20 130A45 16 0 0 1 110 130" fill="none" stroke="${C.ink}" stroke-width="1.5" stroke-dasharray="5 5"/>`, 'مجسم'),
  'منشور ثلاثي': () => svg(200, 140, `<path d="M20 120L60 40L100 120Z" fill="#f4b13e" stroke="${C.ink}" stroke-width="2.5"/><path d="M60 40L145 18L185 98L100 120Z" fill="${C.soft}" stroke="${C.ink}" stroke-width="2.5"/>`, 'مجسم'),
  'هرم رباعي': () => svg(180, 150, `<path d="M85 10L20 115L110 138Z" fill="#f4b13e" stroke="${C.ink}" stroke-width="2.5"/><path d="M85 10L110 138L160 105Z" fill="${C.a}" stroke="${C.ink}" stroke-width="2.5"/>`, 'مجسم'),
};
export const solid = (k) => S3[k]();
const G = {
  'متوازي أضلاع': 'M50 20H200L160 110H10Z', 'مستطيل': 'M20 25H200V105H20Z', 'مربع': 'M60 15H160V115H60Z', 'معين': 'M110 8L185 62L110 116L35 62Z', 'شبه منحرف': 'M65 20H150L200 110H20Z',
};
const ticks = { 'مربع': [[110, 15], [110, 115], [60, 65, 1], [160, 65, 1]], 'معين': [[147, 35], [147, 89], [72, 35], [72, 89]] };
export const quad = (k) => svg(220, 126, `<path d="${G[k]}" fill="${C.soft}" stroke="${C.ink}" stroke-width="3"/>` + (ticks[k] || []).map(([x, y, h]) => (h ? `<path d="M${x - 6} ${y}h12" stroke="${C.a}" stroke-width="3"/>` : `<path d="M${x} ${y - 6}v12" stroke="${C.a}" stroke-width="3"/>`)).join('') + (k === 'مربع' || k === 'مستطيل' ? `<path d="${k === 'مربع' ? 'M60 103h12v12' : 'M20 93h12v12'}" fill="none" stroke="${C.a}" stroke-width="2"/>` : ''), 'شكل رباعي');
const dot = (x, y, l) => `<circle cx="${x}" cy="${y}" r="5" fill="${C.a}"/>` + T(x, y - 12, l, 17);
const arrow = (x, y, d) => `<path d="M${x} ${y}l${-12 * d} -7v14z" fill="${C.ink}"/>`;
const ln = (d) => `<path d="${d}" stroke="${C.ink}" stroke-width="3" fill="none"/>`;
export const geo = {
  'مستقيم': () => svg(240, 70, ln('M14 45H226') + arrow(234, 45, 1) + arrow(6, 45, -1) + dot(80, 45, 'أ') + dot(160, 45, 'ب')),
  'نصف مستقيم': () => svg(240, 70, ln('M40 45H226') + arrow(234, 45, 1) + dot(40, 45, 'أ') + dot(150, 45, 'ب')),
  'قطعة مستقيمة': () => svg(240, 70, ln('M40 45H200') + dot(40, 45, 'أ') + dot(200, 45, 'ب')),
  'متوازيان': () => svg(220, 100, ln('M10 30H210M10 75H210')),
  'متعامدان': () => svg(200, 130, ln('M10 75H190M100 6V126') + `<path d="M100 61h14v14" fill="none" stroke="${C.a}" stroke-width="2.5"/>`),
  'متقاطعان غير متعامدين': () => svg(220, 110, ln('M10 90L210 20M20 20L200 95')),
};
export const table = (head, rows) => `<table class="ft"><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${typeof c === 'number' ? n(c) : c}</td>`).join('')}</tr>`).join('')}</table>`;
export function clock(h, m) { let b = `<circle cx="80" cy="80" r="74" fill="#fff" stroke="${C.ink}" stroke-width="4"/>`; for (let i = 1; i <= 12; i++) { const a = (i / 12) * 2 * Math.PI - Math.PI / 2; b += tx(80 + 60 * Math.cos(a), 86 + 60 * Math.sin(a), ar(i), 16); } const H = ((h % 12) + m / 60) / 12 * 2 * Math.PI - Math.PI / 2, Mi = (m / 60) * 2 * Math.PI - Math.PI / 2; return svg(160, 160, b + `<path d="M80 80L${80 + 32 * Math.cos(H)} ${80 + 32 * Math.sin(H)}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/><path d="M80 80L${80 + 46 * Math.cos(Mi)} ${80 + 46 * Math.sin(Mi)}" stroke="${C.a}" stroke-width="4" stroke-linecap="round"/><circle cx="80" cy="80" r="5" fill="${C.ink}"/>`, 'ساعة'); }
