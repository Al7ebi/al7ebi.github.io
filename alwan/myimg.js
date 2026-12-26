// صور المستخدم: تُحفظ في جهازه فقط (IndexedDB) ولا تُرسل لأي مكان. تُقسّم لمناطق حسب خطوطها.
const db = () => new Promise((ok, no) => { const r = indexedDB.open('alwan', 1); r.onupgradeneeded = () => r.result.createObjectStore('img', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const run = async (mode, fn) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('img', mode), q = fn(t.objectStore('img')); t.oncomplete = () => { d.close(); ok(q?.result); }; t.onerror = t.onabort = () => { d.close(); no(t.error); }; }); };
export const getImg = id => run('readonly', s => s.get(id)), putImg = r => run('readwrite', s => s.put(r)), delImg = id => run('readwrite', s => s.delete(id));

export function guessCrop(c) { // لقطة شاشة من تطبيق صور: اقطع ما تحت زر الحفظ الأحمر
  const { width: w, height: h } = c, x = c.getContext('2d'), col = x.getImageData(Math.round(w * .05), 0, 1, h).data; let run = 0;
  if (h / w < 1.6) return [0, 0, w, h];
  const red = y => { const i = y * 4; return col[i] > 180 && col[i + 1] < 80 && col[i + 2] < 85; };
  for (let y = 0; y < h; y++) { if (red(y)) { if (++run > w * .06) { let b = y - run - Math.round(w * .022); const d = x.getImageData(0, 0, w, b).data; // احذف الفراغ الأبيض أسفل الصورة
    const plain = q => { for (let p = Math.round(w * .06); p < w * .94; p += 3) { const i = (q * w + p) * 4; if (d[i] + d[i + 1] + d[i + 2] < 690) return false; } return true; };
    let e = b - 1; while (e > h * .3 && plain(e)) e--; return [0, 0, w, Math.min(b, e + Math.round(w * .02))]; } } else run = 0; }
  return [0, 0, w, h];
}

export function segment(cv) {
  const w = cv.width, h = cv.height, N = w * h, x = cv.getContext('2d', { willReadFrequently: true }), src = x.getImageData(0, 0, w, h), D = src.data, Y = new Uint8Array(N), hist = new Uint32Array(256);
  for (let i = 0, j = 0; i < N; i++, j += 4) { Y[i] = Math.min(D[j], D[j + 1], D[j + 2]); hist[Y[i]]++; }
  let bg = 255; for (let v = 200; v < 256; v++) if (hist[v] > hist[bg]) bg = v; const T = bg - 38, st = new Int32Array(N);
  const L = new Int32Array(N); // -1 خط، 0 لم يُزر، >0 منطقة
  const dark = new Uint8Array(N); for (let i = 0; i < N; i++) dark[i] = Y[i] < T ? 1 : 0;
  // ١) المكوّنات الداكنة الصغيرة المعزولة = أرقام مكتوبة، فلا تُحسب حدوداً
  const C = [], M = new Uint8Array(N);
  for (let s = 0; s < N; s++) if (dark[s] && !M[s]) { let sp = 0, k = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; const px = []; st[sp++] = s; M[s] = 1; while (sp) { const p = st[--sp], X = p % w, V = p / w | 0; k++; if (px.length < 6000) px.push(p); if (X < x0) x0 = X; if (X > x1) x1 = X; if (V < y0) y0 = V; if (V > y1) y1 = V; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const X2 = X + b, V2 = V + a; if (X2 < 0 || V2 < 0 || X2 >= w || V2 >= h) continue; const q = V2 * w + X2; if (dark[q] && !M[q]) { M[q] = 1; st[sp++] = q; } } } const bw = x1 - x0 + 1, bh = y1 - y0 + 1; if (Math.max(bw, bh) < w * .034) C.push({ x0, x1, y0, y1, bw, bh, k, px }); }
  for (const c of C) { const big = Math.max(c.bw, c.bh); const ring = big > w * .014 && Math.min(c.bw, c.bh) > big * .6 && (C.some(o => o !== c && o.x0 > c.x0 && o.x1 < c.x1 && o.y0 > c.y0 && o.y1 < c.y1) || c.k / (c.bw * c.bh) < .24); if (!ring) for (const p of c.px) dark[p] = 0; }
  // ٢) المناطق الفاتحة المتصلة
  const R = [null];
  for (let s = 0; s < N; s++) if (!dark[s] && !L[s]) { const id = R.length; let sp = 0, k = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; st[sp++] = s; L[s] = id; while (sp) { const p = st[--sp], X = p % w, V = p / w | 0; k++; if (X < x0) x0 = X; if (X > x1) x1 = X; if (V < y0) y0 = V; if (V > y1) y1 = V; if (X && !dark[p - 1] && !L[p - 1]) { L[p - 1] = id; st[sp++] = p - 1; } if (X < w - 1 && !dark[p + 1] && !L[p + 1]) { L[p + 1] = id; st[sp++] = p + 1; } if (V && !dark[p - w] && !L[p - w]) { L[p - w] = id; st[sp++] = p - w; } if (V < h - 1 && !dark[p + w] && !L[p + w]) { L[p + w] = id; st[sp++] = p + w; } } R.push({ k, x0, x1, y0, y1 }); }
  // ٣) مدّ اللون بكسلين تحت الخط حتى لا يبقى إطار أبيض
  for (let n = 0; n < 2; n++) { const P = L.slice(); for (let i = w; i < N - w; i++) if (!P[i]) L[i] = P[i - 1] || P[i + 1] || P[i - w] || P[i + w]; }
  const min = N * .000022, total = R.reduce((a, r) => a + (r && r.k >= min ? 1 : 0), 0);
  return { w, h, L, R, D: new Uint8ClampedArray(D), bg, min, total, ctx: x };
}
export function regionAt(m, x, y) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= m.w || y >= m.h) return 0; for (let r = 0; r < 7; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const X = x + b, Y = y + a; if (X < 0 || Y < 0 || X >= m.w || Y >= m.h) continue; const l = m.L[Y * m.w + X]; if (l && m.R[l].k >= m.min) return l; } return 0; }
export function tint(m, id, c) { // c فارغ = أرجع الأصل
  const r = m.R[id]; if (!r) return; const x0 = Math.max(0, r.x0 - 3), y0 = Math.max(0, r.y0 - 3), W = Math.min(m.w, r.x1 + 4) - x0, H = Math.min(m.h, r.y1 + 4) - y0, o = m.ctx.getImageData(x0, y0, W, H), d = o.data, k = c && [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = (y + y0) * m.w + x + x0; if (m.L[p] !== id) continue; const i = (y * W + x) * 4, j = p * 4; for (let q = 0; q < 3; q++) d[i + q] = k ? k[q] * Math.min(1, m.D[j + q] / m.bg) : m.D[j + q]; }
  m.ctx.putImageData(o, x0, y0);
}
export function pixel(m, x, y) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= m.w || y >= m.h) return null; const i = (y * m.w + x) * 4; return '#' + [0, 1, 2].map(q => m.D[i + q].toString(16).padStart(2, '0')).join('').toUpperCase(); }
