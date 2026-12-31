const CACHE='barutpoly-v221';
const FILES=['./','./index.html','./board.js?v=221','./economy.js?v=221','./cards.js?v=221','./styles.css?v=221','./professions.js?v=221','./state.js?v=221','./turns.js?v=221','./players.js?v=221','./multiplayer-config.js?v=221','./multiplayer.js?v=221','./app.js?v=221','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));