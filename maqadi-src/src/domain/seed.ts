import { CATALOG, classify, keyOf } from './aisles'
import type { Kind } from './types'
type Row = [Kind, string, Record<string, any>]

export const LISTS: [string, string, string][] = [
  ['today', 'مقاضي اليوم', 'basket'], ['week', 'المقاضي الأسبوعية', 'week'], ['month', 'المقاضي الشهرية', 'month'],
  ['pharma', 'الصيدلية', 'pharma'], ['bakery', 'المخبز', 'bakery'], ['produce', 'الخضار والفواكه', 'produce'],
  ['meat', 'اللحوم والدواجن', 'meat'], ['clean', 'مستلزمات التنظيف', 'clean'], ['guests', 'طلبات خاصة أو ضيافة', 'guests'],
]
/** قوائم البداية فقط، لبيت جديد فارغ. */
export const baseSeed = (): Row[] => LISTS.map(([id, name, icon], order) => ['list', id, { name, icon, order }])

const day = 864e5
const iso = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

export function demoSeed(me: string, now = Date.now()): Row[] {
  const out = baseSeed(), who = [me, 'm-sara', 'm-khalid']
  out.push(['member', 'm-sara', { name: 'سارة', color: '#b5651d', role: 'member' }], ['member', 'm-khalid', { name: 'خالد', color: '#3a6ea5', role: 'member' }], ['member', 'm-noura', { name: 'نورة', color: '#8a5a9e', role: 'adder' }])
  out.push(['budget', 'main', { month: 2200, week: 550 }])
  const items: [string, string, number, string?, string?, boolean?][] = [
    ['today', 'حليب طازج', 2, 'قليل الدسم', 'urgent'], ['today', 'خبز بر', 2], ['today', 'بيض', 1, 'حجم كبير'], ['today', 'طماطم', 2],
    ['today', 'خيار', 1], ['today', 'بقدونس', 2], ['today', 'صدور دجاج', 1, 'مبردة', 'urgent'], ['today', 'لبن', 1],
    ['today', 'موز', 1.5], ['today', 'زبادي', 6], ['today', 'صابون صحون', 1, '', 'maybe'], ['today', 'تونة', 4, '', '', true], ['today', 'مياه شرب', 2, '', '', true],
    ['today', 'قهوة عربية', 1, 'شقراء', '', true],
    ['week', 'تفاح', 2], ['week', 'بطاطس', 3], ['week', 'بصل', 2], ['week', 'جبن أبيض', 1], ['week', 'دجاج طازج', 3], ['week', 'مكرونة', 3], ['week', 'مناديل', 1],
    ['month', 'أرز بسمتي', 1, '10 كيلو', 'urgent'], ['month', 'زيت دوار الشمس', 2], ['month', 'سكر', 1], ['month', 'مسحوق غسيل', 1], ['month', 'ورق حمام', 2], ['month', 'شاي', 1], ['month', 'معجون طماطم', 6],
    ['pharma', 'لصقات جروح', 1], ['pharma', 'معقم', 1, '', 'maybe'], ['bakery', 'صامولي', 2], ['bakery', 'تميس', 4],
    ['produce', 'ليمون', 1], ['produce', 'نعناع', 3], ['produce', 'برتقال', 2], ['meat', 'لحم غنم', 2, 'مقطع للكبسة'], ['meat', 'لحم مفروم', 1],
    ['clean', 'كلوركس', 1], ['clean', 'إسفنج جلي', 1], ['guests', 'تمر', 2, 'سكري'], ['guests', 'هيل', 1], ['guests', 'معمول', 2],
  ]
  items.forEach(([list, name, qty, note, pri, done], i) => {
    const c = classify(name).entry!, at = now - (i + 1) * 23 * 6e4
    out.push(['item', 'd-i' + i, { list, name, qty, unit: c.unit, aisle: c.aisle, price: c.price, pri: pri || 'normal', note: note || '', by: who[i % 3], at, ...(done ? { done: true, doneAt: at + 6e5, doneBy: me } : {}) }])
  })
  const staples = ['حليب طازج', 'خبز أبيض', 'بيض', 'لبن', 'طماطم', 'مياه شرب', 'أرز بسمتي', 'دجاج طازج', 'قهوة عربية', 'مناديل']
  for (const name of staples) { const c = classify(name).entry!; out.push(['prod', keyOf(name), { name, aisle: c.aisle, unit: c.unit, qty: 1, price: c.price, staple: true, at: now }]) }
  const stock: [string, string, string, number?][] = [
    ['أرز بسمتي', 'low', 'store'], ['سكر', 'ok', 'store'], ['زيت دوار الشمس', 'low', 'store'], ['مكرونة', 'ok', 'kitchen'], ['ملح', 'ok', 'kitchen'], ['هيل', 'out', 'kitchen'],
    ['زبادي', 'ok', 'kitchen', 2], ['لبنة', 'ok', 'kitchen', 5], ['كريمة طبخ', 'ok', 'kitchen', 1], ['تونة', 'ok', 'store', 240], ['مسحوق غسيل', 'out', 'store'], ['مناديل', 'low', 'store'], ['شاي', 'ok', 'kitchen'], ['بهارات مشكلة', 'ok', 'kitchen'],
  ]
  stock.forEach(([name, state, place, exp], i) => out.push(['stock', 'd-s' + i, { name, aisle: classify(name).aisle, state, place, at: now - i * day, by: who[i % 3], exp: exp ? iso(now + exp * day) : '' }]))
  // ستة أشهر من المشتريات، بأسعار تتغير قليلاً مع الوقت
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  const pool = CATALOG.filter(c => !['pharma', 'baby', 'other'].includes(c.aisle) && c.price < 70)
  const always = ['حليب طازج', 'طماطم', 'بيض', 'دجاج طازج'].map(n => pool.find(c => c.name === n)!)
  for (let i = 0; i < 24; i++) {
    const at = now - (2 + i * 7) * day, id = 'd-t' + i, set = new Set(always)
    while (set.size < 15) set.add(pool[Math.floor(rnd() * pool.length)])
    let est = 0, j = 0
    for (const c of set) {
      const price = Math.round(c.price * (1.06 - i * .006 + (rnd() - .5) * .12) * 2) / 2, qty = rnd() < .45 ? 2 : 1
      est += price * qty
      out.push(['item', `${id}-${j++}`, { list: 'week', name: c.name, qty, unit: c.unit, aisle: c.aisle, price, pri: 'normal', by: who[j % 3], at: at - 36e5, done: true, doneAt: at, doneBy: who[i % 3], trip: id }])
    }
    out.push(['trip', id, { list: 'week', name: 'المقاضي الأسبوعية', at, est, total: Math.round(est * (1 + (rnd() - .4) * .1)), n: set.size, by: who[i % 3] }])
  }
  out.push(['act', 'd-a1', { text: 'أضاف سارة حليب طازج إلى مقاضي اليوم', by: 'm-sara', at: now - 18e5 }], ['act', 'd-a2', { text: 'أنهى خالد تسوق المقاضي الأسبوعية', by: 'm-khalid', at: now - 2 * day }])
  return out
}
