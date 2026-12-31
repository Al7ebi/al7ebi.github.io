// يعمل بدون نت. يلمس ذاكرته فقط (alwan-) لأن الموقع نفسه يستضيف تطبيقات أخرى.
const C = 'alwan-7', FILES = ['./', '/nav.js', 'style.css', 'app.js', 'art.js', 'levels.js', 'myimg.js', 'manifest.webmanifest', 'icon-192.png', ...['500', '700', '800'].flatMap(w => [`fonts/arabic-${w}.woff2`, `fonts/latin-${w}.woff2`])];
const fill = async () => { const c = await caches.open(C); await Promise.all(FILES.map(async f => { if (!(await c.match(f))) await c.add(new Request(f, { cache: 'reload' })); })); };
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(fill()); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('alwan-') && k !== C) await caches.delete(k); await clients.claim(); })()));
self.addEventListener('message', e => { if (e.data === 'fill') e.waitUntil(fill().catch(() => { })); }); // تطبيق آخر على النطاق قد يحذف الذاكرة
// الملفات من نفس النسخة دائماً حتى لا تختلط نسختان؛ التحديث برفع رقم C
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => (await (await caches.open(C)).match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true })) || fetch(r))());
});
