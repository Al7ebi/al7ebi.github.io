// Network first, so updates always arrive; the saved copy is used when offline.
const C='games-v15',CORE=['/','/games.json','/manifest.webmanifest','/apps-192.png','/assets/fonts.css','/soft-blobs/','/soft-blobs-2/','/number-hunt/','/number-hunt/fonts.css','/wamda/','/alwan/','/yaref/','/yaref/fonts.css','/lammah/','/lawn/','/ayah-hadith/','/quran/','/multiplication/','/jadwali/'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(CORE.map(u=>c.add(new Request(u,{cache:'reload'}))))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('games-')).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const page=r.mode==='navigate'||/\.(json|html|css)$/.test(new URL(r.url).pathname);
  e.respondWith((page?fetch(new Request(r,{cache:'no-cache'})):fetch(r)).then(a=>{if(a.ok&&a.status===200){const k=a.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,k)))}return a})
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(a=>a||Response.error())))});
