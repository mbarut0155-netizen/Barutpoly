const CACHE='barutpoly-v204';
const FILES=['./','./index.html','./board.js?v=204','./economy.js?v=204','./cards.js?v=204','./styles.css?v=204','./professions.js?v=204','./state.js?v=204','./turns.js?v=204','./players.js?v=204','./multiplayer-config.js?v=204','./multiplayer.js?v=204','./app.js?v=204','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));