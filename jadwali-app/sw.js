// الشبكة أولاً حتى يوصل كل تحديث، والنسخة المحفوظة بدون نت. يلمس ذاكرته فقط (jdwl-).
const C='jdwl-1',FILES=["./", '/nav.js', "manifest.webmanifest", "icon-192.png", "sound/charon-start.mp3", "sound/charon-end.mp3", "sound/charon-break.mp3", "sound/sulafat-start.mp3", "sound/sulafat-end.mp3", "sound/sulafat-break.mp3", "sound/orus-start.mp3", "sound/orus-end.mp3", "sound/orus-break.mp3"];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(FILES.map(u=>c.add(new Request(u,{cache:'reload'}))))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('jdwl-')).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 // الأصوات: المحفوظ أولاً، بدون طلب جزئي (Range) حتى تعمل بدون نت
 if(r.url.endsWith('.mp3')){e.respondWith(caches.open(C).then(async c=>{const m=await c.match(r.url);if(m)return m;const a=await fetch(r.url);if(a.status===200)c.put(r.url,a.clone());return a}));return}
 e.respondWith(fetch(r.mode==='navigate'?r:new Request(r,{cache:'no-cache'})).then(a=>{if(a.ok&&a.status===200){const k=a.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,k)))}return a}).catch(()=>caches.open(C).then(c=>c.match(r,{ignoreSearch:true})).then(a=>a||Response.error())))});
