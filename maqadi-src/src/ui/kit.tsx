import { useEffect, useRef, useState, type ReactNode } from 'react'
import { X, ShoppingBasket, CalendarDays, CalendarRange, Pill, Croissant, Carrot, Beef, SprayCan, Gift, Milk, Snowflake, Wheat, Package, Soup, CupSoda, Cookie, Baby, Bath, Scroll, Tag, type LucideIcon } from 'lucide-react'
import { setUI } from '../app/ui-state'

export const LIST_ICONS: Record<string, LucideIcon> = { basket: ShoppingBasket, week: CalendarDays, month: CalendarRange, pharma: Pill, bakery: Croissant, produce: Carrot, meat: Beef, clean: SprayCan, guests: Gift, milk: Milk, baby: Baby, tag: Tag }
export const AISLE_ICONS: Record<string, LucideIcon> = { produce: Carrot, bakery: Croissant, dairy: Milk, meat: Beef, frozen: Snowflake, pantry: Wheat, canned: Package, spice: Soup, drinks: CupSoda, snacks: Cookie, baby: Baby, care: Bath, clean: SprayCan, house: Scroll, pharma: Pill, other: Tag }

export const sar = (n: number) => `${(Math.round(n * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: n >= 100 ? 0 : 2 })} ر.س`
export const num = (n: number) => String(+n.toFixed(2))
export const items = (n: number) => n === 0 ? 'لا أصناف' : n === 1 ? 'صنف واحد' : n === 2 ? 'صنفان' : n <= 10 ? `${n} أصناف` : `${n} صنفاً`
export function ago(t: number) {
  const m = Math.floor((Date.now() - t) / 6e4)
  if (m < 1) return 'الآن'; if (m < 60) return `قبل ${m} د`; if (m < 1440) return `قبل ${Math.floor(m / 60)} س`
  if (m < 2880) return 'أمس'; return new Date(t).toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long' })
}
export const input = 'w-full min-h-12 rounded-xl border border-line bg-bg px-3 text-ink placeholder:text-mute'

