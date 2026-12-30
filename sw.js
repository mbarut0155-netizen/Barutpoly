const CACHE='barutpoly-v196';
const FILES=['./','./index.html','./board.js?v=196','./economy.js?v=196','./cards.js?v=196','./styles.css?v=196','./professions.js?v=196','./state.js?v=196','./turns.js?v=196','./players.js?v=196','./app.js?v=196','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));