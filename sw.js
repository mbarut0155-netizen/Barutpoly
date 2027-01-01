const CACHE='barutpoly-v238';
const FILES=['./','./index.html','./board.js?v=238','./economy.js?v=238','./cards.js?v=238','./styles.css?v=238','./professions.js?v=238','./profession-rules.js?v=238','./state.js?v=238','./turns.js?v=238','./players.js?v=238','./multiplayer-config.js?v=238','./multiplayer.js?v=238','./app.js?v=238','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));