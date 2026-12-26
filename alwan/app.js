import { make, analyse, paint, mix } from './art.js';
import { LEVELS, REPLACED } from './levels.js';
import { getImg, putImg, delImg, guessCrop, segment, regionAt, tint, pixel } from './myimg.js';
const $ = i => document.getElementById(i), DPR = () => Math.min(2.5, devicePixelRatio || 1);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('alwan:' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('alwan:' + k, JSON.stringify(v)); } catch { } }, del(k) { try { localStorage.removeItem('alwan:' + k); } catch { } } };
const LV = { b: ['مبتدئ', '#17857A'], m: ['متوسط', '#3355B8'], a: ['متقدم', '#B52C62'], r: ['عشوائي', '#C2501A'] };
const FREE = ['#E53935', '#F2545B', '#FF8552', '#FFB01F', '#FFD84A', '#FFF1B8', '#C9E265', '#6BBF59', '#2F7D3E', '#1F9E8F', '#7FDBD0', '#BFE8FF', '#4DB6E2', '#2F5FB5', '#1E2A5E', '#7A6FF0', '#5B2A86', '#C9B6F2', '#FF8FB8', '#C2185B', '#FFD9C2', '#C68B59', '#7A4A2B', '#FFFFFF', '#B4B0BC', '#26222E'];
let set = store.get('set', { ar: true, lv: 'b', pool: 0 }), sum = store.get('sum', {});
if (store.get('ver', 1) < 2) { for (const id of REPLACED) { store.del('n:' + id); store.del('f:' + id); delete sum[id]; } store.set('sum', sum); store.set('ver', 2); } // لوحات تبدّلت رسمتها
const num = n => set.ar ? String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(n);
const inkOn = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return r * .3 + g * .59 + b * .11 > 150 ? '#26222E' : '#fff'; };
const listOf = l => l === 'r' ? LEVELS.r.slice(set.pool * 50, set.pool * 50 + 50).map((e, i) => [e, 'r' + (set.pool * 50 + i + 1), i + 1]) : LEVELS[l].map((e, i) => [e, l + (i + 1), i + 1]);
let mine_ = store.get('imgs', []); // معرّفات صوري المحفوظة في الجهاز
const entry = id => { if (id[0] === 'x') { const i = mine_.indexOf(id); return i < 0 ? undefined : { l: 'r', e: ['', 0, 0, 0, 0, 'صورتي ' + num(i + 1), 1], no: i + 1, img: true }; } const l = id[0], i = +id.slice(1) - 1, e = LEVELS[l]?.[i]; return e && { l, e, no: l === 'r' ? i % 50 + 1 : i + 1 }; };

