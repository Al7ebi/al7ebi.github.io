import { make, analyse, paint, mix } from './art.js';
import { LEVELS } from './levels.js';
const $ = i => document.getElementById(i), DPR = () => Math.min(2.5, devicePixelRatio || 1);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('alwan:' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('alwan:' + k, JSON.stringify(v)); } catch { } }, del(k) { try { localStorage.removeItem('alwan:' + k); } catch { } } };
const LV = { b: ['مبتدئ', '#17857A'], m: ['متوسط', '#3355B8'], a: ['متقدم', '#B52C62'], r: ['عشوائي', '#C2501A'] };
const FREE = ['#E53935', '#F2545B', '#FF8552', '#FFB01F', '#FFD84A', '#FFF1B8', '#C9E265', '#6BBF59', '#2F7D3E', '#1F9E8F', '#7FDBD0', '#BFE8FF', '#4DB6E2', '#2F5FB5', '#1E2A5E', '#7A6FF0', '#5B2A86', '#C9B6F2', '#FF8FB8', '#C2185B', '#FFD9C2', '#C68B59', '#7A4A2B', '#FFFFFF', '#B4B0BC', '#26222E'];
let set = store.get('set', { ar: true, lv: 'b', pool: 0 }), sum = store.get('sum', {});
const num = n => set.ar ? String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(n);
const inkOn = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return r * .3 + g * .59 + b * .11 > 150 ? '#26222E' : '#fff'; };
const listOf = l => l === 'r' ? LEVELS.r.slice(set.pool * 50, set.pool * 50 + 50).map((e, i) => [e, 'r' + (set.pool * 50 + i + 1), i + 1]) : LEVELS[l].map((e, i) => [e, l + (i + 1), i + 1]);
const entry = id => { const l = id[0], i = +id.slice(1) - 1, e = LEVELS[l]?.[i]; return e && { l, e, no: l === 'r' ? i % 50 + 1 : i + 1 }; };

/* ---------- الرئيسية ---------- */
let io, queue = [], busy = false;
function pump() { // رسم المصغّرات واحدة واحدة حتى لا يعلّق التمرير
  if (busy) return; const c = queue.shift(); if (!c) return; busy = true;
  requestAnimationFrame(() => { if (c.isConnected) thumb(c); busy = false; setTimeout(pump, 0); });
}
function thumb(c) {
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
  $('grid').innerHTML = L.map(([e, id, n]) => { const p = sum[id] || 0; return `<button class="t${p >= 1 ? ' done' : ''}" data-id="${id}" aria-label="${LV[set.lv][0]} ${n}: ${e[5]}"><canvas data-id="${id}"></canvas><em>${p >= 1 ? 'تمت' : p > 0 ? num(Math.max(1, Math.floor(p * 100))) + '٪' : num(n)}</em><small>${e[5]}</small></button>`; }).join('');
  io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); queue.push(e.target); } pump(); }, { rootMargin: '300px' });
  $('grid').querySelectorAll('canvas').forEach(c => io.observe(c));
}
function hero() {
  const e = ['mandala', 64, .6], g = analyse(make(...e)), c = $('hero'), x = c.getContext('2d'), k = .96; c.width = c.height = 900 * 1;
  const cy = g.h / 2, bg = g.items.findIndex(i => i.p && !i.line && i.labels?.length && i.c); x.setTransform(k, 0, 0, k, 450 - 500 * k, 450 - cy * k);
  x.beginPath(); x.arc(500, cy, 466, 0, 7); x.clip();
  const right = it => { const l = it.labels?.[0]; return l && (l[0] - 500) * .8 + (l[1] - cy) * .6 > 60; };
  paint(x, g, it => right(it) ? '#fff' : g.cols[it.n]); label(x, g, it => right(it), k, 1);
}
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { set.lv = b.dataset.l; store.set('set', set); const y = $('tabs').offsetTop; home(); if (scrollY > y) scrollTo(0, y); } };
$('grid').onclick = e => { const b = e.target.closest('.t'); if (b) location.hash = b.dataset.id; };
$('resume').onclick = () => location.hash = store.get('last');
$('digits').onclick = () => { set.ar = !set.ar; store.set('set', set); home(); };
$('more').onclick = () => { set.pool = (set.pool + 1) % 5; store.set('set', set); home(); };

