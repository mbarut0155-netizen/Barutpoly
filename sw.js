const CACHE='barutpoly-v194';
const FILES=['./','./index.html','./board.js?v=194','./economy.js?v=194','./cards.js?v=194','./styles.css?v=194','./professions.js?v=194','./state.js?v=194','./turns.js?v=194','./players.js?v=194','./app.js?v=194','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));