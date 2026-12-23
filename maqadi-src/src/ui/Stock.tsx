import { useState } from 'react'
import { Plus, ShoppingBasket } from 'lucide-react'
import { useAll } from '../data/store'
import type { Stock as S, StockState } from '../domain/types'
import { daysTo, groupByAisle } from '../domain/calc'
import { canBuy, setStock, stockToList } from '../app/actions'
import { setUI } from '../app/ui-state'
import { Btn, Card, Empty, IconBtn, Seg } from './kit'
import { expText } from './Home'

export const STATES: Record<StockState, string> = { ok: 'متوفر', low: 'قارب', out: 'نفد' }
export function Stock() {
  const all = useAll<S>('stock'), [place, setPlace] = useState<'all' | 'kitchen' | 'store'>('all'), [need, setNeed] = useState(false)
  const short = all.filter(s => s.state !== 'ok'), a = all.filter(s => (place === 'all' || s.place === place) && (!need || s.state !== 'ok'))
  return <div className="pt-[max(1rem,env(safe-area-inset-top))]">
    <div className="mb-3 flex items-center justify-between"><h1 className="text-2xl">مخزون البيت</h1>{canBuy() && <Btn kind="soft" className="!min-h-11" onClick={() => setUI({ sheet: { t: 'stock' } })}><Plus size={19} />صنف</Btn>}</div>
    <Seg label="المكان" v={place} on={setPlace} opts={{ all: 'الكل', kitchen: 'المطبخ', store: 'المستودع' }} />
    {short.length > 0 && <button type="button" aria-pressed={need} onClick={() => setNeed(!need)} className={`mt-3 flex min-h-12 w-full items-center justify-between rounded-xl px-4 font-medium ${need ? 'bg-[#a24e0d] text-white' : 'bg-peach text-rust'}`}><span>ناقص أو قارب على النفاد: {short.length}</span><span className="text-[15px]">{need ? 'اعرض الكل' : 'اعرضها فقط'}</span></button>}
    {!a.length && <Empty t="لا أصناف هنا" sub="أضف ما تريد متابعته في المطبخ أو المستودع." />}
    {groupByAisle(a).map(g => <div key={g.aisle} className="mt-4"><h3 className="mb-1.5 px-1 text-[15px] text-leaf">{g.label}</h3><Card className="divide-y divide-line">{g.items.map(s => {
      const d = s.exp ? daysTo(s.exp) : null
      return <div key={s.id} className="flex min-h-16 items-center gap-1 pe-2 ps-4">
        <button type="button" onClick={() => canBuy() && setUI({ sheet: { t: 'stock', id: s.id } })} className="min-w-0 flex-1 py-2 text-start"><span className="block font-medium">{s.name}</span>{d !== null && s.state !== 'out' && <span className={`block text-[13px] ${d <= 3 ? 'font-medium text-rust' : 'text-mute'}`}>{d > 30 ? `الصلاحية ${s.exp}` : expText(d)}</span>}</button>
        <div role="radiogroup" aria-label={`حالة ${s.name}`} className="flex shrink-0 rounded-xl bg-soft p-0.5">{(Object.keys(STATES) as StockState[]).map(k => <button key={k} type="button" role="radio" aria-checked={s.state === k} onClick={() => setStock(s, k)} className={`min-h-10 rounded-[.6rem] px-2 text-[14px] ${s.state === k ? k === 'ok' ? 'bg-green text-white' : k === 'low' ? 'bg-[#f3c08f] font-bold text-[#5c2c06]' : 'bg-[#b03f2a] font-bold text-white' : 'text-mute'}`}>{STATES[k]}</button>)}</div>
        <IconBtn label={`أضف ${s.name} للمقاضي`} className="text-leaf" onClick={() => stockToList(s)}><ShoppingBasket size={22} /></IconBtn></div>
    })}</Card></div>)}
  </div>
}
