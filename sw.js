const CACHE='barutpoly-v228';
const FILES=['./','./index.html','./board.js?v=228','./economy.js?v=228','./cards.js?v=228','./styles.css?v=228','./professions.js?v=228','./state.js?v=228','./turns.js?v=228','./players.js?v=228','./multiplayer-config.js?v=228','./multiplayer.js?v=228','./app.js?v=228','./manifest.webmanifest','./1798472875735.jpg','./city-scene.webp.b64?v=228'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));