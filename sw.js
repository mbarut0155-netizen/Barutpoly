const CACHE='barutpoly-v209';
const FILES=['./','./index.html','./board.js?v=209','./economy.js?v=209','./cards.js?v=209','./styles.css?v=209','./professions.js?v=209','./state.js?v=209','./turns.js?v=209','./players.js?v=209','./multiplayer-config.js?v=209','./multiplayer.js?v=209','./app.js?v=209','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));