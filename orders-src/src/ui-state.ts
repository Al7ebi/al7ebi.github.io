import { useSyncExternalStore } from 'react'
export type Tab = 'home' | 'past' | 'family'
export interface UI { tab: Tab; adding: false | { group: string | null }; sheet: null | 'name' | 'rotate' | 'join' | 'tone'; toast: { text: string; undo?: () => void; n: number } | null }
let s: UI = { tab: 'home', adding: false, sheet: null, toast: null }
const subs = new Set<() => void>()
export const setUI = (p: Partial<UI>) => { s = { ...s, ...(p.sheet || p.adding ? { toast: null } : {}), ...p }; subs.forEach(f => f()) }
export const useUI = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => s)
let n = 0, timer = 0
export function toast(text: string, undo?: () => void) {
  const id = ++n; setUI({ toast: { text, undo, n: id } }); clearTimeout(timer)
  timer = window.setTimeout(() => { if (s.toast?.n === id) setUI({ toast: null }) }, undo ? 5000 : 2800)
}
/** زر الرجوع في أندرويد يغلق الشاشة العليا بدل الخروج. */
export function handleBack() {
  try { history.pushState({ m: 1 }, '') } catch { return }
  addEventListener('popstate', () => {
    if (s.sheet) setUI({ sheet: null }); else if (s.adding) setUI({ adding: false }); else if (s.tab !== 'home') setUI({ tab: 'home' }); else { history.back(); return }
    history.pushState({ m: 1 }, '')
  })
}
/** المقاضي المفتوحة في الرئيسية، واحدة في كل مرة. null: كلها مغلقة. */
let opened: string | null = null
export const setOpen = (id: string | null) => { opened = id; subs.forEach(f => f()) }
export const useOpen = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => opened)
