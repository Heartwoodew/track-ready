/* Track Ready Offline PWA Service Worker */
const SHELL_CACHE = 'track-ready-shell-20261229-183616';
const TILE_CACHE = 'track-ready-offline-tiles-v1';
const MEDIA_CACHE = 'track-ready-media-v1';

const PRECACHE_URLS = [
  './',
  './index.html',
  './security.js',
  './goatcounter-spa.js',
    './_expo/static/js/web/AustralianCircuitsCard-a5f113bc16bbb4c35cf2185c28bcd2dc.js',
  './_expo/static/js/web/designPackageView-dac5795d0f98bf85bca895b45483a846.js',
  './_expo/static/js/web/entry-2035b77159229ff773e45c64f228563e.js',
  './_expo/static/js/web/firebaseBackend-7874b2ad360611eccc34c5820b829ad3.js',
  './_expo/static/js/web/GoogleStyleMapScreen-59d06d8438b57b49b6a6fd7427684244.js',
  './_expo/static/js/web/index-27b3114b0a11c8341e416bd0f0e6d1b4.js',
  './_expo/static/js/web/index-63e3753b453337ff92476e84b0bf2969.js',
  './_expo/static/js/web/kitLoader-6a299510434262d01a0cc2e3b09c65fe.js',
  './_expo/static/js/web/LapTimerScreen-6d6865f338961983096b2c92c730809e.js',
  './_expo/static/js/web/maplibre-gl-fd4922c6b8506b0784824865d72f5cfc.js',
  './_expo/static/js/web/Print-d7086c5547811c73b3a92731702d15cb.js',
  './_expo/static/js/web/SpeedwayTracksCard-be4f262b2164003dde27ca9bcd25d92a.js',
  './_expo/static/js/web/Viewport3D-e1bc49c1a3aeca864ce133d318c4301b.js',
  './_expo/static/js/web/__expo-metro-runtime-9f1a7b6acd20011e290bc79f0164ae37.js',
  './_expo/static/js/web/__shared-152de841d2cbd633-db9d0167d104a1eadf99b70011c437aa.js',
  './_expo/static/js/web/__shared-1f91b9f958899cf3-e888c12c60ffb29bb0fa97a617c29bd0.js',
  './_expo/static/js/web/__shared-3f0bac93365f0755-cb2e31281d81901e5aae4c1a3b845011.js',
  './_expo/static/js/web/__shared-45896df482d3857c-05b290cd52cebdb99471ecb18fe0e5d9.js',
  './_expo/static/js/web/__shared-8eab4dc8f2ef24ed-1beb8afac46478429bc9d3ef06860625.js',
  './_expo/static/js/web/__shared-a0aa448206bbfb17-d20252156f633e077120612c24e4a257.js',
  './_expo/static/js/web/__shared-b530516fac292c93-bd55e6406430774653a7f9dc1efd6d9a.js',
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
