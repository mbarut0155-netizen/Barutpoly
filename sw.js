const CACHE='barutpoly-v210';
const FILES=['./','./index.html','./board.js?v=210','./economy.js?v=210','./cards.js?v=210','./styles.css?v=210','./professions.js?v=210','./state.js?v=210','./turns.js?v=210','./players.js?v=210','./multiplayer-config.js?v=210','./multiplayer.js?v=210','./app.js?v=210','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));