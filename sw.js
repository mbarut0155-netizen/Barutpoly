const CACHE='barutpoly-v215';
const FILES=['./','./index.html','./board.js?v=215','./economy.js?v=215','./cards.js?v=215','./styles.css?v=215','./professions.js?v=215','./state.js?v=215','./turns.js?v=215','./players.js?v=215','./multiplayer-config.js?v=215','./multiplayer.js?v=215','./app.js?v=215','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));