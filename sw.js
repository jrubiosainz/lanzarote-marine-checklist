const CACHE = 'snorkel-checklist-v12';
const CORE = ['./','index.html','styles.css','app.js','i18n.js','spots.json','regions.json','data/lanzarote.json','data/castro-urdiales.json','data/cancun.json','data/holbox.json','data/adriatic.json','data/gulf-aqaba.json','icon.svg','manifest.webmanifest','vendor/leaflet/leaflet.css','vendor/leaflet/leaflet.js','vendor/leaflet/images/marker-icon.png','vendor/leaflet/images/marker-icon-2x.png','vendor/leaflet/images/marker-shadow.png'];

self.addEventListener('install', event => event.waitUntil(
  caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting())
));

self.addEventListener('activate', event => event.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
    .then(() => self.clients.claim())
));

// El código y los datos van primero a red (así un despliegue nuevo se ve al instante
// y no hace falta cerrar todas las pestañas); las imágenes van primero a caché.
function isAppShell(url) {
  return url.origin === location.origin
    && (/\.(?:html|js|css|json|webmanifest)$/i.test(url.pathname) || url.pathname.endsWith('/'));
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const sameOrigin = url.origin === location.origin;

  if (event.request.mode === 'navigate' || (sameOrigin && isAppShell(url))) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then(cache => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match(event.request)
          .then(cached => cached || (event.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
      if (response.ok && sameOrigin) {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, copy));
      }
      return response;
    }).catch(() => Response.error()))
  );
});
