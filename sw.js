const CACHE='barutpoly-v200';
const FILES=['./','./index.html','./board.js?v=200','./economy.js?v=200','./cards.js?v=200','./styles.css?v=200','./professions.js?v=200','./state.js?v=200','./turns.js?v=200','./players.js?v=200','./app.js?v=200','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));