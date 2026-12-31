// الشبكة أولاً حتى يوصل كل تحديث، والنسخة المحفوظة بدون نت. يلمس ذاكرته فقط (mwd-).
const C='mwd-2',FILES=['./', '/nav.js','manifest.webmanifest','icon-192.png','fonts/ramli-t.woff2','fonts/ramli-t-700.woff2','fonts/ramli-b.woff2','fonts/ramli-b-600.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(FILES.map(u=>c.add(new Request(u,{cache:'reload'}))))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('mwd-')).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 // الخطوط: المحفوظ أولاً
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.open(C).then(async c=>{const m=await c.match(r);if(m)return m;const a=await fetch(r);if(a.ok)e.waitUntil(c.put(r,a.clone()));return a}));return}
 if(u.origin!==location.origin)return;
 e.respondWith(fetch(r.mode==='navigate'?r:new Request(r,{cache:'no-cache'})).then(a=>{if(a.ok&&a.status===200){const k=a.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,k)))}return a}).catch(()=>caches.open(C).then(c=>c.match(r,{ignoreSearch:true})).then(a=>a||Response.error())))});
