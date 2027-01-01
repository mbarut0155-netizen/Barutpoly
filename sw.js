const CACHE='barutpoly-v237';
const FILES=['./','./index.html','./board.js?v=237','./economy.js?v=237','./cards.js?v=237','./styles.css?v=237','./professions.js?v=237','./profession-rules.js?v=237','./state.js?v=237','./turns.js?v=237','./players.js?v=237','./multiplayer-config.js?v=237','./multiplayer.js?v=237','./app.js?v=237','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));