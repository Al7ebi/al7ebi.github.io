import { B } from './boards.js';
import { S, H, svg, T, icon, iso, glyph } from './draw.js';
import { COL } from './geom.js';
import { hint } from './hints.js';
import { SEC, LV, K } from './kinds.js';
const $ = s => document.querySelector(s), app = $('#app'), dlg = $('#dlg');
const load = (k, d) => { try { return JSON.parse(localStorage['lammah-' + k]) ?? d; } catch { return d; } }, save = (k, v) => { try { localStorage['lammah-' + k] = JSON.stringify(v); } catch { } };
const set = { per: 1, chk: 'btn', lang: 'ar', dig: 'ar', theme: '', ...load('set', {}) }, done = load('done', {}), wip = load('wip', {}); let last = load('last', null);
const N = v => set.dig === 'ar' ? String(v).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(v), n3 = v => String(v).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
// الواجهة عربية وأرقامها تتبع إعداد الأرقام
const D = t => set.dig === 'ar' ? t : t.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const dn = (s, l) => done[s]?.[l] || [], cnt = s => [0, 1, 2].reduce((a, l) => a + dn(s, l).length, 0), isDone = (s, l, i) => dn(s, l).includes(i);
const mark = (s, l, i) => { if (isDone(s, l, i)) return; (done[s] ||= [[], [], []])[l].push(i); save('done', done); };
const data = {}, get = s => data[s] ||= fetch(`data/${s}.json`).then(r => { if (!r.ok) throw 0; return r.json(); }).catch(e => { delete data[s]; throw e; });
const ic = (d, l) => svg(24, 24, 'i', S('path', { d, class: 'arr' })), I = { back: 'M9 5L16 12L9 19', gear: 'M4 7H13M17 7H20M4 17H7M11 17H20M15 4.500V9.500M9 14.500V19.500', undo: 'M9 5L4 10L9 15M4 10H14Q20 10 20 15T14 20H11', clr: 'M5 7H19M10 7V4H14V7M7 7L8 20H16L17 7', eye: 'M2 12Q12 1 22 12Q12 23 2 12ZM12 9.500A2.500 2.500 0 1 0 12 14.500A2.500 2.500 0 1 0 12 9.500', ok: 'M4 12.500L10 18L20 6' };
const say = t => { const e = $('#say'); e.textContent = t; e.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => e.classList.remove('on'), 2600); };
const go = h => { location.hash = h; };

