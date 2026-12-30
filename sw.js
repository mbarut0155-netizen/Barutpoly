const CACHE='barutpoly-v211';
const FILES=['./','./index.html','./board.js?v=211','./economy.js?v=211','./cards.js?v=211','./styles.css?v=211','./professions.js?v=211','./state.js?v=211','./turns.js?v=211','./players.js?v=211','./multiplayer-config.js?v=211','./multiplayer.js?v=211','./app.js?v=211','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));