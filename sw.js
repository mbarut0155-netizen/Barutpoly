const CACHE='barutpoly-v205';
const FILES=['./','./index.html','./board.js?v=205','./economy.js?v=205','./cards.js?v=205','./styles.css?v=205','./professions.js?v=205','./state.js?v=205','./turns.js?v=205','./players.js?v=205','./multiplayer-config.js?v=205','./multiplayer.js?v=205','./app.js?v=205','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));