/* ---------- الرئيسية ---------- */
let io, queue = [], busy = false;
function pump() { // رسم المصغّرات واحدة واحدة حتى لا يعلّق التمرير
  if (busy) return; const c = queue.shift(); if (!c) return; busy = true;
  requestAnimationFrame(() => { if (c.isConnected) thumb(c); busy = false; setTimeout(pump, 0); });
}
function thumb(c) {
  if (c.dataset.id[0] === 'x') { c.width = 260; c.height = 325; getImg(c.dataset.id).then(r => { if (!r) return; const i = new Image(); i.onload = () => { const k = Math.min(260 / i.width, 325 / i.height); c.getContext('2d').drawImage(i, (260 - i.width * k) / 2, (325 - i.height * k) / 2, i.width * k, i.height * k); }; i.src = r.thumb; }).catch(() => { }); return; }
  const { e } = entry(c.dataset.id), g = make(...e.slice(0, 3)), k = 260 / g.w; c.width = 260; c.height = 325;
  const x = c.getContext('2d'), sv = store.get('n:' + c.dataset.id, null), fr = store.get('f:' + c.dataset.id, null), done = new Set(sv?.d), ov = sv?.c || {};
  x.fillStyle = '#fff'; x.fillRect(0, 0, 260, 325); x.translate(0, (325 - g.h * k) / 2); x.scale(k, k); x.beginPath(); x.rect(0, 0, g.w, g.h); x.clip();
  const useFree = fr && Object.keys(fr).length && !done.size;
  paint(x, g, (it, i) => useFree ? fr[i] || '#fff' : done.has(i) || (sv?.all) ? ov[it.c] || it.c : mix(it.c, '#FFFFFF', .8), { lw: 1.3 });
}
function home() {
  $('play').hidden = true; $('home').hidden = false; S = null;
  document.querySelector('meta[name=theme-color]').content = '#FFC93C';
  $('tabs').innerHTML = Object.entries(LV).map(([k, [n, c]]) => `<button role="tab" data-l="${k}" style="--c:${c}" aria-selected="${k === set.lv}">${n}</button>`).join('');
  const L = listOf(set.lv), d = L.filter(x => sum[x[1]] >= 1).length, ns = L.map(x => x[0][3]);
  $('info').textContent = `أنجزت ${num(d)} من ${num(50)}، من ${num(Math.min(...ns))} إلى ${num(Math.max(...ns))} منطقة`;
  $('more').hidden = set.lv !== 'r'; $('more').textContent = num(50) + ' جديدة'; $('digits').textContent = set.ar ? 'أرقام 123' : 'أرقام ١٢٣';
  const last = store.get('last', null), le = last && entry(last); $('resume').hidden = !(le && sum[last] < 1); if (le) $('resume').textContent = 'كمّل: ' + le.e[5];
  io?.disconnect(); queue = [];
  const own = set.lv !== 'r' ? '' : `<button class="t add" id="add"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span><small>أضف صورك</small></button>` + mine_.map((id, i) => `<button class="t mine" data-id="${id}"><canvas data-id="${id}"></canvas>${sum[id] > 0 ? `<em>${num(Math.floor(sum[id] * 100))}٪</em>` : ''}<small>صورتي ${num(i + 1)}</small></button>`).join('');
  $('grid').innerHTML = own + L.map(([e, id, n]) => { const p = sum[id] || 0; return `<button class="t${p >= 1 ? ' done' : ''}" data-id="${id}" aria-label="${LV[set.lv][0]} ${n}: ${e[5]}"><canvas data-id="${id}"></canvas><em>${p >= 1 ? 'تمت' : p > 0 ? num(Math.max(1, Math.floor(p * 100))) + '٪' : num(n)}</em><small>${e[5]}</small></button>`; }).join('');
  io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); queue.push(e.target); } pump(); }, { rootMargin: '300px' });
  $('grid').querySelectorAll('canvas').forEach(c => io.observe(c));
}
function hero() {
  const e = ['mandala', 64, .6], g = analyse(make(...e)), c = $('hero'), x = c.getContext('2d'), k = .96; c.width = c.height = 900 * 1;
  const cy = g.h / 2, bg = g.items.findIndex(i => i.p && !i.line && i.labels?.length && i.c); x.setTransform(k, 0, 0, k, 450 - 500 * k, 450 - cy * k);
  x.beginPath(); x.arc(500, cy, 466, 0, 7); x.clip();
  const right = it => { const l = it.labels?.[0]; return l && (l[0] - 500) * .8 + (l[1] - cy) * .6 > 60; };
  paint(x, g, it => right(it) ? '#fff' : g.cols[it.n]); label(x, g, it => right(it), k);
}
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { set.lv = b.dataset.l; store.set('set', set); const y = $('tabs').offsetTop; home(); if (scrollY > y) scrollTo(0, y); } };
$('grid').onclick = e => { const b = e.target.closest('.t'); if (b?.id === 'add') return $('files').click(); if (b) location.hash = b.dataset.id; };
$('resume').onclick = () => location.hash = store.get('last');
$('digits').onclick = () => { set.ar = !set.ar; store.set('set', set); home(); };
$('more').onclick = () => { set.pool = (set.pool + 1) % 5; store.set('set', set); home(); };

