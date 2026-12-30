const CACHE='barutpoly-v202';
const FILES=['./','./index.html','./board.js?v=202','./economy.js?v=202','./cards.js?v=202','./styles.css?v=202','./professions.js?v=202','./state.js?v=202','./turns.js?v=202','./players.js?v=202','./multiplayer-config.js?v=202','./multiplayer.js?v=202','./app.js?v=202','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));