/* ---------- التلوين ---------- */
let S = null; const cv = $('cv'), cx = cv.getContext('2d'); let hatch;
function label(x, g, need, s, on) {
  x.textAlign = 'center'; x.textBaseline = 'middle';
  for (const it of g.items) {
    if (it.line || it.hidden || it.auto || !need(it)) continue;
    const t = num(it.n + 1);
    for (const [a, b, r] of it.labels) { const f = Math.min(r * (t.length > 1 ? 1.15 : 1.45), 30 / Math.max(1, s * .55)); if (f * s < 5) continue; x.font = `700 ${f.toFixed(1)}px Baloo,sans-serif`; x.fillStyle = on === it.n ? '#000' : '#4A4558'; x.fillText(t, a, b + f * .06); }
  }
}
function open(id) {
  const en = entry(id); if (!en) return home();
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
  if (!S) return; const t0 = performance.now(), { g, v } = S, d = DPR(), n = S.mode === 'n', A = S.anim; cv.style.transform = ''; S.drawn = { ...v };
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cx.setTransform(v.s * d, 0, 0, v.s * d, v.x * d, v.y * d);
  if (!hatch) { const h = document.createElement('canvas'); h.width = h.height = 16; const q = h.getContext('2d'); q.fillStyle = '#EDEAF3'; q.fillRect(0, 0, 16, 16); q.strokeStyle = '#B5AEC6'; q.lineWidth = 4; q.beginPath(); for (const k of [-16, 0, 16]) { q.moveTo(k - 2, 18); q.lineTo(k + 18, -2); } q.stroke(); hatch = cx.createPattern(h, 'repeat'); }
  hatch.setTransform(new DOMMatrix().scale(.62 / v.s * .8)); // تهشير ثابت الكثافة مهما كبّرت
  cx.save(); cx.beginPath(); cx.rect(0, 0, g.w, g.h); cx.clip();
  const full = [...g.cols.keys()].map(k => left(k) === 0), F = (it, i) => {
    if (!n) return S.free[i] || '#fff';
    if (it.auto) return full[it.n] ? col(it.n) : '#fff';
    if (S.done.has(i) && !(A && A.set.has(i))) return col(it.n);
    return it.n === S.sel && !S.done.has(i) ? hatch : '#fff';
  };
  paint(cx, g, F, { after: A && ((it, i, x) => { if (!A.set.has(i)) return; const l = it.labels[0], R = A.k * A.R; x.save(); x.clip(it.p); x.beginPath(); x.arc(A.at ? A.at[0] : l[0], A.at ? A.at[1] : l[1], R, 0, 7); x.fillStyle = n ? col(it.n) : S.free[i] || '#fff'; x.fill(); x.restore(); }) });
  if (n) { const idx = new Map(g.items.map((it, i) => [it, i])); label(cx, g, it => !S.done.has(idx.get(it)), v.s, S.sel); }
  cx.restore(); cx.lineWidth = 5; cx.strokeStyle = '#26222E'; cx.strokeRect(0, 0, g.w, g.h); ms = performance.now() - t0;
}
let raf = 0; const redraw = () => { raf ||= requestAnimationFrame(() => { raf = 0; draw(); }); };
const calm = matchMedia('(prefers-reduced-motion:reduce)');
function animate(set, at) {
  if (ms > 45 || calm.matches) { S.anim = null; return redraw(); }
  const t = performance.now(), me = S.anim = { set, at, k: 0, R: at ? 420 : 160 }; const st = () => { if (S?.anim !== me) return; me.k = Math.min(1, (performance.now() - t) / 260); if (me.k >= 1) S.anim = null; draw(); if (S.anim) requestAnimationFrame(st); }; st();
}
const toWorld = (x, y) => [(x - S.v.x) / S.v.s, (y - S.v.y) / S.v.s];
function hit(wx, wy) {
  const g = S.g; if (wx < 0 || wy < 0 || wx > g.w || wy > g.h) return -1; cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); let r = -1;
  for (let i = g.items.length - 1; i >= 0; i--) { const it = g.items[i]; if (!it.line && !it.hidden && cx.isPointInPath(it.p, wx, wy) && (!it.clip || it.clip.every(c => cx.isPointInPath(c, wx, wy)))) { r = i; break; } } cx.restore(); return r;
}
const want = i => i >= 0 && real(S.g.items[i]) && S.g.items[i].n === S.sel && !S.done.has(i);
function near(x, y, rad = 15) { // إصبعك أعرض من المنطقة: ابحث حولها عن الرقم المختار
  const w = toWorld(x, y), h = hit(...w); if (want(h)) return h;
  for (const R of [rad * .5, rad]) for (let a = 0; a < 8; a++) { const i = hit(w[0] + Math.cos(a * PI4) * R / S.v.s, w[1] + Math.sin(a * PI4) * R / S.v.s); if (want(i)) return i; } return -1;
}
const PI4 = Math.PI / 4;
let tipT; function tip(t) { $('tip').textContent = t; $('tip').classList.add('on'); clearTimeout(tipT); tipT = setTimeout(() => $('tip').classList.remove('on'), 1300); }
function fill(ids, at) { ids.forEach(i => S.done.add(i)); S.undo.push({ n: ids }); navigator.vibrate?.(8); const fin = left(S.sel) === 0; save(); if (fin) nextSel(); animate(new Set(ids), at); ui(); if (S.done.size >= S.g.total) setTimeout(win, 550, S); }
function nextSel() { const k = S.g.cols.length; for (let j = 0; j < k; j++) { const n = (S.sel + j) % k; if (left(n)) { S.sel = n; return; } } }
function tap(x, y) {
  const w = toWorld(x, y);
  if (S.mode === 'n') { const i = near(x, y); if (i >= 0) return fill([i], w); const h = hit(...w); if (h >= 0 && real(S.g.items[h]) && !S.done.has(h)) tip(`هذي رقم ${num(S.g.items[h].n + 1)}`); return; }
  const h = hit(...w); if (h < 0) return; const c = S.erase ? undefined : S.fc; if (S.free[h] === c) return; S.undo.push({ f: h, was: S.free[h] }); if (c) S.free[h] = c; else delete S.free[h]; navigator.vibrate?.(8); save(); animate(new Set([h]), w); ui();
}
function save() {
  const { id, g } = S; if (S.mode === 'n') { store.set('n:' + id, { d: [...S.done], c: S.ov, all: S.done.size >= g.total || undefined }); sum[id] = Math.min(1, S.done.size / g.total); store.set('sum', sum); } else store.set('f:' + id, S.free);
}
/* لمس: إصبع يلوّن أو يحرّك، إصبعان للتكبير */
const P = new Map(); let G = null;
const loc = e => { const r = $('stage').getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
function soft() { const a = S.drawn, v = S.v, k = v.s / a.s; cv.style.transform = `translate(${v.x - a.x * k}px,${v.y - a.y * k}px) scale(${k})`; }
let settle; const later = () => { clearTimeout(settle); settle = setTimeout(draw, 130); };
cv.onpointerdown = e => {
  cv.setPointerCapture(e.pointerId); P.set(e.pointerId, loc(e)); const p = [...P.values()];
  if (P.size === 1) { const [x, y] = p[0], h = S.mode === 'n' ? near(x, y, 6) : -1; G = { k: 'tap', x, y, brush: h >= 0, v: { ...S.v } }; if (S.mode === 'n') G.lp = setTimeout(() => { if (G?.k !== 'tap') return; const i = hit(...toWorld(x, y)); if (i >= 0 && real(S.g.items[i]) && !S.done.has(i)) { S.sel = S.g.items[i].n; G.k = 'none'; navigator.vibrate?.(20); ui(); redraw(); } }, 420); }
  else if (P.size === 2) { clearTimeout(G?.lp); G = { k: 'pinch', d: Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]), c: [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2], v: { ...S.v } }; }
};
cv.onpointermove = e => {
  if (!P.has(e.pointerId) || !G) return; P.set(e.pointerId, loc(e)); const p = [...P.values()];
  if (G.k === 'pinch' && p.length > 1) { const d = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]), c = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2], s = Math.max(S.fit, Math.min(S.fit * 9, G.v.s * d / G.d)), k = s / G.v.s; S.v = { s, x: c[0] - (G.c[0] - G.v.x) * k, y: c[1] - (G.c[1] - G.v.y) * k }; clamp(); return soft(); }
  const [x, y] = p[0]; if (G.k === 'tap' && Math.hypot(x - G.x, y - G.y) > 9) { clearTimeout(G.lp); G.k = G.brush ? 'brush' : 'pan'; if (G.brush) { const i = near(G.x, G.y, 6); if (i >= 0) { G.sel = S.sel; fill([i], toWorld(G.x, G.y)); } } }
  if (G.k === 'pan') { S.v.x = G.v.x + x - G.x; S.v.y = G.v.y + y - G.y; clamp(); soft(); } else if (G.k === 'brush' && S.sel === G.sel) { const i = hit(...toWorld(x, y)); if (want(i)) fill([i], toWorld(x, y)); }
};
const up = e => { if (!P.delete(e.pointerId) || !G) return; clearTimeout(G.lp); if (G.k === 'tap' && e.type === 'pointerup') tap(G.x, G.y); if (G.k === 'pan' || G.k === 'pinch') draw(); G = null; };
cv.onpointerup = up; cv.onpointercancel = up; cv.oncontextmenu = e => e.preventDefault();
cv.onwheel = e => { e.preventDefault(); const [x, y] = loc(e), s = Math.max(S.fit, Math.min(S.fit * 9, S.v.s * Math.exp(-e.deltaY * .0016))), k = s / S.v.s; S.v = { s, x: x - (x - S.v.x) * k, y: y - (y - S.v.y) * k }; clamp(); soft(); later(); };
$('fit').onclick = () => { S.v = { s: S.fit, x: 0, y: 0 }; clamp(); draw(); };
new ResizeObserver(size).observe($('stage'));

