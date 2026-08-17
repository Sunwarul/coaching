const CACHE_NAME = 'coaching-v1';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.svg',
];

const API_CACHE_NAME = 'coaching-api-v1';
const API_CACHE_DURATION = 60 * 60 * 1000;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME && name !== API_CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== 'GET') return;

  if (url.pathname.startsWith('/api/') && !url.pathname.includes('/auth/')) {
    event.respondWith(
      caches.open(API_CACHE_NAME).then((cache) => {
        return cache.match(request).then((cachedResponse) => {
          if (cachedResponse) {
            const cachedTime = cachedResponse.headers.get('x-cached-time');
            if (cachedTime && Date.now() - parseInt(cachedTime) < API_CACHE_DURATION) {
              return cachedResponse;
            }
          }

          return fetch(request)
            .then((networkResponse) => {
              if (networkResponse.ok) {
                const cloned = networkResponse.clone();
                const headers = new Headers(cloned.headers);
                headers.set('x-cached-time', Date.now().toString());
                cache.put(request, new Response(cloned.body, {
                  status: cloned.status,
                  statusText: cloned.statusText,
                  headers,
                }));
              }
              return networkResponse;
            })
            .catch(() => cachedResponse || new Response(JSON.stringify({ error: 'Offline', cached: true }), {
              status: 503,
              headers: { 'Content-Type': 'application/json' },
            }));
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;

      return fetch(request)
        .then((networkResponse) => {
          if (networkResponse.ok && request.method === 'GET') {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
          }
          return networkResponse;
        })
        .catch(() => {
          if (request.destination === 'document') {
            return caches.match('/index.html');
          }
          return new Response('Offline', { status: 503 });
        });
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (event.data && event.data.type === 'CLEAR_API_CACHE') {
    caches.delete(API_CACHE_NAME);
  }
});