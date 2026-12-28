/* الصفحة والتنسيق والبرمجة تُطلب من الشبكة أولاً فتصل تحديثاتها وحدها. عند تعديل data أو fonts أو icons غيّر رقم الإصدار */
const VERSION = "ah-v4", API = "ah-api";
const SHELL = ["./", "index.html", "manifest.json", "css/style.css", "js/content.js", "js/notify.js", "js/app.js", "js/quran-meta.js", "js/quran.js",
  "data/quran.json", "data/hadith.json",
  "fonts/scheherazade.woff2", "fonts/uthmanic-hafs.ttf", "fonts/amiri-bold.woff2", "fonts/cairo-500.woff2", "fonts/cairo-700.woff2",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png", "icons/badge.png"];
const HOSTS = ["api.alquran.cloud", "cdn.jsdelivr.net"];

self.addEventListener("install", e => e.waitUntil(
  caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));

/* نحذف نسخنا القديمة فقط: مواقع github.io الأخرى لنفس الحساب تشترك في نفس التخزين */
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("ah-v") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));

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
  } else if (HOSTS.includes(url.hostname)) {
    e.respondWith(caches.open(API).then(async c => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      const res = await fetch(e.request);
      if (res.ok) e.waitUntil(c.put(e.request, res.clone()));
      return res;
    }));
  }
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window" }).then(ws => ws.length ? ws[0].focus() : self.clients.openWindow("./")));
});
