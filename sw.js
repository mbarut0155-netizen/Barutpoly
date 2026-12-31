const CACHE='barutpoly-v222';
const FILES=['./','./index.html','./board.js?v=222','./economy.js?v=222','./cards.js?v=222','./styles.css?v=222','./professions.js?v=222','./state.js?v=222','./turns.js?v=222','./players.js?v=222','./multiplayer-config.js?v=222','./multiplayer.js?v=222','./app.js?v=222','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));