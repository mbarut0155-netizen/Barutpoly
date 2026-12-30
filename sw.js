const CACHE='barutpoly-v206';
const FILES=['./','./index.html','./board.js?v=206','./economy.js?v=206','./cards.js?v=206','./styles.css?v=206','./professions.js?v=206','./state.js?v=206','./turns.js?v=206','./players.js?v=206','./multiplayer-config.js?v=206','./multiplayer.js?v=206','./app.js?v=206','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));