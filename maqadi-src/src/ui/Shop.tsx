import { Check, Sun, X } from 'lucide-react'
import { get, useAll } from '../data/store'
import type { Item, List, Trip } from '../domain/types'
import { cost, groupByAisle, monthStart, spent, sum, weekStart } from '../domain/calc'
import { budget, orderFor, toggleDone } from '../app/actions'
import { setUI } from '../app/ui-state'
import { useWakeLock } from '../app/device'
import { Bar, Btn, IconBtn, num, sar } from './kit'

export function Shop({ id }: { id: string }) {
  useAll('store'); useAll('budget')
  const l = get<List>('list', id), its = useAll<Item>('item').filter(i => i.list === id && !i.trip && !i.later), trips = useAll<Trip>('trip'), awake = useWakeLock(true)
  if (!l) return null
  const done = its.filter(i => i.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0)), todo = its.filter(i => !i.done), basket = sum(done, cost)
  const b = budget(), [cap, used, word] = b.week ? [b.week, spent(trips, weekStart()), 'الأسبوع'] : [b.month, spent(trips, monthStart()), 'الشهر'], left = cap - used - basket
  const noPrice = done.filter(i => !i.price).length
  const Big = ({ i }: { i: Item }) => <button type="button" role="checkbox" aria-checked={!!i.done} onClick={() => toggleDone(i)} className={`flex min-h-20 w-full items-center gap-4 rounded-2xl border px-4 py-3 text-start active:scale-[.98] ${i.done ? 'border-transparent opacity-70' : 'border-line bg-card'}`}>
    <span className={`flex size-10 shrink-0 items-center justify-center rounded-full border-2 ${i.done ? 'border-green bg-green text-white' : i.pri === 'urgent' ? 'border-orange' : 'border-mute/50'}`}>{i.done && <Check strokeWidth={3} />}</span>
    <span className="min-w-0 flex-1"><span className={`block text-xl font-bold ${i.done ? 'line-through decoration-1' : ''}`}>{i.name}</span>
      {(i.note || i.pri !== 'normal') && !i.done && <span className="block text-[15px] text-mute">{i.pri === 'urgent' && <b className="text-rust">عاجل{i.note ? '، ' : ''}</b>}{i.pri === 'maybe' && `إن توفر${i.note ? '، ' : ''}`}{i.note}</span>}</span>
    <span className="shrink-0 text-end"><span className="block text-lg font-medium">{num(i.qty)} {i.unit}</span>{i.price > 0 && <span className="block text-[13px] text-mute">{sar(cost(i))}</span>}</span></button>
  return <div className="fixed inset-0 z-40 flex justify-center bg-bg"><div className="flex w-full max-w-xl flex-col">
    <header className="bg-deep px-4 pb-4 pt-[max(.5rem,env(safe-area-inset-top))] text-white">
      <div className="flex items-center gap-1"><h1 className="min-w-0 flex-1 truncate text-lg">{l.name}</h1>{awake && <span className="flex items-center gap-1 text-[13px] opacity-85"><Sun size={15} />الشاشة لن تنطفئ</span>}<IconBtn label="خروج من وضع التسوق" onClick={() => setUI({ shop: null })}><X /></IconBtn></div>
      <p className="mb-2 text-2xl font-bold">{done.length} من {its.length} صنف</p><Bar light v={done.length} max={its.length} />
    </header>
    <div className="flex-1 overflow-y-auto px-3 pb-4">
      {groupByAisle(todo, orderFor(l)).map(g => <div key={g.aisle}><h2 className="mb-2 mt-4 px-1 text-[15px] text-leaf">{g.label}</h2><div className="space-y-2">{g.items.map(i => <Big key={i.id} i={i} />)}</div></div>)}
      {!todo.length && its.length > 0 && <p className="py-8 text-center text-xl font-bold">اكتملت القائمة</p>}
      {done.length > 0 && <><h2 className="mb-2 mt-6 px-1 text-[15px] text-mute">في السلة</h2><div className="space-y-1">{done.map(i => <Big key={i.id} i={i} />)}</div></>}
    </div>
    <footer className="border-t border-line bg-card px-4 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))]">
      <div className="mb-3 flex items-end justify-between"><div><p className="text-[13px] text-mute">السلة تقريباً{noPrice > 0 && ` (${noPrice} بلا سعر)`}</p><p className="text-2xl font-bold">{sar(basket)}</p></div>
        {cap > 0 && <div className="text-end"><p className="text-[13px] text-mute">{left < 0 ? `فوق ميزانية ${word}` : `المتبقي من ميزانية ${word}`}</p><p className={`text-lg font-bold ${left < 0 ? 'text-rust' : 'text-leaf'}`}>{sar(Math.abs(left))}</p></div>}</div>
      <Btn className="w-full !min-h-14 text-lg" disabled={!done.length} onClick={() => setUI({ sheet: { t: 'finish', list: id } })}>إنهاء التسوق</Btn>
    </footer></div></div>
}