/* ---------- التلوين ---------- */
let S = null; const cv = $('cv'), cx = cv.getContext('2d');
function label(x, g, need, s) {
  x.textAlign = 'center'; x.textBaseline = 'middle';
  for (const it of g.items) {
    if (it.line || it.hidden || it.auto || !need(it)) continue;
    const t = num(it.n + 1);
    for (const [a, b, r] of it.labels) { const f = Math.min(r * (t.length > 1 ? 1.15 : 1.45), 30 / Math.max(1, s * .55)); if (f * s < 5) continue; x.font = `700 ${f.toFixed(1)}px Baloo,sans-serif`; x.fillStyle = '#4A4558'; x.fillText(t, a, b + f * .06); }
  }
}
async function openImg(id, en) {
  $('home').hidden = true; $('play').hidden = false; $('play').style.setProperty('--lv', LV.r[1]); $('name').textContent = en.e[5]; $('pal').innerHTML = $('tools').innerHTML = ''; cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); S = null;
  let r; try { r = await getImg(id); } catch { } if (location.hash.slice(1) !== id) return; if (!r) { location.hash = ''; return; }
  const b = await createImageBitmap(r.blob), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('2d', { willReadFrequently: true }).drawImage(b, 0, 0); const m = segment(c); if (location.hash.slice(1) !== id) return;
  S = { id, ...en, m, c, g: { w: c.width, h: c.height, items: [], cols: [], total: m.total }, mode: 'f', done: new Set(), ov: {}, free: store.get('f:' + id, {}), shown: {}, undo: [], sel: 0, fc: FREE[1], erase: false, pipe: false, anim: null, v: null };
  store.set('last', id); sum[id] ??= 0; store.set('sum', sum); ui(); size();
}
let thT; function saveThumb(o) { clearTimeout(thT); thT = setTimeout(async () => { try { const r = await getImg(o.id); if (r) await putImg({ ...r, thumb: small(o.c) }); } catch { } }, 500); }
const small = c => { const t = document.createElement('canvas'), k = Math.min(260 / c.width, 325 / c.height); t.width = c.width * k; t.height = c.height * k; const x = t.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, t.width, t.height); return t.toDataURL('image/jpeg', .85); };
function drawImg() {
  const { v, g, m } = S, d = DPR(); for (const k of new Set([...Object.keys(S.free), ...Object.keys(S.shown)])) if (S.free[k] !== S.shown[k]) tint(m, +k, S.free[k]); S.shown = { ...S.free };
  cv.style.transform = ''; S.drawn = { ...v }; cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cx.setTransform(v.s * d, 0, 0, v.s * d, v.x * d, v.y * d); cx.imageSmoothingQuality = 'high'; cx.drawImage(S.c, 0, 0); cx.lineWidth = 2; cx.strokeStyle = '#26222E'; cx.strokeRect(0, 0, g.w, g.h);
}
function open(id) {
  const en = entry(id); if (!en) return home(); if (en.img) return openImg(id, en);
  const g = analyse(make(...en.e.slice(0, 3))), sv = store.get('n:' + id, {});
  S = { id, g, ...en, mode: store.get('mode', 'n'), done: new Set(sv.d), ov: sv.c || {}, free: store.get('f:' + id, {}), undo: [], sel: 0, fc: S?.fc || FREE[1], erase: false, anim: null, v: null };
  store.set('last', id); if (sum[id] === undefined) { sum[id] = 0; store.set('sum', sum); }
  $('home').hidden = true; $('play').hidden = false; $('play').style.setProperty('--lv', LV[en.l][1]); $('name').textContent = `${LV[en.l][0]} ${num(en.no)}: ${en.e[5]}`;
  if (left(S.sel) === 0) nextSel(); ui(); size();
}
const col = n => S.ov[S.g.cols[n]] || S.g.cols[n];
const left = n => S.g.items.reduce((a, it, i) => a + (it.n === n && !it.auto && !S.done.has(i) ? 1 : 0), 0);
const real = it => !it.line && !it.hidden && !it.auto;
function size() {
  const r = $('stage').getBoundingClientRect(); if (!S || !r.width || !r.height) return; const d = DPR(); cv.width = r.width * d; cv.height = r.height * d; S.W = r.width; S.H = r.height;
  S.fit = Math.min((r.width - 16) / S.g.w, (r.height - 16) / S.g.h); const v = S.v; S.v = !v || v.s <= S.fit * 1.02 ? { s: S.fit, x: (r.width - S.g.w * S.fit) / 2, y: (r.height - S.g.h * S.fit) / 2 } : v; clamp(); draw();
}
function clamp() {
  const v = S.v, g = S.g, m = 60; v.s = Math.max(S.fit, Math.min(S.fit * 9, v.s)); const w = g.w * v.s, h = g.h * v.s;
  v.x = w <= S.W ? (S.W - w) / 2 : Math.min(m, Math.max(S.W - w - m, v.x)); v.y = h <= S.H ? (S.H - h) / 2 : Math.min(m, Math.max(S.H - h - m, v.y)); $('fit').hidden = v.s < S.fit * 1.05;
}
let ms = 0;
function draw() {
  if (!S) return; if (S.m) return drawImg(); const t0 = performance.now(), { g, v } = S, d = DPR(), n = S.mode === 'n', A = S.anim; cv.style.transform = ''; S.drawn = { ...v };
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cx.setTransform(v.s * d, 0, 0, v.s * d, v.x * d, v.y * d);
  cx.save(); cx.beginPath(); cx.rect(0, 0, g.w, g.h); cx.clip();
  const full = [...g.cols.keys()].map(k => left(k) === 0), F = (it, i) => {
    if (!n) return S.free[i] || '#fff';
    if (it.auto) return full[it.n] ? col(it.n) : '#fff';
    if (S.done.has(i) && !(A && A.set.has(i))) return col(it.n);
    return '#fff';
  };
  paint(cx, g, F, { after: A && ((it, i, x) => { if (!A.set.has(i)) return; const l = it.labels[0], R = A.k * A.R; x.save(); x.clip(it.p); x.beginPath(); x.arc(A.at ? A.at[0] : l[0], A.at ? A.at[1] : l[1], R, 0, 7); x.fillStyle = n ? col(it.n) : S.free[i] || '#fff'; x.fill(); x.restore(); }) });
  if (n) { const idx = new Map(g.items.map((it, i) => [it, i])); label(cx, g, it => !S.done.has(idx.get(it)), v.s); }
  cx.restore(); cx.lineWidth = 5; cx.strokeStyle = '#26222E'; cx.strokeRect(0, 0, g.w, g.h); ms = performance.now() - t0;
}
let raf = 0; const redraw = () => { raf ||= requestAnimationFrame(() => { raf = 0; draw(); }); };
const calm = matchMedia('(prefers-reduced-motion:reduce)');
function animate(set, at) {
  if (S.m) return redraw();
  if (ms > 45 || calm.matches) { S.anim = null; return redraw(); }
  const t = performance.now(), me = S.anim = { set, at, k: 0, R: at ? 420 : 160 }; const st = () => { if (S?.anim !== me) return; me.k = Math.min(1, (performance.now() - t) / 260); if (me.k >= 1) S.anim = null; draw(); if (S.anim) requestAnimationFrame(st); }; st();
}
const toWorld = (x, y) => [(x - S.v.x) / S.v.s, (y - S.v.y) / S.v.s];
function hit(wx, wy) {
  if (S.m) return regionAt(S.m, wx, wy) || -1;
  const g = S.g; if (wx < 0 || wy < 0 || wx > g.w || wy > g.h) return -1; cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); let r = -1;
  for (let i = g.items.length - 1; i >= 0; i--) { const it = g.items[i]; if (!it.line && !it.hidden && cx.isPointInPath(it.p, wx, wy) && (!it.clip || it.clip.every(c => cx.isPointInPath(c, wx, wy)))) { r = i; break; } } cx.restore(); return r;
}
const want = i => i >= 0 && real(S.g.items[i]) && S.g.items[i].n === S.sel && !S.done.has(i);
function near(x, y, rad = 7) { // سماحية بسيطة لحافة الإصبع فقط
  const w = toWorld(x, y), h = hit(...w); if (want(h)) return h;
  for (const R of [rad * .5, rad]) for (let a = 0; a < 8; a++) { const i = hit(w[0] + Math.cos(a * PI4) * R / S.v.s, w[1] + Math.sin(a * PI4) * R / S.v.s); if (want(i)) return i; } return -1;
}
const PI4 = Math.PI / 4;
let tipT; function tip(t) { $('tip').textContent = t; $('tip').classList.add('on'); clearTimeout(tipT); tipT = setTimeout(() => $('tip').classList.remove('on'), 1300); }
function fill(ids, at) { ids.forEach(i => S.done.add(i)); S.undo.push({ n: ids }); navigator.vibrate?.(8); const fin = left(S.sel) === 0; save(); if (fin) nextSel(); animate(new Set(ids), at); ui(); if (S.done.size >= S.g.total) setTimeout(win, 550, S); }
function nextSel() { const k = S.g.cols.length; for (let j = 0; j < k; j++) { const n = (S.sel + j) % k; if (left(n)) { S.sel = n; return; } } }
function tap(x, y) {
  const w = toWorld(x, y);
  if (S.mode === 'n') { const i = near(x, y); if (i >= 0) return fill([i], w); const h = hit(...w); if (h >= 0 && real(S.g.items[h]) && !S.done.has(h)) tip('مو هذا الرقم، ركّز زين'); return; }
  if (S.m && S.pipe) { const c = pixel(S.m, ...w); if (c) { S.fc = c; S.pipe = S.erase = false; keep(c); ui(); tip('أخذت اللون'); } return; }
  const h = hit(...w); if (h < 0) return; const c = S.erase ? undefined : S.fc; if (S.free[h] === c) return; S.undo.push({ f: h, was: S.free[h] }); if (c) S.free[h] = c; else delete S.free[h]; navigator.vibrate?.(8); save(); animate(new Set([h]), w); ui();
}
function save() {
  const { id, g } = S; if (S.mode === 'n') { store.set('n:' + id, { d: [...S.done], c: S.ov, all: S.done.size >= g.total || undefined }); sum[id] = Math.min(1, S.done.size / g.total); store.set('sum', sum); } else store.set('f:' + id, S.free);
  if (S.m) { sum[id] = Math.min(.99, Object.keys(S.free).length / g.total); store.set('sum', sum); requestAnimationFrame(() => S?.m && saveThumb(S)); }
}
/* لمس: إصبع يلوّن أو يحرّك، إصبعان للتكبير */
const P = new Map(); let G = null;
const loc = e => { const r = $('stage').getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
function soft() { const a = S.drawn, v = S.v, k = v.s / a.s; cv.style.transform = `translate(${v.x - a.x * k}px,${v.y - a.y * k}px) scale(${k})`; }
let settle; const later = () => { clearTimeout(settle); settle = setTimeout(draw, 130); };
cv.onpointerdown = e => {
  cv.setPointerCapture(e.pointerId); P.set(e.pointerId, loc(e)); const p = [...P.values()];
  if (P.size === 1) { const [x, y] = p[0]; G = { k: 'tap', x, y, v: { ...S.v } }; if (S.mode === 'n') G.lp = setTimeout(() => { if (G?.k !== 'tap') return; const i = hit(...toWorld(x, y)); if (i >= 0 && real(S.g.items[i]) && !S.done.has(i)) { S.sel = S.g.items[i].n; G.k = 'none'; navigator.vibrate?.(20); ui(); redraw(); } }, 420); }
  else if (P.size === 2) { clearTimeout(G?.lp); G = { k: 'pinch', d: Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]), c: [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2], v: { ...S.v } }; }
};
cv.onpointermove = e => {
  if (!P.has(e.pointerId) || !G) return; P.set(e.pointerId, loc(e)); const p = [...P.values()];
  if (G.k === 'pinch' && p.length > 1) { const d = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]), c = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2], s = Math.max(S.fit, Math.min(S.fit * 9, G.v.s * d / G.d)), k = s / G.v.s; S.v = { s, x: c[0] - (G.c[0] - G.v.x) * k, y: c[1] - (G.c[1] - G.v.y) * k }; clamp(); return soft(); }
  const [x, y] = p[0]; if (G.k === 'tap' && Math.hypot(x - G.x, y - G.y) > 9) { clearTimeout(G.lp); G.k = 'pan'; }
  if (G.k === 'pan') { S.v.x = G.v.x + x - G.x; S.v.y = G.v.y + y - G.y; clamp(); soft(); }
};
const up = e => { if (!P.delete(e.pointerId) || !G) return; clearTimeout(G.lp); if (G.k === 'tap' && e.type === 'pointerup') tap(G.x, G.y); if (G.k === 'pan' || G.k === 'pinch') draw(); G = null; };
cv.onpointerup = up; cv.onpointercancel = up; cv.oncontextmenu = e => e.preventDefault();
cv.onwheel = e => { e.preventDefault(); const [x, y] = loc(e), s = Math.max(S.fit, Math.min(S.fit * 9, S.v.s * Math.exp(-e.deltaY * .0016))), k = s / S.v.s; S.v = { s, x: x - (x - S.v.x) * k, y: y - (y - S.v.y) * k }; clamp(); soft(); later(); };
$('fit').onclick = () => { S.v = { s: S.fit, x: 0, y: 0 }; clamp(); draw(); };
new ResizeObserver(size).observe($('stage'));

