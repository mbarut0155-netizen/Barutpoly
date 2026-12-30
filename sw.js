const CACHE='barutpoly-v190';
const FILES=['./','./index.html','./board.js?v=190','./economy.js?v=190','./cards.js?v=190','./styles.css?v=190','./professions.js?v=190','./state.js?v=190','./turns.js?v=190','./players.js?v=190','./app.js?v=190','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));