/* ---------- الأدوات ---------- */
const I = { undo: '<path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"/>', hint: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>', all: '<path d="M12 3l7.5 7.5-7 7a2.5 2.5 0 01-3.5 0L5 13.5a2.5 2.5 0 010-3.5zM5 12h14M21 16v4"/>', drop: '<path d="M12 3c4 5 6 7.5 6 11a6 6 0 01-12 0c0-3.5 2-6 6-11z"/>', er: '<path d="M8 20l-5-5L14 4l6 6-10 10zM8 10l6 6M8 20h12"/>' };
const B = (id, ic, t, x = '') => `<button data-t="${id}" ${x}><svg viewBox="0 0 24 24" aria-hidden="true">${I[ic]}</svg>${t}</button>`;
let palKey = '';
function ui() {
  const { g } = S, n = S.mode === 'n'; document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-selected', b.dataset.m === S.mode));
  const tot = g.items.filter(i => !i.line && !i.hidden).length, p = n ? S.done.size / g.total : Object.keys(S.free).length / tot; $('prog').style.width = p * 100 + '%'; $('pct').textContent = num(p >= 1 ? 100 : Math.floor(p * 100)) + '٪';
  const u = S.undo.length ? '' : 'disabled'; $('tools').innerHTML = n ? B('undo', 'undo', 'تراجع', u) + B('hint', 'hint', 'وين الباقي؟') + B('all', 'all', 'عبّي الرقم') + B('color', 'drop', 'غيّر اللون') : B('undo', 'undo', 'تراجع', u) + B('erase', 'er', 'ممحاة', `aria-pressed="${S.erase}"`) + B('color', 'drop', 'لون خاص');
  const pal = $('pal'); pal.className = n ? '' : 'free'; const key = S.id + S.mode, sx = pal.scrollLeft;
  if (n) pal.innerHTML = g.cols.map((_, k) => { const c = col(k), l = left(k), q = 1 - l / g.count[k]; return `<button data-n="${k}" class="${l ? '' : 'ok'}" aria-pressed="${k === S.sel}" aria-label="رقم ${k + 1}، باقي ${l}" style="--k:${c};--f:${inkOn(c)};--p:${q * 100}%"><span>${l ? num(k + 1) : '✓'}</span></button>`; }).join('');
  else pal.innerHTML = [...new Set([...store.get('mine', []), ...FREE])].map(c => `<button data-c="${c}" aria-pressed="${!S.erase && c === S.fc}" aria-label="لون ${c}" style="--k:${c}"><span></span></button>`).join('');
  pal.scrollLeft = key === palKey ? sx : 0; palKey = key; pal.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
$('pal').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.n) S.sel = +b.dataset.n; else { S.fc = b.dataset.c; S.erase = false; } ui(); redraw(); };
document.querySelector('.seg').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.m === S.mode) return; S.mode = b.dataset.m; S.undo = []; S.anim = null; store.set('mode', S.mode); ui(); redraw(); };
$('tools').onclick = e => {
  const t = e.target.closest('button')?.dataset.t; if (!t) return; const g = S.g;
  if (t === 'undo') { const u = S.undo.pop(); if (!u) return; if (u.n) { u.n.forEach(i => S.done.delete(i)); S.sel = g.items[u.n[0]].n; } else if (u.c) { if (u.was) S.ov[u.c] = u.was; else delete S.ov[u.c]; } else if (u.was) S.free[u.f] = u.was; else delete S.free[u.f]; S.anim = null; save(); ui(); redraw(); }
  else if (t === 'erase') { S.erase = !S.erase; ui(); }
  else if (t === 'all') { const ids = g.items.flatMap((_, i) => want(i) ? [i] : []); if (ids.length) fill(ids); }
  else if (t === 'hint') { let b = -1; g.items.forEach((it, i) => { if (want(i) && (b < 0 || it.r < g.items[b].r)) b = i; }); if (b < 0) return; const [x, y, r] = g.items[b].labels[0], s = Math.max(S.fit, Math.min(S.fit * 6, 26 / r)); S.v = { s, x: S.W / 2 - x * s, y: S.H / 2 - y * s }; clamp(); draw(); tip(`باقي ${num(left(S.sel))} من رقم ${num(S.sel + 1)}`); }
  else if (t === 'color') { const p = $('pick'); p.value = (S.mode === 'n' ? col(S.sel) : S.fc).toLowerCase(); p.click(); }
};
$('pick').onchange = e => { if (!S) return; const c = e.target.value.toUpperCase(); if (S.mode === 'n') { const k = S.g.cols[S.sel]; S.undo.push({ c: k, was: S.ov[k] }); S.ov[k] = c; save(); } else { S.fc = c; S.erase = false; if (!FREE.includes(c)) store.set('mine', [c, ...store.get('mine', []).filter(x => x !== c)].slice(0, 8)); } ui(); redraw(); };
$('back').onclick = () => { if (history.state?.in) history.back(); else location.hash = ''; };

