const CACHE='barutpoly-v207';
const FILES=['./','./index.html','./board.js?v=207','./economy.js?v=207','./cards.js?v=207','./styles.css?v=207','./professions.js?v=207','./state.js?v=207','./turns.js?v=207','./players.js?v=207','./multiplayer-config.js?v=207','./multiplayer.js?v=207','./app.js?v=207','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));