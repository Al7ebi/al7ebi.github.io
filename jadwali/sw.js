// حُذفت النسخة القديمة: هذا الملف يزيل ذاكرتها ويلغي نفسه عند من كان يستخدمها
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('jadwali-')).map(x=>caches.delete(x)))).then(()=>self.registration.unregister())));
