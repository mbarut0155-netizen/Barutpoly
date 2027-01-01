const CACHE='barutpoly-v239';
const FILES=['./','./index.html','./board.js?v=239','./economy.js?v=239','./cards.js?v=239','./styles.css?v=239','./professions.js?v=239','./profession-rules.js?v=239','./state.js?v=239','./turns.js?v=239','./players.js?v=239','./multiplayer-config.js?v=239','./multiplayer.js?v=239','./app.js?v=239','./manifest.webmanifest','./1798472875735.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));