export function Btn({ kind = 'main', className = '', ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'main' | 'soft' | 'line' | 'red' }) {
  const k = { main: 'bg-green text-white', soft: 'bg-soft text-leaf', line: 'border border-line text-ink', red: 'text-red border border-line' }[kind]
  return <button type="button" {...p} className={`min-h-12 rounded-xl px-4 font-medium inline-flex items-center justify-center gap-2 active:opacity-80 ${k} ${className}`} />
}
export function IconBtn({ label, children, className = '', ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return <button type="button" aria-label={label} title={label} {...p} className={`size-11 shrink-0 rounded-xl inline-flex items-center justify-center ${className}`}>{children}</button>
}
export const Label = ({ t, children }: { t: string; children: ReactNode }) => <label className="block"><span className="mb-1 block text-sm text-mute">{t}</span>{children}</label>

export function Seg<T extends string>({ v, opts, on, label }: { v: T; opts: Record<T, string>; on: (v: T) => void; label: string }) {
  return <div role="radiogroup" aria-label={label} className="flex rounded-xl bg-soft p-1">
    {(Object.keys(opts) as T[]).map(o => <button key={o} type="button" role="radio" aria-checked={v === o} onClick={() => on(o)}
      className={`min-h-10 flex-auto whitespace-nowrap rounded-lg px-1 text-[15px] ${v === o ? 'bg-card font-bold text-ink shadow-sm' : 'text-leaf'}`}>{opts[o]}</button>)}
  </div>
}
export function Bar({ v, max, light }: { v: number; max: number; light?: boolean }) {
  const r = max ? v / max : 0
  return <div role="progressbar" aria-valuenow={Math.round(r * 100)} aria-valuemin={0} aria-valuemax={100} className={`h-2.5 overflow-hidden rounded-full ${light ? 'bg-white/20' : 'bg-soft'}`}>
    <div className={`h-full rounded-full transition-[width] duration-300 ${r > .85 && !light ? 'bg-orange' : light ? 'bg-white' : 'bg-green'}`} style={{ width: Math.min(100, r * 100) + '%' }} /></div>
}
export function SheetBox({ title, children, foot }: { title: string; children: ReactNode; foot?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null), close = () => setUI({ sheet: null })
  useEffect(() => {
    const was = document.activeElement as HTMLElement; ref.current?.focus()
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    addEventListener('keydown', f); document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', f); document.body.style.overflow = ''; was?.focus?.({ preventScroll: true }) }
  }, [])
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45" onClick={e => { if (e.target === e.currentTarget) close() }}>
    <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className="up flex max-h-[90dvh] w-full max-w-xl flex-col rounded-t-3xl bg-card outline-none">
      <div className="flex items-center justify-between py-2 pe-2 ps-5"><h2 className="text-xl">{title}</h2><IconBtn label="إغلاق" onClick={close}><X /></IconBtn></div>
      <div className="flex-1 space-y-4 overflow-y-auto px-5 pb-5">{children}</div>
      {foot && <div className="flex gap-2 border-t border-line px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">{foot}</div>}
    </div>
  </div>
}
/** سحب لليمين: تم الشراء. سحب لليسار: تأجيل، وسحبة أطول: حذف. */
export function Swipe({ onDone, onLater, onDelete, doneText = 'تم الشراء', laterText = 'تأجيل', children }: { onDone: () => void; onLater: () => void; onDelete: () => void; doneText?: string; laterText?: string; children: ReactNode }) {
  const [x, setX] = useState(0), s = useRef<{ x: number; y: number; go: boolean } | null>(null), moved = useRef(false)
  const act = x > 80 ? 'done' : x < -190 ? 'del' : x < -80 ? 'later' : ''
  const end = () => { if (s.current?.go) { if (act === 'done') onDone(); else if (act === 'later') onLater(); else if (act === 'del') onDelete() } s.current = null; setX(0) }
  return <div className="relative overflow-hidden">
    {x !== 0 && <div aria-hidden className={`absolute inset-0 flex items-center px-5 font-bold text-white ${x > 0 ? 'justify-end bg-green' : act === 'del' ? 'justify-start bg-[#b03f2a]' : 'justify-start bg-[#b45f1c]'}`} style={{ direction: 'rtl', flexDirection: 'row', justifyContent: x > 0 ? 'flex-end' : 'flex-start' }}>
      {/* المساحة المكشوفة في جهة بداية السحب */}
      <span style={{ position: 'absolute', [x > 0 ? 'left' : 'right']: 20 }}>{x > 0 ? doneText : act === 'del' ? 'حذف' : laterText}</span></div>}
    <div className="relative bg-card" style={{ transform: `translateX(${x}px)`, transition: s.current ? 'none' : 'transform .18s', touchAction: 'pan-y' }}
      onPointerDown={e => { if (e.button) return; s.current = { x: e.clientX, y: e.clientY, go: false }; moved.current = false }}
      onPointerMove={e => {
        const p = s.current; if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y
        if (!p.go) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { s.current = null; return } if (Math.abs(dx) < 12) return; p.go = true; moved.current = true; e.currentTarget.setPointerCapture(e.pointerId) }
        setX(Math.max(-280, Math.min(180, dx)))
      }}
      onPointerUp={end} onPointerCancel={() => { s.current = null; setX(0) }}
      onClickCapture={e => { if (moved.current) { e.stopPropagation(); e.preventDefault(); moved.current = false } }}>{children}</div>
  </div>
}
export function Stepper({ v, on, unit }: { v: number; on: (n: number) => void; unit?: string }) {
  const step = unit === 'كيلو' || unit === 'لتر' ? .5 : 1, b = 'size-12 text-2xl rounded-xl bg-soft text-leaf'
  return <div className="flex items-center gap-2"><button type="button" className={b} aria-label="زيادة" onClick={() => on(+(v + step).toFixed(2))}>+</button>
    <input aria-label="الكمية" inputMode="decimal" className={input + ' text-center'} value={v || ''} onChange={e => on(parseFloat(e.target.value.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))) || 0)} />
    <button type="button" className={b} aria-label="إنقاص" onClick={() => on(Math.max(step, +(v - step).toFixed(2)))}>−</button></div>
}
export const Empty = ({ t, sub, children }: { t: string; sub?: string; children?: ReactNode }) => <div className="px-6 py-12 text-center"><p className="text-lg font-bold">{t}</p>{sub && <p className="mt-1 text-mute">{sub}</p>}{children && <div className="mt-4 flex justify-center">{children}</div>}</div>
export const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) => <section className={`overflow-hidden rounded-2xl border border-line bg-card ${className}`}>{children}</section>
export const Head = ({ t, children }: { t: string; children?: ReactNode }) => <div className="mb-2 mt-6 flex min-h-8 items-center justify-between"><h2 className="text-lg">{t}</h2>{children}</div>