// ——— الرئيسية: لحاف من تسع قطع، كل قطعة قسم ———
const MOT = {
  paint: () => [S('path', { d: 'M50 0L100 50L50 100L0 50Z', fill: COL[9] }), S('path', { d: 'M50 0V50H0ZM100 50H50V100Z', fill: COL[0] }), S('path', { d: 'M50 22L78 50L50 78L22 50Z', fill: '#fff' }), S('path', { d: 'M50 22V50H22ZM78 50H50V78Z', fill: COL[5] })],
  dots: () => [...[20, 50, 80].flatMap(y => [20, 50, 80].map(x => S('circle', { cx: x, cy: y, r: 4.500, fill: '#17243A' }))), S('path', { d: 'M20 80L20 20L50 50L80 20L80 80', class: 'mo', stroke: COL[0] })],
  lines: () => [S('path', { d: 'M18 18V50H50V82H82', class: 'mo w', stroke: '#fff' }), S('path', { d: 'M50 18H82V50', class: 'mo w', stroke: COL[9] }), S('path', { d: 'M18 82H18', class: 'mo w', stroke: COL[9] }), ...[[18, 18], [82, 82]].map(([x, y]) => S('circle', { cx: x, cy: y, r: 11, fill: '#fff' })), ...[[50, 18], [82, 50]].map(([x, y]) => S('circle', { cx: x, cy: y, r: 11, fill: COL[9] }))],
  nums: () => [T(31, 34, 48, N(7), 'mt'), T(70, 66, 58, N(3), 'mt')],
  letters: () => [T(50, 44, 74, set.lang === 'ar' ? 'ض' : 'g', 'mt')],
  mazes: () => [S('path', { d: 'M50 12A38 38 0 1 1 23 23M50 26A24 24 0 1 0 74 50M50 40A10 10 0 1 1 40 50M50 12V26M88 50H74', class: 'mo', stroke: '#fff' }), S('circle', { cx: 50, cy: 50, r: 4.500, fill: COL[9] })],
  memory: () => [S('rect', { x: 14, y: 20, width: 34, height: 48, fill: '#fff', transform: 'rotate(-8 31 44)' }), S('rect', { x: 52, y: 32, width: 34, height: 48, fill: COL[9], transform: 'rotate(7 69 56)' }), S('g', { transform: 'rotate(-8 31 44)' }, icon(3, 0, 20, 33, 22)), T(69, 57, 30, '؟', 'mt')],
  logic: () => [...[0, 1, 2, 3].map(i => S('rect', { x: 14 + (i % 2) * 38, y: 14 + (i >> 1) * 38, width: 34, height: 34, fill: i < 3 ? '#fff' : 'none', stroke: '#fff', 'stroke-width': i < 3 ? 0 : 4, 'stroke-dasharray': '7 5' })), S('circle', { cx: 31, cy: 31, r: 10, fill: COL[1] }), S('path', { d: 'M69 20L80 41H58Z', fill: COL[1] }), S('path', { d: 'M21 59H41V79H21Z', fill: COL[1] })],
  cubes: () => { const g = iso([[2, 1], [1, 0]], 9); g.setAttribute('x', 12); g.setAttribute('y', 8); g.setAttribute('width', 76); g.setAttribute('height', 78); return [g]; },
};
const BG = { paint: COL[1], dots: '#FFFFFF', lines: COL[0], nums: COL[9], letters: COL[5], mazes: COL[3], memory: COL[4], logic: COL[6], cubes: '#17243A' }, LIGHT = ['dots', 'nums', 'letters', 'logic'];
let defer = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); defer = e; if (!location.hash || location.hash === '#/') home(); });
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
function home() {
  const tot = SEC.reduce((a, [s]) => a + cnt(s), 0), ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const ins = standalone() ? null : H('section', { class: 'ins' }, H('h2', {}, 'ثبّته كتطبيق'), defer ? H('button', { class: 'btn', onclick: async () => { defer.prompt(); await defer.userChoice; defer = null; home(); } }, 'ثبّت لمّاح') : H('ol', {}, (ios ? ['افتح الصفحة في سفاري.', 'اضغط زر المشاركة.', 'اختر «إضافة إلى الشاشة الرئيسية».'] : ['افتح الصفحة في كروم.', 'اضغط النقاط الثلاث.', 'اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».']).map(t => H('li', {}, t))), H('p', {}, 'يشتغل بدون نت، والتحديثات تنزل لحالها وتقدمك يبقى.'));
  app.className = 'home'; app.replaceChildren(
    H('header', {}, H('div', {}, H('h1', {}, 'لمّاح'), H('p', {}, D(tot ? `حلّيت ${n3(tot)} من ${n3(1350)} لغز` : `${n3(1350)} لغز ذكاء. اختر قسماً وابدأ.`))), H('button', { class: 'ib', 'aria-label': 'الإعدادات', onclick: settings }, ic(I.gear))),
    H('nav', { class: 'quilt', 'aria-label': 'الأقسام' }, SEC.map(([s, t]) => H('a', { href: '#/' + s, class: 'tile9' + (LIGHT.includes(s) ? ' lt' : ''), style: `--tc:${BG[s]};--p:${cnt(s) / 1.5}%` }, svg(100, 100, '', MOT[s]()), H('b', {}, t), H('i', { class: 'bar', role: 'img', 'aria-label': D(`${n3(cnt(s))} من ${n3(150)}`) })))),
    H('aside', {}, last ? H('button', { class: 'btn big', onclick: () => go(`/${last.s}/${last.l}/${last.i}`) }, D(`كمّل ${SEC.find(x => x[0] === last.s)[1]}، ${LV[last.l]} ${n3(last.i + 1)}`)) : null, ins));
}
function section(s, l) {
  const t = SEC.find(x => x[0] === s)[1], c = dn(s, l), nx = Array.from({ length: 50 }, (_, i) => i).find(i => !c.includes(i));
  app.className = 'sec'; app.replaceChildren(top(t, '/', D(`${n3(cnt(s))} من ${n3(150)}`)),
    H('div', { class: 'tabs', role: 'tablist' }, LV.map((v, i) => H('button', { role: 'tab', 'aria-selected': i === l, onclick: () => location.replace(`#/${s}/${i}`) }, v, H('small', {}, D(`${n3(dn(s, i).length)}/${n3(50)}`))))),
    H('div', { class: 'nums' }, Array.from({ length: 50 }, (_, i) => H('a', { href: `#/${s}/${l}/${i}`, class: c.includes(i) ? 'ok' : i === nx ? 'nx' : '', style: `--tc:${BG[s] === '#FFFFFF' ? '#17243A' : BG[s]};--fg:${['nums', 'letters', 'logic'].includes(s) ? '#17243A' : '#fff'}`, 'aria-label': D(`لغز ${n3(i + 1)}${c.includes(i) ? '، محلول' : ''}`) }, D(n3(i + 1))))));
}
const top = (t, back, sub, k) => H('header', { class: 'top' }, H('button', { class: 'ib', 'aria-label': 'رجوع', onclick: () => go(back) }, ic(I.back)), H('div', {}, H('h1', {}, t), sub ? H('p', {}, sub) : null), k, H('button', { class: 'ib', 'aria-label': 'الإعدادات', onclick: settings }, ic(I.gear)));

