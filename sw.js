const CACHE = 'snorkel-checklist-v10';
const CORE = ['./','index.html','styles.css','app.js','i18n.js','spots.json','regions.json','data/lanzarote.json','data/castro-urdiales.json','data/cancun.json','data/holbox.json','data/adriatic.json','data/gulf-aqaba.json','icon.svg','manifest.webmanifest','vendor/leaflet/leaflet.css','vendor/leaflet/leaflet.js','vendor/leaflet/images/marker-icon.png','vendor/leaflet/images/marker-icon-2x.png','vendor/leaflet/images/marker-shadow.png'];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response.ok && new URL(event.request.url).origin === location.origin) caches.open(CACHE).then(cache => cache.put(event.request, response.clone()));
    return response;
  }).catch(() => event.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())));
});
