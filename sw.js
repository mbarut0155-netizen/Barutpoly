const CACHE='barutpoly-v212';
const FILES=['./','./index.html','./board.js?v=212','./economy.js?v=212','./cards.js?v=212','./styles.css?v=212','./professions.js?v=212','./state.js?v=212','./turns.js?v=212','./players.js?v=212','./multiplayer-config.js?v=212','./multiplayer.js?v=212','./app.js?v=212','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));