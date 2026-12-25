import { all, get, meta, put, remove, setMeta, uid } from './data/store'
import { session } from './data/sync'
import { keyOf } from './domain/aisles'
import type { Group, Item, Line, Member, Trip } from './domain/types'
import { num } from './ui/kit'
import { toast } from './ui-state'

export const me = () => meta.me as { id: string; name: string; color: string }
export const nameOf = (id?: string) => id === me().id ? 'أنت' : get<Member>('member', id)?.name || 'فرد من العائلة'
const act = (text: string) => put('act', uid(), { text, by: me().id, at: Date.now() })
export const saveMe = (name: string) => { setMeta('me', { ...me(), name }); put('member', me().id, { name, color: me().color }) }

export const GENERAL = 'طلبات عامة'
export const groupName = (id?: string) => (id && get<Group>('group', id)?.name) || GENERAL
/** المقاضي التي فيها طلبات الآن، الأحدث أولاً. */
export function openGroups(its: Item[]) {
  const m = new Map<string, { id: string; name: string; left: Item[]; got: Item[]; at: number }>()
  for (const i of its) { const id = i.group || '', g = m.get(id) || { id, name: groupName(id), left: [], got: [], at: 0 }; (i.got ? g.got : g.left).push(i); g.at = Math.max(g.at, i.at); m.set(id, g) }
  for (const g of m.values()) { g.left.sort((a, b) => a.at - b.at); g.got.sort((a, b) => (b.gotAt || 0) - (a.gotAt || 0)) }
  return [...m.values()].sort((a, b) => b.at - a.at)
}
/** الاسم نفسه يفتح المقاضي نفسها، حتى لو كتبه شخصان من جوالين. */
function groupFor(name: string) {
  const n = name.trim(), k = keyOf(n); if (!k || k === keyOf(GENERAL)) return ''
  const live = openGroups(all<Item>('item')).find(g => g.id && keyOf(g.name) === k); if (live) return live.id
  const busy = openGroups(all<Item>('item')).some(g => g.id === k), id = busy ? uid() : k
  put('group', id, { name: n, at: Date.now(), del: false }); return id
}
/** يحفظ الطلبات تحت اسمها، ويعيد رمز المقاضي وما كان موجوداً فزادت كميته. */
export function saveOrders(raw: Line[], name = '') {
  // المكرر داخل الدفعة نفسها يصبح طلباً واحداً
  const uniq = new Map<string, Line>()
  for (const l of raw) { const k = keyOf(l.name) + (l.unit || ''), o = uniq.get(k); uniq.set(k, o ? { ...o, qty: o.qty || l.qty ? (o.qty || 1) + (l.qty || 1) : 0, note: o.note || l.note } : l) }
  const lines = [...uniq.values()], group = groupFor(name), now = Date.now(), more: string[] = []
  const have = new Map(all<Item>('item').filter(i => !i.got && (i.group || '') === group).map(i => [keyOf(i.name) + (i.unit || ''), i]))
  lines.forEach((l, n) => {
    const old = have.get(keyOf(l.name) + (l.unit || ''))
    if (old) { const qty = (old.qty || 1) + (l.qty || 1); put('item', old.id, { qty }); more.push(`${old.name} ${num(qty)}`) }
    else put('item', uid(), { group, name: l.name, qty: l.qty || 0, unit: l.unit || '', note: l.note || '', by: me().id, at: now + n })
  })
  const names = lines.slice(0, 4).map(l => l.name).join('، ')
  act(`أضاف ${me().name}${group ? ` في ${groupName(group)}` : ''}: ${names}${lines.length > 4 ? ` و${lines.length - 4} غيرها` : ''}`)
  return { group, more }
}
export function renameGroup(id: string, name: string) {
  const n = name.trim(); if (!n) return id
  if (id) { put('group', id, { name: n }); return id }
  const to = groupFor(n); for (const i of all<Item>('item')) if (!i.group) put('item', i.id, { group: to })
  return to
}
export function dropGroup(id: string) {
  const its = all<Item>('item').filter(i => (i.group || '') === id), name = groupName(id)
  its.forEach(i => remove('item', i.id)); toast(`حُذفت ${name}`, () => its.forEach(i => remove('item', i.id, false)))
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
export function finish(group: string) {
  const got = all<Item>('item').filter(i => i.got && (i.group || '') === group); if (!got.length) return
  put('trip', uid(), { ...(group ? { title: groupName(group) } : {}), at: Date.now(), by: me().id, lines: got.map(({ name, qty, unit, note }) => ({ name, qty: qty || 0, unit: unit || '', note: note || '' })) })
  got.forEach(i => remove('item', i.id))
  act(`أنهى ${me().name} ${group ? groupName(group) : 'الطلبات'} (${got.length})`)
}
/** أسماء مقترحة: ما استعملته العائلة، ثم أمثلة شائعة. */
export function groupNames(groups: Group[]) {
  const seen = new Set<string>(), out: string[] = []
  for (const n of [...[...groups].sort((a, b) => b.at - a.at).map(g => g.name), 'الصيدلية', 'العزيمة', 'المكتبة', 'السوبرماركت']) if (!seen.has(keyOf(n))) { seen.add(keyOf(n)); out.push(n) }
  return out.slice(0, 7)
}
/** أكثر ما يتكرر في الطلبات السابقة، لاقتراحه عند الإضافة. */
export function usual(trips: Trip[]) {
  const m = new Map<string, { name: string; n: number }>()
  for (const t of trips) for (const l of t.lines) { const k = keyOf(l.name), e = m.get(k) || { name: l.name, n: 0 }; e.n++; m.set(k, e) }
  return [...m.values()].sort((a, b) => b.n - a.n).map(x => x.name)
}
export const linked = () => !!session()
