/* Track Ready Offline PWA Service Worker */
const SHELL_CACHE = 'track-ready-shell-20261227-goatcounter';
const TILE_CACHE = 'track-ready-offline-tiles-v1';
const MEDIA_CACHE = 'track-ready-media-v1';

const PRECACHE_URLS = [
  './',
  './index.html',
  './security.js',
  './goatcounter-spa.js',
    './_expo/static/js/web/entry-f6067d326ddcd5b68e6334b3fb45f44d.js',
  './_expo/static/js/web/firebaseBackend-c4754567fba546470f3968dd09f06035.js',
  './_expo/static/js/web/index-ad9428ea7726f41098a7857eb5584b62.js',
  './_expo/static/js/web/index-be34d0d06fb013b9a23870848475f07b.js',
  './_expo/static/js/web/kitLoader-469b316173e690960e403619137cb451.js',
  './_expo/static/js/web/maplibre-gl-df8499bd6f52cf6fa4c1c0a86ddcc392.js',
  './_expo/static/js/web/Print-03291a9851364e59cb1f4c57c4cf8783.js',
];

const TILE_HOST_PATTERNS = [
  'tile.opentopomap.org',
  'basemaps.cartocdn.com',
  'arcgisonline.com',
];

function isTileRequest(url) {
  return TILE_HOST_PATTERNS.some((host) => url.hostname.includes(host));
}

function isAuthRequest(url) {
  if (url.pathname.includes('/__/auth/')) return true;
  const p = url.searchParams;
  return p.has('code') || p.has('state') || p.has('oobCode') || p.has('apiKey');
}

function isStaticAsset(url) {
  return (
    url.pathname.includes('/_expo/static/') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('.woff2') ||
    url.pathname.endsWith('.ttf') ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.jpg') ||
    url.pathname.endsWith('.jpeg') ||
    url.pathname.endsWith('.webp') ||
    url.pathname.endsWith('.mp4') ||
    url.pathname.endsWith('.svg') ||
    url.pathname.endsWith('.ico')
  );
}

function isValidAssetResponse(url, res) {
  if (!res || !res.ok) return false;
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  if ((url.pathname.endsWith('.js') || url.pathname.endsWith('.css')) && ct.includes('text/html')) {
    return false;
  }
  return true;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_URLS.map((u) =>
            fetch(u, { cache: 'reload' })
              .then((res) => {
                const abs = new URL(u, self.location.href);
                if (isValidAssetResponse(abs, res)) {
                  return cache.put(u, res);
                }
              })
              .catch(() => undefined),
          ),
        ),
      )
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('track-ready-shell-') && k !== SHELL_CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never intercept Firebase/OAuth auth flows
  if (isAuthRequest(url)) return;

  // 1. Offline map tiles: serve from user-downloaded Cache API pack first, then network
  if (isTileRequest(url)) {
    event.respondWith(
      caches.open(TILE_CACHE).then((cache) =>
        cache.match(req.url).then((cached) => {
          if (cached) return cached;
          return fetch(req).catch(() => new Response('', { status: 504, statusText: 'Offline tile not cached' }));
        }),
      ),
    );
    return;
  }

  // Only cache same-origin app shell & static assets
  if (url.origin !== self.location.origin) return;

  // 1b. Lesson videos (.mp4 / .webm): cache full video on first play and serve Range slices offline
  if (/\.(mp4|webm|m4v)$/i.test(url.pathname)) {
    const cacheKey = new Request(url.origin + url.pathname);
    const rangeHeader = req.headers.get('range');
    event.respondWith(
      caches.open(MEDIA_CACHE).then(async (cache) => {
        const serveFromFull = async (fullRes) => {
          if (!rangeHeader) return fullRes;
          const buf = await fullRes.arrayBuffer();
          const m = /bytes=(\d*)-(\d*)/.exec(rangeHeader);
          const start = m && m[1] ? Number(m[1]) : 0;
          const end = m && m[2] ? Math.min(Number(m[2]), buf.byteLength - 1) : buf.byteLength - 1;
          const slice = buf.slice(start, end + 1);
          return new Response(slice, {
            status: 206,
            statusText: 'Partial Content',
            headers: {
              'Content-Type': fullRes.headers.get('Content-Type') || 'video/mp4',
              'Content-Range': 'bytes ' + start + '-' + end + '/' + buf.byteLength,
              'Accept-Ranges': 'bytes',
              'Content-Length': String(slice.byteLength),
            },
          });
        };
        const cached = await cache.match(cacheKey);
        if (cached) return serveFromFull(cached);
        try {
          const fullNet = await fetch(cacheKey);
          if (fullNet && fullNet.ok && fullNet.status === 200) {
            await cache.put(cacheKey, fullNet.clone()).catch(() => undefined);
            return serveFromFull(fullNet);
          }
          return fetch(req);
        } catch {
          return new Response('Offline media not cached', { status: 503 });
        }
      }),
    );
    return;
  }

  // 2. Navigation requests: network-first with instant cached index.html fallback when offline
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(SHELL_CACHE).then((c) => c.put('./index.html', copy)).catch(() => undefined);
          }
          return res;
        })
        .catch(() =>
          caches.open(SHELL_CACHE).then((c) =>
            c.match('./index.html').then((cached) => cached || c.match('./') || new Response('Offline', { status: 503 })),
          ),
        ),
    );
    return;
  }

  // 3. Static app shell assets (_expo/static/**, fonts, icons): cache-first with safe background refresh
  if (isStaticAsset(url)) {
    event.respondWith(
      caches.open(SHELL_CACHE).then((cache) =>
        cache.match(req, { ignoreSearch: true }).then((cached) => {
          const networkPromise = fetch(req)
            .then((res) => {
              if (isValidAssetResponse(url, res)) {
                cache.put(req, res.clone()).catch(() => undefined);
                return res;
              }
              return cached || new Response('', { status: 504, headers: { 'Content-Type': 'text/plain' } });
            })
            .catch(() => cached || new Response('', { status: 504, headers: { 'Content-Type': 'text/plain' } }));
          return cached || networkPromise;
        }),
      ),
    );
  }
});
