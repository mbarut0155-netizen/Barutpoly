const CACHE='barutpoly-v220';
const FILES=['./','./index.html','./board.js?v=220','./economy.js?v=220','./cards.js?v=220','./styles.css?v=220','./professions.js?v=220','./state.js?v=220','./turns.js?v=220','./players.js?v=220','./multiplayer-config.js?v=220','./multiplayer.js?v=220','./app.js?v=220','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));