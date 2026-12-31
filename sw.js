const CACHE='barutpoly-v224';
const FILES=['./','./index.html','./board.js?v=224','./economy.js?v=224','./cards.js?v=224','./styles.css?v=224','./professions.js?v=224','./state.js?v=224','./turns.js?v=224','./players.js?v=224','./multiplayer-config.js?v=224','./multiplayer.js?v=224','./app.js?v=224','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));