const CACHE='barutpoly-v203';
const FILES=['./','./index.html','./board.js?v=203','./economy.js?v=203','./cards.js?v=203','./styles.css?v=203','./professions.js?v=203','./state.js?v=203','./turns.js?v=203','./players.js?v=203','./multiplayer-config.js?v=203','./multiplayer.js?v=203','./app.js?v=203','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));