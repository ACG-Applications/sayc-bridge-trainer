const CACHE_NAME = "sayc-bridge-trainer";
const ASSETS = [
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
];

// Install: pre-cache the app shell
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)),
  );
  self.skipWaiting();
});

// Activate: clean up old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      const staleCaches = keys.filter((k) => k !== CACHE_NAME);
      await Promise.all(staleCaches.map((k) => caches.delete(k)));
      await self.clients.claim();

      // If this install replaced an older cache (such as the broken v1 page),
      // reload open app windows so they pick up the repaired index immediately.
      if (staleCaches.length > 0) {
        const windows = await self.clients.matchAll({ type: "window" });
        // Do not await navigate here: its fetch must run after activation finishes.
        const latestUrl = new URL("./index.html", self.location.href).href;
        windows.forEach((client) => {
          let destination = client.url;
          try {
            const url = new URL(client.url);
            if (
              url.origin === self.location.origin &&
              (url.pathname.endsWith("/index.html") ||
                url.pathname.endsWith("/"))
            ) {
              destination = latestUrl;
            }
          } catch (err) {
            /* keep the current URL */
          }
          client.navigate(destination).catch(() => {});
        });
      }
    })(),
  );
});

// Fetch: cache-first for app shell, network fallback
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (event.request.mode === "navigate") {
    const requestUrl = new URL(event.request.url);
    if (
      requestUrl.origin === self.location.origin &&
      (requestUrl.pathname.endsWith("/index.html") ||
        requestUrl.pathname.endsWith("/"))
    ) {
      event.respondWith(
        Response.redirect(
          new URL("./index.html", self.location.href).href,
          302,
        ),
      );
      return;
    }
  }
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          // Cache same-origin successful responses
          if (
            response.ok &&
            new URL(event.request.url).origin === self.location.origin
          ) {
            const clone = response.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match("./index.html"));
    }),
  );
});
