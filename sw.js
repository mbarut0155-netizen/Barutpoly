const CACHE='barutpoly-v188';
const FILES=['./','./index.html','./board.js?v=188','./economy.js?v=188','./cards.js?v=188','./styles.css?v=188','./professions.js?v=188','./state.js?v=188','./turns.js?v=188','./players.js?v=188','./app.js?v=188','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));