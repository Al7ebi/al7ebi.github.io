import { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { House, ListChecks, Refrigerator, Users, Wallet } from 'lucide-react'
import './index.css'
import { boot, meta, put, resetTo, setMeta, uid, useAll, useMeta } from './data/store'
import { configured, session, setOnNew, startSync, subscribePush } from './data/sync'
import { demoSeed } from './domain/seed'
import type { List } from './domain/types'
import { handleBack, setUI, useUI, type Tab } from './app/ui-state'
import { notify, unlockAudio } from './app/device'
import { lists, me } from './app/actions'
import { Home } from './ui/Home'
import { Lists } from './ui/Lists'
import { Stock } from './ui/Stock'
import { BudgetTab } from './ui/Budget'
import { Family } from './ui/Family'
import { Shop } from './ui/Shop'
import { Sheets } from './ui/Sheets'
import { Gate } from './ui/Gate'
import { AddBar } from './ui/AddBar'

const TABS: [Tab, string, typeof House][] = [['home', 'الرئيسية', House], ['lists', 'القوائم', ListChecks], ['stock', 'المخزون', Refrigerator], ['budget', 'الميزانية', Wallet], ['family', 'العائلة', Users]]
function App() {
  const u = useUI(), m = useMeta(), ls = lists(useAll<List>('list'))
  useEffect(() => { const r = document.documentElement, t = m.theme; if (t && t !== 'auto') r.dataset.theme = t; else if (t === 'auto') delete r.dataset.theme }, [m.theme])
  useEffect(() => { scrollTo(0, 0) }, [u.tab, u.list])
  const target = u.tab === 'lists' ? u.list : u.tab === 'home' ? (ls.find(l => l.id === 'today') || ls[0])?.id : null
  const toastBox = <div aria-live="polite" className={`pointer-events-none fixed inset-x-0 z-[60] flex justify-center px-4 ${u.sheet || u.shop ? 'top-20' : 'bottom-[calc(9rem+env(safe-area-inset-bottom))]'}`}>{u.toast && <div key={u.toast.n} className="up pointer-events-auto flex min-h-12 items-center gap-2 rounded-xl bg-[#1d2b24] px-4 text-white shadow-lg">{u.toast.text}{u.toast.undo && <button type="button" className="min-h-11 px-2 font-bold text-[#f3b583]" onClick={() => { u.toast!.undo!(); setUI({ toast: null }) }}>تراجع</button>}</div>}</div>
  if (configured() && !session()) return <><Gate code={invited()} />{toastBox}</>
  return <>
    <main className="mx-auto min-h-dvh max-w-xl px-4 pb-[calc(10rem+env(safe-area-inset-bottom))]">
      {u.tab === 'home' && <Home />}{u.tab === 'lists' && <Lists open={u.list} />}{u.tab === 'stock' && <Stock />}{u.tab === 'budget' && <BudgetTab />}{u.tab === 'family' && <Family />}
      {m.demo && u.tab === 'home' && <p className="mt-8 text-center text-[13px] text-mute">البيانات المعروضة تجريبية. امسحها من تبويب العائلة.</p>}
    </main>
    {target && !u.shop && <AddBar key={target} list={target} name={ls.find(l => l.id === target)?.name} />}
    <nav aria-label="التبويبات" className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card pb-[env(safe-area-inset-bottom)]"><div className="mx-auto flex max-w-xl">{TABS.map(([k, t, I]) => <button key={k} type="button" aria-current={u.tab === k ? 'page' : undefined} onClick={() => setUI({ tab: k, list: null })} className={`flex h-16 flex-1 flex-col items-center justify-center gap-0.5 text-[13px] ${u.tab === k ? 'font-bold text-leaf' : 'text-mute'}`}><I size={23} strokeWidth={u.tab === k ? 2.4 : 1.8} />{t}</button>)}</div></nav>
    {u.shop && <Shop id={u.shop} />}
    {u.sheet && <Sheets s={u.sheet} />}
    {toastBox}
  </>
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); (window as any).__install = e; dispatchEvent(new Event('installable')) })
const invited = () => (location.hash.match(/^#join-([0-9A-F]{12})$/i)?.[1] || '').toUpperCase()

boot().then(had => {
  if (!meta.me) setMeta('me', { id: uid(), name: 'أنا', color: ['#2f7a57', '#7a5c2f', '#2f5f7a', '#7a2f5a'][Math.floor(Math.random() * 4)] })
  if (!had && !configured()) { resetTo(demoSeed(me().id)); setMeta('demo', true); put('member', me().id, { name: me().name, color: me().color, role: 'admin' }) }
  setOnNew(ds => { for (const d of ds) if (d.k === 'act' && d.v.by !== me().id) notify(d.v.text) })
  startSync(); handleBack(); unlockAudio()
  addEventListener('hashchange', () => { if (invited()) location.reload() })
  createRoot(document.getElementById('root')!).render(<App />)
  if ('serviceWorker' in navigator && import.meta.env.PROD && document.querySelector('link[rel=manifest]')) navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active?.postMessage('fill'))
    .then(() => { if (meta.notify && Notification.permission === 'granted') return subscribePush(me().id) }).catch(() => {})
  try { navigator.storage?.persist?.() } catch { }
})
