/* Track Ready Offline PWA Service Worker */
const SHELL_CACHE = 'track-ready-shell-20261226-164008';
const TILE_CACHE = 'track-ready-offline-tiles-v1';

const PRECACHE_URLS = [
  './',
  './index.html',
  './security.js',
    './_expo/static/js/web/+not-found-536e23f887292328846852baa09da80c.js',
  './_expo/static/js/web/ackermann-332155d742a0239a46aea594e5e39003.js',
  './_expo/static/js/web/build-95ab1c0ae7590ed561384ef341291057.js',
  './_expo/static/js/web/build-sheet-ffc18f64f911a4d6eb74ca7bc1ef660f.js',
  './_expo/static/js/web/bump-stops-d7901352e8878404f63a2c0fdc6818f0.js',
  './_expo/static/js/web/community-ae00f2c1fcdd9b7fc878f88688ed1777.js',
  './_expo/static/js/web/content-d0012afcb146e62f0143809895beff82.js',
  './_expo/static/js/web/corner-weights-b9c4cc6474be665a22dfb142b4529487.js',
  './_expo/static/js/web/edit-d1d458cd41e88a7e09eac437da72ebcc.js',
  './_expo/static/js/web/entry-0f7c136355df9661b7cba472ea81ffdb.js',
  './_expo/static/js/web/feed-b5f087cea7dfc22107710b0a645e1854.js',
  './_expo/static/js/web/feel-wizard-7aea03152bab59155d89fd161dc0a619.js',
  './_expo/static/js/web/firebaseBackend-7119c6dae4f977549314dc2e0d343e41.js',
  './_expo/static/js/web/four-link-d35e468d2dd76f2f89056427e8205ccd.js',
  './_expo/static/js/web/gallery-9d35e0c09c76d89dab8e504d9619335f.js',
  './_expo/static/js/web/garage-ed8c6f283a641f289eca5130f29dd358.js',
  './_expo/static/js/web/handling-wizard-25e68dd755a591570ed89ea549edcf01.js',
  './_expo/static/js/web/ifs-a03ccd41e207cec3716e78ecfea2c825.js',
  './_expo/static/js/web/index-419a2d2699fc7a21e74da5bd7df9bbd8.js',
  './_expo/static/js/web/index-441f2e2b94631a4cf8a4a5061ca474d0.js',
  './_expo/static/js/web/index-606b90f92f7a4473f8a96d3f5ddcc072.js',
  './_expo/static/js/web/index-8a6e712ce200f653a6cf39807a48e697.js',
  './_expo/static/js/web/index-9e6791e564dbf641e9e73d2025632ed9.js',
  './_expo/static/js/web/index-a4adba782e30bb0b892701c3ceebfdd9.js',
  './_expo/static/js/web/index-a58ecb2a2544af1984cf994619f74013.js',
  './_expo/static/js/web/index-b2ff29e3def43124a2b7d7b56f133f27.js',
  './_expo/static/js/web/index-ba065146c88ba84617e7790f82309eb7.js',
  './_expo/static/js/web/index-be4d87aa4e15b6144c71d8e5ab5bbf36.js',
  './_expo/static/js/web/kitLoader-ac354a3945fd011ccf41ab7990c21012.js',
  './_expo/static/js/web/lap-timer-591d148411cbc38ba9f2e58ab2d8d7fd.js',
  './_expo/static/js/web/learn-c92ad905ae3492b8efb1dae1084886c1.js',
  './_expo/static/js/web/limit-strap-b5949b46f6b39b07344702cab000b784.js',
  './_expo/static/js/web/login-af4d1dd466c1e074daa5cfdf30bf9e33.js',
  './_expo/static/js/web/map-46064aceb26a54c13f51bacc19b8f759.js',
  './_expo/static/js/web/maplibre-gl-0131a5be0be8fdd645cce78293c58407.js',
  './_expo/static/js/web/mod-log-0c1f973f17c1d8ddec08202f69c9ef53.js',
  './_expo/static/js/web/new-75f575ebacd9f1971b0de3d0f9a864d8.js',
  './_expo/static/js/web/new-9507a0838ed7bf2f7becf6cbca03932a.js',
  './_expo/static/js/web/offline-0ca8592dd95a3d1c7cbf2d53d3022064.js',
  './_expo/static/js/web/onboarding-546d42252472d984b540fda581e33550.js',
  './_expo/static/js/web/park-map-1bafda32ba4144110821a536effd0f19.js',
  './_expo/static/js/web/prerun-ec51a877b21cbff1f23a3a4203554d36.js',
  './_expo/static/js/web/Print-9f0284b2d7ee11d28b2a36f6f3e79cc1.js',
  './_expo/static/js/web/profile-abe3a6d618f2f63054e52e081b724980.js',
  './_expo/static/js/web/ride-test-10edb706513cd6ee4bc9518ed1a2b348.js',
  './_expo/static/js/web/route-3a4007166cb9cd23d9180a7108e9092e.js',
  './_expo/static/js/web/service-1ee23683b06965b6cf7b04289b73405d.js',
  './_expo/static/js/web/settings-464392d8c7ef999b1c20cacd337c29b2.js',
  './_expo/static/js/web/sign-in-2fc171f865e7ead4d57954b761947fc8.js',
  './_expo/static/js/web/solo-sag-b1928e50b8e71029d18fc27808364066.js',
  './_expo/static/js/web/spring-stack-8e15dee619aa64b95bf6fee6d5f6adb9.js',
  './_expo/static/js/web/steering-9fdb1bf63b0913182efa71d68e1cf43c.js',
  './_expo/static/js/web/sway-bars-ddd1da65ac69405f7538c0b347b132ba.js',
  './_expo/static/js/web/sxs-adjust-b1422dd8a7f2ef1fa0635591c19ec4c8.js',
  './_expo/static/js/web/track-06a73dc5a210b0a34e63dc61ad1849a1.js',
  './_expo/static/js/web/travel-import-00e523e11a5b793d69e3a432d8787441.js',
  './_expo/static/js/web/tuning-log-a88d21f91b33f87b9cbfd9e19affc3f8.js',
  './_expo/static/js/web/tyre-temps-ba9fc7be98ea2a80a5f09b3beb8cde47.js',
  './_expo/static/js/web/upgrade-4939907cdac65856d66d7c3b475732bd.js',
  './_expo/static/js/web/waypoints-2892c7ffac24eec659220e094ab33a2b.js',
  './_expo/static/js/web/wheel-speed-b3a0763f5c0373349f161b51add1dd3d.js',
  './_expo/static/js/web/wizard-2c0a193b5c625de0f7e3b14e7dbcc819.js',
  './_expo/static/js/web/[handle]-26681b4c80b810b5e2fa5079bd885b29.js',
  './_expo/static/js/web/[id]-0f139569224bd28f97bf360c04e15148.js',
  './_expo/static/js/web/[id]-4135b113e7c011809be552ea7cc9ccc0.js',
  './_expo/static/js/web/[id]-52fb374ce5095ce17b86b5137811f41e.js',
  './_expo/static/js/web/[id]-5f62c5f9099b2df2398e98dfbb73b518.js',
  './_expo/static/js/web/[id]-60ed1b9c4a5bef06e5e0185f7659db3c.js',
  './_expo/static/js/web/[id]-753458bae01a2ff1a4207e0a22213654.js',
  './_expo/static/js/web/[id]-a7cb6332f697bb97ab68cf5a94446547.js',
  './_expo/static/js/web/[id]-fda2317733e0421b112d5f901393212c.js',
  './_expo/static/js/web/[topic]-2cfcd917a786777724ec68081ab84680.js',
  './_expo/static/js/web/_layout-5d68f2e0b22000701d37dece1cf2d811.js',
  './_expo/static/js/web/_layout-677bd2d844c695208279c1fc326a9977.js',
  './_expo/static/js/web/_layout-7eac40ef11742a4393873bcacd44adf7.js',
  './_expo/static/js/web/_layout-9ec7b83c69ee839a9ecac7ce910ea974.js',
  './_expo/static/js/web/_layout-d008cf429780bd94ebadbbe2937ffaec.js',
  './_expo/static/js/web/__common-eca516d3fc11b5abfaa7f691841e4ad9.js',
  './_expo/static/js/web/__expo-metro-runtime-9f1a7b6acd20011e290bc79f0164ae37.js',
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
