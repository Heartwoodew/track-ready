/* Track Ready Offline PWA Service Worker */
const SHELL_CACHE = 'track-ready-shell-20261229-162920';
const TILE_CACHE = 'track-ready-offline-tiles-v1';
const MEDIA_CACHE = 'track-ready-media-v1';

const PRECACHE_URLS = [
  './',
  './index.html',
  './security.js',
  './goatcounter-spa.js',
    './_expo/static/js/web/AustralianCircuitsCard-2173fafaed3f986a47c3c2759c7d0b12.js',
  './_expo/static/js/web/designPackageView-120e35b5203d49d73afca13c1e02d74a.js',
  './_expo/static/js/web/entry-33860a8467d5793a2af1057abf194605.js',
  './_expo/static/js/web/firebaseBackend-7ddde6e9923f4b67403f86633941d086.js',
  './_expo/static/js/web/GoogleStyleMapScreen-1d016d57ac86b77274d21d60e7c90def.js',
  './_expo/static/js/web/index-e3884a783967b26918c0666b1a8cb9c1.js',
  './_expo/static/js/web/index-ec3edc6d62502042ad74f4d6bb2ae068.js',
  './_expo/static/js/web/kitLoader-1604e3996aaadf38e7a45c9dd19a543c.js',
  './_expo/static/js/web/LapTimerScreen-794bde3e550d8638813c5773713b10b4.js',
  './_expo/static/js/web/maplibre-gl-8039dfbb7bbe90a67de4f423804c4421.js',
  './_expo/static/js/web/Print-df715a0d27db00f06524f937a812c5d9.js',
  './_expo/static/js/web/SpeedwayTracksCard-be46268cd7c262f80b1794d60e632f4e.js',
  './_expo/static/js/web/Viewport3D-d4274b3e0d740ee1442a0b324f34f7b7.js',
  './_expo/static/js/web/__expo-metro-runtime-9f1a7b6acd20011e290bc79f0164ae37.js',
  './_expo/static/js/web/__shared-152de841d2cbd633-f1d1d6161adb1e617683f8d7d6c56a1b.js',
  './_expo/static/js/web/__shared-1f91b9f958899cf3-a63771b616e47020ee7cef1fdbbe9c12.js',
  './_expo/static/js/web/__shared-3f0bac93365f0755-0637d3e5d48dd2f30a1c9c1b8ecf7b3c.js',
  './_expo/static/js/web/__shared-45896df482d3857c-fc9aed2fed3a53eee35eb2a36574ed45.js',
  './_expo/static/js/web/__shared-8eab4dc8f2ef24ed-d7fcb3777b1871b3e1c831f0cf90c2fa.js',
  './_expo/static/js/web/__shared-a0aa448206bbfb17-17fc1982f62adcc4ad42448785685238.js',
  './_expo/static/js/web/__shared-b530516fac292c93-d78fda35ad77a760c8c35ccc8bf24c1c.js',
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
