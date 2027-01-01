const CACHE='barutpoly-v240';
const FILES=['./','./index.html','./board.js?v=240','./economy.js?v=240','./cards.js?v=240','./styles.css?v=240','./professions.js?v=240','./profession-rules.js?v=240','./state.js?v=240','./turns.js?v=240','./players.js?v=240','./multiplayer-config.js?v=240','./multiplayer.js?v=240','./app.js?v=240','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));