const CACHE='barutpoly-v214';
const FILES=['./','./index.html','./board.js?v=214','./economy.js?v=214','./cards.js?v=214','./styles.css?v=214','./professions.js?v=214','./state.js?v=214','./turns.js?v=214','./players.js?v=214','./multiplayer-config.js?v=214','./multiplayer.js?v=214','./app.js?v=214','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));