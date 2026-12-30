const CACHE_PREFIX = 'sayc-bridge-trainer';
const CACHE_NAME = `${CACHE_PREFIX}-v3.0.1`;
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

// Install: pre-cache the app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// Activate: remove older copies of this app, then refresh open app windows once.
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    // CacheStorage is shared by every app on the same GitHub Pages origin.
    // Only remove caches belonging to this app.
    const staleCaches = keys.filter((key) =>
      key !== CACHE_NAME && key.startsWith(CACHE_PREFIX)
    );
    await Promise.all(staleCaches.map((key) => caches.delete(key)));
    await self.clients.claim();

    if (staleCaches.length > 0) {
      const windows = await self.clients.matchAll({ type: 'window' });
      // Do not await navigate here: its fetch must run after activation finishes.
      windows.forEach((client) => client.navigate(client.url).catch(() => {}));
    }
  })());
});

// Fetch: cache-first for the app shell, network fallback for anything new.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response.ok && new URL(event.request.url).origin === self.location.origin) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match('./index.html').then((fallback) => fallback || Response.error()));
    })
  );
});
