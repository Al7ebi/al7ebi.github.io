import { all, get, meta, put, remove, setMeta, uid } from '../data/store'
import { session } from '../data/sync'
import { classify, keyOf } from '../domain/aisles'
import { parseItem, type Parsed } from '../domain/parse'
import { cost, sum } from '../domain/calc'
import type { Budget, Item, List, Member, Prod, Role, Stock, StockState, Store, Trip } from '../domain/types'
import { toast } from './ui-state'

export const me = () => meta.me as { id: string; name: string; color: string }
export const role = (): Role => session()?.role || 'admin'
export const canBuy = () => role() !== 'adder'
export const isAdmin = () => role() === 'admin'
const deny = () => { toast('صلاحيتك الإضافة فقط'); return false }
const act = (text: string) => { if (session()) put('act', uid(), { text, by: me().id, at: Date.now() }) }
export const memberName = (id?: string) => !id ? '' : id === me().id ? 'أنت' : get<Member>('member', id)?.name || 'فرد من العائلة'
const edited = () => ({ editBy: me().id, editAt: Date.now() })

/** ما يعرفه البيت عن الصنف: من مشترياته أولاً، ثم من الدليل العام. */
export function recall(name: string) {
  const p = get<Prod>('prod', keyOf(name)), c = classify(name)
  return { aisle: p?.aisle || c.aisle, unit: p?.unit || c.entry?.unit || 'حبة', qty: p?.qty || 1, price: p?.price ?? (c.entry?.price || 0) }
}
const openItems = (list: string) => all<Item>('item').filter(i => i.list === list && !i.trip)

function addParsed(list: string, p: Parsed): { id: string; dup: boolean } {
  const k = keyOf(p.name), dup = openItems(list).find(i => !i.done && keyOf(i.name) === k), r = recall(p.name)
  if (dup) { if (canBuy()) put('item', dup.id, { qty: dup.qty + (p.qty || 1), later: false, ...edited() }); return { id: dup.id, dup: true } }
  const id = uid(), unit = p.unit || r.unit
  // وحدة مختلفة عن المعتاد (كرتون بدل حبة) تعني أن السعر المحفوظ لا ينطبق
  const price = p.price ?? (unit === r.unit ? r.price : 0), qty = p.qty ?? (p.unit && p.unit !== r.unit ? 1 : r.qty)
  put('item', id, { list, name: p.name, qty, unit, aisle: r.aisle, price, pri: p.pri || 'normal', note: p.note || '', by: me().id, at: Date.now() })
  if (!get('prod', k)) put('prod', k, { name: p.name, aisle: r.aisle, unit, qty, price, at: Date.now() })
  return { id, dup: false }
}
export function addText(list: string, text: string) {
  const p = parseItem(text); if (!p) return false
  const r = addParsed(list, p), l = get<List>('list', list)
  if (r.dup) toast(canBuy() ? `«${p.name}» موجود، زدنا الكمية` : `«${p.name}» موجود في القائمة`)
  else { act(`أضاف ${me().name} ${p.name} إلى ${l?.name}`); toast(`أُضيف ${p.name}`, canBuy() ? () => remove('item', r.id) : undefined) }
  return true
}
export function addMany(list: string, ps: Parsed[]) {
  const ids = ps.map(p => addParsed(list, p)).filter(r => !r.dup).map(r => r.id)
  act(`أضاف ${me().name} ${ps.length === 1 ? ps[0].name : ps.length + ' أصناف'} إلى ${get<List>('list', list)?.name}`)
  toast(`أُضيف إلى القائمة: ${ps.length}`, canBuy() && ids.length ? () => ids.forEach(i => remove('item', i)) : undefined)
}
export function toggleDone(i: Item) {
  if (!canBuy()) return deny()
  put('item', i.id, i.done ? { done: false, ...edited() } : { done: true, later: false, doneAt: Date.now(), doneBy: me().id })
  try { navigator.vibrate?.(12) } catch { }
}
export function postpone(i: Item) { if (!canBuy()) return deny(); put('item', i.id, { later: !i.later, ...edited() }); if (!i.later) toast(`أُجّل ${i.name}`, () => put('item', i.id, { later: false })) }
export function del(i: Item) { if (!canBuy()) return deny(); remove('item', i.id); toast(`حُذف ${i.name}`, () => remove('item', i.id, false)) }
export function saveItem(i: Item, patch: Partial<Item>) {
  put('item', i.id, { ...patch, ...edited() })
  const n = { ...i, ...patch }
  put('prod', keyOf(n.name), { name: n.name, aisle: n.aisle, unit: n.unit, qty: n.qty, price: n.price, at: Date.now() })
}
export const setStaple = (p: { name: string }, on: boolean) => { const r = recall(p.name); put('prod', keyOf(p.name), { name: p.name, aisle: r.aisle, unit: r.unit, qty: r.qty, price: r.price, at: Date.now(), staple: on }) }

export function finishTrip(list: string, total: number, receipt?: string) {
  const bought = openItems(list).filter(i => i.done); if (!bought.length) return
  const id = uid(), l = get<List>('list', list), now = Date.now()
  if (receipt) put('photo', id + '-r', { data: receipt })
  put('trip', id, { list, name: l?.name, at: now, total, est: sum(bought, cost), n: bought.length, by: me().id, receipt: receipt ? id + '-r' : '' })
  const stock = new Map(all<Stock>('stock').map(s => [keyOf(s.name), s]))
  for (const i of bought) {
    put('item', i.id, { trip: id })
    const k = keyOf(i.name), s = stock.get(k)
    put('prod', k, { name: i.name, aisle: i.aisle, unit: i.unit, qty: i.qty, price: i.price, at: now })
    if (s && s.state !== 'ok') put('stock', s.id, { state: 'ok', at: now, exp: '' })
  }
  act(`أنهى ${me().name} تسوق ${l?.name}`)
}
export function setStock(s: Stock, state: StockState) { if (!canBuy()) return deny(); put('stock', s.id, { state, at: Date.now(), by: me().id }) }
export function stockToList(s: Stock, list = 'today') {
  const target = get<List>('list', list) ? list : all<List>('list')[0]?.id
  if (!target) return toast('أنشئ قائمة أولاً')
  if (openItems(target).some(i => !i.done && keyOf(i.name) === keyOf(s.name))) return toast(`${s.name} موجود في القائمة`)
  addText(target, s.name)
}
export const budget = () => get<Budget>('budget', 'main') || { id: 'main', month: 0, week: 0 }
export const orderFor = (l?: List) => (l?.store && get<Store>('store', l.store)?.order) || undefined
export const lists = (a: List[]) => [...a].sort((x, y) => x.order - y.order)
export const saveMe = (name: string) => { setMeta('me', { ...me(), name }); put('member', me().id, { name, color: me().color, role: role() }) }

/** نقاط الصرف لكل صنف عبر الوقت، لمقارنة الأسعار. */
export function priceHistory(items: Item[]) {
  const m = new Map<string, { name: string; unit: string; pts: { at: number; price: number }[] }>()
  for (const i of items) if (i.trip && i.price > 0) { const k = keyOf(i.name) + i.unit, e = m.get(k) || { name: i.name, unit: i.unit, pts: [] }; e.pts.push({ at: i.doneAt || i.at, price: i.price }); m.set(k, e) }
  for (const e of m.values()) e.pts.sort((a, b) => a.at - b.at)
  return [...m.values()].filter(e => e.pts.length > 1).sort((a, b) => b.pts.length - a.pts.length)
}
export const tripsOf = () => all<Trip>('trip')
