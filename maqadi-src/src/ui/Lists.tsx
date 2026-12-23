import { useState } from 'react'
import { ArrowRight, Check, ChevronDown, ListOrdered, Pencil, Plus, Share2, ShoppingCart, Star } from 'lucide-react'
import { get, useAll } from '../data/store'
import type { Item, List, Store } from '../domain/types'
import { groupByAisle } from '../domain/calc'
import { canBuy, del, lists, memberName, orderFor, postpone, toggleDone } from '../app/actions'
import { setUI } from '../app/ui-state'
import { AISLE_ICONS, ago, Btn, Card, Empty, IconBtn, items as count, LIST_ICONS, num, Swipe } from './kit'

export function Row({ i }: { i: Item }) {
  const photo = i.photo && get('photo', i.photo)?.data
  return <Swipe doneText={i.done ? 'إرجاع' : 'تم الشراء'} laterText={i.later ? 'إلغاء التأجيل' : 'تأجيل'} onDone={() => toggleDone(i)} onLater={() => postpone(i)} onDelete={() => del(i)}>
    <div className="flex min-h-16 items-center">
      <button type="button" role="checkbox" aria-checked={!!i.done} aria-label={`تم شراء ${i.name}`} onClick={() => toggleDone(i)} className="flex h-16 w-14 shrink-0 items-center justify-center">
        <span className={`flex size-7 items-center justify-center rounded-full border-2 ${i.done ? 'border-green bg-green text-white' : i.pri === 'urgent' ? 'border-orange' : 'border-mute/50'}`}>{i.done && <Check size={17} strokeWidth={3} />}</span></button>
      <button type="button" onClick={() => setUI({ sheet: { t: 'item', id: i.id } })} className="flex min-w-0 flex-1 items-center gap-3 py-2 pe-4 text-start">
        <span className="min-w-0 flex-1">
          <span className={`block font-medium ${i.done ? 'text-mute line-through decoration-1' : ''}`}>{i.name}
            {!i.done && i.pri !== 'normal' && <span className={`ms-2 inline-block rounded-md px-1.5 text-[13px] ${i.pri === 'urgent' ? 'bg-peach font-bold text-rust' : 'bg-soft text-leaf'}`}>{i.pri === 'urgent' ? 'عاجل' : 'إن توفر'}</span>}</span>
          <span className="block truncate text-[13px] text-mute">{i.note ? i.note + '، ' : ''}{i.done ? `اشتراه ${memberName(i.doneBy)}` : i.editBy && i.editBy !== i.by ? `عدّله ${memberName(i.editBy)} ${ago(i.editAt!)}` : `أضافه ${memberName(i.by)} ${ago(i.at)}`}</span>
        </span>
        {photo && <img src={photo} alt="" className="size-11 rounded-lg object-cover" />}
        <span className={`shrink-0 text-[15px] ${i.done ? 'text-mute' : ''}`}>{num(i.qty)} {i.unit}</span>
      </button>
    </div></Swipe>
}
export function Groups({ its, order }: { its: Item[]; order?: string[] }) {
  return <>{groupByAisle(its, order).map(g => { const I = AISLE_ICONS[g.aisle]; return <div key={g.aisle} className="mb-3">
    <h3 className="mb-1.5 flex items-center gap-2 px-1 text-[15px] text-leaf"><I size={18} />{g.label}</h3>
    <Card className="divide-y divide-line">{[...g.items].sort((a, b) => +(b.pri === 'urgent') - +(a.pri === 'urgent') || a.at - b.at).map(i => <Row key={i.id} i={i} />)}</Card></div> })}</>
}
function ListView({ l }: { l: List }) {
  useAll<Store>('store'); useAll('photo'); useAll('member')
  const its = useAll<Item>('item').filter(i => i.list === l.id && !i.trip), [more, setMore] = useState(true)
  const todo = its.filter(i => !i.done && !i.later), later = its.filter(i => i.later && !i.done), done = its.filter(i => i.done)
  return <div className="pb-24">
    <header className="sticky top-0 z-10 -mx-4 bg-bg px-2 pb-2 pt-[max(.5rem,env(safe-area-inset-top))]">
      <div className="flex items-center"><IconBtn label="رجوع" onClick={() => setUI({ list: null })}><ArrowRight /></IconBtn>
        <div className="min-w-0 flex-1"><h1 className="truncate text-xl">{l.name}</h1></div>
        <IconBtn label="الأساسيات والسابقة" onClick={() => setUI({ sheet: { t: 'staples', list: l.id } })}><Star size={21} /></IconBtn>
        <IconBtn label="ترتيب الأقسام" onClick={() => setUI({ sheet: { t: 'aisles', list: l.id } })}><ListOrdered size={21} /></IconBtn>
        <IconBtn label="مشاركة واتساب" onClick={() => setUI({ sheet: { t: 'share', list: l.id } })}><Share2 size={20} /></IconBtn>
        {canBuy() && <IconBtn label="تعديل القائمة" onClick={() => setUI({ sheet: { t: 'list', id: l.id } })}><Pencil size={19} /></IconBtn>}</div>
    </header>
    {canBuy() && todo.length + done.length > 0 && <Btn className="mb-4 w-full" onClick={() => setUI({ shop: l.id })}><ShoppingCart size={20} />ابدأ التسوق: {count(todo.length + done.length)}</Btn>}
    {!its.length && <Empty t="القائمة فارغة" sub="اكتب في الشريط أسفل الشاشة، أو الصق رسالة واتساب." ><Btn kind="soft" onClick={() => setUI({ sheet: { t: 'staples', list: l.id } })}><Star size={18} />أضف من الأساسيات</Btn></Empty>}
    <Groups its={todo} order={orderFor(l)} />
    {later.length > 0 && <div className="mb-3"><h3 className="mb-1.5 px-1 text-[15px] text-rust">مؤجل</h3><Card className="divide-y divide-line">{later.map(i => <Row key={i.id} i={i} />)}</Card></div>}
    {done.length > 0 && <div><button type="button" onClick={() => setMore(!more)} aria-expanded={more} className="flex min-h-11 w-full items-center gap-1 px-1 text-[15px] text-mute"><ChevronDown size={18} className={more ? '' : 'rotate-90'} />تم شراؤها ({done.length})</button>
      {more && <Card className="divide-y divide-line">{done.map(i => <Row key={i.id} i={i} />)}</Card>}</div>}
  </div>
}
export function Lists({ open }: { open: string | null }) {
  const ls = lists(useAll<List>('list')), its = useAll<Item>('item'), l = ls.find(x => x.id === open)
  if (l) return <ListView key={l.id} l={l} />
  return <div className="pt-[max(1rem,env(safe-area-inset-top))]">
    <div className="mb-3 flex items-center justify-between"><h1 className="text-2xl">القوائم</h1>{canBuy() && <Btn kind="soft" className="!min-h-11" onClick={() => setUI({ sheet: { t: 'list' } })}><Plus size={19} />قائمة جديدة</Btn>}</div>
    <Card className="divide-y divide-line">{ls.map(x => {
      const I = LIST_ICONS[x.icon] || LIST_ICONS.tag, a = its.filter(i => i.list === x.id && !i.trip && !i.later), left = a.filter(i => !i.done), urgent = left.filter(i => i.pri === 'urgent').length
      return <button key={x.id} type="button" onClick={() => setUI({ list: x.id })} className="flex min-h-[4.25rem] w-full items-center gap-3 px-4 text-start active:bg-soft">
        <span className="flex size-11 items-center justify-center rounded-xl bg-soft text-leaf"><I size={22} /></span>
        <span className="min-w-0 flex-1"><span className="block font-medium">{x.name}</span><span className="block truncate text-[13px] text-mute">{left.length ? left.slice(0, 4).map(i => i.name).join('، ') : a.length ? 'اكتملت' : 'فارغة'}</span></span>
        {urgent > 0 && <span className="rounded-md bg-peach px-1.5 text-[13px] font-bold text-rust">{urgent} عاجل</span>}
        <span className="min-w-6 text-center text-lg font-bold text-leaf">{left.length || ''}</span></button>
    })}</Card>
    {!ls.length && <Empty t="لا توجد قوائم" sub="أنشئ أول قائمة لبيتك." />}
  </div>
}
