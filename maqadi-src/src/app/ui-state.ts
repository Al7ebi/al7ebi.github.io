import { useSyncExternalStore } from 'react'
export type Tab = 'home' | 'lists' | 'stock' | 'budget' | 'family'
export type Sheet = { t: 'item'; id: string } | { t: 'paste'; list: string; text?: string } | { t: 'list'; id?: string } | { t: 'aisles'; list: string } | { t: 'share'; list: string }
  | { t: 'staples'; list: string } | { t: 'finish'; list: string } | { t: 'stock'; id?: string } | { t: 'budget' } | { t: 'trip'; id: string } | { t: 'member'; id: string } | { t: 'remind' } | { t: 'join'; code?: string } | { t: 'wipe' } | { t: 'price'; name: string } | { t: 'rotate'; role: 'admin' | 'member' | 'adder' } | null
export interface UI { tab: Tab; list: string | null; shop: string | null; sheet: Sheet; toast: { text: string; undo?: () => void; n: number } | null }
let s: UI = { tab: 'home', list: null, shop: null, sheet: null, toast: null }
const subs = new Set<() => void>()
export const ui = () => s
export const setUI = (p: Partial<UI>) => { s = { ...s, ...(p.sheet || p.shop ? { toast: null } : {}), ...p }; subs.forEach(f => f()) }
export const useUI = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => s)
let n = 0, timer = 0
export function toast(text: string, undo?: () => void) {
  const id = ++n; setUI({ toast: { text, undo, n: id } }); clearTimeout(timer)
  timer = window.setTimeout(() => { if (s.toast?.n === id) setUI({ toast: null }) }, undo ? 5000 : 2800)
}
/** زر الرجوع في أندرويد يغلق الطبقة العليا بدل الخروج من التطبيق. */
export function handleBack() {
  try { history.pushState({ m: 1 }, '') } catch { return }
  addEventListener('popstate', () => {
    if (s.sheet) setUI({ sheet: null }); else if (s.shop) setUI({ shop: null }); else if (s.list) setUI({ list: null })
    else if (s.tab !== 'home') setUI({ tab: 'home' }); else { history.back(); return }
    history.pushState({ m: 1 }, '')
  })
}
