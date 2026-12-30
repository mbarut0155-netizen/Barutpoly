const CACHE='barutpoly-v187';
const FILES=['./','./index.html','./board.js?v=187','./economy.js?v=187','./cards.js?v=187','./styles.css?v=187','./professions.js?v=187','./state.js?v=187','./turns.js?v=187','./app.js?v=187','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));