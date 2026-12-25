// يعمل بدون نت. يلمس ذاكرته فقط (orders-) لأن الموقع نفسه يستضيف تطبيقات أخرى.
const C = 'orders-38cac472', FILES = ["./","manifest.webmanifest","basket-192.png","badge-96.png","config.js","assets/dist-CxbayDaX.js","assets/index-BN-AWV6Z.js","assets/index-Bz0hT8AR.css","assets/tajawal-arabic-400-normal-CyCXRvzh.woff2","assets/tajawal-arabic-500-normal-BZ8ojJNu.woff2","assets/tajawal-arabic-700-normal-D2-eand5.woff2","assets/tajawal-latin-400-normal-BVNSOH3d.woff2","assets/tajawal-latin-500-normal-CoYeBiSI.woff2","assets/tajawal-latin-700-normal-BypgxfGb.woff2"];
const fill = async () => { const c = await caches.open(C); await Promise.all(FILES.map(async f => { if (!(await c.match(f))) await c.add(new Request(f, { cache: 'reload' })) })) };
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(fill()) });
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('orders-') && k !== C) await caches.delete(k);
  await clients.claim();
})()));
// تطبيق آخر على نفس النطاق قد يحذف الذاكرة، فنعيد تعبئتها عند كل فتح.
self.addEventListener('message', e => { if (e.data === 'fill') e.waitUntil(fill().catch(() => {})) });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const fresh = r.mode === 'navigate' || /\/(config\.js|manifest\.webmanifest)$/.test(u.pathname);
  const key = r.mode === 'navigate' ? './' : r;
  const saved = async () => (await (await caches.open(C)).match(key, { ignoreSearch: true }));
  const net = async () => { const a = await fetch(r); if (a.ok) { const k = a.clone(); e.waitUntil(caches.open(C).then(c => c.put(key, k))) } return a };
  e.respondWith((async () => {
    if (!fresh) return (await saved()) || net();
    const slow = new Promise(ok => setTimeout(async () => { const s = await saved(); if (s) ok(s) }, 2500)); // شبكة المتجر الضعيفة
    return Promise.race([net().catch(async () => (await saved()) || Response.error()), slow]);
  })());
});
// إشعار من الخادم: يصل والتطبيق مغلق، بصوت إشعارات الجوال.
self.addEventListener('push', e => e.waitUntil((async () => {
  let d = {}; try { d = e.data.json() } catch { }
  const wins = await clients.matchAll({ type: 'window' }), open = wins.some(w => w.visibilityState === 'visible');
  wins.forEach(w => w.postMessage('sync'));
  if (open && !/iPhone|iPad|Macintosh/.test(navigator.userAgent)) return; // التطبيق أمامه وسينبهه بنفسه؛ آيفون يشترط إظهار الإشعار دائماً
  const tag = d.tag || 'orders', old = tag.startsWith('act-') ? await self.registration.getNotifications({ tag }) : [];
  const lines = [...(old[0] ? old[0].body.split('\n') : []), d.text || 'تحديث جديد في الطلبات'].slice(-5);
  await self.registration.showNotification('طلبات البيت', { body: lines.join('\n'), tag, renotify: true, silent: false, vibrate: [120, 60, 120], icon: 'basket-192.png', badge: 'badge-96.png', dir: 'rtl', lang: 'ar' });
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window' }).then(w => w[0] ? w[0].focus() : clients.openWindow('./'))) });
