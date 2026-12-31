// يعمل بدون نت. يلمس ذاكرته فقط (lammah-) لأن الموقع يستضيف تطبيقات أخرى.
// كل تحديث: ارفع رقم C. الملفات تنزل كلها من نفس النسخة، والتقدم محفوظ في localStorage فلا يتأثر.
const C = 'lammah-7', FILES = ['./', '/nav.js', 'style.css', 'app.js', 'boards.js', 'draw.js', 'geom.js', 'hints.js', 'kinds.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  ...['paint', 'dots', 'lines', 'nums', 'letters', 'mazes', 'memory', 'logic', 'cubes'].map(s => `data/${s}.json`), ...['readex-arabic-400', 'readex-latin-400', 'readex-arabic-600', 'readex-latin-600', 'reem-arabic-700', 'reem-latin-700'].map(f => `fonts/${f}.woff2`)];
const fill = async () => { const c = await caches.open(C); await Promise.all(FILES.map(async f => { if (!(await c.match(f))) await c.add(new Request(f, { cache: 'reload' })); })); };
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(fill()); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('lammah-') && k !== C) await caches.delete(k); await clients.claim(); })()));
self.addEventListener('message', e => { if (e.data === 'fill') e.waitUntil(fill().catch(() => { })); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => (await (await caches.open(C)).match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true })) || fetch(r))());
});
