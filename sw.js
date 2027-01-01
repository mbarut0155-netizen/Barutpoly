const CACHE='barutpoly-v242';
const FILES=['./','./index.html','./board.js?v=242','./economy.js?v=242','./cards.js?v=242','./styles.css?v=242','./professions.js?v=242','./profession-rules.js?v=242','./state.js?v=242','./turns.js?v=242','./players.js?v=242','./multiplayer-config.js?v=242','./multiplayer.js?v=242','./app.js?v=242','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));