import { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BellRing, History, House, Users } from 'lucide-react'
import './index.css'
import { boot, meta, setMeta, uid, useMeta } from './data/store'
import { session, setOnNew, startSync } from './data/sync'
import { handleBack, setUI, useUI, type Tab } from './ui-state'
import { enableNotify, notify, refreshNotify, unlockAudio } from './device'
import { me } from './actions'
import { AddScreen, Home } from './ui/Home'
import { Past } from './ui/Past'
import { Family, Gate, Sheets } from './ui/Family'

const TABS: [Tab, string, typeof House][] = [['home', 'الرئيسية', House], ['past', 'الطلبات السابقة', History], ['family', 'العائلة', Users]]
const invited = () => (location.hash.match(/^#join-([0-9A-F]{12})$/i)?.[1] || '').toUpperCase()
function App() {
  const u = useUI(), m = useMeta()
  useEffect(() => { const r = document.documentElement; if (m.theme && m.theme !== 'auto') r.dataset.theme = m.theme; else delete r.dataset.theme }, [m.theme])
  useEffect(() => { scrollTo(0, 0) }, [u.tab])
  const toastBox = <div aria-live="polite" className={`pointer-events-none fixed inset-x-0 z-[60] flex justify-center px-4 ${u.sheet || u.adding ? 'top-20' : 'bottom-[calc(9rem+env(safe-area-inset-bottom))]'}`}>{u.toast && <div key={u.toast.n} className="up pointer-events-auto flex min-h-12 items-center gap-2 rounded-xl bg-[#1d2b24] px-4 text-white shadow-lg">{u.toast.text}{u.toast.undo && <button type="button" className="min-h-11 px-2 font-bold text-[#f3b583]" onClick={() => { u.toast!.undo!(); setUI({ toast: null }) }}>تراجع</button>}</div>}</div>
  if (!session()) return <><Gate code={invited()} />{toastBox}</>
  return <>
    <main className="mx-auto min-h-dvh max-w-xl px-4 pb-[calc(10rem+env(safe-area-inset-bottom))]">
      {u.tab === 'home' && <><Home />{!m.notify && <button type="button" onClick={() => enableNotify(me().id)} className="mt-6 flex min-h-14 w-full items-center gap-3 rounded-2xl bg-peach px-4 py-2 text-start font-medium text-rust"><BellRing size={22} className="shrink-0" />فعّل الإشعارات ليصلك صوت عند أي طلب جديد</button>}</>}
      {u.tab === 'past' && <Past />}{u.tab === 'family' && <Family />}
    </main>
    <nav aria-label="التبويبات" className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card pb-[env(safe-area-inset-bottom)]"><div className="mx-auto flex max-w-xl">{TABS.map(([k, t, I]) => <button key={k} type="button" aria-current={u.tab === k ? 'page' : undefined} onClick={() => setUI({ tab: k })} className={`flex h-16 flex-1 flex-col items-center justify-center gap-0.5 text-[14px] ${u.tab === k ? 'font-bold text-leaf' : 'text-mute'}`}><I size={24} strokeWidth={u.tab === k ? 2.4 : 1.8} />{t}</button>)}</div></nav>
    {u.adding && <AddScreen group={u.adding.group} />}{u.sheet && <Sheets s={u.sheet} />}{toastBox}
  </>
}
boot().then(() => {
  if (!meta.me) setMeta('me', { id: uid(), name: '', color: ['#2f7a57', '#7a5c2f', '#2f5f7a', '#7a2f5a'][Math.floor(Math.random() * 4)] })
  setOnNew(ds => { for (const d of ds) if (d.k === 'act' && d.v.by !== me().id) notify(d.v.text) })
  startSync(); handleBack(); unlockAudio(); addEventListener('hashchange', () => { if (invited()) location.reload() })
  createRoot(document.getElementById('root')!).render(<App />)
  if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active?.postMessage('fill'))
    .then(() => refreshNotify(me().id)).catch(() => {})
  let seen = Date.now()
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - seen > 36e5) { seen = Date.now(); refreshNotify(me().id) } })
  try { navigator.storage?.persist?.() } catch { }
})
