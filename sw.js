const CACHE='barutpoly-v241';
const FILES=['./','./index.html','./board.js?v=241','./economy.js?v=241','./cards.js?v=241','./styles.css?v=241','./professions.js?v=241','./profession-rules.js?v=241','./state.js?v=241','./turns.js?v=241','./players.js?v=241','./multiplayer-config.js?v=241','./multiplayer.js?v=241','./app.js?v=241','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));