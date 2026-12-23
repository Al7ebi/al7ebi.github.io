import { useState } from 'react'
import { ChevronDown, RotateCcw, Trash2 } from 'lucide-react'
import { remove, useAll } from '../data/store'
import type { Trip } from '../domain/types'
import { nameOf, saveOrders } from '../actions'
import { setUI, toast } from '../ui-state'
import { Btn, Card, count } from './kit'
import { amount } from './Home'

export function Past() {
  const ts = [...useAll<Trip>('trip')].sort((a, b) => b.at - a.at), [open, setOpen] = useState<string | null>(ts[0]?.id || null), [n, setN] = useState(30); useAll('member')
  const when = (t: number) => new Date(t).toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' })
  return <div className="pt-[max(1rem,env(safe-area-inset-top))]"><h1 className="mb-3 text-2xl">الطلبات السابقة</h1>
    {!ts.length && <div className="px-6 py-16 text-center"><p className="text-lg font-bold">لا توجد طلبات سابقة</p><p className="mt-1 text-mute">إذا أخذت الطلبات وضغطت «انتهيت، احفظ» تنحفظ هنا.</p></div>}
    <div className="space-y-3">{ts.slice(0, n).map(t => <Card key={t.id}>
      <button type="button" aria-expanded={open === t.id} onClick={() => setOpen(open === t.id ? null : t.id)} className="flex min-h-18 w-full items-center gap-3 px-4 text-start"><span className="min-w-0 flex-1"><span className="block text-lg font-medium">{when(t.at)}</span><span className="block truncate text-[13px] text-mute">{open === t.id ? `حفظها ${nameOf(t.by)}` : t.lines.map(l => l.name).join('، ')}</span></span><span className="shrink-0 text-[15px] text-leaf">{count(t.lines.length)}</span><ChevronDown size={20} className={`shrink-0 text-mute ${open === t.id ? 'rotate-180' : ''}`} /></button>
      {open === t.id && <div className="border-t border-line">{t.lines.map((l, i) => <div key={i} className="flex min-h-11 items-center justify-between px-4"><span>{l.name}{l.note && <span className="text-mute"> ({l.note})</span>}</span><span className="text-[15px] text-mute">{amount(l)}</span></div>)}
        <div className="flex gap-2 p-3"><Btn kind="soft" className="flex-1" onClick={() => { saveOrders(t.lines); setUI({ tab: 'home' }); toast('أُعيدت إلى الطلبات') }}><RotateCcw size={18} />اطلبها مرة ثانية</Btn><Btn kind="red" aria-label="حذف هذه الطلبات" onClick={() => { remove('trip', t.id); toast('حُذفت', () => remove('trip', t.id, false)) }}><Trash2 size={18} /></Btn></div></div>}
    </Card>)}</div>
    {ts.length > n && <Btn kind="line" className="mt-4 w-full" onClick={() => setN(n + 30)}>عرض الأقدم</Btn>}
  </div>
}
