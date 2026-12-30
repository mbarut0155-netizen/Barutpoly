const CACHE='barutpoly-v192';
const FILES=['./','./index.html','./board.js?v=192','./economy.js?v=192','./cards.js?v=192','./styles.css?v=192','./professions.js?v=192','./state.js?v=192','./turns.js?v=192','./players.js?v=192','./app.js?v=192','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));