/* ---------- نوافذ ---------- */
const dlg = $('dlg'); function ask(html, acts) { dlg.innerHTML = html + acts.map(([t, , c], i) => `<button data-i="${i}" class="${c || ''}">${t}</button>`).join(''); dlg.onclick = e => { const b = e.target.closest('button'); if (e.target === dlg || b) dlg.close(); if (b) acts[b.dataset.i][1]?.(); }; if (!dlg.open) dlg.showModal(); }
function picture(kind) { // color: الملوّنة، sheet: ورقة بأرقامها للطباعة
  const { g } = S, k = 1.8, sheet = kind === 'sheet', n = S.mode === 'n' && !sheet, extra = sheet ? 190 : 0, c = document.createElement('canvas'); c.width = g.w * k; c.height = (g.h + extra) * k; const x = c.getContext('2d'); x.scale(k, k); x.fillStyle = '#fff'; x.fillRect(0, 0, g.w, g.h + extra); x.save(); x.beginPath(); x.rect(0, 0, g.w, g.h); x.clip();
  const full = g.cols.map((_, q) => left(q) === 0); paint(x, g, (it, i) => sheet ? '#fff' : n ? (it.auto ? full[it.n] : S.done.has(i)) ? col(it.n) : '#fff' : S.free[i] || '#fff'); if (sheet) label(x, g, () => true, 2, -1); x.restore(); x.lineWidth = 5; x.strokeStyle = '#26222E'; x.strokeRect(2, 2, g.w - 4, g.h - 4);
  if (sheet) { const m = g.cols.length, per = Math.min(10, m), w = 940 / per; g.cols.forEach((_, i) => { const a = 970 - (i % per + .5) * w, b = g.h + (m > 10 ? 50 : 90) + (i / per | 0) * 88; x.beginPath(); x.arc(a, b, 36, 0, 7); x.fillStyle = col(i); x.fill(); x.lineWidth = 3; x.stroke(); x.fillStyle = inkOn(col(i)); x.font = '800 34px Baloo'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(num(i + 1), a, b + 2); }); } return c;
}
function send(kind) {
  const c = picture(kind); c.toBlob(async b => { const name = `alwan-${S?.id || 'pic'}${kind === 'sheet' ? '-sheet' : ''}.png`, f = new File([b], name, { type: 'image/png' }); if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer:coarse)').matches) try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); });
}
$('menu').onclick = () => ask(`<h2>${S.e[5]}</h2>`, [['احفظ أو أرسل الصورة الملوّنة', () => send('color')], ['ورقة فارغة بأرقامها للطباعة', () => send('sheet')], ['ابدأ الرسمة من جديد', () => ask('<h2>تبدأ من جديد؟</h2><p>راح ينمسح تلوينك لهذي الرسمة في الوضع الحالي.</p>', [['امسح التلوين', () => { if (S.mode === 'n') { S.done.clear(); S.ov = {}; S.sel = 0; } else S.free = {}; S.undo = []; S.anim = null; save(); ui(); draw(); }, 'go'], ['خلّه']])], ['إغلاق']]);
function win(o) {
  if (S !== o) return; const l = listOf(S.l), i = l.findIndex(x => x[1] === S.id), nx = [...l.slice(i + 1), ...l.slice(0, i)].find(x => !(sum[x[1]] >= 1)); ask('<h2>خلصت الرسمة!</h2>', [...(nx ? [[`التالية: ${nx[0][5]}`, () => { history.replaceState({ in: 1 }, '', '#' + nx[1]); open(nx[1]); }, 'go']] : []), ['احفظ أو أرسل الصورة', () => send('color')], ['ارجع للرسمة']]); const c = picture('color'); dlg.querySelector('h2').after(c);
}
/* ---------- التثبيت ---------- */
let bip; addEventListener('beforeinstallprompt', e => { e.preventDefault(); bip = e; }); addEventListener('appinstalled', () => $('install').hidden = true);
if (matchMedia('(display-mode:standalone)').matches || navigator.standalone) $('install').hidden = true;
$('install').onclick = async () => { if (bip) { const p = bip; bip = null; p.prompt(); return; } const ios = /iPhone|iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1; ask('<h2>ثبّته على الجوال</h2>' + (ios ? '<ol><li>افتح الرابط في سفاري.</li><li>اضغط زر المشاركة.</li><li>اختر «إضافة إلى الشاشة الرئيسية».</li></ol>' : '<ol><li>افتح الرابط في كروم.</li><li>اضغط النقاط الثلاث فوق.</li><li>اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</li></ol>'), [['تمام', null, 'go']]); };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active?.postMessage('fill')).catch(() => { });

/* ---------- التنقل ---------- */
let hy = 0; function route() { const id = location.hash.slice(1); if (dlg.open) dlg.close(); if (id && entry(id)) { if (!$('home').hidden) hy = scrollY; history.replaceState({ in: hy || S === null ? 1 : 0 }, ''); set.lv = id[0]; if (id[0] === 'r') set.pool = (+id.slice(1) - 1) / 50 | 0; store.set('set', set); open(id); } else { home(); scrollTo(0, hy); } }
let first = true; addEventListener('hashchange', () => { first = false; route(); });
document.fonts.load('700 20px Baloo', '١2').catch(() => { }).finally(() => { hero(); route(); if (first) history.replaceState(null, ''); });
