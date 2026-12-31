/* يحفظ المكتبة للعمل بلا إنترنت، ويجلب الجديد عند الاتصال. تقدّم الزائر محفوظ في المتصفح ولا يُمس. */
const V='ahlib-0b0d86facb',FILES=["./", "/nav.js", "adhan.js", "app.js", "data.js", "fonts/amiri-700.woff2", "fonts/amiri.woff2", "fonts/hafs.ttf", "fonts/plex-400.woff2", "fonts/plex-600.woff2", "fonts/ruqaa.woff2", "icon-180.png", "icon-192.png", "icon-512.png", "icon-mask.png", "index.html", "lines.json", "manifest.json", "quran.json", "qvp.js", "qvp.wasm"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ahlib-')&&x!==V&&x!=='ahlib-mushaf-1').map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const old=()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):undefined));
  if(u.pathname.includes('/mushaf/')){e.respondWith(caches.open('ahlib-mushaf-1').then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(q=>{if(q.ok)e.waitUntil(c.put(e.request,q.clone()));return q}))));return}
  if(/\.(woff2|ttf|png|jpg|wasm)$|(quran|lines)\.json$/.test(u.pathname)){e.respondWith(old().then(r=>r||fetch(e.request)));return}
  e.respondWith(Promise.race([fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(x=>x.put(e.request,c)))}return r}),new Promise((_,n)=>setTimeout(n,4000))]).catch(()=>old().then(r=>r||fetch(e.request))))});
