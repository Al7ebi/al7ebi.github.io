import { all, get, meta, put, remove, setMeta, uid } from './data/store'
import { session } from './data/sync'
import { keyOf } from './domain/aisles'
import type { Item, Line, Member, Trip } from './domain/types'
import { toast } from './ui-state'

export const me = () => meta.me as { id: string; name: string; color: string }
export const nameOf = (id?: string) => id === me().id ? 'أنت' : get<Member>('member', id)?.name || 'فرد من العائلة'
const act = (text: string) => put('act', uid(), { text, by: me().id, at: Date.now() })
export const saveMe = (name: string) => { setMeta('me', { ...me(), name }); put('member', me().id, { name, color: me().color }) }

/** حفظ دفعة طلبات: إشعار واحد للعائلة مهما كان عددها. */
export function saveOrders(raw: Line[]) {
  // المكرر داخل الدفعة نفسها يصبح طلباً واحداً
  const uniq = new Map<string, Line>()
  for (const l of raw) { const k = keyOf(l.name) + (l.unit || ''), o = uniq.get(k); uniq.set(k, o ? { ...o, qty: o.qty || l.qty ? (o.qty || 1) + (l.qty || 1) : 0, note: o.note || l.note } : l) }
  const lines = [...uniq.values()]
  const now = Date.now(), have = new Map(all<Item>('item').filter(i => !i.got).map(i => [keyOf(i.name) + (i.unit || ''), i]))
  lines.forEach((l, n) => {
    const old = have.get(keyOf(l.name) + (l.unit || ''))
    if (old) { if (l.qty) put('item', old.id, { qty: (old.qty || 1) + l.qty }) } // موجود أصلاً: لا نكرره
    else put('item', uid(), { name: l.name, qty: l.qty || 0, unit: l.unit || '', note: l.note || '', by: me().id, at: now + n })
  })
  const names = lines.slice(0, 4).map(l => l.name).join('، ')
  act(`أضاف ${me().name}: ${names}${lines.length > 4 ? ` و${lines.length - 4} غيرها` : ''}`)
}
export function take(i: Item) {
  put('item', i.id, { got: true, gotBy: me().id, gotAt: Date.now() }); try { navigator.vibrate?.(12) } catch { }
  toast(`أخذت ${i.name}`, () => put('item', i.id, { got: false }))
}
export const untake = (i: Item) => put('item', i.id, { got: false })
export function drop(i: Item) { remove('item', i.id); toast(`حُذف ${i.name}`, () => remove('item', i.id, false)) }

/** عنوان تلقائي حسب وقت الحفظ، ويمكن تغييره. */
export const titleOf = (t: Trip) => { if (t.title) return t.title; const h = new Date(t.at).getHours(); return 'طلبات ' + (h < 4 ? 'الليل' : h < 12 ? 'الصباح' : h < 15 ? 'الظهر' : h < 18 ? 'العصر' : h < 21 ? 'المغرب' : 'الليل') }
/** ينقل ما أُخذ إلى الطلبات السابقة، ويبقى في القائمة ما لم يؤخذ. */
export function finish() {
  const got = all<Item>('item').filter(i => i.got); if (!got.length) return
  put('trip', uid(), { at: Date.now(), by: me().id, lines: got.map(({ name, qty, unit, note }) => ({ name, qty, unit, note })) })
  got.forEach(i => remove('item', i.id))
  act(`أنهى ${me().name} الطلبات (${got.length})`)
}
/** أكثر ما يتكرر في الطلبات السابقة، لاقتراحه عند الإضافة. */
export function usual(trips: Trip[]) {
  const m = new Map<string, { name: string; n: number }>()
  for (const t of trips) for (const l of t.lines) { const k = keyOf(l.name), e = m.get(k) || { name: l.name, n: 0 }; e.n++; m.set(k, e) }
  return [...m.values()].sort((a, b) => b.n - a.n).map(x => x.name)
}
export const linked = () => !!session()
