const CACHE='barutpoly-v213';
const FILES=['./','./index.html','./board.js?v=213','./economy.js?v=213','./cards.js?v=213','./styles.css?v=213','./professions.js?v=213','./state.js?v=213','./turns.js?v=213','./players.js?v=213','./multiplayer-config.js?v=213','./multiplayer.js?v=213','./app.js?v=213','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));