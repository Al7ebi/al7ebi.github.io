// يرسل إشعار Web Push لكل جوالات المنزل ما عدا صاحب الحدث. تستدعيه قاعدة البيانات فقط (x-hook).
import webpush from 'npm:web-push@3.6.7'
import { createClient } from 'npm:@supabase/supabase-js@2'

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })

Deno.serve(async req => {
  const { data: c } = await db.from('push_conf').select('*').eq('id', 1).single()
  if (!c || req.headers.get('x-hook') !== c.hook) return new Response('no', { status: 401 })
  if (!c.priv) {
    const k = webpush.generateVAPIDKeys()
    await db.from('push_conf').update({ pub: k.publicKey, priv: k.privateKey }).eq('id', 1).is('priv', null)
    return Response.json({ ready: true })
  }
  const { home, by = '', text = '', tag = 'maqadi' } = await req.json()
  if (!home) return Response.json({ ready: true })
  webpush.setVapidDetails('https://al7ebi.github.io/maqadi/', c.pub, c.priv)
  const { data: subs } = await db.from('push_subs').select('*').eq('home', home).neq('member', by)
  const sent = await Promise.all((subs || []).map(async s => {
    try {
      const r = await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ text, tag }), { TTL: 86400, urgency: 'high', timeout: 10000 })
      return r.statusCode
    } catch (e) {
      const code = (e as any).statusCode
      if (code === 404 || code === 410) await db.from('push_subs').delete().eq('endpoint', s.endpoint) // جوال أزال التطبيق
      else console.error('push', code, (e as any).body || String(e))
      return code || 0
    }
  }))
  return Response.json({ sent })
})
