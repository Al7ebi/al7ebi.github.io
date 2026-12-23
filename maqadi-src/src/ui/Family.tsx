import { useEffect, useState } from 'react'
import { CalendarPlus, Cloud, CloudOff, Copy, Download, LogOut, RefreshCw, Smartphone, Upload, UserPlus, Users } from 'lucide-react'
import { dump, pendingCount, resetTo, setMeta, useAll, useMeta } from '../data/store'
import { leaveHome, session, syncNow } from '../data/sync'
import { ROLES, type List, type Member, type Role } from '../domain/types'
import { canBuy, me, role } from '../app/actions'
import { setUI, toast } from '../app/ui-state'
import { copy, disableNotify, download, enableNotify, PWA } from '../app/device'
import { ago, Btn, Card, Head, Seg } from './kit'

export const fmt = (c: string) => c.replace(/(.{4})(?=.)/g, '$1-')
const link = (c: string) => location.href.split('#')[0] + '#join-' + c
export function SyncDot() {
  const m = useMeta(), s = session(); useAll('item')
  if (!s) return <span className="text-[13px] opacity-85">على هذا الجهاز فقط</span>
  const n = pendingCount(), off = m.status === 'offline' || !navigator.onLine
  return <button type="button" onClick={() => m.status === 'badcode' ? setUI({ sheet: { t: 'join' } }) : syncNow()} className="flex min-h-9 items-center gap-1.5 text-[13px] opacity-90">{off ? <CloudOff size={16} /> : <Cloud size={16} />}{m.status === 'badcode' ? 'الرمز تغيّر، أدخل الجديد' : off ? `بدون نت${n ? `، ${n} بانتظار الرفع` : ''}` : n ? 'يُزامن…' : 'متزامن'}</button>
}
const Avatar = ({ m }: { m: Member }) => <span className="flex size-10 shrink-0 items-center justify-center rounded-full font-bold text-white" style={{ background: m.color }}>{m.name[0]}</span>
const Line = ({ t, sub, children }: { t: string; sub?: string; children?: React.ReactNode }) => <div className="flex min-h-15 items-center gap-3 px-4 py-2"><div className="flex-1"><p className="font-medium">{t}</p>{sub && <p className="text-[13px] text-mute">{sub}</p>}</div>{children}</div>

