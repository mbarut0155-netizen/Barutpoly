const CACHE='barutpoly-v226';
const FILES=['./','./index.html','./board.js?v=225','./economy.js?v=225','./cards.js?v=225','./styles.css?v=225','./professions.js?v=225','./state.js?v=225','./turns.js?v=225','./players.js?v=225','./multiplayer-config.js?v=225','./multiplayer.js?v=226','./app.js?v=226','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));