/* ---------- الأدوات ---------- */
const I = { pipe: '<path d="M14 6l4 4M12.5 7.5l4 4L8 20H4v-4zM15 5a2.1 2.1 0 013 0l1 1a2.1 2.1 0 010 3l-2.5 2.5-4-4z"/>', undo: '<path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"/>', drop: '<path d="M12 3c4 5 6 7.5 6 11a6 6 0 01-12 0c0-3.5 2-6 6-11z"/>', er: '<path d="M8 20l-5-5L14 4l6 6-10 10zM8 10l6 6M8 20h12"/>' };
const B = (id, ic, t, x = '') => `<button data-t="${id}" ${x}><svg viewBox="0 0 24 24" aria-hidden="true">${I[ic]}</svg>${t}</button>`;
let palKey = '';
function ui() {
  const { g } = S, n = S.mode === 'n'; document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-selected', b.dataset.m === S.mode));
  document.querySelector('.seg').hidden = !!S.m; const tot = S.m ? g.total : g.items.filter(i => !i.line && !i.hidden).length, p = n ? S.done.size / g.total : Object.keys(S.free).length / tot; $('prog').style.width = p * 100 + '%'; $('pct').textContent = num(p >= 1 ? 100 : Math.floor(p * 100)) + '٪';
  const u = S.undo.length ? '' : 'disabled'; $('tools').innerHTML = n ? B('undo', 'undo', 'تراجع', u) + B('color', 'drop', 'غيّر اللون') : B('undo', 'undo', 'تراجع', u) + B('erase', 'er', 'ممحاة', `aria-pressed="${S.erase}"`) + (S.m ? B('pipe', 'pipe', 'خذ اللون', `aria-pressed="${S.pipe}"`) : '') + B('color', 'drop', 'لون خاص');
  const pal = $('pal'); pal.className = n ? '' : 'free'; const key = S.id + S.mode, sx = pal.scrollLeft;
  if (n) pal.innerHTML = g.cols.map((_, k) => { const c = col(k), l = left(k), q = 1 - l / g.count[k]; return `<button data-n="${k}" class="${l ? '' : 'ok'}" aria-pressed="${k === S.sel}" aria-label="رقم ${k + 1}، باقي ${l}" style="--k:${c};--f:${inkOn(c)};--p:${q * 100}%"><span>${l ? num(k + 1) : '✓'}</span></button>`; }).join('');
  else pal.innerHTML = [...new Set([...store.get('mine', []), ...FREE])].map(c => `<button data-c="${c}" aria-pressed="${!S.erase && c === S.fc}" aria-label="لون ${c}" style="--k:${c}"><span></span></button>`).join('');
  pal.scrollLeft = key === palKey ? sx : 0; palKey = key; pal.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
$('pal').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.n) S.sel = +b.dataset.n; else { S.fc = b.dataset.c; S.erase = S.pipe = false; } ui(); redraw(); };
document.querySelector('.seg').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.m === S.mode) return; S.mode = b.dataset.m; S.undo = []; S.anim = null; store.set('mode', S.mode); ui(); redraw(); };
$('tools').onclick = e => {
  const t = e.target.closest('button')?.dataset.t; if (!t) return; const g = S.g;
  if (t === 'undo') { const u = S.undo.pop(); if (!u) return; if (u.n) { u.n.forEach(i => S.done.delete(i)); S.sel = g.items[u.n[0]].n; } else if (u.c) { if (u.was) S.ov[u.c] = u.was; else delete S.ov[u.c]; } else if (u.was) S.free[u.f] = u.was; else delete S.free[u.f]; S.anim = null; save(); ui(); redraw(); }
  else if (t === 'erase') { S.erase = !S.erase; S.pipe = false; ui(); }
  else if (t === 'pipe') { S.pipe = !S.pipe; S.erase = false; ui(); if (S.pipe) tip('المس مربع اللون في الصورة'); }
  else if (t === 'color') { const p = $('pick'); p.value = (S.mode === 'n' ? col(S.sel) : S.fc).toLowerCase(); p.click(); }
};
$('pick').onchange = e => { if (!S) return; const c = e.target.value.toUpperCase(); if (S.mode === 'n') { const k = S.g.cols[S.sel]; S.undo.push({ c: k, was: S.ov[k] }); S.ov[k] = c; save(); } else { S.fc = c; S.erase = false; keep(c); } ui(); redraw(); };
const keep = c => { if (!FREE.includes(c)) store.set('mine', [c, ...store.get('mine', []).filter(x => x !== c)].slice(0, 16)); };
$('back').onclick = () => { if (history.state?.in) history.back(); else location.hash = ''; };

