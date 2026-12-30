const CACHE='barutpoly-v199';
const FILES=['./','./index.html','./board.js?v=199','./economy.js?v=199','./cards.js?v=199','./styles.css?v=199','./professions.js?v=199','./state.js?v=199','./turns.js?v=199','./players.js?v=199','./app.js?v=199','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));