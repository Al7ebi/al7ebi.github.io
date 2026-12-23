import { useMemo, useRef, useState } from 'react'
import { ArrowRight, Check, Mic, Plus, RotateCcw, Square, X } from 'lucide-react'
import { useAll } from '../data/store'
import { keyOf } from '../domain/aisles'
import { parseMany } from '../domain/parse'
import type { Item, Line, Trip } from '../domain/types'
import { drop, finish, nameOf, saveOrders, take, untake, usual } from '../actions'
import { setUI, toast } from '../ui-state'
import { useVoice } from '../device'
import { ago, Btn, Card, count, IconBtn, input, num } from './kit'
import { SyncDot } from './Family'

export const amount = (l: Line) => l.qty ? `${num(l.qty)}${l.unit ? ' ' + l.unit : ''}` : l.unit || ''

export function Home() {
  const its = useAll<Item>('item'), left = its.filter(i => !i.got).sort((a, b) => a.at - b.at), got = its.filter(i => i.got).sort((a, b) => (b.gotAt || 0) - (a.gotAt || 0))
  const [going, setGoing] = useState(''); useAll('member')
  const tap = (i: Item) => { if (going) return; setGoing(i.id); setTimeout(() => { take(i); setGoing('') }, 230) }
  const add = () => setUI({ adding: true })
  return <div>
    <header className="-mx-4 rounded-b-[2rem] bg-deep px-5 pb-6 pt-[max(1rem,env(safe-area-inset-top))] text-white">
      <div className="mb-4 flex items-center justify-between"><p className="text-[15px] opacity-85">{new Date().toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' })}</p><SyncDot /></div>
      <div className="flex items-center gap-4"><div className="flex-1"><h1 className="text-3xl">طلبات البيت</h1><p className="mt-1 text-lg opacity-90">{left.length ? `باقي ${count(left.length)}` : got.length ? 'أخذت كل الطلبات' : 'لا توجد طلبات'}</p></div></div>
    </header>
    {!its.length && <div className="px-6 py-20 text-center"><p className="text-xl font-bold">لا ينقص البيت شيء</p><p className="mt-1 text-mute">اضغط + في الزاوية لإضافة الطلبات.</p></div>}
    {left.length > 0 && <><p className="mb-2 mt-5 px-1 text-[15px] text-mute">اضغط + على الطلب الذي أخذته</p>
      <Card className="divide-y divide-line">{left.map(i => <div key={i.id} className={`flex min-h-18 items-center transition-all duration-200 ${going === i.id ? '-translate-x-8 opacity-0' : ''}`}>
        <button type="button" onClick={() => tap(i)} aria-label={`أخذت ${i.name}`} className="flex min-h-18 min-w-0 flex-1 items-center gap-3 ps-3 text-start">
          <span className={`flex size-11 shrink-0 items-center justify-center rounded-full ${going === i.id ? 'bg-green text-white' : 'bg-soft text-leaf'}`}>{going === i.id ? <Check strokeWidth={3} /> : <Plus strokeWidth={2.6} />}</span>
          <span className="min-w-0 flex-1 py-2"><span className="block text-lg font-medium">{i.name}</span><span className="block truncate text-[13px] text-mute">{i.note ? i.note + '، ' : ''}{nameOf(i.by)}، {ago(i.at)}</span></span>
          <span className="shrink-0 text-[15px] font-medium">{amount(i)}</span></button>
        <IconBtn label={`حذف ${i.name}`} className="text-mute" onClick={() => drop(i)}><X size={18} /></IconBtn></div>)}</Card></>}
    {got.length > 0 && <><h2 className="mb-2 mt-6 px-1 text-[15px] text-mute">أخذتها ({got.length})</h2>
      <Card className="divide-y divide-line">{got.map(i => <div key={i.id} className="flex min-h-13 items-center gap-3 pe-1 ps-4 text-mute"><Check size={18} className="text-leaf" /><span className="flex-1 line-through decoration-1">{i.name}</span><IconBtn label={`إرجاع ${i.name}`} onClick={() => untake(i)}><RotateCcw size={18} /></IconBtn></div>)}</Card></>}
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 mx-auto flex max-w-xl items-center justify-end gap-3 px-4 pb-4">
      {got.length > 0 && <Btn className="pointer-events-auto !min-h-14 flex-1 !rounded-2xl text-lg shadow-lg" onClick={() => { finish(); toast('حُفظت في الطلبات السابقة') }}><Check />انتهيت، احفظ ({got.length})</Btn>}
      <button type="button" onClick={add} aria-label="إضافة طلبات" className="pointer-events-auto flex size-14 shrink-0 items-center justify-center rounded-2xl bg-orange text-white shadow-[0_6px_18px_rgb(217_120_45/.4)] active:scale-95"><Plus size={28} strokeWidth={2.6} /></button>
    </div>
  </div>
}
/** شاشة الإضافة: اكتب ما تريد، ثم حفظ واحد للكل. */
export function AddScreen() {
  const [v, setV] = useState(''), [list, setList] = useState<Line[]>([]), box = useRef<HTMLInputElement>(null), trips = useAll<Trip>('trip'), its = useAll<Item>('item')
  const push = (t: string) => setList(l => [...l, ...parseMany(t).map(({ name, qty, unit, note }) => ({ name, qty, unit, note }))])
  const voice = useVoice(push), all = v.trim() ? [...list, ...parseMany(v)] : list
  const sug = useMemo(() => { const have = new Set([...list, ...its.filter(i => !i.got)].map(l => keyOf(l.name))), q = keyOf(v); return usual(trips).filter(n => !have.has(keyOf(n)) && (!q || keyOf(n).includes(q))).slice(0, 8) }, [trips, list, its, v])
  const add = () => { if (v.trim()) { push(v); setV('') } box.current?.focus() }
  const save = () => { if (!all.length) return toast('اكتب طلباً أولاً'); saveOrders(all); setUI({ adding: false, tab: 'home' }); scrollTo(0, 0); toast('حُفظت الطلبات') }
  return <div className="fixed inset-0 z-40 flex justify-center bg-bg"><div className="up flex w-full max-w-xl flex-col">
    <header className="flex items-center gap-1 px-2 pt-[max(.5rem,env(safe-area-inset-top))]"><IconBtn label="رجوع" onClick={() => setUI({ adding: false })}><ArrowRight /></IconBtn><h1 className="text-xl">إضافة طلبات</h1></header>
    <form onSubmit={e => { e.preventDefault(); add() }} className="flex gap-2 px-4 py-3">
      <input ref={box} id="order" autoFocus aria-label="اكتب الطلب" autoComplete="off" enterKeyHint="next" className={input + ' !min-h-14 bg-card text-lg'} placeholder="مثال: ٢ كيلو طماطم" readOnly={voice.on} value={voice.on ? voice.live || 'أسمعك…' : v} onChange={e => setV(e.target.value)}
        onPaste={e => { const t = e.clipboardData.getData('text'); if (t.trim().includes('\n')) { e.preventDefault(); push(t) } }} />
      <button type="button" aria-label={voice.on ? 'إيقاف الإملاء' : 'إضافة بالصوت'} onClick={voice.start} className={`flex size-14 shrink-0 items-center justify-center rounded-xl ${voice.on ? 'bg-orange text-white' : 'bg-soft text-leaf'}`}>{voice.on ? <Square size={18} /> : <Mic />}</button>
      <button type="submit" aria-label="أضف للقائمة" className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-orange text-white"><Plus size={28} strokeWidth={2.6} /></button></form>
    <div className="flex-1 overflow-y-auto px-4 pb-4">
      {sug.length > 0 && <div className="mb-4 flex flex-wrap gap-2">{sug.map(n => <button key={n} type="button" onPointerDown={e => e.preventDefault()} onClick={() => { setList(l => [...l, { name: n }]); setV('') }} className="min-h-11 rounded-xl bg-soft px-3 text-leaf">{n}</button>)}</div>}
      {list.length > 0 ? <Card className="divide-y divide-line">{list.map((l, i) => <div key={i} className="flex min-h-14 items-center gap-3 pe-1 ps-4"><span className="flex-1 text-lg font-medium">{l.name}{l.note && <span className="text-[15px] font-normal text-mute"> ({l.note})</span>}</span><span className="text-[15px]">{amount(l)}</span><IconBtn label={`إزالة ${l.name}`} className="text-mute" onClick={() => setList(list.filter((_, n) => n !== i))}><X size={19} /></IconBtn></div>)}</Card>
        : <p className="py-6 text-center text-mute">اكتب الطلب واضغط +، وكرّر لكل طلب، ثم احفظ.</p>}
    </div>
    <footer className="border-t border-line bg-card px-4 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))]"><Btn className="w-full !min-h-14 text-lg" disabled={!all.length} onClick={save}>{all.length ? `حفظ (${all.length})` : 'حفظ'}</Btn></footer>
  </div></div>
}
