import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, CalendarPlus, Camera, Copy, Plus, Star, Trash2 } from 'lucide-react'
import { all, get, meta, put, remove, resetTo, setMeta, uid, useAll } from '../data/store'
import { joinHome, rotate, subscribePush } from '../data/sync'
import { AISLES, AISLE_ORDER, keyOf } from '../domain/aisles'
import { parseItem, parseMany } from '../domain/parse'
import { cost, shareText, sum } from '../domain/calc'
import { baseSeed } from '../domain/seed'
import { PRI, ROLES, UNITS, type Item, type List, type Member, type Prod, type Stock, type Store, type Trip } from '../domain/types'
import { addMany, addText, budget, canBuy, del, finishTrip, lists, me, memberName, orderFor, priceHistory, recall, role, saveItem, saveMe, setStaple } from '../app/actions'
import { setUI, toast, type Sheet } from '../app/ui-state'
import { calendarFile, copy, googleCalendar, shrink } from '../app/device'
import { ago, Btn, Card, Empty, IconBtn, input, Label, LIST_ICONS, num, sar, Seg, SheetBox, Stepper } from './kit'

const close = () => setUI({ sheet: null })
const money = (s: string) => Math.max(0, parseFloat(s.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[٫,]/g, '.')) || 0)
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
const Money = ({ id, v, on, ph }: { id: string; v: string; on: (s: string) => void; ph?: string }) => <div className="relative"><input id={id} inputMode="decimal" className={input + ' pe-12'} value={v} placeholder={ph} onChange={e => on(e.target.value)} /><span className="pointer-events-none absolute end-3 top-3 text-mute">ر.س</span></div>
const Photo = ({ src, on, label }: { src?: string; on: (d: string) => void; label: string }) => <div className="flex items-center gap-3">{src && <img src={src} alt="" className="size-20 rounded-xl object-cover" />}
  <label className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border border-line px-4 font-medium"><Camera size={19} />{src ? 'تغيير' : label}<input type="file" accept="image/*" className="sr-only" onChange={async e => { const f = e.target.files?.[0]; if (f) try { on(await shrink(f)) } catch { toast('تعذّر فتح الصورة') } }} /></label>{src && <Btn kind="line" onClick={() => on('')}>إزالة</Btn>}</div>
const Aisle = ({ v, on }: { v: string; on: (s: string) => void }) => <select className={input} value={v} onChange={e => on(e.target.value)}>{AISLE_ORDER.map(a => <option key={a} value={a}>{AISLES[a]}</option>)}</select>

function ItemSheet({ id }: { id: string }) {
  const i = get<Item>('item', id)!, [f, set] = useState({ ...i }), [price, setPrice] = useState(i.price ? String(i.price) : ''), [img, setImg] = useState<string | undefined>(i.photo && get('photo', i.photo)?.data), can = canBuy()
  const ls = lists(useAll<List>('list')), staple = useAll<Prod>('prod').find(p => p.id === keyOf(i.name))?.staple, up = (p: Partial<Item>) => set({ ...f, ...p })
  const save = () => {
    if (!f.name.trim()) return toast('اكتب اسم الصنف')
    let photo = i.photo; if (img !== (i.photo && get('photo', i.photo)?.data)) { photo = img ? uid() : ''; if (img) put('photo', photo, { data: img }) }
    saveItem(i, { name: f.name.trim(), qty: f.qty || 1, unit: f.unit, aisle: f.aisle, pri: f.pri, note: f.note?.trim() || '', price: money(price), list: f.list, photo }); close()
  }
  return <SheetBox title={i.name} foot={can && <><Btn className="flex-1" onClick={save}>حفظ</Btn><Btn kind="red" onClick={() => { close(); del(i) }}><Trash2 size={18} />حذف</Btn></>}>
    <fieldset disabled={!can} className="space-y-4">
      <Label t="الاسم"><input className={input} value={f.name} onChange={e => up({ name: e.target.value })} /></Label>
      <div><span className="mb-1 block text-sm text-mute">الكمية</span><Stepper v={f.qty} unit={f.unit} on={qty => up({ qty })} /></div>
      <div role="radiogroup" aria-label="الوحدة" className="flex flex-wrap gap-2">{UNITS.map(u => <button key={u} type="button" role="radio" aria-checked={f.unit === u} onClick={() => up({ unit: u })} className={`min-h-11 rounded-xl px-4 ${f.unit === u ? 'bg-green text-white' : 'bg-soft text-leaf'}`}>{u}</button>)}</div>
      <Seg label="الأولوية" v={f.pri} on={pri => up({ pri })} opts={PRI} />
      <Label t="ملاحظات"><input className={input} value={f.note || ''} placeholder="قليل الدسم، ماركة معينة…" onChange={e => up({ note: e.target.value })} /></Label>
      <div className="grid grid-cols-2 gap-3"><Label t={`السعر التقريبي لكل ${f.unit}`}><Money id="price" v={price} on={setPrice} /></Label><Label t="القسم"><Aisle v={f.aisle} on={aisle => up({ aisle })} /></Label></div>
      <Label t="القائمة"><select className={input} value={f.list} onChange={e => up({ list: e.target.value })}>{ls.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}</select></Label>
      <Photo src={img} on={d => setImg(d || undefined)} label="صورة" />
      <Btn kind={staple ? 'soft' : 'line'} className="w-full" aria-pressed={!!staple} onClick={() => setStaple(i, !staple)}><Star size={18} fill={staple ? 'currentColor' : 'none'} />{staple ? 'من الأساسيات الدائمة' : 'أضف إلى الأساسيات الدائمة'}</Btn>
    </fieldset>
    <p className="text-[13px] text-mute">أضافه {memberName(i.by)} {ago(i.at)}{i.editBy ? `، وعدّله ${memberName(i.editBy)} ${ago(i.editAt!)}` : ''}</p></SheetBox>
}
function PasteSheet({ list, text = '' }: { list: string; text?: string }) {
  const [v, setV] = useState(text), [skip, setSkip] = useState<Set<number>>(new Set()), ps = useMemo(() => parseMany(v), [v]), go = ps.filter((_, i) => !skip.has(i))
  return <SheetBox title="الصق قائمة" foot={<Btn className="flex-1" disabled={!go.length} onClick={() => { addMany(list, go); close() }}>أضف {go.length || ''} إلى {get<List>('list', list)?.name}</Btn>}>
    <textarea aria-label="نص القائمة" rows={5} className={input + ' py-3'} value={v} onChange={e => { setV(e.target.value); setSkip(new Set()) }} placeholder={'الصق رسالة واتساب أو اكتب صنفاً في كل سطر:\n٢ كيلو طماطم\nحليب قليل الدسم ٣ لتر\nخبز وبيض وجبن'} />
    {ps.length > 0 && <Card className="divide-y divide-line">{ps.map((p, i) => { const r = recall(p.name); return <label key={i} className="flex min-h-13 items-center gap-3 px-3"><input type="checkbox" className="size-5 accent-[var(--green)]" checked={!skip.has(i)} onChange={() => { const s = new Set(skip); s.has(i) ? s.delete(i) : s.add(i); setSkip(s) }} /><span className="flex-1"><b className="font-medium">{p.name}</b><span className="block text-[13px] text-mute">{AISLES[r.aisle]}{p.note && `، ${p.note}`}</span></span><span className="text-[15px]">{num(p.qty ?? r.qty)} {p.unit || r.unit}</span></label> })}</Card>}</SheetBox>
}
const Cal = ({ name, day, time }: { name: string; day: number; time: string }) => <div className="space-y-2"><p className="text-[15px] text-mute">يصلكم إشعار في الموعد إن كانت في القائمة أصناف. وللتقويم:</p>
  <div className="flex gap-2"><a className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-soft px-2 font-medium text-leaf" target="_blank" rel="noopener" href={googleCalendar(name || 'المقاضي', day, time)}><CalendarPlus size={19} />تقويم جوجل</a><Btn kind="soft" className="flex-1 !px-2" onClick={() => calendarFile(name || 'المقاضي', day, time)}><CalendarPlus size={19} />تقويم الجوال</Btn></div></div>
function RemindSheet() {
  const ls = lists(useAll<List>('list')), [id, setId] = useState((ls.find(l => (l.day ?? -1) >= 0) || ls.find(l => l.id === 'week') || ls[0])?.id || ''), l = ls.find(x => x.id === id), [day, setDay] = useState(l && (l.day ?? -1) >= 0 ? l.day! : 4), [time, setTime] = useState(l?.time || '17:00')
  const pick = (x: string) => { setId(x); const n = ls.find(q => q.id === x); if (n && (n.day ?? -1) >= 0) { setDay(n.day!); setTime(n.time || '17:00') } }
  return <SheetBox title="تذكير التسوق" foot={l && <><Btn className="flex-1" onClick={() => { put('list', id, { day, time }); close(); toast(`تذكير ${l.name} كل ${DAYS[day]} ${time}`) }}>حفظ التذكير</Btn>{(l.day ?? -1) >= 0 && <Btn kind="red" onClick={() => { put('list', id, { day: -1 }); close(); toast('أُلغي التذكير') }}>إلغاؤه</Btn>}</>}>
    <Label t="القائمة"><select className={input} value={id} onChange={e => pick(e.target.value)}>{ls.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Label>
    <div className="grid grid-cols-2 gap-3"><Label t="كل"><select className={input} value={day} onChange={e => setDay(+e.target.value)}>{DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}</select></Label><Label t="الساعة"><input type="time" className={input} value={time} onChange={e => setTime(e.target.value)} /></Label></div>
    {l && <Cal name={l.name} day={day} time={time} />}</SheetBox>
}
function ListSheet({ id }: { id?: string }) {
  const l = id ? get<List>('list', id) : undefined, n = useAll<List>('list').length, [name, setName] = useState(l?.name || ''), [icon, setIcon] = useState(l?.icon || 'tag'), [day, setDay] = useState(l?.day ?? -1), [time, setTime] = useState(l?.time || '17:00'), [sure, setSure] = useState(false)
  const save = () => { if (!name.trim()) return toast('اكتب اسم القائمة'); const k = id || uid(); put('list', k, { name: name.trim(), icon, day, time, ...(l ? {} : { order: n }) }); setUI({ sheet: null, tab: 'lists', list: k }) }
  return <SheetBox title={l ? 'تعديل القائمة' : 'قائمة جديدة'} foot={<Btn className="flex-1" onClick={save}>حفظ</Btn>}>
    <Label t="الاسم"><input className={input} value={name} onChange={e => setName(e.target.value)} placeholder="مثال: عزيمة الجمعة" /></Label>
    <div role="radiogroup" aria-label="الأيقونة" className="flex flex-wrap gap-2">{Object.entries(LIST_ICONS).map(([k, I]) => <button key={k} type="button" role="radio" aria-checked={icon === k} aria-label={k} onClick={() => setIcon(k)} className={`flex size-12 items-center justify-center rounded-xl ${icon === k ? 'bg-green text-white' : 'bg-soft text-leaf'}`}><I size={22} /></button>)}</div>
    <div className="grid grid-cols-2 gap-3"><Label t="موعد التسوق الأسبوعي"><select className={input} value={day} onChange={e => setDay(+e.target.value)}><option value={-1}>بدون</option>{DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}</select></Label>{day >= 0 && <Label t="الساعة"><input type="time" className={input} value={time} onChange={e => setTime(e.target.value)} /></Label>}</div>
    {day >= 0 && <Cal name={name} day={day} time={time} />}
    {l && <Btn kind="red" className="w-full" onClick={() => { if (!sure) return setSure(true); remove('list', l.id); setUI({ sheet: null, list: null }); toast(`حُذفت ${l.name}`, () => remove('list', l.id, false)) }}><Trash2 size={18} />{sure ? 'اضغط مرة أخرى لحذف القائمة' : 'حذف القائمة'}</Btn>}</SheetBox>
}
function AislesSheet({ list }: { list: string }) {
  const l = get<List>('list', list)!, stores = useAll<Store>('store'), [sid, setSid] = useState(l.store || ''), st = stores.find(s => s.id === sid), [name, setName] = useState('')
  const order = st ? [...st.order, ...AISLE_ORDER.filter(a => !st.order.includes(a))] : AISLE_ORDER, can = canBuy()
  const choose = (s: string) => { setSid(s); put('list', list, { store: s }) }
  const move = (i: number, d: number) => { if (!st || !order[i + d]) return; const o = [...order];[o[i], o[i + d]] = [o[i + d], o[i]]; put('store', st.id, { order: o }) }
  const add = () => { if (!name.trim()) return toast('اكتب اسم المتجر'); const k = uid(); put('store', k, { name: name.trim(), order: AISLE_ORDER }); choose(k); setName('') }
  return <SheetBox title="ترتيب الأقسام حسب المتجر"><fieldset disabled={!can} className="space-y-4">
    <Label t="المتجر"><select className={input} value={sid} onChange={e => choose(e.target.value)}><option value="">الترتيب الافتراضي</option>{stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Label>
    <div className="flex gap-2"><input aria-label="متجر جديد" className={input} placeholder="متجر جديد باسمه عندكم" value={name} onChange={e => setName(e.target.value)} /><Btn kind="soft" className="shrink-0" onClick={add}><Plus size={18} />أضف</Btn></div>
    <Card className="divide-y divide-line">{order.map((a, i) => <div key={a} className="flex min-h-12 items-center ps-4"><span className="flex-1">{AISLES[a]}</span>{st && <><IconBtn label={`ارفع ${AISLES[a]}`} disabled={!i} onClick={() => move(i, -1)}><ArrowUp size={20} /></IconBtn><IconBtn label={`أنزل ${AISLES[a]}`} disabled={i === order.length - 1} onClick={() => move(i, 1)}><ArrowDown size={20} /></IconBtn></>}</div>)}</Card>
    {!st && <p className="text-[13px] text-mute">أضف متجرك المفضل ثم رتّب أقسامه كما تمشي فيه.</p>}</fieldset></SheetBox>
}
function ShareSheet({ list }: { list: string }) {
  const l = get<List>('list', list)!, its = useAll<Item>('item').filter(i => i.list === list), t = shareText(l.name, its, orderFor(l)), any = its.some(i => !i.done && !i.later && !i.trip)
  return <SheetBox title="مشاركة القائمة" foot={any && <><a className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl bg-green font-medium text-white" target="_blank" rel="noopener" href={'https://wa.me/?text=' + encodeURIComponent(t)}>أرسل عبر واتساب</a><Btn kind="line" onClick={() => copy(t, 'نُسخت القائمة')}><Copy size={18} />نسخ</Btn></>}>
    {any ? <pre className="whitespace-pre-wrap rounded-xl bg-bg p-4 font-sans">{t.replace(/\*/g, '')}</pre> : <Empty t="لا أصناف متبقية للمشاركة" />}</SheetBox>
}
function StaplesSheet({ list }: { list: string }) {
  const its = useAll<Item>('item'), prods = [...useAll<Prod>('prod')].sort((a, b) => (b.at || 0) - (a.at || 0)), have = new Set(its.filter(i => i.list === list && !i.trip && !i.done).map(i => keyOf(i.name)))
  const st = prods.filter(p => p.staple), old = prods.filter(p => !p.staple).slice(0, 40), left = st.filter(p => !have.has(keyOf(p.name)))
  const Line = ({ p }: { p: Prod }) => { const on = have.has(keyOf(p.name)); return <div className="flex min-h-13 items-center pe-2"><IconBtn label={p.staple ? 'إزالة من الأساسيات' : 'أضف للأساسيات'} disabled={!canBuy()} className="text-orange" onClick={() => setStaple(p, !p.staple)}><Star size={20} fill={p.staple ? 'currentColor' : 'none'} /></IconBtn><span className="flex-1">{p.name}</span><Btn kind="soft" className="!min-h-10 text-[15px]" disabled={on} onClick={() => addText(list, p.name)}>{on ? 'مضاف' : 'أضف'}</Btn></div> }
  return <SheetBox title="أعد الإضافة" foot={left.length > 0 && <Btn className="flex-1" onClick={() => { addMany(list, left.map(p => ({ name: p.name }))); close() }}>أضف كل الأساسيات ({left.length})</Btn>}>
    <div><h3 className="mb-2 text-leaf">الأساسيات الدائمة</h3>{st.length ? <Card className="divide-y divide-line">{st.map(p => <Line key={p.id} p={p} />)}</Card> : <p className="text-mute">اضغط النجمة بجانب أي صنف ليصبح من الأساسيات.</p>}</div>
    {old.length > 0 && <div><h3 className="mb-2 text-leaf">من مشترياتكم السابقة</h3><Card className="divide-y divide-line">{old.map(p => <Line key={p.id} p={p} />)}</Card></div>}</SheetBox>
}
function FinishSheet({ list }: { list: string }) {
  const its = useAll<Item>('item').filter(i => i.list === list && !i.trip && !i.later), done = its.filter(i => i.done), est = Math.round(sum(done, cost)), [v, setV] = useState(''), [img, setImg] = useState('')
  return <SheetBox title="إنهاء التسوق" foot={<Btn className="flex-1" onClick={() => { finishTrip(list, v.trim() ? money(v) : est, img || undefined); setUI({ sheet: null, shop: null, list: null, tab: 'budget' }); toast('سُجّلت التسوقة') }}>سجّل التسوقة</Btn>}>
    <Label t="المبلغ الفعلي في الفاتورة"><Money id="total" v={v} on={setV} ph={String(est)} /></Label><p className="text-[15px] text-mute">إن تركته فارغاً سُجّل التقدير: {sar(est)}.</p>
    <Photo src={img} on={setImg} label="صورة الفاتورة" />{its.length > done.length && <p className="rounded-xl bg-peach p-3 text-rust">الأصناف التي لم تُشترَ ({its.length - done.length}) تبقى في القائمة للمرة القادمة.</p>}</SheetBox>
}
function StockSheet({ id }: { id?: string }) {
  const s = id ? get<Stock>('stock', id) : undefined, [name, setName] = useState(s?.name || ''), [aisle, setA] = useState(s?.aisle || ''), [place, setP] = useState(s?.place || 'kitchen'), [exp, setE] = useState(s?.exp || '')
  const save = () => { const p = parseItem(name); if (!p) return toast('اكتب اسم الصنف'); const n = s ? name.trim() : p.name; put('stock', id || uid(), { name: n, aisle: aisle || recall(n).aisle, place, exp, state: s?.state || 'ok', at: Date.now(), by: me().id }); close() }
  return <SheetBox title={s ? s.name : 'صنف في المخزون'} foot={<><Btn className="flex-1" onClick={save}>حفظ</Btn>{s && <Btn kind="red" onClick={() => { remove('stock', s.id); close(); toast(`حُذف ${s.name}`, () => remove('stock', s.id, false)) }}><Trash2 size={18} />حذف</Btn>}</>}>
    <Label t="الاسم"><input className={input} value={name} onChange={e => setName(e.target.value)} placeholder="مثال: أرز بسمتي" /></Label>
    <Seg label="المكان" v={place} on={setP} opts={{ kitchen: 'المطبخ', store: 'المستودع' }} /><Label t="القسم"><Aisle v={aisle || (name ? recall(name).aisle : 'other')} on={setA} /></Label>
    <Label t="تاريخ الانتهاء (اختياري)"><input type="date" className={input} value={exp} onChange={e => setE(e.target.value)} /></Label><p className="text-[13px] text-mute">يظهر تنبيه في الرئيسية قبل الانتهاء بثلاثة أيام.</p></SheetBox>
}
function BudgetSheet() {
  const b = budget(), [m, setM] = useState(b.month ? String(b.month) : ''), [w, setW] = useState(b.week ? String(b.week) : '')
  return <SheetBox title="ميزانية المقاضي" foot={<Btn className="flex-1" onClick={() => { put('budget', 'main', { month: money(m), week: money(w) }); close() }}>حفظ</Btn>}><Label t="الشهرية"><Money id="bm" v={m} on={setM} /></Label><Label t="الأسبوعية (تبدأ الأحد)"><Money id="bw" v={w} on={setW} /></Label></SheetBox>
}
function TripSheet({ id }: { id: string }) {
  const t = get<Trip>('trip', id)!, its = useAll<Item>('item').filter(i => i.trip === id), img = t.receipt && get('photo', t.receipt)?.data
  return <SheetBox title={t.name} foot={canBuy() && <Btn className="flex-1" kind="soft" onClick={() => { addMany(get('list', t.list) ? t.list : 'today', its.map(i => ({ name: i.name, qty: i.qty, unit: i.unit }))); close() }}>أعد إضافة كل الأصناف</Btn>}>
    <p className="text-mute">{ago(t.at)}، {memberName(t.by)}</p><div className="grid grid-cols-2 gap-3"><div><p className="text-[13px] text-mute">المدفوع</p><p className="text-2xl font-bold">{sar(t.total)}</p></div><div><p className="text-[13px] text-mute">التقدير</p><p className="text-2xl">{sar(t.est)}</p></div></div>
    {img && <img src={img} alt="صورة الفاتورة" className="w-full rounded-xl" />}<Card className="divide-y divide-line">{its.map(i => <div key={i.id} className="flex min-h-11 items-center justify-between px-4"><span>{i.name}</span><span className="text-[15px] text-mute">{num(i.qty)} {i.unit}، {sar(cost(i))}</span></div>)}</Card></SheetBox>
}
function PriceSheet({ name }: { name: string }) {
  const p = priceHistory(useAll<Item>('item')).find(x => x.name === name); if (!p) return null
  const a = p.pts.slice(-10), hi = Math.max(...a.map(x => x.price)), lo = Math.min(...a.map(x => x.price))
  return <SheetBox title={`سعر ${name}`}><p className="text-mute">لكل {p.unit}. الأقل {sar(lo)}، والأعلى {sar(hi)}.</p><div className="space-y-2">{a.map(x => <div key={x.at} className="flex items-center gap-3 text-[15px]"><span className="w-24 shrink-0 text-mute">{ago(x.at)}</span><div className="flex-1"><div className={`h-5 rounded-e-md ${x.price === lo ? 'bg-green' : x.price === hi ? 'bg-orange' : 'bg-green/45'}`} style={{ width: x.price / hi * 100 + '%' }} /></div><span className="w-20 text-end">{sar(x.price)}</span></div>)}</div></SheetBox>
}
function MemberSheet({ id }: { id: string }) {
  const m = get<Member>('member', id)!, mine = id === me().id, [name, setName] = useState(m.name === 'أنا' ? '' : m.name)
  return <SheetBox title={mine ? 'اسمك' : m.name} foot={<>{<Btn className="flex-1" onClick={() => { if (!name.trim()) return toast('اكتب الاسم'); mine ? saveMe(name.trim()) : put('member', id, { name: name.trim() }); close() }}>حفظ</Btn>}{!mine && <Btn kind="red" onClick={() => { remove('member', id); close(); toast(`أُزيل ${m.name}`, () => remove('member', id, false)) }}>إزالة</Btn>}</>}>
    <Label t="الاسم كما يظهر للعائلة"><input className={input} value={name} onChange={e => setName(e.target.value)} /></Label>{!mine && <p className="text-[15px] text-mute">الصلاحية ({ROLES[m.role]}) تتبع الرمز الذي دخل به. لإخراجه فعلياً أزله هنا ثم غيّر رمز هذه الصلاحية.</p>}</SheetBox>
}
export function JoinForm({ code = '' }: { code?: string }) {
  const [name, setName] = useState(me().name === 'أنا' ? '' : me().name), [c, setC] = useState(code), [busy, setBusy] = useState(false)
  const go = async () => {
    if (!name.trim()) return toast('اكتب اسمك')
    setBusy(true)
    try {
      await joinHome(c); setMeta('demo', false)
      if (role() === 'admin' && !all('list').length) for (const [k, id, v] of baseSeed()) put(k, id, v)
      saveMe(name.trim()); try { history.replaceState(history.state, '', location.pathname) } catch { }
      if (meta.notify) subscribePush(me().id).catch(() => {})
      setUI({ sheet: null, tab: 'home', list: null }); toast('أهلاً بك في مقاضي البيت')
    } catch (e) { toast(String(e).includes('bad_code') ? 'الرمز غير صحيح' : 'تعذّر الاتصال، تأكد من النت وأعد المحاولة') } finally { setBusy(false) }
  }
  return <form className="space-y-4" onSubmit={e => { e.preventDefault(); go() }}>
    <Label t="اسمك كما يظهر للعائلة"><input id="jname" className={input} value={name} onChange={e => setName(e.target.value)} autoComplete="given-name" /></Label>
    <Label t="رمز العائلة"><input id="jcode" dir="ltr" className={input + ' text-center text-xl tracking-wider'} value={c} onChange={e => setC(e.target.value)} placeholder="XXXX-XXXX-XXXX" autoCapitalize="characters" autoComplete="off" /></Label>
    <Btn type="submit" className="w-full" disabled={busy}>{busy ? 'لحظة…' : 'ادخل'}</Btn></form>
}
const WipeSheet = () => <SheetBox title="مسح البيانات" foot={<><Btn className="flex-1" onClick={() => { const m = me(); resetTo([...baseSeed(), ['member', m.id, { name: m.name, color: m.color, role: 'admin' }]]); setMeta('demo', false); setUI({ sheet: null, tab: 'home', list: null }); toast('جاهز لمقاضي بيتك') }}>امسح وابدأ</Btn><Btn kind="line" onClick={close}>إلغاء</Btn></>}><p>تبقى القوائم التسع فارغة، ويُحذف من هذا الجهاز كل ما فيها مع المخزون والميزانية والسجل. لا يمكن التراجع.</p></SheetBox>
function RotateSheet({ r }: { r: keyof typeof ROLES }) {
  const [busy, setBusy] = useState(false)
  return <SheetBox title={`رمز جديد: ${ROLES[r]}`} foot={<><Btn className="flex-1" disabled={busy} onClick={async () => { setBusy(true); try { await rotate(r); if (r === 'admin' && meta.notify) subscribePush(me().id).catch(() => {}); close(); toast('تغيّر الرمز') } catch { setBusy(false); toast('تعذّر الاتصال') } }}>غيّر الرمز</Btn><Btn kind="line" onClick={close}>إلغاء</Btn></>}><p>كل من دخل بالرمز الحالي سيتوقف عن المزامنة حتى يكتب الرمز الجديد. استخدمه لإخراج شخص من المنزل.</p></SheetBox>
}
export function Sheets({ s }: { s: NonNullable<Sheet> }) {
  switch (s.t) {
    case 'item': return get('item', s.id) ? <ItemSheet key={s.id} id={s.id} /> : null
    case 'paste': return <PasteSheet {...s} />
    case 'list': return <ListSheet id={s.id} />
    case 'aisles': return <AislesSheet list={s.list} />
    case 'share': return <ShareSheet list={s.list} />
    case 'staples': return <StaplesSheet list={s.list} />
    case 'finish': return <FinishSheet list={s.list} />
    case 'stock': return <StockSheet id={s.id} />
    case 'budget': return <BudgetSheet />
    case 'trip': return <TripSheet id={s.id} />
    case 'price': return <PriceSheet name={s.name} />
    case 'member': return <MemberSheet id={s.id} />
    case 'remind': return <RemindSheet />
    case 'join': return <SheetBox title="أدخل الرمز الجديد"><JoinForm code={s.code} /></SheetBox>
    case 'wipe': return <WipeSheet />
    case 'rotate': return <RotateSheet r={s.role} />
  }
}
