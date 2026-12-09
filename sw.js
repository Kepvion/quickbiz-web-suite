const CACHE_NAME = 'quickbiz-shell-v3';
const CORE_ASSETS = [
  './',
  './index.html',
  './bakery-demo.html',
  './clinic-demo.html',
  './salon-demo.html',
  './favicon.svg',
  './manifest.webmanifest',
  './offline-status.js',
  './assets/bakery-showcase.jpg',
  './assets/bakery-floral-cake.jpg',
  './assets/clinic-showcase.jpg',
  './assets/salon-showcase.jpg',
  './assets/clinic-checkup.jpg',
  './assets/clinic-cleaning.jpg',
  './assets/clinic-rct.jpg',
  './assets/clinic-aligners.jpg',
  './assets/doctor-anuradha.jpg',
  './assets/doctor-rajesh.jpg',
  './assets/stylist-meera.jpg',
  './assets/stylist-sameer.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Stale-while-revalidate for same-origin static assets with offline HTML fallback
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => {
          if (cached) return cached;
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return Response.error();
        });

      return cached || networkFetch;
    })
  );
});