/* ---------- نوافذ ---------- */
const dlg = $('dlg'); function ask(html, acts) { dlg.innerHTML = html + acts.map(([t, , c], i) => `<button data-i="${i}" class="${c || ''}">${t}</button>`).join(''); dlg.onclick = e => { const b = e.target.closest('button'); if (e.target === dlg || b) dlg.close(); if (b) acts[b.dataset.i][1]?.(); }; if (!dlg.open) dlg.showModal(); }
function picture(kind) { // color: الملوّنة، sheet: ورقة بأرقامها للطباعة
  if (S.m) { drawImg(); return S.c; }
  const { g } = S, k = 1.8, sheet = kind === 'sheet', n = S.mode === 'n' && !sheet, extra = sheet ? 190 : 0, c = document.createElement('canvas'); c.width = g.w * k; c.height = (g.h + extra) * k; const x = c.getContext('2d'); x.scale(k, k); x.fillStyle = '#fff'; x.fillRect(0, 0, g.w, g.h + extra); x.save(); x.beginPath(); x.rect(0, 0, g.w, g.h); x.clip();
  const full = g.cols.map((_, q) => left(q) === 0); paint(x, g, (it, i) => sheet ? '#fff' : n ? (it.auto ? full[it.n] : S.done.has(i)) ? col(it.n) : '#fff' : S.free[i] || '#fff'); if (sheet) label(x, g, () => true, 2); x.restore(); x.lineWidth = 5; x.strokeStyle = '#26222E'; x.strokeRect(2, 2, g.w - 4, g.h - 4);
  if (sheet) { const m = g.cols.length, per = Math.min(10, m), w = 940 / per; g.cols.forEach((_, i) => { const a = 970 - (i % per + .5) * w, b = g.h + (m > 10 ? 50 : 90) + (i / per | 0) * 88; x.beginPath(); x.arc(a, b, 36, 0, 7); x.fillStyle = col(i); x.fill(); x.lineWidth = 3; x.stroke(); x.fillStyle = inkOn(col(i)); x.font = '800 34px Baloo'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(num(i + 1), a, b + 2); }); } return c;
}
function send(kind) {
  const c = picture(kind); c.toBlob(async b => { const name = `alwan-${S?.id || 'pic'}${kind === 'sheet' ? '-sheet' : ''}.png`, f = new File([b], name, { type: 'image/png' }); if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer:coarse)').matches) try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); });
}
$('menu').onclick = () => ask(`<h2>${S.e[5]}</h2>`, [['احفظ أو أرسل الصورة الملوّنة', () => send('color')], S.m ? ['احذف الصورة من الموقع', () => ask('<h2>تحذف الصورة؟</h2><p>تنحذف من الموقع هي وتلوينها، وتبقى في ألبومك.</p>', [['احذفها', async () => { const id = S.id; clearTimeout(thT); mine_ = mine_.filter(x => x !== id); store.set('imgs', mine_); store.del('f:' + id); delete sum[id]; store.set('sum', sum); await delImg(id).catch(() => { }); location.hash = ''; }, 'go'], ['خلّها']])] : ['ورقة فارغة بأرقامها للطباعة', () => send('sheet')], ['ابدأ الرسمة من جديد', () => ask('<h2>تبدأ من جديد؟</h2><p>راح ينمسح تلوينك لهذي الرسمة في الوضع الحالي.</p>', [['امسح التلوين', () => { if (S.mode === 'n') { S.done.clear(); S.ov = {}; S.sel = 0; } else S.free = {}; S.undo = []; S.anim = null; save(); ui(); draw(); }, 'go'], ['خلّه']])], ['إغلاق']]);
function win(o) {
  if (S !== o) return; const l = listOf(S.l), i = l.findIndex(x => x[1] === S.id), nx = [...l.slice(i + 1), ...l.slice(0, i)].find(x => !(sum[x[1]] >= 1)); ask('<h2>خلصت الرسمة!</h2>', [...(nx ? [[`التالية: ${nx[0][5]}`, () => { history.replaceState({ in: 1 }, '', '#' + nx[1]); open(nx[1]); }, 'go']] : []), ['احفظ أو أرسل الصورة', () => send('color')], ['ارجع للرسمة']]); const c = picture('color'); dlg.querySelector('h2').after(c);
}
/* ---------- إضافة صور من الجوال ---------- */
$('files').onchange = async e => {
  const fs = [...e.target.files]; e.target.value = ''; let ok = 0, bad = 0; navigator.storage?.persist?.().catch(() => { });
  for (const [i, f] of fs.entries()) {
    let b; try { b = await createImageBitmap(f); } catch { bad++; continue; }
    const k = Math.min(1, 1600 / b.width, 2600 / b.height), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
    const a = await crop(c, i, fs.length); if (a === 'stop') break; if (!a) continue;
    const o = document.createElement('canvas'); o.width = a[2] - a[0]; o.height = a[3] - a[1]; o.getContext('2d').drawImage(c, -a[0], -a[1]);
    try { const id = 'x' + Date.now().toString(36) + i; await putImg({ id, blob: await new Promise(r => o.toBlob(r, 'image/png')), thumb: small(o) }); mine_.push(id); store.set('imgs', mine_); ok++; } catch { ask('<h2>ما انحفظت الصورة</h2><p>ذاكرة المتصفح ممتلئة أو التصفح خاص.</p>', [['تمام', null, 'go']]); break; }
  }
  if (!S) home(); if (bad && !dlg.open) ask('<h2>في صور ما انفتحت</h2><p>جرّب صور بصيغة JPG أو PNG.</p>', [['تمام', null, 'go']]);
};
function crop(c, i, n) { // حرّك الحواف؛ يبدأ بتخمين مناسب للقطات الشاشة
  return new Promise(done => {
    const a = guessCrop(c), v = document.createElement('canvas'), k = Math.min(1, 700 / c.width); v.width = c.width * k; v.height = c.height * k; v.className = 'crop'; const x = v.getContext('2d'); let ed = -1, res;
    const show = () => { x.drawImage(c, 0, 0, v.width, v.height); const [l, t, r, b] = a.map(q => q * k); x.fillStyle = '#120F1AB8'; x.fillRect(0, 0, v.width, t); x.fillRect(0, b, v.width, v.height - b); x.fillRect(0, t, l, b - t); x.fillRect(r, t, v.width - r, b - t); x.strokeStyle = '#FFC93C'; x.lineWidth = 7; x.strokeRect(l + 3, t + 3, r - l - 6, b - t - 6); x.fillStyle = '#FFC93C'; for (const [X, Y, w, h] of [[l, (t + b) / 2 - 45, 18, 90], [r - 18, (t + b) / 2 - 45, 18, 90], [(l + r) / 2 - 45, t, 90, 18], [(l + r) / 2 - 45, b - 18, 90, 18]]) x.fillRect(X, Y, w, h); };
    const at = e => { const r = v.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * c.width, (e.clientY - r.top) / r.height * c.height]; };
    v.onpointerdown = e => { v.setPointerCapture(e.pointerId); const [X, Y] = at(e), d = [Math.abs(X - a[0]), Math.abs(Y - a[1]), Math.abs(X - a[2]), Math.abs(Y - a[3])]; ed = d.indexOf(Math.min(...d)); };
    v.onpointermove = e => { if (ed < 0) return; const q = at(e)[ed % 2], m = 120; a[ed] = Math.round(ed < 2 ? Math.max(0, Math.min(a[ed + 2] - m, q)) : Math.min(ed === 2 ? c.width : c.height, Math.max(a[ed - 2] + m, q))); show(); }; v.onpointerup = v.onpointercancel = () => ed = -1;
    ask(`<h2>${n > 1 ? `صورة ${num(i + 1)} من ${num(n)}` : 'قص الصورة'}</h2><p>اسحب الحواف الصفراء على حدود الرسمة.</p>`, [['أضفها', () => res = a, 'go'], ...(n > 1 ? [['تخطّاها', () => res = null]] : []), ['إلغاء', () => res = 'stop']]); dlg.querySelector('p').after(v); show(); dlg.scrollTop = 0;
    dlg.addEventListener('close', () => setTimeout(() => done(res === undefined ? 'stop' : res)), { once: true });
  });
}
/* ---------- التثبيت ---------- */
let bip; addEventListener('beforeinstallprompt', e => { e.preventDefault(); bip = e; }); addEventListener('appinstalled', () => $('install').hidden = true);
if (matchMedia('(display-mode:standalone)').matches || navigator.standalone) $('install').hidden = true;
$('install').onclick = async () => { if (bip) { const p = bip; bip = null; p.prompt(); return; } const ios = /iPhone|iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1; ask('<h2>ثبّته على الجوال</h2>' + (ios ? '<ol><li>افتح الرابط في سفاري.</li><li>اضغط زر المشاركة.</li><li>اختر «إضافة إلى الشاشة الرئيسية».</li></ol>' : '<ol><li>افتح الرابط في كروم.</li><li>اضغط النقاط الثلاث فوق.</li><li>اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</li></ol>'), [['تمام', null, 'go']]); };
let newer = false; const swap = () => { if (newer && !S && !dlg.open && !location.hash) location.reload(); };
if (navigator.serviceWorker?.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { newer = true; swap(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { navigator.serviceWorker?.getRegistration().then(r => r?.update()).catch(() => { }); swap(); } });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active?.postMessage('fill')).catch(() => { });

/* ---------- التنقل ---------- */
let hy = 0; function route() { const id = location.hash.slice(1); if (dlg.open) dlg.close(); if (id && entry(id)) { if (!$('home').hidden) hy = scrollY; history.replaceState({ in: hy || S === null ? 1 : 0 }, ''); set.lv = id[0] === 'x' ? 'r' : id[0]; if (id[0] === 'r') set.pool = (+id.slice(1) - 1) / 50 | 0; store.set('set', set); open(id); } else { home(); scrollTo(0, hy); swap(); } }
let first = true; addEventListener('hashchange', () => { first = false; route(); });
document.fonts.load('700 20px Baloo', '١2').catch(() => { }).finally(() => { hero(); route(); if (first) history.replaceState(null, ''); });