const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
export function Family() {
  const rem = useAll<List>('list').filter(l => (l.day ?? -1) >= 0), [sure, setSure] = useState(false)
  const m = useMeta(), s = session(), members = useAll<Member>('member'), [r, setR] = useState<Role>('member'), [inst, setInst] = useState<any>((window as any).__install)
  useEffect(() => { const f = () => setInst((window as any).__install); addEventListener('installable', f); return () => removeEventListener('installable', f) }, [])
  const code = s?.keys?.[r]
  const restore = async (f?: File) => { if (!f) return; try { const d = JSON.parse(await f.text()); if (d.app !== 'maqadi' || !Array.isArray(d.rows)) throw 0; resetTo(d.rows); toast('استُعيدت النسخة') } catch { toast('الملف ليس نسخة من هذا التطبيق') } }
  return <div className="pt-[max(1rem,env(safe-area-inset-top))]">
    <h1 className="mb-3 text-2xl">العائلة والإعدادات</h1>
    {s ? <Card className="p-4"><div className="flex items-center gap-2"><Users size={20} className="text-leaf" /><b>دعوة فرد من العائلة</b></div>
      {code ? <><p className="mb-3 mt-1 text-[15px] text-mute">لكل صلاحية رمز. أرسله واتساب، أو اكتبه في تطبيقه المثبّت.</p>
        <Seg label="صلاحية المدعو" v={r} on={setR} opts={ROLES} />
        <p dir="ltr" className="my-3 select-all text-center text-2xl font-bold tracking-wider">{fmt(code)}</p>
        <div className="flex gap-2"><a className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-green font-medium text-white" target="_blank" rel="noopener" href={'https://wa.me/?text=' + encodeURIComponent(`انضم لمقاضي بيتنا:\n${link(code)}\n\nأو اكتب الرمز داخل التطبيق: ${fmt(code)}`)}><UserPlus size={19} />أرسل الدعوة</a><Btn kind="line" onClick={() => copy(link(code), 'نُسخ رابط الدعوة')}><Copy size={18} />الرابط</Btn></div>
        <button type="button" onClick={() => setUI({ sheet: { t: 'rotate', role: r } })} className="mt-2 min-h-11 text-[15px] text-mute underline">غيّر هذا الرمز</button></>
        : <p className="mt-1 text-[15px] text-mute">صلاحيتك: {ROLES[role()]}. الدعوات عند المدير.</p>}</Card>
      : <Card className="p-4"><b>نسخة للتجربة</b><p className="mt-1 text-[15px] text-mute">بياناتها على هذا الجهاز فقط. المزامنة والإشعارات في التطبيق المنشور.</p></Card>}
    <Head t="أفراد العائلة" /><Card className="divide-y divide-line">{[...members].sort((a, b) => +(b.id === me().id) - +(a.id === me().id)).map(x => <button key={x.id} type="button" disabled={x.id !== me().id && role() !== 'admin'} onClick={() => setUI({ sheet: { t: 'member', id: x.id } })} className="flex min-h-16 w-full items-center gap-3 px-4 text-start !opacity-100"><Avatar m={x} /><span className="flex-1 font-medium">{x.name}{x.id === me().id && x.name !== 'أنا' && <span className="font-normal text-mute"> (أنت)</span>}</span><span className="text-[15px] text-mute">{ROLES[x.id === me().id ? role() : x.role]}</span></button>)}</Card>
    <Head t="المظهر والتنبيهات" /><Card className="divide-y divide-line">
      <div className="p-4"><Seg label="المظهر" v={m.theme || 'auto'} on={v => setMeta('theme', v)} opts={{ auto: 'حسب الجوال', light: 'فاتح', dark: 'داكن' }} /></div>
      <Line t="إشعار بصوت عند أي إضافة" sub="يصل فوراً حتى والتطبيق مغلق"><button type="button" role="switch" aria-checked={!!m.notify} aria-label="إشعار بصوت عند أي إضافة" onClick={() => m.notify ? disableNotify() : s ? enableNotify(me().id) : toast('متاح بعد ربط العائلة')} className={`flex h-8 w-14 shrink-0 rounded-full p-1 ${m.notify ? 'justify-end bg-green' : 'justify-start bg-mute/50'}`}><span className="size-6 rounded-full bg-white" /></button></Line>
      {canBuy() && <Line t="تذكير التسوق" sub={rem.length ? rem.map(l => `${l.name}: ${DAYS[l.day!]} ${l.time}`).join('، ') : 'موعد أسبوعي بإشعار، ويُضاف للتقويم'}><Btn kind="soft" onClick={() => setUI({ sheet: { t: 'remind' } })}><CalendarPlus size={18} />{rem.length ? 'تعديل' : 'أضف'}</Btn></Line>}</Card>
    {!PWA && <><Head t="التثبيت" /><Card><Line t="ثبّت التطبيق على الجوال" sub="آيفون: من سفاري، مشاركة ثم «إضافة إلى الشاشة الرئيسية». أندرويد: قائمة كروم ثم «تثبيت التطبيق».">{inst ? <Btn onClick={() => inst.prompt()}><Smartphone size={18} />ثبّت</Btn> : <Smartphone className="text-mute" />}</Line></Card></>}
    <Head t="النسخ الاحتياطي" /><Card className="divide-y divide-line">
      <Line t={s ? 'نسخة سحابية تلقائية' : 'محفوظ على هذا الجهاز'} sub={s ? s.at ? `آخر مزامنة ${ago(s.at)}` : 'لم تتم بعد' : ''}>{s && <Btn kind="soft" onClick={() => syncNow()}><RefreshCw size={18} />زامن</Btn>}</Line>
      <div className="flex gap-2 p-3"><Btn kind="line" className="flex-1" onClick={() => download('مقاضي-نسخة.json', JSON.stringify({ app: 'maqadi', at: Date.now(), rows: dump() }), 'application/json')}><Download size={18} />نزّل نسخة</Btn>
        {!s && <label className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line font-medium"><Upload size={18} />استعد نسخة<input type="file" accept="application/json,.json" className="sr-only" onChange={e => { restore(e.target.files?.[0]); e.target.value = '' }} /></label>}</div></Card>
    <div className="mt-6 space-y-2">{!s && <Btn kind="red" className="w-full" onClick={() => setUI({ sheet: { t: 'wipe' } })}>{m.demo ? 'امسح البيانات التجريبية وابدأ' : 'امسح كل البيانات'}</Btn>}
      {s && <Btn kind="red" className="w-full" onClick={async () => { if (!sure) return setSure(true); await leaveHome() }}><LogOut size={18} />{sure ? 'اضغط مرة أخرى للخروج' : 'خروج من هذا الجهاز'}</Btn>}</div>
  </div>
}
