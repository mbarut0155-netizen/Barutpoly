const CACHE='barutpoly-v198';
const FILES=['./','./index.html','./board.js?v=198','./economy.js?v=198','./cards.js?v=198','./styles.css?v=198','./professions.js?v=198','./state.js?v=198','./turns.js?v=198','./players.js?v=198','./app.js?v=198','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));