const CACHE='barutpoly-v185';
const FILES=['./','./index.html','./board.js?v=185','./economy.js?v=185','./cards.js?v=185','./styles.css?v=185','./professions.js?v=185','./state.js?v=185','./app.js?v=185','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));