// علامة توضّح التحويل المطلوب تحت النموذج
const cue = t => { const [d, x] = { r90: ['M20 12A8 8 0 1 1 12 4M9 1L12.500 4L9 7', 'ربع لفة مع العقارب'], r270: ['M4 12A8 8 0 1 0 12 4M15 1L11.500 4L15 7', 'ربع لفة عكس العقارب'], r180: ['M4 15A8 8 0 0 1 20 15M16.500 11.500L20 15L23.300 11.500', 'نص لفة'], mx: ['M3 12H21M7 8L3 12L7 16M17 8L21 12L17 16', 'اعكسه يمين يسار'], my: ['M12 3V21M8 7L12 3L16 7M8 17L12 21L16 17', 'اعكسه فوق تحت'] }[t]; const T = { r90: 'rotate(90deg)', r270: 'rotate(-90deg)', r180: 'rotate(180deg)', mx: 'scaleX(-1)', my: 'scaleY(-1)' }[t];
  return H('button', { class: 'cue', onclick: e => { const m = e.currentTarget.parentNode.querySelector('svg'); m.getAnimations().forEach(a => a.cancel()); m.animate([{ transform: 'none' }, { transform: T, offset: .25 }, { transform: T, offset: .85 }, { transform: 'none' }], { duration: 4000, easing: 'ease-in-out' }); } }, svg(24, 24, 'i', S('path', { d, class: 'arr' })), H('span', {}, x, H('small', {}, 'اضغط وشوفها'))); };
