import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { setUI } from '../ui-state'

export const num = (n: number) => String(+n.toFixed(2))
export const count = (n: number) => n === 1 ? 'طلب واحد' : n === 2 ? 'طلبان' : n <= 10 ? `${n} طلبات` : `${n} طلباً`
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
export const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) => <section className={`overflow-hidden rounded-2xl border border-line bg-card ${className}`}>{children}</section>
export const Head = ({ t, children }: { t: string; children?: ReactNode }) => <div className="mb-2 mt-6 flex min-h-8 items-center justify-between"><h2 className="text-lg">{t}</h2>{children}</div>
