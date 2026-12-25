import { useState } from 'react'
import { BellRing, Check, ChevronLeft, Cloud, CloudOff, Copy, FolderOpen, LogOut, Pencil, ShoppingBasket, UserPlus, Volume2 } from 'lucide-react'
import { meta, pendingCount, remove, setMeta, useAll, useMeta } from '../data/store'
import { joinHome, leaveHome, rotate, session, subscribePush, syncNow } from '../data/sync'
import type { Member } from '../domain/types'
import { me, saveMe } from '../actions'
import { setUI, toast } from '../ui-state'
import { chime, copy, disableNotify, enableNotify, IOS, pickTone, PWA, tryNotify, toneNow, TONES } from '../device'
import { Btn, Card, Head, input, Label, SheetBox } from './kit'

export const fmt = (c: string) => c.replace(/(.{4})(?=.)/g, '$1-')
const link = (c: string) => location.href.split('#')[0] + '#join-' + c
export function SyncDot() {
  const m = useMeta(); useAll('item'); if (!session()) return null
  const n = pendingCount(), off = m.status === 'offline' || !navigator.onLine
  return <button type="button" onClick={() => m.status === 'badcode' ? setUI({ sheet: 'join' }) : syncNow()} className="flex min-h-9 items-center gap-1.5 text-[13px] opacity-90">{off ? <CloudOff size={16} /> : <Cloud size={16} />}{m.status === 'badcode' ? 'الرمز تغيّر، أدخل الجديد' : off ? `بدون نت${n ? `، ${n} بانتظار الرفع` : ''}` : n ? 'يُزامن…' : 'متزامن'}</button>
}
export function Family() {
  const m = useMeta(), s = session(), members = useAll<Member>('member'), code = s?.keys?.member, [sure, setSure] = useState(''), theme = m.theme || 'auto'
  const twice = (k: string, f: () => void) => { if (sure !== k) return setSure(k); setSure(''); f() }
  return <div className="pt-[max(1rem,env(safe-area-inset-top))]"><h1 className="mb-3 text-2xl">العائلة</h1>
    <button type="button" role="switch" aria-checked={!!m.notify} onClick={() => m.notify ? disableNotify() : enableNotify(me().id)} className="mb-4 flex min-h-18 w-full items-center gap-3 rounded-2xl border border-line bg-card px-4 text-start"><span className="flex-1"><b className="block font-medium">إشعار بصوت عند أي طلب جديد</b><span className="text-[13px] text-mute">يصل حتى والتطبيق مغلق</span></span><span className={`flex h-8 w-14 shrink-0 rounded-full p-1 ${m.notify ? 'justify-end bg-green' : 'justify-start bg-mute/50'}`}><span className="size-6 rounded-full bg-white" /></span></button>
    <Card className="mb-4 divide-y divide-line">{m.notify && <button type="button" onClick={() => tryNotify(me().id)} className="flex min-h-14 w-full items-center gap-3 px-4 text-start"><BellRing size={21} className="text-leaf" /><span className="flex-1 font-medium">جرّب الإشعار الآن</span><ChevronLeft size={19} className="text-mute" /></button>}
      <button type="button" onClick={() => setUI({ sheet: 'tone' })} className="flex min-h-16 w-full items-center gap-3 px-4 text-start"><Volume2 size={21} className="text-leaf" /><span className="flex-1 font-medium">صوت التنبيه</span><span className="max-w-40 truncate text-[15px] text-mute">{toneName()}</span><ChevronLeft size={19} className="text-mute" /></button></Card>
    {code && <Card className="p-4"><b>أضف فرداً من العائلة</b><p dir="ltr" className="my-3 select-all text-center text-2xl font-bold tracking-wider">{fmt(code)}</p>
      <div className="flex gap-2"><a className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-green font-medium text-white" target="_blank" rel="noopener" href={'https://wa.me/?text=' + encodeURIComponent(`ادخل على طلبات بيتنا:\n${link(code)}\n\nالرمز: ${fmt(code)}`)}><UserPlus size={19} />أرسل بالواتساب</a><Btn kind="line" onClick={() => copy(link(code), 'نُسخ الرابط')}><Copy size={18} />الرابط</Btn></div>
      <button type="button" onClick={() => setUI({ sheet: 'rotate' })} className="mt-2 min-h-11 text-[15px] text-mute underline">غيّر الرمز</button></Card>}
    <Head t="الأفراد" /><Card className="divide-y divide-line">{[...members].sort((a, b) => +(b.id === me().id) - +(a.id === me().id)).map(x => <div key={x.id} className="flex min-h-16 items-center gap-3 pe-2 ps-4"><span className="flex size-10 shrink-0 items-center justify-center rounded-full font-bold text-white" style={{ background: x.color }}>{x.name[0]}</span><span className="flex-1 font-medium">{x.name}{x.id === me().id && <span className="font-normal text-mute"> (أنت)</span>}</span>
      {x.id === me().id ? <Btn kind="line" className="!min-h-10" onClick={() => setUI({ sheet: 'name' })}><Pencil size={16} />الاسم</Btn> : s?.role === 'admin' && <Btn kind="red" className="!min-h-10" onClick={() => twice(x.id, () => { remove('member', x.id); toast('أُزيل. غيّر الرمز ليتوقف دخوله', () => remove('member', x.id, false)) })}>{sure === x.id ? 'تأكيد' : 'إزالة'}</Btn>}</div>)}</Card>
    <Head t="المظهر" /><div role="radiogroup" aria-label="المظهر" className="flex rounded-xl bg-soft p-1">{Object.entries({ auto: 'حسب الجوال', light: 'فاتح', dark: 'داكن' }).map(([k, t]) => <button key={k} type="button" role="radio" aria-checked={theme === k} onClick={() => setMeta('theme', k)} className={`min-h-11 flex-1 rounded-lg ${theme === k ? 'bg-card font-bold shadow-sm' : 'text-leaf'}`}>{t}</button>)}</div>
    <Btn kind="red" className="mt-8 w-full" onClick={() => twice('out', () => leaveHome())}><LogOut size={18} />{sure === 'out' ? 'اضغط مرة أخرى للخروج' : 'خروج من هذا الجهاز'}</Btn></div>
}
function JoinForm({ code = '' }: { code?: string }) {
  const [name, setName] = useState(me().name), [c, setC] = useState(code), [busy, setBusy] = useState(false)
  const go = async () => {
    if (!name.trim()) return toast('اكتب اسمك')
    setBusy(true)
    try { await joinHome(c); saveMe(name.trim()); try { history.replaceState(history.state, '', location.pathname) } catch { } if (meta.notify) subscribePush(me().id).catch(() => {}); setUI({ sheet: null, tab: 'home' }) }
    catch (e) { const t = String(e); toast(t.includes('bad_code') ? 'الرمز غير صحيح' : t.includes('other_app') ? 'هذا رمز تطبيق «مقاضي البيت»، ولهذا التطبيق رمز آخر' : 'تعذّر الاتصال، تأكد من النت وأعد المحاولة') } finally { setBusy(false) }
  }
  return <form className="space-y-4" onSubmit={e => { e.preventDefault(); go() }}><Label t="اسمك"><input id="jname" className={input} value={name} onChange={e => setName(e.target.value)} autoComplete="given-name" /></Label>
    <Label t="رمز العائلة"><input id="jcode" dir="ltr" className={input + ' text-center text-xl tracking-wider'} value={c} onChange={e => setC(e.target.value)} placeholder="XXXX-XXXX-XXXX" autoCapitalize="characters" autoComplete="off" /></Label><Btn type="submit" className="w-full" disabled={busy}>{busy ? 'لحظة…' : 'ادخل'}</Btn></form>
}
export function Gate({ code }: { code: string }) {
  return <main className="mx-auto min-h-dvh max-w-xl"><header className="rounded-b-[2rem] bg-deep px-6 pb-8 pt-[max(2.5rem,env(safe-area-inset-top))] text-white"><ShoppingBasket size={40} strokeWidth={1.6} /><h1 className="mt-4 text-3xl">طلبات البيت</h1><p className="mt-1 text-lg opacity-90">خاص بالعائلة. ادخل بالرمز.</p></header>
    <div className="space-y-5 px-5 py-6">{IOS && !PWA && <Card className="space-y-3 bg-peach p-4 text-rust"><p className="font-bold">على الآيفون ثبّته أولاً لتصلك الإشعارات</p><p className="text-[15px]">من سفاري اضغط مشاركة ثم «إضافة إلى الشاشة الرئيسية»، وافتحه من أيقونته وأدخل الرمز هناك.</p>{code && <Btn kind="line" className="w-full bg-card" onClick={() => copy(fmt(code), 'نُسخ الرمز')}>انسخ الرمز <bdi dir="ltr">{fmt(code)}</bdi></Btn>}</Card>}
      <JoinForm key={code} code={code ? fmt(code) : ''} /></div></main>
}
const toneName = () => toneNow() === 'off' ? 'بدون صوت' : toneNow() === 'file' ? meta.toneFile?.name : TONES[toneNow()]?.t
function ToneSheet() {
  const m = useMeta(), now = toneNow(), opts: [string, string][] = [...Object.entries(TONES).map(([k, v]) => [k, v.t] as [string, string]), ...(m.toneFile ? [['file', m.toneFile.name] as [string, string]] : []), ['off', 'بدون صوت']]
  return <SheetBox title="صوت التنبيه" foot={<Btn className="flex-1" onClick={() => setUI({ sheet: null })}>تم</Btn>}>
    <div role="radiogroup" aria-label="صوت التنبيه" className="divide-y divide-line overflow-hidden rounded-2xl border border-line">{opts.map(([k, t]) => <button key={k} type="button" role="radio" aria-checked={now === k} onClick={() => { setMeta('tone', k); chime(k) }} className={`flex min-h-13 w-full items-center gap-3 px-4 text-start ${now === k ? 'bg-soft font-bold text-leaf' : ''}`}><span className="min-w-0 flex-1 truncate">{t}</span>{now === k && <Check size={20} />}</button>)}</div>
    <label className="flex min-h-13 cursor-pointer items-center justify-center gap-2 rounded-xl bg-soft font-medium text-leaf"><FolderOpen size={20} />اختر صوتاً من جهازك<input type="file" accept="audio/*,.mp3,.m4a,.wav" className="sr-only" onChange={e => { const f = e.target.files?.[0]; if (f) pickTone(f); e.target.value = '' }} /></label>
    <p className="text-[14px] text-mute">يعمل هذا الصوت والتطبيق مفتوح أمامك. إذا كان مغلقاً فالجوال هو الذي يحدد الصوت.{IOS ? ' وعلى الآيفون لا يمكن تغييره.' : ' لتغييره: اضغط مطوّلاً على أيقونة التطبيق، ثم معلومات التطبيق، ثم الإشعارات، ثم الصوت.'}</p></SheetBox>
}
export function Sheets({ s }: { s: 'name' | 'rotate' | 'join' | 'tone' }) {
  const [name, setName] = useState(me().name), [busy, setBusy] = useState(false), close = () => setUI({ sheet: null })
  if (s === 'tone') return <ToneSheet />
  if (s === 'join') return <SheetBox title="أدخل الرمز الجديد"><JoinForm /></SheetBox>
  if (s === 'name') return <SheetBox title="اسمك" foot={<Btn className="flex-1" onClick={() => { if (!name.trim()) return toast('اكتب الاسم'); saveMe(name.trim()); close() }}>حفظ</Btn>}><Label t="الاسم كما يظهر للعائلة"><input className={input} value={name} onChange={e => setName(e.target.value)} /></Label></SheetBox>
  return <SheetBox title="تغيير رمز العائلة" foot={<><Btn className="flex-1" disabled={busy} onClick={async () => { setBusy(true); try { await rotate('member'); close(); toast('تغيّر الرمز') } catch { setBusy(false); toast('تعذّر الاتصال') } }}>غيّر الرمز</Btn><Btn kind="line" onClick={close}>إلغاء</Btn></>}><p>كل من دخل بالرمز الحالي يتوقف عنده التطبيق حتى يكتب الرمز الجديد.</p></SheetBox>
}
