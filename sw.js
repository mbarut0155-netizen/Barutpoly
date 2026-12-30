const CACHE='barutpoly-v180';
const FILES=['./','./index.html','./board.js?v=179','./economy.js?v=179','./cards.js?v=179','./styles.css?v=179','./state.js?v=179','./app.js?v=179','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));