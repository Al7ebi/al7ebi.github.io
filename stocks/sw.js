// الشبكة أولاً حتى يوصل كل تحديث، والنسخة المحفوظة بدون نت. يلمس ذاكرته فقط (stk-).
const C='stk-3',FILES=["./", "/nav.js", '/lock.js', "news.json", "manifest.webmanifest", "icon-192.png", "/assets/hub/ibm-plex-sans-arabic-arabic-400-normal.woff2", "/assets/hub/ibm-plex-sans-arabic-latin-400-normal.woff2", "/assets/hub/ibm-plex-sans-arabic-arabic-500-normal.woff2", "/assets/hub/ibm-plex-sans-arabic-latin-500-normal.woff2", "/assets/hub/ibm-plex-sans-arabic-arabic-600-normal.woff2", "/assets/hub/ibm-plex-sans-arabic-latin-600-normal.woff2", "/assets/hub/ibm-plex-sans-arabic-arabic-700-normal.woff2", "/assets/hub/ibm-plex-sans-arabic-latin-700-normal.woff2"];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(FILES.map(u=>c.add(new Request(u,{cache:'reload'}))))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('stk-')).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 // الخطوط: المحفوظ أولاً
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.open(C).then(async c=>{const m=await c.match(r);if(m)return m;const a=await fetch(r);if(a.ok)e.waitUntil(c.put(r,a.clone()));return a}));return}
 if(u.origin!==location.origin)return;
 e.respondWith(fetch(r.mode==='navigate'?r:new Request(r,{cache:'no-cache'})).then(a=>{if(a.ok&&a.status===200){const k=a.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,k)))}return a}).catch(()=>caches.open(C).then(c=>c.match(r,{ignoreSearch:true})).then(a=>a||Response.error())))});
