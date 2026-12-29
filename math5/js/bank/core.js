// أدوات توليد الأسئلة: عشوائية ببذرة، أرقام عربية، كسور، خيارات
export const LEVELS = ['سهل', 'متوسط', 'متقدم'];

export function rng(seed) {
  let s = seed >>> 0 || 1;
  const f = () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const i = (a, b) => a + Math.floor(f() * (b - a + 1));
  const p = (a) => a[i(0, a.length - 1)];
  const s2 = (a) => { const c = [...a]; for (let k = c.length - 1; k > 0; k--) { const j = i(0, k); [c[k], c[j]] = [c[j], c[k]]; } return c; };
  return { i, p, s: s2 };
}
export const newSeed = () => (crypto.getRandomValues(new Uint32Array(1))[0]) || 7;

const D = '٠١٢٣٤٥٦٧٨٩';
export const ar = (s) => String(s).replace(/\d/g, (c) => D[c]);
/** رقم عربي بفواصل مسافة رفيعة بين الآلاف وفاصلة عشرية عربية */
export function n(x, dp) {
  let s = dp != null ? x.toFixed(dp) : String(+x.toFixed(6));
  let [w, d] = s.split('.');
  if (w.replace('-', '').length > 4) w = w.replace(/\B(?=(\d{3})+$)/g, '\u202f');
  return ar(d ? `${w}٫${d}` : w);
}
export const F = (a, b) => `<span class="fr"><i>${n(a)}</i><i>${n(b)}</i></span>`;
export const M = (w, a, b) => (a ? `${w ? n(w) + ' ' : ''}${F(a, b)}` : n(w));
export const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export const lcm = (a, b) => (a * b) / gcd(a, b);
export const S = (a, b) => { const g = gcd(a, b); return F(a / g, b / g); };
/** أبسط صورة، وعدد كسري إن زاد عن واحد */
export const MS = (a, b) => { const g = gcd(a, b); a /= g; b /= g; return M(Math.floor(a / b), a % b, b); };

const NOUN = {
  ريال: ['ريالات', 'ريالًا', 'ريال'], كتاب: ['كتب', 'كتابًا', 'كتاب'], طالب: ['طلاب', 'طالبًا', 'طالب'], قلم: ['أقلام', 'قلمًا', 'قلم'],
  تمرة: ['تمرات', 'تمرة', 'تمرة'], صندوق: ['صناديق', 'صندوقًا', 'صندوق'], كيلومتر: ['كيلومترات', 'كيلومترًا', 'كيلومتر'], متر: ['أمتار', 'مترًا', 'متر'],
  سم: ['سم', 'سم', 'سم'], دقيقة: ['دقائق', 'دقيقة', 'دقيقة'], ساعة: ['ساعات', 'ساعة', 'ساعة'], يوم: ['أيام', 'يومًا', 'يوم'], نخلة: ['نخلات', 'نخلة', 'نخلة'],
  زائر: ['زوار', 'زائرًا', 'زائر'], بطاقة: ['بطاقات', 'بطاقة', 'بطاقة'], صفحة: ['صفحات', 'صفحة', 'صفحة'], كرة: ['كرات', 'كرة', 'كرة'], مقعد: ['مقاعد', 'مقعدًا', 'مقعد'],
  علبة: ['علب', 'علبة', 'علبة'], كيس: ['أكياس', 'كيسًا', 'كيس'], صف: ['صفوف', 'صفًّا', 'صف'], نقطة: ['نقاط', 'نقطة', 'نقطة'], حافلة: ['حافلات', 'حافلة', 'حافلة'],
  شخص: ['أشخاص', 'شخصًا', 'شخص'], قطعة: ['قطع', 'قطعة', 'قطعة'], لاعب: ['لاعبين', 'لاعبًا', 'لاعب'], عود: ['أعواد', 'عودًا', 'عود'], فريق: ['فرق', 'فريقًا', 'فريق'],
  مليون: ['ملايين', 'مليونًا', 'مليون'], ألف: ['آلاف', 'ألفًا', 'ألف'], بليون: ['بلايين', 'بليونًا', 'بليون'], طابق: ['طوابق', 'طابقًا', 'طابق'], ملصق: ['ملصقات', 'ملصقًا', 'ملصق'],
  طاولة: ['طاولات', 'طاولة', 'طاولة'], كجم: ['كجم', 'كجم', 'كجم'], وجه: ['أوجه', 'وجهًا', 'وجه'], مكعب: ['مكعبات', 'مكعبًا', 'مكعب'], شجرة: ['شجرات', 'شجرة', 'شجرة'], صديق: ['أصدقاء', 'صديقًا', 'صديق'],
  مثلث: ['مثلثات', 'مثلثًا', 'مثلث'], وحدة: ['وحدات', 'وحدة', 'وحدة'], قسم: ['أقسام', 'قسمًا', 'قسم'], جزء: ['أجزاء', 'جزءًا', 'جزء'], رحلة: ['رحلات', 'رحلة', 'رحلة'], مرة: ['مرات', 'مرة', 'مرة'], كعكة: ['كعكات', 'كعكة', 'كعكة'],
};
/** تمييز العدد: ٣ كتب، ١٥ كتابًا، ١٠٠ كتاب */
export function N(x, k) {
  const [pl, ac, ge] = NOUN[k];
  if (x % 1) return `${n(x)} ${ac}`;
  if (x === 1) return `${ge} ${/ة$/.test(ge) ? 'واحدة' : 'واحد'}`;
  const m = x % 100;
  return `${n(x)} ${m >= 3 && m <= 10 ? pl : m >= 11 ? ac : ge}`;
}

