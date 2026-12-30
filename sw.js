const CACHE='barutpoly-v201';
const FILES=['./','./index.html','./board.js?v=201','./economy.js?v=201','./cards.js?v=201','./styles.css?v=201','./professions.js?v=201','./state.js?v=201','./turns.js?v=201','./players.js?v=201','./multiplayer-config.js?v=201','./multiplayer.js?v=201','./app.js?v=201','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));