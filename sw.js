const CACHE='barutpoly-v229';
const FILES=['./','./index.html','./board.js?v=229','./economy.js?v=229','./cards.js?v=229','./styles.css?v=229','./professions.js?v=229','./profession-rules.js?v=229','./state.js?v=229','./turns.js?v=229','./players.js?v=229','./multiplayer-config.js?v=229','./multiplayer.js?v=229','./app.js?v=229','./manifest.webmanifest','./1798472875735.jpg','./city-scene.webp.b64?v=229'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));