const west = (s) => s.replace(/[٠-٩]/g, (c) => D.indexOf(c)).replace(/\u202f/g, '').replace('٫', '.');
/** القيمة العددية لخيار إن كان عددًا أو كسرًا، لمنع خيارين متساويين */
export function val(h) {
  const m = west(String(h)).match(/^(?:(\d+) )?<span class="fr"><i>(\d+)<\/i><i>(\d+)<\/i><\/span>$/);
  if (m) return (+m[1] || 0) + m[2] / m[3];
  const t = west(String(h));
  return /^-?\d+(\.\d+)?$/.test(t) ? +t : null;
}

/** بناء سؤال: a الجواب، w المشتتات؛ الأعداد تُنسّق وتُكمَّل تلقائيًا
 *  o.u وحدة بعد العدد، o.dp منازل، o.form يسمح بقيم متساوية لأن السؤال عن الصورة */
export function mk(r, q, a, w, e, o = {}) {
  const num = typeof a === 'number';
  const f = (x) => (typeof x === 'number' ? n(x, o.dp) + (o.u ? ` ${o.u}` : '') : x);
  const A = f(a), out = [];
  const same = (x, y) => x === y || (!o.form && val(x) !== null && val(x) === val(y));
  const push = (x) => { if (out.length >= 3 || x == null) return; if (typeof x === 'number' && (!isFinite(x) || x < 0 || (num && x === 0 && a > 5))) return; const h = f(x); if (same(h, A) || out.some((y) => same(y, h))) return; out.push(h); };
  w.forEach(push);
  if (num && !o.exact) {
    const step = a % 1 ? 1 / 10 ** (o.dp ?? (String(+a.toFixed(6)).split('.')[1]?.length || 1)) : a >= 1e4 ? 10 ** (String(a).length - 2) : a >= 1000 ? 100 : a >= 100 ? 10 : a >= 40 ? 2 : 1;
    for (const k of r.s([1, -1, 2, -2, 3, 10])) push(+(a + k * step).toFixed(6));
  }
  const list = r.s([A, ...out]);
  return { q, list, ans: list.indexOf(A), e, fig: o.fig || '' };
}

export const CH = [];
let cur;
export const chapter = (title, term) => { cur = { id: CH.length + 1, title, term, lessons: [] }; CH.push(cur); };
export const L = (title, ...lv) => cur.lessons.push({ id: `${cur.id}-${cur.lessons.length + 1}`, ch: cur.id, title, lv });
export const lessonById = (id) => { const [c, l] = id.split('-'); return CH[c - 1]?.lessons[l - 1]; };

export function make(id, level, seed = newSeed()) {
  const l = lessonById(id);
  return { id, level, seed, ...l.lv[level](rng(seed)) };
}
