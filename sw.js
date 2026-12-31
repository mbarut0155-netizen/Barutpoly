const CACHE='barutpoly-v219';
const FILES=['./','./index.html','./board.js?v=219','./economy.js?v=219','./cards.js?v=219','./styles.css?v=219','./professions.js?v=219','./state.js?v=219','./turns.js?v=219','./players.js?v=219','./multiplayer-config.js?v=219','./multiplayer.js?v=219','./app.js?v=219','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));