let cards = [], active = null;
async function play(s, l, i) {
  let P; try { P = await get(s); } catch { app.className = 'sec'; app.replaceChildren(top('ما انفتح القسم', '/'), H('p', { class: 'msg' }, 'النت مقطوع والقسم مو محفوظ عندك. شبّك النت وجرّب.'), H('button', { class: 'btn', onclick: () => play(s, l, i) }, 'جرّب مرة ثانية')); return; }
  const per = set.per, st = Math.floor(i / per) * per, ids = Array.from({ length: Math.min(per, 50 - st) }, (_, k) => st + k);
  last = { s, l, i: st }; save('last', last); app.className = 'play p' + (per === 1 ? '1' : 'n'); cards = [];
  const nav = H('footer', { class: 'nav' }), end = st + per >= 50, foot = () => nav.replaceChildren(H('button', { class: 'btn alt', disabled: st === 0, onclick: () => location.replace(`#/${s}/${l}/${st - per}`) }, 'السابق'), H('button', { class: 'btn' + (ids.every(k => isDone(s, l, k)) ? ' big' : ' alt'), onclick: () => end ? go(`/${s}/${l}`) : location.replace(`#/${s}/${l}/${st + per}`) }, end ? 'خلص المستوى' : 'التالي'));
  app.replaceChildren(top(SEC.find(x => x[0] === s)[1], `/${s}/${l}`, D(`${LV[l]}، ${per > 1 && ids.length > 1 ? `${n3(st + 1)}–${n3(st + ids.length)}` : n3(st + 1)} من ${n3(50)}`)), H('main', { class: 'cards' }, ids.map(k => card(P[l][k], s, l, k, foot))), nav); foot(); active = cards[0]; scrollTo(0, 0);
}
function card(q, s, l, i, foot) {
  const id = `${s}.${l}.${i}` + (q.L ? '.' + set.lang : '') + (q.k === 'pmap' ? '.v2' : ''), p = q.L ? { ...q[set.lang], k: q.k } : q, [name, how] = K[q.k], el = H('article', { class: 'card' + (isDone(s, l, i) ? ' solved' : '') }); let hist = [], fails = 0, won = false, hid = false, b;
  const X = { N, ar: set.dig === 'ar', ltr: q.L && set.lang === 'en', off: () => won || hid, pre: () => { active = me; hist.push(JSON.stringify(b.get())); if (hist.length > 200) hist.shift(); el.classList.remove('no'); }, chg: () => { keep(); btns(); msg(''); const c = b.check(set.chk === 'now'); if (c.ok && (b.auto || set.chk === 'now')) return win(); if (b.why?.()) msg(b.why()); if (set.chk === 'now' && !b.auto) { b.clean?.(); if (c.bad.length) b.mark?.(c.bad); } } };
  b = B[p.b](p, X); const keep = () => { delete wip[id]; wip[id] = b.get(); const k = Object.keys(wip); if (k.length > 80) delete wip[k[0]]; save('wip', wip); };
  const m = H('p', { class: 'say', role: 'status' }), msg = (t, c = '') => { m.replaceChildren(...[t].flat()); m.className = 'say ' + c; }, first = JSON.stringify(b.get());
  const undo = H('button', { class: 'ib', 'aria-label': 'تراجع', title: 'تراجع', onclick: () => { if (!hist.length || won) return; b.set(JSON.parse(hist.pop())); keep(); btns(); msg(''); } }, ic(I.undo)), clr = H('button', { class: 'ib', 'aria-label': 'ابدأ من جديد', title: 'ابدأ من جديد', onclick: () => { won = false; el.classList.remove('win'); hist = []; b.set(JSON.parse(first)); b.clean?.(); for (const k in hs) delete hs[k]; b.target.querySelectorAll('.opt').forEach(o => o.disabled = false); delete wip[id]; save('wip', wip); btns(); msg(''); if (p.mem || b.play) arm(); } }, ic(I.clr)), eye = H('button', { class: 'txt', hidden: true, onclick: () => { b.solve(); b.clean?.(); won = true; el.classList.remove('no'); eye.hidden = true; delete wip[id]; save('wip', wip); msg('هذا الحل، وما ينحسب لك. امسح وجرّبه بنفسك.'); btns(); } }, 'شوف الحل'), hs = {}, tip = H('button', { class: 'tip', onclick: () => {
    if (won || hid) return; active = me; const h = hint(p, b, N, hs); if (!h) return msg('كل اللي سويته صح. اضغط تحقّق.', 'good');
    if (h.set !== undefined) { X.pre(); b.set(h.set); X.chg(); } if (won) return; msg(h.t, 'tipm'); const x = h.el?.(); if (x) { x.classList.add('hl'); setTimeout(() => x.classList.remove('hl'), 2400); }
  } }, svg(24, 24, 'i', S('path', { d: 'M9 18H15M10 21H14M8.500 15C6.500 13.500 5.500 11.500 5.500 9.300a6.500 6.500 0 0 1 13 0C18.500 11.500 17.500 13.500 15.500 15Z', class: 'arr' })), 'تلميح'), ck = H('button', { class: 'btn', onclick: () => test() }, 'تحقّق');
  const btns = () => { undo.disabled = !hist.length || won; tip.hidden = won || hid; ck.hidden = b.auto || won || hid || set.chk === 'now'; };
  const win = () => { won = true; b.clean?.(); mark(s, l, i); el.classList.add('win', 'solved'); el.classList.remove('no'); msg(['كفو، صح!', 'لمّاح!', 'مضبوطة!', 'يا سلام عليك!'][i % 4], 'good'); eye.hidden = true; delete wip[id]; save('wip', wip); btns(); foot(); if (navigator.vibrate) try { navigator.vibrate(30); } catch { } };
  const test = () => { const c = b.check(); if (c.ok) return win(); fails++; void el.offsetWidth; el.classList.add('no'); if (b.asIs?.()) msg(p.tf[0] === 'r' ? 'نسخته مثل ما هو. المطلوب تلفّه أول، ثم تنقله بعد اللفة.' : 'نسخته مثل ما هو. المطلوب تعكسه.', 'err'); else if (set.chk === 'show' && c.bad.length) { b.mark?.(c.bad); msg('الغلط معلّم بالأحمر.', 'err'); } else msg(set.chk === 'show' ? 'اللي سويته صح، بس باقي ما كملت.' : 'لسه مو مطابق. دقّق مرة ثانية.', 'err'); if (fails > 1) eye.hidden = false; };
  setTimeout(() => { if (b.auto && !won) eye.hidden = false; }, 45000);
  // الذاكرة: يظهر النموذج ثم يختفي
  const stage = H('div', { class: 'stage' + (b.wide || !b.model ? ' col' : '') + (b.wideM ? ' wm' : '') + (b.tall ? ' ht' : '') + (p.mem ? ' col mem' : '') }), ask = H('div', { class: 'ask' });
  const arm = () => { hid = true; btns(); const start = H('button', { class: 'btn big', onclick: () => run() }, b.play ? 'ابدأ العرض' : 'ورّني'); stage.replaceChildren(ask); ask.replaceChildren(H('p', {}, D(b.play ? `${n3(p.s.length)} مربعات بتنوّر.` : `عندك ${n3(p.mem)} ثواني.`)), start); };
  const run = async () => { active = me; if (b.play) { stage.replaceChildren(b.target); await b.play(); } else { const bar = H('i', { class: 'tick', style: `animation-duration:${p.mem}s` }); stage.replaceChildren(H('div', { class: 'mod' }, b.model), bar); await new Promise(r => setTimeout(r, p.mem * 1000)); } hid = false; stage.replaceChildren(...[H('div', { class: 'tgt' }, b.target), b.tools, again].filter(Boolean)); btns(); };
  const again = H('button', { class: 'txt', onclick: () => { if (won) return; hist = []; b.set(JSON.parse(first)); arm(); run(); } }, 'ورّني مرة ثانية');
  if (p.mem || b.play) { b.tools ||= null; arm(); } else { stage.append(...[...(p.key || p.mix ? [b.extra] : []), b.model && H('div', { class: 'mod' }, b.model, p.tf ? cue(p.tf) : null), ...(p.key || p.mix ? [] : [b.extra]), H('div', { class: 'tgt' + (b.tall ? ' tall' : '') }, b.target), b.tools].filter(Boolean)); if (wip[id]) try { b.set(wip[id]); } catch { b.set(JSON.parse(first)); } }
  el.append(H('div', { class: 'hd2' }, H('h2', {}, name), set.per > 1 ? H('span', { class: 'no2' }, D(n3(i + 1))) : null, H('span', { class: 'tick2', role: 'img', 'aria-label': 'محلول' }, ic(I.ok))), H('p', { class: 'how' }, D(how(p))), stage, m, H('div', { class: 'act' }, undo, clr, tip, ck, eye));
  const me = { el, b, test, win: () => won, run, X }; el.addEventListener('pointerdown', () => active = me); cards.push(me); btns(); return el;
}
addEventListener('keydown', e => { if (dlg.open || !active?.el.isConnected || e.ctrlKey || e.metaKey) return; if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON' && !active.win() && !active.X.off() && !active.b.auto) return active.test(); if (!active.X.off() && active.b.key?.(e.key)) e.preventDefault(); });

function settings() {
  const ch = () => { save('set', set); document.documentElement.dataset.theme = set.theme; theme(); }, radio = (t, k, o) => H('fieldset', {}, H('legend', {}, t), H('div', { class: 'seg' }, o.map(([v, x]) => H('button', { 'aria-pressed': set[k] === v, onclick: e => { set[k] = v; ch(); e.currentTarget.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === e.currentTarget)); if (k === 'dig') out(); } }, x)))), num = H('output'), out = () => num.textContent = N(set.per), stp = d => { set.per = Math.max(1, Math.min(10, set.per + d)); ch(); out(); }; out();
  const wipe = H('button', { class: 'txt', onclick: () => { if (wipe.dataset.y) { for (const k in done) delete done[k]; for (const k in wip) delete wip[k]; last = null; ['done', 'wip', 'last'].forEach(k => localStorage.removeItem('lammah-' + k)); wipe.textContent = 'انمسح التقدم'; wipe.disabled = true; } else { wipe.dataset.y = 1; wipe.textContent = 'متأكد؟ اضغط مرة ثانية للمسح'; } } }, 'امسح تقدمي');
  dlg.replaceChildren(H('div', { class: 'dh' }, H('h2', {}, 'الإعدادات'), H('button', { class: 'btn', onclick: () => dlg.close() }, 'تم')),
    H('fieldset', {}, H('legend', {}, 'كم لغز بالصفحة'), H('div', { class: 'step2' }, H('button', { class: 'ib', 'aria-label': 'زوّد', onclick: () => stp(1) }, '+'), num, H('button', { class: 'ib', 'aria-label': 'نقّص', onclick: () => stp(-1) }, '−'))),
    radio('متى تعرف الغلط', 'chk', [['btn', 'إذا ضغطت تحقّق'], ['show', 'تحقّق مع مكان الغلط'], ['now', 'فوراً']]), radio('لغة الحروف', 'lang', [['ar', 'عربي'], ['en', 'English']]), radio('شكل الأرقام', 'dig', [['ar', '١٢٣'], ['en', '123']]), radio('المظهر', 'theme', [['', 'حسب الجهاز'], ['light', 'فاتح'], ['dark', 'داكن']]), wipe);
  dlg.showModal();
}
dlg.addEventListener('close', () => route()); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
const theme = () => { const d = set.theme === 'dark' || (!set.theme && matchMedia('(prefers-color-scheme:dark)').matches); $('meta[name=theme-color]').content = d ? '#111B2B' : '#F3F6FA'; }; theme(); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme);

let fresh = false; // نسخة جديدة نزلت: تتفعل وأنت خارج اللعب
function route() { const [, s, l, i] = location.hash.split('/'); if (fresh && i === undefined) return location.reload(); if (!SEC.some(x => x[0] === s)) return home(); const L = Math.min(2, Math.max(0, +l || 0)); i === undefined ? section(s, L) : play(s, L, Math.min(49, Math.max(0, +i || 0))); if (i === undefined) scrollTo(0, 0); }
addEventListener('hashchange', route); route(); navigator.storage?.persist?.();
window.lammah = { cards: () => cards, set };
if ('serviceWorker' in navigator && location.protocol === 'https:' || location.search === '?sw') { const had = navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { navigator.serviceWorker.ready.then(q => q.active?.postMessage('fill')); document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => { }); }); }).catch(() => { }); navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) { fresh = true; if (!location.hash.split('/')[3]) location.reload(); } }); }
