const CACHE='barutpoly-v223';
const FILES=['./','./index.html','./board.js?v=223','./economy.js?v=223','./cards.js?v=223','./styles.css?v=223','./professions.js?v=223','./state.js?v=223','./turns.js?v=223','./players.js?v=223','./multiplayer-config.js?v=223','./multiplayer.js?v=223','./app.js?v=223','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));