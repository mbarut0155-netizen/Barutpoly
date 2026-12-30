const CACHE='barutpoly-v186';
const FILES=['./','./index.html','./board.js?v=186','./economy.js?v=186','./cards.js?v=186','./styles.css?v=186','./professions.js?v=186','./state.js?v=186','./app.js?v=186','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));