import type { Item, Trip } from './types'
import { AISLES, AISLE_ORDER } from './aisles'

export const cost = (i: Pick<Item, 'price' | 'qty'>) => (i.price || 0) * (i.qty || 1)
export const sum = <T>(a: T[], f: (x: T) => number) => a.reduce((s, x) => s + f(x), 0)
export const monthStart = (n = 0, d = new Date()) => new Date(d.getFullYear(), d.getMonth() - n, 1).getTime()
export const weekStart = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay()).getTime() // الأحد
export const spent = (trips: Trip[], from: number, to = Infinity) => sum(trips.filter(t => t.at >= from && t.at < to), t => t.total)

export function groupByAisle<T extends { aisle: string; name: string }>(items: T[], order: string[] = AISLE_ORDER) {
  const o = [...order, ...AISLE_ORDER.filter(a => !order.includes(a))]
  return o.map(a => ({ aisle: a, label: AISLES[a], items: items.filter(i => (AISLES[i.aisle] ? i.aisle : 'other') === a) })).filter(g => g.items.length)
}

export function shareText(name: string, items: Item[], order?: string[]) {
  const g = groupByAisle(items.filter(i => !i.done && !i.later && !i.trip), order)
  return `*${name}*\n` + g.map(x => `\n*${x.label}*\n` + x.items.map(i =>
    `- ${i.name}: ${i.qty} ${i.unit}${i.note ? ` (${i.note})` : ''}${i.pri === 'urgent' ? ' عاجل' : i.pri === 'maybe' ? ' إن توفر' : ''}`).join('\n')).join('\n')
}

export const daysTo = (iso: string, now = new Date()) => {
  const [y, m, d] = iso.split('-').map(Number)
  return Math.round((new Date(y, m - 1, d).getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 864e5)
}
