const CACHE='barutpoly-v216';
const FILES=['./','./index.html','./board.js?v=216','./economy.js?v=216','./cards.js?v=216','./styles.css?v=216','./professions.js?v=216','./state.js?v=216','./turns.js?v=216','./players.js?v=216','./multiplayer-config.js?v=216','./multiplayer.js?v=216','./app.js?v=216','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));