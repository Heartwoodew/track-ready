/* Track Ready Offline PWA Service Worker */
const SHELL_CACHE = 'track-ready-shell-20270101-150200';
const TILE_CACHE = 'track-ready-offline-tiles-v1';
const MEDIA_CACHE = 'track-ready-media-v1';

const PRECACHE_URLS = [
  './',
  './index.html',
  './security.js',
  './goatcounter-spa.js',
    './_expo/static/js/web/AustralianCircuitsCard-7f8b068f7ea1dbb0efe2e373d542e764.js',
  './_expo/static/js/web/designPackageView-0398d39e2662acf668b4e8105a15c3c1.js',
  './_expo/static/js/web/entry-352145a6f358d7688ebcb79c9d11904c.js',
  './_expo/static/js/web/firebaseBackend-a35ebc3c4b7871f14371dc6ad2179039.js',
  './_expo/static/js/web/GoogleStyleMapScreen-7d459d48fe07082a59d0e3e7b202613e.js',
  './_expo/static/js/web/index-19cf9138b74d3f5f436ed00103527157.js',
  './_expo/static/js/web/kitLoader-35299637ec8f99b70791a657cd90d014.js',
  './_expo/static/js/web/LapTimerScreen-7b246121ffcb8e62877073988b18c17f.js',
  './_expo/static/js/web/maplibre-gl-6916bbe55afc568e29f3eaa46cf131ad.js',
  './_expo/static/js/web/Print-2ed1522ed86a166ae1957bb43f9f9eba.js',
  './_expo/static/js/web/SpeedwayTracksCard-5f9837d2b8cdf0f24243e1b47bb9fd13.js',
  './_expo/static/js/web/Viewport3D-568b9ed0f2a4f96573de05914740c9b5.js',
  './_expo/static/js/web/__expo-metro-runtime-9f1a7b6acd20011e290bc79f0164ae37.js',
  './_expo/static/js/web/__shared-152de841d2cbd633-44906e8cd403b30964944bf283982951.js',
  './_expo/static/js/web/__shared-1f91b9f958899cf3-ed4d5e8aaf3051f867e208e5b65e326a.js',
  './_expo/static/js/web/__shared-3f0bac93365f0755-4cf07c6f0cc6c1912db02fb860e1baf2.js',
  './_expo/static/js/web/__shared-45896df482d3857c-68f15c065748e102ba0a66a821d19758.js',
  './_expo/static/js/web/__shared-8eab4dc8f2ef24ed-4916333eaf4073ad754803b1b1bea25d.js',
  './_expo/static/js/web/__shared-a0aa448206bbfb17-c14db0bf6f4cbd11fbef116cf12a2ab0.js',
  './_expo/static/js/web/__shared-b530516fac292c93-9907e11dd7219f6a55dccc17f82d58c3.js',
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
