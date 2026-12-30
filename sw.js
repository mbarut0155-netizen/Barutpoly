const CACHE='barutpoly-v184';
const FILES=['./','./index.html','./board.js?v=184','./economy.js?v=184','./cards.js?v=184','./styles.css?v=184','./professions.js?v=184','./state.js?v=184','./app.js?v=184','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));