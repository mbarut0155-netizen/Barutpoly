const CACHE='barutpoly-v218';
const FILES=['./','./index.html','./board.js?v=218','./economy.js?v=218','./cards.js?v=218','./styles.css?v=218','./professions.js?v=218','./state.js?v=218','./turns.js?v=218','./players.js?v=218','./multiplayer-config.js?v=218','./multiplayer.js?v=218','./app.js?v=218','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));