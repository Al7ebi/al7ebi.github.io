import { AlertTriangle, BellRing, CalendarClock, Plus, ShoppingCart } from 'lucide-react'
import { useAll, useMeta } from '../data/store'
import type { Act, Item, List, Prod, Stock, Trip } from '../domain/types'
import { daysTo, monthStart, spent } from '../domain/calc'
import { keyOf } from '../domain/aisles'
import { addText, budget, canBuy, me, lists, stockToList } from '../app/actions'
import { session } from '../data/sync'
import { enableNotify } from '../app/device'
import { setUI } from '../app/ui-state'
import { ago, Bar, Btn, Card, Head, items as count, sar } from './kit'
import { SyncDot } from './Family'

export const expText = (d: number) => d < 0 ? 'انتهت صلاحيته' : d === 0 ? 'ينتهي اليوم' : d === 1 ? 'ينتهي غداً' : d === 2 ? 'ينتهي بعد يومين' : `ينتهي بعد ${d} أيام`
export function Home() {
  const m2 = useMeta()
  const ls = lists(useAll<List>('list')), its = useAll<Item>('item').filter(i => !i.trip), trips = useAll<Trip>('trip'), stock = useAll<Stock>('stock'), prods = useAll<Prod>('prod'), acts = useAll<Act>('act')
  useAll('budget'); useAll('member')
  const of = (id: string) => its.filter(i => i.list === id && !i.later), left = (id: string) => of(id).filter(i => !i.done).length
  const main = ls.find(l => l.id === 'today' && of(l.id).length) || ls.find(l => left(l.id)) || ls[0], a = main ? of(main.id) : [], d = a.filter(i => i.done).length
  const b = budget(), m = spent(trips, monthStart()), now = new Date(), due = ls.filter(l => l.day === now.getDay() && left(l.id) > 0)
  const urgent = its.filter(i => i.pri === 'urgent' && !i.done && !i.later && i.list !== main?.id)
  const warn = [...stock.filter(s => s.exp && s.state !== 'out' && daysTo(s.exp) <= 3).map(s => ({ s, t: expText(daysTo(s.exp!)) })), ...stock.filter(s => s.state === 'out').map(s => ({ s, t: 'نفد' }))]
  const have = new Set(its.filter(i => i.list === main?.id && !i.done).map(i => keyOf(i.name))), staples = prods.filter(p => p.staple && !have.has(keyOf(p.name)))
  return <div>
    <header className="-mx-4 rounded-b-[2rem] bg-deep px-5 pb-6 pt-[max(1rem,env(safe-area-inset-top))] text-white">
      <div className="mb-5 flex items-center justify-between"><p className="text-[15px] opacity-85">{now.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' })}</p><SyncDot /></div>
      {main && <><h1 className="text-3xl">{main.name}</h1>
        <p className="mb-3 mt-1 text-lg opacity-90">{a.length === 0 ? 'لا ينقص البيت شيء' : a.length === d ? 'اكتملت القائمة' : `باقي ${count(a.length - d)} من ${a.length}`}</p>
        {a.length > 0 && <Bar light v={d} max={a.length} />}
        <div className="mt-5 flex gap-2">{canBuy() && a.length > 0 && <button type="button" onClick={() => setUI({ shop: main.id })} className="flex min-h-13 flex-1 items-center justify-center gap-2 rounded-xl bg-[#faf7f0] text-lg font-bold text-[#1f5a40]"><ShoppingCart size={21} />ابدأ التسوق</button>}
          <button type="button" onClick={() => setUI({ tab: 'lists', list: main.id })} className="min-h-13 flex-1 rounded-xl border border-white/40 text-lg font-medium">افتح القائمة</button></div></>}
    </header>
    {session() && !m2.notify && <button type="button" onClick={() => enableNotify(me().id)} className="mt-4 flex min-h-14 w-full items-center gap-3 rounded-2xl bg-peach px-4 py-2 text-start text-rust"><BellRing size={22} className="shrink-0" /><span className="flex-1"><b className="block">فعّل الإشعارات على هذا الجوال</b><span className="text-[15px]">ليصلك صوت فور إضافة أي صنف</span></span></button>}
    {due.map(l => <button key={l.id} type="button" onClick={() => setUI({ tab: 'lists', list: l.id })} className="mt-4 flex min-h-14 w-full items-center gap-3 rounded-2xl bg-peach px-4 text-start text-rust"><CalendarClock size={22} /><span className="flex-1 font-medium">اليوم موعد {l.name}{l.time && ` الساعة ${l.time}`}</span></button>)}
    {b.month > 0 && <button type="button" onClick={() => setUI({ tab: 'budget' })} className="mt-4 block w-full rounded-2xl border border-line bg-card p-4 text-start">
      <span className="mb-2 flex items-baseline justify-between"><span className="font-medium">ميزانية الشهر</span><span className="text-[15px] text-mute">{m > b.month ? `تجاوز ${sar(m - b.month)}` : `باقي ${sar(b.month - m)}`}</span></span><Bar v={m} max={b.month} /></button>}
    {canBuy() && staples.length > 0 && main && <><Head t="أعد الإضافة" /><div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">{staples.map(p => <button key={p.id} type="button" onClick={() => addText(main.id, p.name)} className="flex min-h-11 shrink-0 items-center gap-1 rounded-xl border border-line bg-card pe-4 ps-2.5"><Plus size={18} className="text-leaf" />{p.name}</button>)}</div></>}
    {urgent.length > 0 && <><Head t="عاجل في قوائم أخرى" /><Card className="divide-y divide-line">{urgent.map(i => <button key={i.id} type="button" onClick={() => setUI({ tab: 'lists', list: i.list })} className="flex min-h-13 w-full items-center justify-between px-4 text-start"><span className="font-medium">{i.name}</span><span className="text-[13px] text-mute">{ls.find(l => l.id === i.list)?.name}</span></button>)}</Card></>}
    {warn.length > 0 && <><Head t="انتبه للمخزون" /><Card className="divide-y divide-line">{warn.slice(0, 6).map(({ s, t }) => <div key={s.id} className="flex min-h-14 items-center gap-3 pe-2 ps-4"><AlertTriangle size={18} className="shrink-0 text-orange" /><span className="flex-1"><b className="font-medium">{s.name}</b> <span className="text-[15px] text-rust">{t}</span></span><Btn kind="soft" className="!min-h-10 text-[15px]" onClick={() => stockToList(s, main?.id)}>للمقاضي</Btn></div>)}</Card></>}
    {acts.length > 0 && <><Head t="آخر ما حدث" /><ul className="space-y-2 text-[15px]">{[...acts].sort((x, y) => y.at - x.at).slice(0, 5).map(x => <li key={x.id} className="flex justify-between gap-3"><span>{x.text}</span><span className="shrink-0 text-[13px] text-mute">{ago(x.at)}</span></li>)}</ul></>}
  </div>
}
