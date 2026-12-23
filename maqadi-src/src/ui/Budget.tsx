import { Pencil, ReceiptText } from 'lucide-react'
import { useAll } from '../data/store'
import type { Item, Trip } from '../domain/types'
import { AISLES } from '../domain/aisles'
import { cost, monthStart, spent, sum, weekStart } from '../domain/calc'
import { budget, isAdmin, priceHistory } from '../app/actions'
import { setUI } from '../app/ui-state'
import { ago, Bar, Btn, Card, Empty, Head, items as count, sar } from './kit'

export function BudgetTab() {
  useAll('budget')
  const trips = [...useAll<Trip>('trip')].sort((a, b) => b.at - a.at), its = useAll<Item>('item'), b = budget()
  const m = spent(trips, monthStart()), w = spent(trips, weekStart())
  const months = [5, 4, 3, 2, 1, 0].map(n => ({ n, label: new Date(monthStart(n)).toLocaleDateString('ar-SA-u-ca-gregory', { month: 'long' }), v: spent(trips, monthStart(n), n ? monthStart(n - 1) : Infinity) })), top = Math.max(...months.map(x => x.v), 1)
  const from = Date.now() - 30 * 864e5, bought = its.filter(i => i.trip && (i.doneAt || 0) >= from), by = new Map<string, number>()
  for (const i of bought) by.set(i.aisle, (by.get(i.aisle) || 0) + cost(i))
  const ais = [...by].sort((a, b) => b[1] - a[1]).slice(0, 6), all = sum([...by], x => x[1])
  const Line = ({ t, v, max }: { t: string; v: number; max: number }) => <div><div className="mb-1.5 flex items-baseline justify-between"><span className="font-medium">{t}</span><span className="text-[15px] text-mute">{max ? `من ${sar(max)}` : 'بلا حد'}</span></div><p className="mb-2 text-3xl font-bold">{sar(v)}</p>{max > 0 && <><Bar v={v} max={max} /><p className={`mt-1 text-[15px] ${v > max ? 'font-medium text-rust' : 'text-mute'}`}>{v > max ? `تجاوزت الميزانية بـ ${sar(v - max)}` : `المتبقي ${sar(max - v)}`}</p></>}</div>
  return <div className="pt-[max(1rem,env(safe-area-inset-top))]">
    <div className="mb-3 flex items-center justify-between"><h1 className="text-2xl">الميزانية</h1>{isAdmin() && <Btn kind="soft" className="!min-h-11" onClick={() => setUI({ sheet: { t: 'budget' } })}><Pencil size={17} />تعديل</Btn>}</div>
    <Card className="space-y-6 p-4"><Line t="هذا الشهر" v={m} max={b.month} /><Line t="هذا الأسبوع" v={w} max={b.week} /></Card>
    {!trips.length ? <Empty t="لا مشتريات بعد" sub="عند إنهاء أول تسوقة وتسجيل مبلغها تظهر التقارير هنا." /> : <>
      <Head t="الصرف الشهري" /><Card className="space-y-2.5 p-4">{months.map(x => <div key={x.n} className="flex items-center gap-3 text-[15px]"><span className="w-16 shrink-0">{x.label}</span><div className="flex-1"><div className={`h-5 rounded-e-md ${x.n ? 'bg-green/45' : 'bg-green'}`} style={{ width: Math.max(x.v ? 2 : 0, x.v / top * 100) + '%' }} /></div><span className={`w-20 shrink-0 text-end ${x.n ? '' : 'font-bold'}`}>{sar(x.v)}</span></div>)}</Card>
      {ais.length > 0 && <><Head t="أكثر الأقسام تكلفة"><span className="text-[13px] text-mute">آخر 30 يوماً، تقديري</span></Head><Card className="space-y-3 p-4">{ais.map(([a, v]) => <div key={a}><div className="mb-1 flex justify-between text-[15px]"><span>{AISLES[a]}</span><span>{sar(v)} <span className="text-mute">({Math.round(v / all * 100)}%)</span></span></div><div className="h-2 rounded-full bg-soft"><div className="h-full rounded-full bg-green" style={{ width: v / ais[0][1] * 100 + '%' }} /></div></div>)}</Card></>}
      <Head t="مقارنة الأسعار" /><Card className="divide-y divide-line">{priceHistory(its).slice(0, 8).map(p => { const l = p.pts.at(-1)!.price, f = p.pts[0].price, d = Math.round((l - f) / f * 100); return <button key={p.name + p.unit} type="button" onClick={() => setUI({ sheet: { t: 'price', name: p.name } })} className="flex min-h-14 w-full items-center gap-3 px-4 text-start"><span className="flex-1 font-medium">{p.name}</span><span className={`text-[15px] ${d > 0 ? 'text-rust' : 'text-leaf'}`}>{d === 0 ? 'ثابت' : d > 0 ? `ارتفع ${d}%` : `انخفض ${-d}%`}</span><span className="w-20 text-end">{sar(l)}</span></button> })}</Card>
      <Head t="سجل التسوق" /><Card className="divide-y divide-line">{trips.slice(0, 12).map(t => <button key={t.id} type="button" onClick={() => setUI({ sheet: { t: 'trip', id: t.id } })} className="flex min-h-16 w-full items-center gap-3 px-4 text-start"><span className="flex-1"><span className="block font-medium">{t.name}</span><span className="block text-[13px] text-mute">{ago(t.at)}، {count(t.n)}</span></span>{t.receipt && <ReceiptText size={18} className="text-mute" />}<span className="font-bold">{sar(t.total)}</span></button>)}</Card></>}
  </div>
}
