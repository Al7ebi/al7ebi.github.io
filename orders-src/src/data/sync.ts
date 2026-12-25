import type { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js'
import { applyRemote, meta, pending, pendingCount, resetTo, setMeta, setOnLocalChange, settled, type Wire } from './store'
import type { Role } from '../domain/types'

/** مزامنة منزل واحد برمز الدعوة: رفع المعلّق، ثم سحب الجديد، ونبضة فورية لبقية الأجهزة. */
export interface Session { key: string; role: Role; since: number; topic: string; keys?: Record<Role, string> | null; at?: number }
type Status = 'off' | 'ok' | 'busy' | 'offline' | 'badcode'

const conf = () => (window as any).MAQADI_SYNC || {}
export const configured = () => !!(conf().url && conf().key)
export const session = () => meta.session as Session | undefined
let client: SupabaseClient | undefined, chan: RealtimeChannel | undefined, running = false, again = false, wait = 0
let onNew: (d: Wire[]) => void = () => {}
export const setOnNew = (f: typeof onNew) => { onNew = f }
const status = (s: Status) => { if (meta.status !== s) setMeta('status', s) }

async function sb() {
  if (!client) { const { createClient } = await import('@supabase/supabase-js'); client = createClient(conf().url, conf().key, { auth: { persistSession: false } }) }
  return client
}
async function rpc(fn: string, args: object) {
  const { data, error } = await (await sb()).rpc(fn, args)
  if (error) throw new Error(error.message)
  return data
}
async function listen(topic: string) {
  if (chan) return
  chan = (await sb()).channel('orders-' + topic, { config: { broadcast: { self: false } } })
  chan.on('broadcast', { event: 'ping' }, () => syncNow()).subscribe()
}

export async function syncNow(): Promise<void> {
  if (!session() || !configured()) return
  if (running) { again = true; return }
  running = true; status('busy')
  try {
    let more = true
    while (more) {
      const s = session()!, out = pending(), sent = out.map(d => ({ key: d.key, dirty: d.dirty! })), first = !s.since
      const r = await rpc('maqadi_sync', { p_key: s.key, p_since: s.since, p_docs: out.map(({ k, id, v, t }) => ({ k, id, v, t })) })
      if (session()?.key !== s.key) return
      meta.offset = Math.abs(r.now - Date.now()) > 2000 ? r.now - Date.now() : 0
      const fresh = applyRemote(r.docs); settled(sent)
      setMeta('session', { key: s.key, role: r.role, since: r.since, topic: r.topic, keys: r.keys, at: Date.now() })
      if (!first) onNew(fresh)
      if (out.length) chan?.send({ type: 'broadcast', event: 'ping', payload: {} })
      listen(r.topic).catch(() => {})
      more = r.more || pendingCount() > 0
    }
    status('ok')
  } catch (e) { status(String(e).includes('bad_code') ? 'badcode' : 'offline') }
  finally { running = false; if (again) { again = false; syncNow() } }
}

/** يسجّل هذا الجوال للإشعارات. تُعاد عند كل فتح لأن المتصفح قد يغيّر العنوان. */
/** يرسل إشعار تجربة لهذا الجوال وحده، ويجدد التسجيل إن تبيّن أنه منتهٍ. */
export async function testPush(member: string) {
  const ask = (p_send: boolean) => rpc('orders_push_check', { p_key: session()!.key, p_endpoint: meta.pushEnd, p_send })
  if (!await subscribePush(member) || !await ask(true)) return false
  await new Promise(r => setTimeout(r, 6000))
  return await ask(false) ? true : await subscribePush(member) && ask(true)
}
export async function subscribePush(member: string): Promise<boolean> {
  const s = session(); if (!s || !('serviceWorker' in navigator)) return false
  const reg = await navigator.serviceWorker.ready; if (!reg.pushManager) return false
  const base = { p_key: s.key, p_member: member, p_on: true }
  let sub = await reg.pushManager.getSubscription()
  if (!sub) {
    const pub: string = await rpc('maqadi_push', { ...base, p_endpoint: null, p_p256dh: null, p_auth: null })
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(atob(pub.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)) })
  }
  else if (!await rpc('orders_push_check', { p_key: s.key, p_endpoint: sub.endpoint, p_send: false })) {
    // الخادم لا يعرف هذا العنوان، وغالباً رفضته خدمة الإشعارات: نطلب عنواناً جديداً
    await sub.unsubscribe(); meta.pushEnd = undefined; return subscribePush(member)
  }
  const k = sub.toJSON().keys!
  await rpc('maqadi_push', { ...base, p_endpoint: sub.endpoint, p_p256dh: k.p256dh, p_auth: k.auth }); setMeta('pushEnd', sub.endpoint); return true
}
export async function unsubscribePush() {
  const s = session(), sub = await (await navigator.serviceWorker?.getRegistration())?.pushManager?.getSubscription()
  if (s && sub) { await rpc('maqadi_push', { p_key: s.key, p_member: '', p_endpoint: sub.endpoint, p_p256dh: '', p_auth: '', p_on: false }).catch(() => {}); await sub.unsubscribe().catch(() => {}) }
}
/** الانضمام يستبدل بيانات هذا الجهاز ببيانات العائلة بعد التأكد من صحة الرمز. */
export async function joinHome(code: string) {
  const key = code.toUpperCase().replace(/[^0-9A-F]/g, '')
  if (key.length !== 12) throw new Error('bad_code')
  const r = await rpc('maqadi_sync', { p_key: key, p_since: 0, p_docs: [] })
  // رمز تطبيق المقاضي الأول لا يفتح هذا التطبيق
  if (r.docs.some((d: Wire) => !['group', 'item', 'trip', 'member', 'act'].includes(d.k))) throw new Error('other_app')
  stop(); resetTo([], false)
  setMeta('session', { key, role: r.role, since: 0, topic: r.topic }); await syncNow()
}
const stop = () => { chan?.unsubscribe(); chan = undefined; setMeta('session', undefined); status('off') }
export async function leaveHome() { await syncNow(); await unsubscribePush().catch(() => {}); stop(); resetTo([], false); setMeta('notify', false) }
export async function rotate(role: Role) {
  const s = session()!, c = await rpc('maqadi_rotate', { p_key: s.key, p_role: role })
  setMeta('session', { ...s, key: role === 'admin' ? c : s.key }); await syncNow()
}

export function startSync() {
  setOnLocalChange(() => { clearTimeout(wait); wait = window.setTimeout(syncNow, 250) })
  addEventListener('online', () => syncNow())
  document.addEventListener('visibilitychange', () => { if (!document.hidden) syncNow() })
  navigator.serviceWorker?.addEventListener('message', e => { if (e.data === 'sync') syncNow() })
  setInterval(() => { if (!document.hidden) syncNow() }, 20000) // احتياط إن انقطعت القناة الفورية
  syncNow()
}
