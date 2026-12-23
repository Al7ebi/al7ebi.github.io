import { useSyncExternalStore } from 'react'
import type { Kind } from '../domain/types'
import { loadAll, saveDocs, saveMeta } from './db'

/** كل سجل يحمل وقت تعديل كل حقل، فيُدمج تعديل شخصين لنفس الصنف دون أن يضيع أحدهما. */
export interface Doc { key: string; k: Kind; id: string; v: Record<string, any>; t: Record<string, number>; dirty?: number }
export type Wire = Pick<Doc, 'k' | 'id' | 'v' | 't'>

const docs = new Map<string, Doc>()
export const meta: Record<string, any> = {}
const ver: Record<string, number> = {}, cache: Record<string, { n: number; a: any[] }> = {}
const subs = new Set<() => void>()
let changed = new Set<Doc>(), timer = 0, last = 0, rev = 0
export let onLocalChange = () => {}
export const setOnLocalChange = (f: () => void) => { onLocalChange = f }

const stamp = () => last = Math.max(Date.now() + (meta.offset || 0), last + 1)
const emit = () => subs.forEach(f => f())
const flush = () => { clearTimeout(timer); timer = 0; const a = [...changed]; changed = new Set(); if (a.length) saveDocs(a).catch(() => {}) }
const touch = (d: Doc) => { ver[d.k] = (ver[d.k] || 0) + 1; changed.add(d); if (!timer) timer = window.setTimeout(flush, 60) }
addEventListener('pagehide', flush)

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
export const setMeta = (k: string, v: any) => { meta[k] = v; ver.meta = (ver.meta || 0) + 1; saveMeta(k, v).catch(() => {}); emit() }

export function put(k: Kind, id: string, patch: Record<string, any>) {
  const key = k + '/' + id, d = docs.get(key) || { key, k, id, v: {}, t: {} }, ts = stamp()
  d.v = { ...d.v }; d.t = { ...d.t }
  for (const f in patch) { if (d.v[f] === patch[f]) continue; d.v[f] = patch[f]; d.t[f] = ts }
  d.dirty = ++rev; docs.set(key, d); touch(d); emit(); onLocalChange()
}
export const remove = (k: Kind, id: string, gone = true) => put(k, id, { del: gone })
export const get = <T = any>(k: Kind, id?: string): T | undefined => { const d = id ? docs.get(k + '/' + id) : undefined; return d && !d.v.del ? { id: d.id, ...d.v } as T : undefined }
export function all<T = any>(k: Kind): T[] {
  const n = ver[k] || 0
  if (cache[k]?.n !== n) { const a: any[] = []; for (const d of docs.values()) if (d.k === k && !d.v.del) a.push({ id: d.id, ...d.v }); cache[k] = { n, a } }
  return cache[k].a
}
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
export const useAll = <T = any>(k: Kind): T[] => useSyncExternalStore(sub, () => all<T>(k))
export const useMeta = () => { useSyncExternalStore(sub, () => ver.meta || 0); return meta }

export const pending = (max = 200) => [...docs.values()].filter(d => d.dirty).slice(0, max)
export const pendingCount = () => { let n = 0; for (const d of docs.values()) if (d.dirty) n++; return n }
export const settled = (sent: { key: string; dirty: number }[]) => { for (const s of sent) { const d = docs.get(s.key); if (d && d.dirty === s.dirty) { d.dirty = 0; changed.add(d) } } flush() }

export function mergeInto(d: Pick<Doc, 'v' | 't'>, w: Pick<Doc, 'v' | 't'>) {
  let ch = false
  for (const f in w.t) if (!(d.t[f] > w.t[f])) { if (d.t[f] !== w.t[f] || JSON.stringify(d.v[f]) !== JSON.stringify(w.v[f])) ch = true; d.t[f] = w.t[f]; if (f in w.v) d.v[f] = w.v[f]; else delete d.v[f] }
  return ch
}
export function applyRemote(ws: Wire[]): Wire[] {
  const fresh: Wire[] = []
  for (const w of ws) {
    const key = w.k + '/' + w.id, had = docs.get(key), d: Doc = had ? { ...had, v: { ...had.v }, t: { ...had.t } } : { key, k: w.k, id: w.id, v: {}, t: {} }
    if (!mergeInto(d, w) && had) continue
    docs.set(key, d); touch(d); if (!had) fresh.push(w)
  }
  emit(); return fresh
}
export function resetTo(rows: [Kind, string, Record<string, any>][], dirty = true) {
  docs.clear(); changed = new Set(); const ts = stamp()
  for (const [k, id, v] of rows) { const key = k + '/' + id; docs.set(key, { key, k, id, v, t: Object.fromEntries(Object.keys(v).map(f => [f, ts])), dirty: dirty ? ++rev : 0 }) }
  for (const k of ['list', 'item', 'prod', 'stock', 'trip', 'budget', 'store', 'member', 'photo', 'act']) ver[k] = (ver[k] || 0) + 1
  saveDocs([...docs.values()], true).catch(() => {}); emit(); onLocalChange()
}
export const dump = () => [...docs.values()].map(({ k, id, v }) => [k, id, v])
export async function boot() {
  const s = await loadAll().catch(() => ({ docs: [], meta: {} }))
  Object.assign(meta, s.meta); for (const d of s.docs) { docs.set(d.key, d); rev = Math.max(rev, d.dirty || 0) }
  return s.docs.length > 0
}
