const CACHE='barutpoly-v193';
const FILES=['./','./index.html','./board.js?v=193','./economy.js?v=193','./cards.js?v=193','./styles.css?v=193','./professions.js?v=193','./state.js?v=193','./turns.js?v=193','./players.js?v=193','./app.js?v=193','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));