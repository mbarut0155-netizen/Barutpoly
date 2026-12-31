const CACHE='barutpoly-v230';
const FILES=['./','./index.html','./board.js?v=230','./economy.js?v=230','./cards.js?v=230','./styles.css?v=230','./professions.js?v=230','./profession-rules.js?v=230','./state.js?v=230','./turns.js?v=230','./players.js?v=230','./multiplayer-config.js?v=230','./multiplayer.js?v=230','./app.js?v=230','./manifest.webmanifest','./1798472875735.jpg','./city-scene.webp.b64?v=230'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));