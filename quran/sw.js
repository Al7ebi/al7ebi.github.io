/* الصفحة والتنسيق والبرمجة تُطلب من الشبكة أولاً فتصل تحديثاتها وحدها. عند تعديل data أو fonts أو icons غيّر رقم الإصدار */
const VERSION = "quran-v1";
const SHELL = ["./", '/nav.js', "index.html", "manifest.json", "css/style.css", "js/app.js", "js/quran-meta.js", "js/quran.js", "data/quran.json",
  "fonts/uthmanic-hafs.ttf", "fonts/amiri-bold.woff2", "fonts/cairo-500.woff2", "fonts/cairo-700.woff2",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png"];

self.addEventListener("install", e => e.waitUntil(
  caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));

/* نحذف نسخنا القديمة فقط: مواقع github.io الأخرى لنفس الحساب تشترك في نفس التخزين */
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("quran-v") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (url.origin === location.origin) {
    const fixed = /\/(data|fonts|icons)\//.test(url.pathname);
    e.respondWith(caches.open(VERSION).then(async c => {
      const saved = await c.match(e.request, { ignoreSearch: true });
      if (saved && fixed) return saved;
      const live = fetch(url.href, { cache: "no-cache" }).then(res => {
        if (res.ok) e.waitUntil(c.put(e.request, res.clone()));
        return res;
      });
      if (!saved) return live;
      /* شبكة بطيئة أو مقطوعة: نعرض النسخة المحفوظة */
      return Promise.race([live.then(r => r.ok ? r : saved), new Promise(ok => setTimeout(ok, 2500, saved))]).catch(() => saved);
    }));
  }
});
