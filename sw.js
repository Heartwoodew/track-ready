/* Track Ready Offline PWA Service Worker */
const SHELL_CACHE = 'track-ready-shell-20261226-130223';
const TILE_CACHE = 'track-ready-offline-tiles-v1';

const PRECACHE_URLS = [
  './',
  './index.html',
  './security.js',
    './_expo/static/js/web/+not-found-f158f161495c5ca561b098828dc7a070.js',
  './_expo/static/js/web/ackermann-20c6f962e582ecb381c8bb6c19a2c880.js',
  './_expo/static/js/web/build-62099806dceacb9aee7cc334dde6ac58.js',
  './_expo/static/js/web/build-sheet-cd9d4359db398892fb3eea40395ae5ef.js',
  './_expo/static/js/web/bump-stops-484f14e8c5799a33d15e88913d429780.js',
  './_expo/static/js/web/community-7879145841c8268ac130fe210c816441.js',
  './_expo/static/js/web/content-c598657347c714192c3a005ec328859b.js',
  './_expo/static/js/web/corner-weights-326edf5321585f77aab491e85a6c1cc7.js',
  './_expo/static/js/web/edit-b07426ad3510d481f6d1de236bc8e52c.js',
  './_expo/static/js/web/entry-bf948f984261019ba56907074f7fed4b.js',
  './_expo/static/js/web/feed-417b498c6c65d10db75ea9b60ccedf6a.js',
  './_expo/static/js/web/feel-wizard-409ad4216a2383b015ea8f91efda8c8a.js',
  './_expo/static/js/web/firebaseBackend-995736139040c9e258b4f566fa94ead7.js',
  './_expo/static/js/web/four-link-f78c41aa141a8348e1bbeb9db52c2a3e.js',
  './_expo/static/js/web/gallery-ffffe738aa9c331cacaf13b74750075b.js',
  './_expo/static/js/web/garage-0df7c3fb62365c455a43ec9516d886c6.js',
  './_expo/static/js/web/handling-wizard-6edffe7b2a71a246d1e46a1dfd3d6281.js',
  './_expo/static/js/web/ifs-527e1e7d3f907b44b576768373964050.js',
  './_expo/static/js/web/index-0236f23e13b7d70cfcc4b8968e95c042.js',
  './_expo/static/js/web/index-21fa013fa3a46d0d36a7be661c69ffdb.js',
  './_expo/static/js/web/index-2bedf16bf0b31cb35ccfbd2662a1017b.js',
  './_expo/static/js/web/index-48b73de29daafd617f88464c534155f1.js',
  './_expo/static/js/web/index-76eca6420360158a370611ae6ad16739.js',
  './_expo/static/js/web/index-afbeadeaed1433d650fe5fd5237bbeca.js',
  './_expo/static/js/web/index-b04137ad0b76d5031a805f896dada8c1.js',
  './_expo/static/js/web/index-f1468bef9829f69532106e11fb271563.js',
  './_expo/static/js/web/index-fdc13981cc57caa15f7a374a0b294721.js',
  './_expo/static/js/web/index-ff9d0079dd55ea532e24d091e82bd9b7.js',
  './_expo/static/js/web/kitLoader-20b4a44bda6d9de8eb0ea23ece57665f.js',
  './_expo/static/js/web/learn-707269e4185e7b5db11c2e46454ea3e0.js',
  './_expo/static/js/web/limit-strap-014a55e5f068b880f9cfd45debc177ee.js',
  './_expo/static/js/web/login-5571499c766ed03ce2e651d51af26481.js',
  './_expo/static/js/web/map-40cc201f0499462987ccb2696f28fa4f.js',
  './_expo/static/js/web/maplibre-gl-6b184e839423b84ddbbf3b4035d483ca.js',
  './_expo/static/js/web/mod-log-42e9ea747e4478ee60a11786fcb02304.js',
  './_expo/static/js/web/new-54de455dc1c1051f92c1475a01f07451.js',
  './_expo/static/js/web/new-e335e81beb6fa6177c68482c2d5c800f.js',
  './_expo/static/js/web/offline-4fe73255d9d3104995f2e71e9c1e8218.js',
  './_expo/static/js/web/onboarding-e0a0ab7e3c65e4899a3e57d876e6432c.js',
  './_expo/static/js/web/park-map-962502a55fa82513fa14b5f0c3ad2829.js',
  './_expo/static/js/web/prerun-726db1cd0c8efb94ac6342f0cb41c76a.js',
  './_expo/static/js/web/Print-b3eba24c0d653a961ca75d1292494349.js',
  './_expo/static/js/web/profile-62e27308cf6dc08935ea99d91f0e3f4a.js',
  './_expo/static/js/web/ride-test-be42eaa8ed0cdb1d0cb4252e3bc51d2c.js',
  './_expo/static/js/web/route-83206676ed2293b551625ec1e502455a.js',
  './_expo/static/js/web/service-804190d350c9f228405dde96e29ea918.js',
  './_expo/static/js/web/settings-268d7022c6554fd1354a827374f3bb34.js',
  './_expo/static/js/web/sign-in-ccf059eb7469cf597f6f28b94e04c37b.js',
  './_expo/static/js/web/solo-sag-3cdf81bebc76445fd61bd82203993b44.js',
  './_expo/static/js/web/spring-stack-d0e099fba24700a6ca6c299ad3bd0ab5.js',
  './_expo/static/js/web/steering-c3b839f404556efa4bd9e48992557ff1.js',
  './_expo/static/js/web/sway-bars-45674c49774e1e9eae570d4605989504.js',
  './_expo/static/js/web/sxs-adjust-f2a5eb0ad93b7e047b5c7999618f6fb7.js',
  './_expo/static/js/web/track-4a296bf5bbaf6160d18b64156ba7c8fb.js',
  './_expo/static/js/web/travel-import-96d6103b570a17a533fe99d821df5281.js',
  './_expo/static/js/web/tuning-log-668f1047474bc88d4c34a0f6876dfb93.js',
  './_expo/static/js/web/tyre-temps-e0c3694641beaf84b90a8bc216181e1b.js',
  './_expo/static/js/web/upgrade-c1d53a2ef6e032540f38feb08ebe0952.js',
  './_expo/static/js/web/waypoints-4cfc5e2f683ecbc7767ea1e11155ba07.js',
  './_expo/static/js/web/wheel-speed-9080c67f88cc4a122ae5d9f59871006f.js',
  './_expo/static/js/web/wizard-4bffd753989f0e6416c83af522c51263.js',
  './_expo/static/js/web/[handle]-7a5c9438fa2af50c4f1416d41651de8f.js',
  './_expo/static/js/web/[id]-25d7c5cf0519efb4b1610807375bc5a2.js',
  './_expo/static/js/web/[id]-51ceab1b5319c804c5c7ec6b47dcf50b.js',
  './_expo/static/js/web/[id]-6de168dfd186ebe8e7242fb7f7264c74.js',
  './_expo/static/js/web/[id]-82d30c4bda5f4800e51a4cefd8c7224d.js',
  './_expo/static/js/web/[id]-99f783df9df0e0838a599e9fee9755c2.js',
  './_expo/static/js/web/[id]-cd52f75f51de2ac76641f52cc0c40a1f.js',
  './_expo/static/js/web/[id]-cd6ce4f4de47f904e0ba370aadc5e4a0.js',
  './_expo/static/js/web/[id]-fdf9cbb05351de7bebab11c6b2136529.js',
  './_expo/static/js/web/[topic]-e33b25218bdf9dfbdce3d47df0656600.js',
  './_expo/static/js/web/_layout-05978bd2f5fade60fa64a47660b059cb.js',
  './_expo/static/js/web/_layout-2205605cfceb108c05b644510b9e5924.js',
  './_expo/static/js/web/_layout-55bbf19bbbde813ea120fe13539fb76e.js',
  './_expo/static/js/web/_layout-a020ab595d7b8d0b00e0700a9c6c6ed6.js',
  './_expo/static/js/web/_layout-c10ee72630296d4117226ee0bb5aafe4.js',
  './_expo/static/js/web/__common-46a62e1f71475c79af0a4e484caac10b.js',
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
