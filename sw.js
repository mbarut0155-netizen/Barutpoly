const CACHE='barutpoly-v197';
const FILES=['./','./index.html','./board.js?v=197','./economy.js?v=197','./cards.js?v=197','./styles.css?v=197','./professions.js?v=197','./state.js?v=197','./turns.js?v=197','./players.js?v=197','./app.js?v=197','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));