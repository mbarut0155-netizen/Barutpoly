const CACHE='barutpoly-v227';
const FILES=['./','./index.html','./board.js?v=227','./economy.js?v=227','./cards.js?v=227','./styles.css?v=227','./professions.js?v=227','./state.js?v=227','./turns.js?v=227','./players.js?v=227','./multiplayer-config.js?v=227','./multiplayer.js?v=227','./app.js?v=227','./manifest.webmanifest','./1798472875735.jpg','./city-scene.webp.b64?v=227'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));