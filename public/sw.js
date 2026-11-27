const SHELL_CACHE = 'hossam-studio-v2-shell';
const OFFLINE_MEDIA_CACHE = 'hossam-studio-v2-books';
const SHELL_ROUTES = ['/', '/index.html', '/manifest.webmanifest'];

function shouldBypassRequest(url) {
  if (!url.protocol.startsWith('http')) return true;
  const path = url.pathname;
  if (
    path.startsWith('/api/') ||
    path.startsWith('/@') ||
    path.startsWith('/src/') ||
    path.startsWith('/node_modules/')
  ) {
    return true;
  }
  if (url.hostname.includes('supabase.co')) {
    return true;
  }
  return false;
}

function isOfflineBookOrPdfRequest(request, url) {
  const lowerPath = url.pathname.toLowerCase();
  const accept = request.headers.get('accept') || '';
  return (
    lowerPath.endsWith('.pdf') ||
    lowerPath.includes('/books') ||
    lowerPath.includes('/workbooks') ||
    accept.includes('application/pdf')
  );
}

function isStaticShellAsset(url) {
  if (url.origin !== self.location.origin) return false;
  const p = url.pathname;
  return (
    p === '/' ||
    p === '/index.html' ||
    p === '/manifest.webmanifest' ||
    p.startsWith('/assets/') ||
    /\.(js|css|svg|png|jpg|jpeg|webp|woff2?|json|webmanifest)$/i.test(p)
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then(async (cache) => {
        await Promise.allSettled(
          SHELL_ROUTES.map(async (route) => {
            try {
              const res = await fetch(route, { cache: 'no-cache' });
              if (res && res.ok) {
                await cache.put(route, res.clone());
              }
            } catch {
              // Ignore individual pre-cache failures offline
            }
          }),
        );
      })
      .finally(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  const validCaches = new Set([SHELL_CACHE, OFFLINE_MEDIA_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) =>
            validCaches.has(key) ? Promise.resolve(false) : caches.delete(key),
          ),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  if (data.type === 'CACHE_OFFLINE_URLS' && Array.isArray(data.urls)) {
    const urls = data.urls.filter(
      (u) => typeof u === 'string' && u.startsWith('/'),
    );
    event.waitUntil(
      caches.open(OFFLINE_MEDIA_CACHE).then(async (cache) => {
        await Promise.allSettled(
          urls.map(async (u) => {
            const res = await fetch(u);
            if (res && res.ok) {
              await cache.put(u, res.clone());
            }
          }),
        );
      }),
    );
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (shouldBypassRequest(url)) return;

  // 1. Offline Books & PDF routes: network-first with dedicated media cache fallback
  if (isOfflineBookOrPdfRequest(request, url)) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && (res.ok || res.type === 'opaque')) {
            const copy = res.clone();
            caches
              .open(OFFLINE_MEDIA_CACHE)
              .then((cache) => cache.put(request, copy))
              .catch(() => {});
          }
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          return new Response('Offline — PDF/book is not cached yet.', {
            status: 503,
            statusText: 'Service Unavailable',
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          });
        }),
    );
    return;
  }

  // 2. Navigation requests: network-first falling back to cached app shell
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.ok && url.origin === self.location.origin) {
            const copy = res.clone();
            caches
              .open(SHELL_CACHE)
              .then((cache) => cache.put('/index.html', copy))
              .catch(() => {});
          }
          return res;
        })
        .catch(async () => {
          return (
            (await caches.match(request)) ||
            (await caches.match('/index.html')) ||
            (await caches.match('/')) ||
            new Response('Offline', { status: 503 })
          );
        }),
    );
    return;
  }

  // 3. Same-origin app shell & static assets: stale-while-revalidate
  if (isStaticShellAsset(url)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkPromise = fetch(request)
          .then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              caches
                .open(SHELL_CACHE)
                .then((cache) => cache.put(request, copy))
                .catch(() => {});
            }
            return res;
          })
          .catch(() => cached);

        return cached || networkPromise;
      }),
    );
  }
});
