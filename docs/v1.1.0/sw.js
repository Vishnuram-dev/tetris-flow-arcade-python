// Generated deployment infrastructure. All game code is Python.
const CACHE='tetris-arcade-8e8b121d6538';
const SHELL=['./','./index.html','./app.apk','./favicon.png','./icon.png','./manifest.webmanifest','https://pygame-web.github.io/cdn/0.9.3/pythons.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('tetris-arcade-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.origin!==self.location.origin&&u.hostname!=='pygame-web.github.io')return;e.respondWith(caches.open(CACHE).then(async c=>{const saved=await c.match(e.request);if(saved)return saved;const response=await fetch(e.request);if(response.status===200||response.type==='opaque')await c.put(e.request,response.clone());return response;}));});
