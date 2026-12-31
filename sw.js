const CACHE='barutpoly-v226';
const FILES=['./','./index.html','./board.js?v=226','./economy.js?v=226','./cards.js?v=226','./styles.css?v=228','./professions.js?v=226','./state.js?v=226','./turns.js?v=226','./players.js?v=226','./multiplayer-config.js?v=226','./multiplayer.js?v=226','./app.js?v=226','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));