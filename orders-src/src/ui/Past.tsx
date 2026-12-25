import { useState } from 'react'
import { ChevronDown, Pencil, RotateCcw, Trash2 } from 'lucide-react'
import { put, remove, useAll } from '../data/store'
import type { Trip } from '../domain/types'
import { nameOf, saveOrders, titleOf } from '../actions'
import { setUI, toast } from '../ui-state'
import { Btn, Card, count, input } from './kit'
import { amount } from './Home'

export function Past() {
  const ts = [...useAll<Trip>('trip')].sort((a, b) => b.at - a.at), [open, setOpen] = useState<string | null>(null), [edit, setEdit] = useState<string | null>(null), [n, setN] = useState(30); useAll('member')
  const when = (t: number) => new Date(t).toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' })
  return <div className="pt-[max(1rem,env(safe-area-inset-top))]"><h1 className="mb-3 text-2xl">الطلبات السابقة</h1>
    {!ts.length && <div className="px-6 py-16 text-center"><p className="text-lg font-bold">لا توجد طلبات سابقة</p><p className="mt-1 text-mute">إذا أخذت الطلبات وضغطت «انتهيت، احفظ» تنحفظ هنا.</p></div>}
    <div className="space-y-3">{ts.slice(0, n).map(t => <Card key={t.id}>
      <button type="button" aria-expanded={open === t.id} onClick={() => setOpen(open === t.id ? null : t.id)} className="flex min-h-18 w-full items-center gap-3 px-4 text-start"><span className="min-w-0 flex-1"><span className="block truncate text-lg font-medium">{titleOf(t)}</span><span className="block text-[14px] text-mute">{when(t.at)}</span></span><ChevronDown size={20} className={`shrink-0 text-mute ${open === t.id ? 'rotate-180' : ''}`} /></button>
      {open === t.id && <div className="border-t border-line">
        {edit === t.id ? <form className="flex gap-2 p-3" onSubmit={e => { e.preventDefault(); const v = String(new FormData(e.currentTarget).get('title')).trim(); put('trip', t.id, { title: v }); setEdit(null) }}><input name="title" autoFocus aria-label="عنوان الطلبات" className={input} defaultValue={titleOf(t)} /><Btn type="submit">حفظ</Btn></form>
          : <div className="flex items-center justify-between ps-4 text-[14px] text-mute"><span>{count(t.lines.length)}، حفظها {nameOf(t.by)}</span><button type="button" onClick={() => setEdit(t.id)} className="flex min-h-11 items-center gap-1.5 px-4 text-leaf"><Pencil size={15} />تغيير العنوان</button></div>}{t.lines.map((l, i) => <div key={i} className="flex min-h-11 items-center justify-between px-4"><span>{l.name}{l.note && <span className="text-mute"> ({l.note})</span>}</span><span className="text-[15px] text-mute">{amount(l)}</span></div>)}
        <div className="flex gap-2 p-3"><Btn kind="soft" className="flex-1" onClick={() => { saveOrders(t.lines, t.title); setUI({ tab: 'home' }); toast('أُعيدت إلى الطلبات') }}><RotateCcw size={18} />اطلبها مرة ثانية</Btn><Btn kind="red" aria-label="حذف هذه الطلبات" onClick={() => { remove('trip', t.id); toast('حُذفت', () => remove('trip', t.id, false)) }}><Trash2 size={18} /></Btn></div></div>}
    </Card>)}</div>
    {ts.length > n && <Btn kind="line" className="mt-4 w-full" onClick={() => setN(n + 30)}>عرض الأقدم</Btn>}
  </div>
}
