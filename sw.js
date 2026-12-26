/* Track Ready Offline PWA Service Worker */
const SHELL_CACHE = 'track-ready-shell-20261226-202732';
const TILE_CACHE = 'track-ready-offline-tiles-v1';

const PRECACHE_URLS = [
  './',
  './index.html',
  './security.js',
    './_expo/static/js/web/+not-found-42b823a9feb1eb5dc22ca2489ffffd4b.js',
  './_expo/static/js/web/ackermann-67f98207283f106d0401eb712d9221d0.js',
  './_expo/static/js/web/build-a514629c601759ed45370677c5c44e2a.js',
  './_expo/static/js/web/build-sheet-b78415e9ce869039d508b971755c0e5d.js',
  './_expo/static/js/web/bump-stops-f8b7037958da0e1beac5f82ff267e411.js',
  './_expo/static/js/web/community-9c87c42e9c9acea31d1d48d8b0cb820d.js',
  './_expo/static/js/web/content-fe111d50f683cee56ff2c2ae20d27af6.js',
  './_expo/static/js/web/corner-weights-ce4f589542168161f034b6d11378526e.js',
  './_expo/static/js/web/edit-d1d458cd41e88a7e09eac437da72ebcc.js',
  './_expo/static/js/web/entry-578f5733176dca8b3d708f5c104b89d4.js',
  './_expo/static/js/web/feed-b5f087cea7dfc22107710b0a645e1854.js',
  './_expo/static/js/web/feel-wizard-4cbc0df83d44767a508ac3b383c4045b.js',
  './_expo/static/js/web/firebaseBackend-b34db09417cd1a4a6bc8dccbf943cec0.js',
  './_expo/static/js/web/four-link-d35e468d2dd76f2f89056427e8205ccd.js',
  './_expo/static/js/web/gallery-9d35e0c09c76d89dab8e504d9619335f.js',
  './_expo/static/js/web/garage-83640e07654ed56acacb1467b16e4752.js',
  './_expo/static/js/web/handling-wizard-04b860420e4e3b232a28ac51d566027d.js',
  './_expo/static/js/web/ifs-d7eff0420998a84997d4d40f6235852e.js',
  './_expo/static/js/web/index-00ae9b206fef03ced122ae1de958af0c.js',
  './_expo/static/js/web/index-225f503c6723e531a695b8c5d11e6ecb.js',
  './_expo/static/js/web/index-5de5c50afe587ebcc84e6536cb718096.js',
  './_expo/static/js/web/index-8a6e712ce200f653a6cf39807a48e697.js',
  './_expo/static/js/web/index-ba065146c88ba84617e7790f82309eb7.js',
  './_expo/static/js/web/index-bc336911c350e3e6ce304cc5f9e3b0a6.js',
  './_expo/static/js/web/index-c637467a769bc038dda9abe278e42bd5.js',
  './_expo/static/js/web/index-cce0a01b5e73ca8461ecae1d8b095e46.js',
  './_expo/static/js/web/index-f1d78232a7faf79d603fec1add82395a.js',
  './_expo/static/js/web/index-f2124e3977de4c485e196e0d7f9205a3.js',
  './_expo/static/js/web/kitLoader-407003d18a6b60680112ebcb1d0e9c1f.js',
  './_expo/static/js/web/lap-timer-57f45d6e217d136b1202de75363bfcff.js',
  './_expo/static/js/web/learn-e4af2b2e0e4c27746fdc5036fb9e816f.js',
  './_expo/static/js/web/limit-strap-e2a3a1e123a96206604cf4550102273d.js',
  './_expo/static/js/web/login-f4cb9ebcef00abea6d2684cb748fc62d.js',
  './_expo/static/js/web/map-49785bae75b72193d02a59949cf3d83c.js',
  './_expo/static/js/web/maplibre-gl-ab80635d6346f6c169bdb42675c4bab3.js',
  './_expo/static/js/web/mod-log-0a6fdf674460b0a91a0fb5ab037bdb68.js',
  './_expo/static/js/web/new-9507a0838ed7bf2f7becf6cbca03932a.js',
  './_expo/static/js/web/new-d3187294883e4517ca8b67a8c13df39a.js',
  './_expo/static/js/web/offline-3006458e310f2a7f12209dd9c1b42397.js',
  './_expo/static/js/web/onboarding-546d42252472d984b540fda581e33550.js',
  './_expo/static/js/web/park-map-e5c7c200b74e9a69980f6a4a43206731.js',
  './_expo/static/js/web/prerun-8b28d0955cd18bfe059651fa024cb089.js',
  './_expo/static/js/web/Print-fb46d28a0d99e466972b2844c75b9337.js',
  './_expo/static/js/web/profile-1d7fe89a71eef4ee304e5f0fe44f8bf4.js',
  './_expo/static/js/web/ride-test-10edb706513cd6ee4bc9518ed1a2b348.js',
  './_expo/static/js/web/route-904ed76f2dc464ec62d91ec4eb7df9e9.js',
  './_expo/static/js/web/service-952985cff49906658d6ff514969123c6.js',
  './_expo/static/js/web/settings-40dbac892729213d072c88e952cba6dd.js',
  './_expo/static/js/web/sign-in-2fc171f865e7ead4d57954b761947fc8.js',
  './_expo/static/js/web/solo-sag-2fe493c3e4b98cd763b388e1ac4e45b2.js',
  './_expo/static/js/web/spring-stack-322d0d877e5e953b39a6c93fc412a138.js',
  './_expo/static/js/web/steering-c0fbbe38218e1bfc4145a5a47fb88c97.js',
  './_expo/static/js/web/sway-bars-c1a49b7ebe7653e65147c9427d54c339.js',
  './_expo/static/js/web/sxs-adjust-7d6953dd8998168388d2207dfe87b8a5.js',
  './_expo/static/js/web/track-06a73dc5a210b0a34e63dc61ad1849a1.js',
  './_expo/static/js/web/travel-import-a6bf11e2e0bebd29d87036f4206564f4.js',
  './_expo/static/js/web/tuning-log-90f868a955eed565ef7bc55dc87ebbd8.js',
  './_expo/static/js/web/tyre-temps-d956de6fc1649756552774cb682ca27d.js',
  './_expo/static/js/web/upgrade-4939907cdac65856d66d7c3b475732bd.js',
  './_expo/static/js/web/waypoints-852c6a32bde50baef3e4f72cc5233b2c.js',
  './_expo/static/js/web/wheel-speed-624092508ea5c0aae3a9343f78117865.js',
  './_expo/static/js/web/wizard-85c079cb8b63221eba920e565bb236bd.js',
  './_expo/static/js/web/[handle]-9d0ab5ab2baadcd69449b6deb994f313.js',
  './_expo/static/js/web/[id]-27fe88823b82964f0367b37a611a2f46.js',
  './_expo/static/js/web/[id]-6aafa327c0ce2f339faea2fb086f3e5b.js',
  './_expo/static/js/web/[id]-753458bae01a2ff1a4207e0a22213654.js',
  './_expo/static/js/web/[id]-b62df12d729e71fda33b514db304846b.js',
  './_expo/static/js/web/[id]-ba9b8c04ef38911d6d18e9188b423e6a.js',
  './_expo/static/js/web/[id]-d9fade6f52fb019de6eb4decaf3c9b4e.js',
  './_expo/static/js/web/[id]-fda2317733e0421b112d5f901393212c.js',
  './_expo/static/js/web/[id]-ffe288d596eae9fcf9f63a6223799b8e.js',
  './_expo/static/js/web/[topic]-6daa6295d3e9c3a7af948c1c3e8841ca.js',
  './_expo/static/js/web/_layout-5d68f2e0b22000701d37dece1cf2d811.js',
  './_expo/static/js/web/_layout-677bd2d844c695208279c1fc326a9977.js',
  './_expo/static/js/web/_layout-7eac40ef11742a4393873bcacd44adf7.js',
  './_expo/static/js/web/_layout-cb02077a910039f37d64601b71e81124.js',
  './_expo/static/js/web/_layout-d008cf429780bd94ebadbbe2937ffaec.js',
  './_expo/static/js/web/__common-cfe7cbc1dd26bda35423b6901114ec45.js',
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
