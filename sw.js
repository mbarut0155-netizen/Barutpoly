const CACHE='barutpoly-v191';
const FILES=['./','./index.html','./board.js?v=191','./economy.js?v=191','./cards.js?v=191','./styles.css?v=191','./professions.js?v=191','./state.js?v=191','./turns.js?v=191','./players.js?v=191','./app.js?v=191','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));