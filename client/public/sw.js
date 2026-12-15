/* Six Seasons service worker.
   Bump CACHE_VERSION on every production deploy that changes client code:
   old caches are purged on activate, and HTML is network-first so a new
   deploy is picked up immediately (never serve a stale shell). */
const CACHE_VERSION = 'ss-v2';
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const MEDIA_CACHE = `${CACHE_VERSION}-media`;
const CURRENT_CACHES = [STATIC_CACHE, MEDIA_CACHE];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(['/', '/manifest.webmanifest']))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !CURRENT_CACHES.includes(key))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

function staleWhileRevalidate(request, cacheName) {
  return caches.open(cacheName).then(async (cache) => {
    const cached = await cache.match(request);
    const network = fetch(request)
      .then((response) => {
        if (response && response.status === 200) {
          cache.put(request, response.clone());
        }
        return response;
      })
      .catch(() => cached);
    return cached || network;
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Menu browsing works offline from the last fetched copy.
  if (url.origin === self.location.origin && url.pathname === '/api/menu') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(STATIC_CACHE).then((cache) => {
              cache.put(request, copy);
              cache.put(new Request('/api/menu'), response.clone());
            });
          }
          return response;
        })
        .catch(async () => {
          const cached =
            (await caches.match(request)) || (await caches.match('/api/menu'));
          if (cached) return cached;
          throw new Error('Offline and menu not cached yet');
        })
    );
    return;
  }

  // Live data is never cached (orders, admin, payments).
  if (url.pathname.startsWith('/api/')) return;

  // Navigations: network-first, cache fallback for offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(STATIC_CACHE).then((cache) => cache.put('/', copy));
          return response;
        })
        .catch(async () => {
          const cached = await caches.match('/');
          if (cached) return cached;
          throw new Error('Offline and no cached shell available');
        })
    );
    return;
  }

  // Same-origin hashed build assets: cache-first (content-hashed names).
  if (url.origin === self.location.origin && url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response && response.status === 200) {
          cache.put(request, response.clone());
        }
        return response;
      })
    );
    return;
  }

  // Photos/media (bundled + uploaded): stale-while-revalidate.
  if (
    (url.origin === self.location.origin &&
      (url.pathname.startsWith('/media/') || url.pathname.startsWith('/uploads/'))) ||
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com'
  ) {
    event.respondWith(staleWhileRevalidate(request, MEDIA_CACHE));
  }
  // Everything else: default browser network handling.
});
