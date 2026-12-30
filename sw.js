const CACHE='barutpoly-v195';
const FILES=['./','./index.html','./board.js?v=195','./economy.js?v=195','./cards.js?v=195','./styles.css?v=195','./professions.js?v=195','./state.js?v=195','./turns.js?v=195','./players.js?v=195','./app.js?v=195','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));