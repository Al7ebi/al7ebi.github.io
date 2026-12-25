import { useMemo, useRef, useState } from 'react'
import { ArrowRight, Check, ChevronDown, Mic, Pencil, Plus, RotateCcw, Square, Trash2, X } from 'lucide-react'
import { useAll } from '../data/store'
import { keyOf } from '../domain/aisles'
import { parseMany } from '../domain/parse'
import type { Group, Item, Line, Trip } from '../domain/types'
import { drop, dropGroup, finish, GENERAL, groupName, groupNames, nameOf, openGroups, renameGroup, saveOrders, take, untake, usual } from '../actions'
import { setOpen, setUI, toast, useOpen } from '../ui-state'
import { useVoice } from '../device'
import { ago, Btn, Card, count, IconBtn, input, num } from './kit'
import { SyncDot } from './Family'

export const amount = (l: Line) => l.qty ? `${num(l.qty)}${l.unit ? ' ' + l.unit : ''}` : l.unit || ''

export function Home() {
  const its = useAll<Item>('item'); useAll('member'); useAll('group')
  const gs = openGroups(its), left = its.filter(i => !i.got).length, open = useOpen()
  return <div>
    <header className="-mx-4 rounded-b-[2rem] bg-deep px-5 pb-6 pt-[max(1rem,env(safe-area-inset-top))] text-white">
      <div className="mb-4 flex items-center justify-between"><p className="text-[15px] opacity-85">{new Date().toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' })}</p><SyncDot /></div>
      <h1 className="text-3xl">طلبات البيت</h1><p className="mt-1 text-lg opacity-90">{left ? `باقي ${count(left)}` : its.length ? 'أخذت كل الطلبات' : 'لا توجد طلبات'}</p>
    </header>
    {!its.length && <div className="px-6 py-20 text-center"><p className="text-xl font-bold">لا ينقص البيت شيء</p><p className="mt-1 text-mute">اضغط + في الزاوية لإضافة الطلبات.</p></div>}
    <div className="mt-5 space-y-3">{gs.map(g => <GroupCard key={g.id} g={g} open={open === g.id} />)}</div>
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 mx-auto flex max-w-xl justify-end px-4 pb-4">
      <button type="button" onClick={() => setUI({ adding: { group: null } })} aria-label="إضافة طلبات" className="pointer-events-auto flex size-14 shrink-0 items-center justify-center rounded-2xl bg-orange text-white shadow-[0_6px_18px_rgb(217_120_45/.4)] active:scale-95"><Plus size={28} strokeWidth={2.6} /></button>
    </div>
  </div>
}
/** مقاضٍ واحدة: عنوانها، وبالضغط تنسدل طلباتها ثم ترجع. */
function GroupCard({ g, open }: { g: ReturnType<typeof openGroups>[number]; open: boolean }) {
  const [going, setGoing] = useState(''), [edit, setEdit] = useState(false), [sure, setSure] = useState(false)
  const tap = (i: Item) => { if (going) return; setGoing(i.id); setTimeout(() => { take(i); setGoing('') }, 230) }
  return <Card>
    <button type="button" aria-expanded={open} onClick={() => { setOpen(open ? null : g.id); setEdit(false); setSure(false) }} className="flex min-h-18 w-full items-center gap-3 px-4 text-start">
      <span className="min-w-0 flex-1"><span className="block truncate text-xl font-bold">{g.name}</span><span className="block text-[14px] text-mute">{g.left.length ? `باقي ${count(g.left.length)}` : 'أخذتها كلها'}{g.got.length > 0 && g.left.length > 0 && `، أخذت ${g.got.length}`}</span></span>
      <ChevronDown size={22} className={`shrink-0 text-mute transition-transform ${open ? 'rotate-180' : ''}`} /></button>
    {open && <div className="border-t border-line">
      {g.left.length > 0 && <p className="px-4 pt-3 text-[14px] text-mute">اضغط + على الطلب الذي أخذته</p>}
      <div className="divide-y divide-line">{g.left.map(i => <div key={i.id} className={`flex min-h-18 items-center transition-all duration-200 ${going === i.id ? '-translate-x-8 opacity-0' : ''}`}>
        <button type="button" onClick={() => tap(i)} aria-label={`أخذت ${i.name}`} className="flex min-h-18 min-w-0 flex-1 items-center gap-3 ps-3 text-start">
          <span className={`flex size-11 shrink-0 items-center justify-center rounded-full ${going === i.id ? 'bg-green text-white' : 'bg-soft text-leaf'}`}>{going === i.id ? <Check strokeWidth={3} /> : <Plus strokeWidth={2.6} />}</span>
          <span className="min-w-0 flex-1 py-2"><span className="block text-lg font-medium">{i.name}</span><span className="block truncate text-[13px] text-mute">{i.note ? i.note + '، ' : ''}{nameOf(i.by)}، {ago(i.at)}</span></span>
          <span className="shrink-0 text-[15px] font-medium">{amount(i)}</span></button>
        <IconBtn label={`حذف ${i.name}`} className="text-mute" onClick={() => drop(i)}><X size={18} /></IconBtn></div>)}</div>
      {g.got.length > 0 && <div className="border-t border-line bg-bg/60 py-1">{g.got.map(i => <div key={i.id} className="flex min-h-11 items-center gap-3 pe-1 ps-5 text-mute"><Check size={18} className="text-leaf" /><span className="flex-1 line-through decoration-1">{i.name}</span><IconBtn label={`إرجاع ${i.name}`} onClick={() => untake(i)}><RotateCcw size={18} /></IconBtn></div>)}</div>}
      <div className="flex gap-2 border-t border-line p-3">
        <Btn kind="soft" className="flex-1 !px-2" onClick={() => setUI({ adding: { group: g.id } })}><Plus size={20} />أضف هنا</Btn>
        {g.got.length > 0 && <Btn className="flex-1 !px-2" onClick={() => { finish(g.id); toast('حُفظت في الطلبات السابقة') }}><Check size={20} />انتهيت، احفظ ({g.got.length})</Btn>}</div>
      {edit ? <form className="flex gap-2 px-3 pb-3" onSubmit={e => { e.preventDefault(); const n = String(new FormData(e.currentTarget).get('gname')); setOpen(renameGroup(g.id, n)); setEdit(false) }}><input name="gname" autoFocus aria-label="اسم المقاضي" className={input} defaultValue={g.id ? g.name : ''} placeholder="اسم المقاضي" /><Btn type="submit">حفظ</Btn></form>
        : <div className="flex justify-between px-2 pb-2 text-[14px]"><button type="button" onClick={() => setEdit(true)} className="flex min-h-11 items-center gap-1.5 px-2 text-leaf"><Pencil size={15} />تغيير الاسم</button><button type="button" onClick={() => sure ? dropGroup(g.id) : setSure(true)} className="flex min-h-11 items-center gap-1.5 px-2 text-red"><Trash2 size={15} />{sure ? 'اضغط مرة أخرى للحذف' : 'حذف الكل'}</button></div>}
    </div>}
  </Card>
}
/** شاشة الإضافة: اكتب ما تريد، ثم حفظ واحد للكل. */
export function AddScreen({ group }: { group: string | null }) {
  const [name, setName] = useState(group === null ? '' : groupName(group)), fixed = group !== null, groups = useAll<Group>('group')
  const [v, setV] = useState(''), [list, setList] = useState<Line[]>([]), box = useRef<HTMLInputElement>(null), trips = useAll<Trip>('trip'), its = useAll<Item>('item')
  const push = (t: string) => setList(l => [...l, ...parseMany(t).map(({ name, qty, unit, note }) => ({ name, qty, unit, note }))])
  const voice = useVoice(push), all = v.trim() ? [...list, ...parseMany(v)] : list
  const sug = useMemo(() => { const have = new Set([...list, ...its.filter(i => !i.got && keyOf(groupName(i.group)) === keyOf(name || GENERAL))].map(l => keyOf(l.name))), q = keyOf(v); return usual(trips).filter(n => !have.has(keyOf(n)) && (!q || keyOf(n).includes(q))).slice(0, 8) }, [trips, list, its, v, name])
  const add = () => { if (v.trim()) { push(v); setV('') } box.current?.focus() }
  const save = () => { if (!all.length) return toast('اكتب طلباً أولاً'); const r = saveOrders(all, name); setUI({ adding: false, tab: 'home' }); setOpen(r.group); scrollTo(0, 0); toast(r.more.length ? `موجود من قبل، صارت الكمية: ${r.more.slice(0, 3).join('، ')}` : `حُفظت في ${groupName(r.group)}`) }
  return <div className="fixed inset-0 z-40 flex justify-center bg-bg"><div className="up flex w-full max-w-xl flex-col">
    <header className="flex items-center gap-1 px-2 pt-[max(.5rem,env(safe-area-inset-top))]"><IconBtn label="رجوع" onClick={() => setUI({ adding: false })}><ArrowRight /></IconBtn><h1 className="truncate text-xl">{fixed ? `إضافة إلى ${name}` : 'إضافة طلبات'}</h1></header>
    {!fixed && <div className="px-4 pt-3"><label className="block"><span className="mb-1 block font-medium">اسم المقاضي</span><input id="gname" autoFocus autoComplete="off" enterKeyHint="next" className={input + ' !min-h-14 bg-card text-lg font-bold'} placeholder="مثال: الصيدلية" value={name} onChange={e => setName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); box.current?.focus() } }} /></label>
      <div className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1">{groupNames(groups).map(n => <button key={n} type="button" aria-pressed={keyOf(n) === keyOf(name)} onClick={() => { setName(n); box.current?.focus() }} className={`min-h-11 shrink-0 rounded-xl px-4 ${keyOf(n) === keyOf(name) ? 'bg-green font-bold text-white' : 'bg-soft text-leaf'}`}>{n}</button>)}</div>
      <p className="mt-3 font-medium">الطلبات</p></div>}
    <form onSubmit={e => { e.preventDefault(); add() }} className={`flex gap-2 px-4 pb-3 ${fixed ? 'pt-3' : 'pt-1'}`}>
      <input ref={box} id="order" autoFocus={fixed} aria-label="اكتب الطلب" autoComplete="off" enterKeyHint="next" className={input + ' !min-h-14 bg-card text-lg'} placeholder="مثال: ٢ كيلو طماطم" readOnly={voice.on} value={voice.on ? voice.live || 'أسمعك…' : v} onChange={e => setV(e.target.value)}
        onPaste={e => { const t = e.clipboardData.getData('text'); if (t.trim().includes('\n')) { e.preventDefault(); push(t) } }} />
      <button type="button" aria-label={voice.on ? 'إيقاف الإملاء' : 'إضافة بالصوت'} onClick={voice.start} className={`flex size-14 shrink-0 items-center justify-center rounded-xl ${voice.on ? 'bg-orange text-white' : 'bg-soft text-leaf'}`}>{voice.on ? <Square size={18} /> : <Mic />}</button>
      <button type="submit" aria-label="أضف للقائمة" className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-orange text-white"><Plus size={28} strokeWidth={2.6} /></button></form>
    <div className="flex-1 overflow-y-auto px-4 pb-4">
      {sug.length > 0 && <div className="mb-4 flex flex-wrap gap-2">{sug.map(n => <button key={n} type="button" onPointerDown={e => e.preventDefault()} onClick={() => { setList(l => [...l, { name: n }]); setV('') }} className="min-h-11 rounded-xl bg-soft px-3 text-leaf">{n}</button>)}</div>}
      {list.length > 0 ? <Card className="divide-y divide-line">{list.map((l, i) => <div key={i} className="flex min-h-14 items-center gap-3 pe-1 ps-4"><span className="flex-1 text-lg font-medium">{l.name}{l.note && <span className="text-[15px] font-normal text-mute"> ({l.note})</span>}</span><span className="text-[15px]">{amount(l)}</span><IconBtn label={`إزالة ${l.name}`} className="text-mute" onClick={() => setList(list.filter((_, n) => n !== i))}><X size={19} /></IconBtn></div>)}</Card>
        : <p className="py-6 text-center text-mute">اكتب الطلب واضغط +، وكرّر لكل طلب، ثم احفظ.{!fixed && !name.trim() && <><br />بدون اسم تُحفظ في «{GENERAL}».</>}</p>}
    </div>
    <footer className="border-t border-line bg-card px-4 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))]"><Btn className="w-full !min-h-14 text-lg" disabled={!all.length} onClick={save}>{all.length ? `حفظ (${all.length})` : 'حفظ'}</Btn></footer>
  </div></div>
}
