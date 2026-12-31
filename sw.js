const CACHE='barutpoly-v218';
const FILES=['./','./index.html','./board.js?v=217','./economy.js?v=217','./cards.js?v=217','./styles.css?v=217','./professions.js?v=217','./state.js?v=217','./turns.js?v=217','./players.js?v=217','./multiplayer-config.js?v=217','./multiplayer.js?v=217','./app.js?v=217','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));