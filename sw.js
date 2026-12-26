/* Track Ready Offline PWA Service Worker */
const SHELL_CACHE = 'track-ready-shell-20261227-090919';
const TILE_CACHE = 'track-ready-offline-tiles-v1';

const PRECACHE_URLS = [
  './',
  './index.html',
  './security.js',
    './_expo/static/js/web/+not-found-e32a4edb485b25f73fe9d86987848549.js',
  './_expo/static/js/web/ackermann-248f280e34b21d4c0c12208c22b5c5c3.js',
  './_expo/static/js/web/build-79ee84557e3d638249d3d454bb9a5831.js',
  './_expo/static/js/web/build-sheet-126ce8c27c15fdc5d7edeb6e22fac6f9.js',
  './_expo/static/js/web/bump-stops-b1d3e76d239bcf5b5da537eb3745f6f2.js',
  './_expo/static/js/web/community-7cf7551bbba755908a7f5bfec798df23.js',
  './_expo/static/js/web/content-fe111d50f683cee56ff2c2ae20d27af6.js',
  './_expo/static/js/web/corner-weights-bec0d5bd633570d5d86caaffbe8db266.js',
  './_expo/static/js/web/edit-d1d458cd41e88a7e09eac437da72ebcc.js',
  './_expo/static/js/web/entry-485f6550b4410c679e55597b4754d0ac.js',
  './_expo/static/js/web/feed-b5f087cea7dfc22107710b0a645e1854.js',
  './_expo/static/js/web/feel-wizard-d95a3c9a252edbcffaa1fdc61b7ac9de.js',
  './_expo/static/js/web/firebaseBackend-38cdaaf4d4696b4b422fbd820052972b.js',
  './_expo/static/js/web/four-link-d35e468d2dd76f2f89056427e8205ccd.js',
  './_expo/static/js/web/gallery-9d35e0c09c76d89dab8e504d9619335f.js',
  './_expo/static/js/web/garage-83640e07654ed56acacb1467b16e4752.js',
  './_expo/static/js/web/handling-wizard-2f74235491391308b1b4584d11455f16.js',
  './_expo/static/js/web/ifs-9c575e16364651395b79ede687f39b3b.js',
  './_expo/static/js/web/index-4a871c3db79e07e34931a0f710b49cbb.js',
  './_expo/static/js/web/index-52af6af42dda09966f078bec5afb369f.js',
  './_expo/static/js/web/index-67c5e0bd009581a5f00abeba38fe4de8.js',
  './_expo/static/js/web/index-8a6e712ce200f653a6cf39807a48e697.js',
  './_expo/static/js/web/index-ba065146c88ba84617e7790f82309eb7.js',
  './_expo/static/js/web/index-cce0a01b5e73ca8461ecae1d8b095e46.js',
  './_expo/static/js/web/index-e2a095c64e1b8086c656662b1e630b1c.js',
  './_expo/static/js/web/index-f2124e3977de4c485e196e0d7f9205a3.js',
  './_expo/static/js/web/index-f78e6e88d0829b3e585d6fea782d6570.js',
  './_expo/static/js/web/index-f81c5f18eba87c4a6f3bd0ff0c5a4cf3.js',
  './_expo/static/js/web/kitLoader-8490ca1b3cf7890713315c8e0f3c3ff9.js',
  './_expo/static/js/web/lap-timer-c8d9ca105cfc9d76a18cc127f52ddf26.js',
  './_expo/static/js/web/learn-e4af2b2e0e4c27746fdc5036fb9e816f.js',
  './_expo/static/js/web/limit-strap-18ae4662a76864230943534010485384.js',
  './_expo/static/js/web/login-9b1776742d25c3cd12493bf1e43f725b.js',
  './_expo/static/js/web/map-bdedd22383ac5397199863f2cbfdd748.js',
  './_expo/static/js/web/maplibre-gl-3d51daad86f67763832e5486287c1eaa.js',
  './_expo/static/js/web/mod-log-0a6fdf674460b0a91a0fb5ab037bdb68.js',
  './_expo/static/js/web/new-9507a0838ed7bf2f7becf6cbca03932a.js',
  './_expo/static/js/web/new-d3187294883e4517ca8b67a8c13df39a.js',
  './_expo/static/js/web/offline-3006458e310f2a7f12209dd9c1b42397.js',
  './_expo/static/js/web/onboarding-546d42252472d984b540fda581e33550.js',
  './_expo/static/js/web/park-map-a85c102ce731b5e37fd51be87862abd0.js',
  './_expo/static/js/web/prerun-cb67b68b24e3d0dab427ef6db36a499f.js',
  './_expo/static/js/web/Print-fe7b3f565f3140f3c1e4b99cdddd7a63.js',
  './_expo/static/js/web/profile-22912d0dc8e5316f465dab84be1212c5.js',
  './_expo/static/js/web/ride-test-10edb706513cd6ee4bc9518ed1a2b348.js',
  './_expo/static/js/web/route-904ed76f2dc464ec62d91ec4eb7df9e9.js',
  './_expo/static/js/web/service-5de641ebd1bc89a781f5178b1d497cdf.js',
  './_expo/static/js/web/settings-0c736056e56c88c8f37bc8cbe7d21575.js',
  './_expo/static/js/web/sign-in-2fc171f865e7ead4d57954b761947fc8.js',
  './_expo/static/js/web/solo-sag-73d7e111cbe7ff1a9aa10d484759d9e5.js',
  './_expo/static/js/web/spring-stack-2472e60ed1c83b03030d6b62ac625cd4.js',
  './_expo/static/js/web/steering-ba08d7dfa566c84e78c31dcd051ab710.js',
  './_expo/static/js/web/sway-bars-abf1d1a42fc61a3481e48f58234127ef.js',
  './_expo/static/js/web/sxs-adjust-b61c45d767852702f4a225b9ffe25ba1.js',
  './_expo/static/js/web/track-06a73dc5a210b0a34e63dc61ad1849a1.js',
  './_expo/static/js/web/travel-import-331dc2a54b45c62bcff724554d5b32d7.js',
  './_expo/static/js/web/tuning-log-a54b06d78ef1946b7dcc99b19b0896e7.js',
  './_expo/static/js/web/tyre-temps-f62956cc828d5bc647d0e91a4bf57190.js',
  './_expo/static/js/web/upgrade-4939907cdac65856d66d7c3b475732bd.js',
  './_expo/static/js/web/waypoints-852c6a32bde50baef3e4f72cc5233b2c.js',
  './_expo/static/js/web/wheel-speed-422b86d589a9c02588816833264939ea.js',
  './_expo/static/js/web/wizard-6277d4d29c672fdf41704b314dac466a.js',
  './_expo/static/js/web/[handle]-1c4da74fa8c363436f15e768fb13fcff.js',
  './_expo/static/js/web/[id]-3621ea013bb99161c583d382011bcb6d.js',
  './_expo/static/js/web/[id]-37494c509225344aa8379d785ae6a463.js',
  './_expo/static/js/web/[id]-3d221362e6cb8e213a9ac43930b53cb8.js',
  './_expo/static/js/web/[id]-6aafa327c0ce2f339faea2fb086f3e5b.js',
  './_expo/static/js/web/[id]-753458bae01a2ff1a4207e0a22213654.js',
  './_expo/static/js/web/[id]-f2a784f2fa57004c6f7d75621c916e14.js',
  './_expo/static/js/web/[id]-fda2317733e0421b112d5f901393212c.js',
  './_expo/static/js/web/[id]-ffe288d596eae9fcf9f63a6223799b8e.js',
  './_expo/static/js/web/[topic]-7722580b34d1446a225b00cce63e8a81.js',
  './_expo/static/js/web/_layout-5d68f2e0b22000701d37dece1cf2d811.js',
  './_expo/static/js/web/_layout-677bd2d844c695208279c1fc326a9977.js',
  './_expo/static/js/web/_layout-7eac40ef11742a4393873bcacd44adf7.js',
  './_expo/static/js/web/_layout-cb02077a910039f37d64601b71e81124.js',
  './_expo/static/js/web/_layout-d008cf429780bd94ebadbbe2937ffaec.js',
  './_expo/static/js/web/__common-2c812eb8a82d99c601f9686b082d739f.js',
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
