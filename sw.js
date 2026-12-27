/* Track Ready Offline PWA Service Worker */
const SHELL_CACHE = 'track-ready-shell-20261227-155322';
const TILE_CACHE = 'track-ready-offline-tiles-v1';

const PRECACHE_URLS = [
  './',
  './index.html',
  './security.js',
    './_expo/static/js/web/+not-found-7e05d4b3ebfe486ca398847e0e4e251d.js',
  './_expo/static/js/web/ackermann-b2711b66b82efef0baadb79f025fbd5e.js',
  './_expo/static/js/web/build-54009aa56d4c6201a11d1a7222462c91.js',
  './_expo/static/js/web/build-sheet-a3cea6fdc0b021cd0539d4e361624ce9.js',
  './_expo/static/js/web/bump-stops-c31f35f89a739258fce0b3f21b7e15f7.js',
  './_expo/static/js/web/community-5b17ddcf3f27f5880b37f44cd1f763c3.js',
  './_expo/static/js/web/content-43e7287f9238bd076df20be87906f8e3.js',
  './_expo/static/js/web/corner-weights-00ae4449923bc4d5209a687deb9bffc6.js',
  './_expo/static/js/web/edit-ad58ce45a1563ce081ce6cce67ad70ee.js',
  './_expo/static/js/web/entry-92ef06af0dd9874bd7a3a1b062115db0.js',
  './_expo/static/js/web/feed-fb66f2c0988d06f2900d3de0a2b0c745.js',
  './_expo/static/js/web/feel-wizard-7ddc52e9238d370e869df95442f1f722.js',
  './_expo/static/js/web/firebaseBackend-9ea7784801b02cd15c38f99993630b27.js',
  './_expo/static/js/web/four-link-d35e468d2dd76f2f89056427e8205ccd.js',
  './_expo/static/js/web/gallery-d017e7addfa9e7884a64a36dd033ec3b.js',
  './_expo/static/js/web/garage-e4435a55a6129fcf4771c8a0ece51bc2.js',
  './_expo/static/js/web/handling-wizard-1ef026275bb0e234396a0164ed9fb55c.js',
  './_expo/static/js/web/ifs-b4552bd9162bca34cdad5ec7d740584c.js',
  './_expo/static/js/web/index-0286c7b6a7c469994d25ccc8f0d7b407.js',
  './_expo/static/js/web/index-2a96a3ea88e6692f93970a56e4f4725f.js',
  './_expo/static/js/web/index-2f9732179d0bcb30c1945ba1da22e274.js',
  './_expo/static/js/web/index-38bea8b0f20716c5383d97ba3278f349.js',
  './_expo/static/js/web/index-5eab8cb1c0625cd4ed18604b53f0d93f.js',
  './_expo/static/js/web/index-a1825cc5da29fafb74f3c9d2536eec7b.js',
  './_expo/static/js/web/index-bb5fa1510add526bf081024b6794739f.js',
  './_expo/static/js/web/index-cd554b39e36739a215c253763d9cad8b.js',
  './_expo/static/js/web/index-dc8da5a9aca573bb3abc073588507b2c.js',
  './_expo/static/js/web/index-e82045ff05f7429eff68bad37ee7c814.js',
  './_expo/static/js/web/kitLoader-db02c21a71d3257704e8c1ed1de7b9ec.js',
  './_expo/static/js/web/lap-timer-b6591fe8d2b6ab5974666aca69d388c2.js',
  './_expo/static/js/web/learn-7d9b5d060514ec3d4b07ece52f0db4c4.js',
  './_expo/static/js/web/limit-strap-08f52063d96dc83c69dc90c6aa39469e.js',
  './_expo/static/js/web/login-8b510b5f48d330fc27f55d837e92f8cc.js',
  './_expo/static/js/web/map-df37cb0c5f4863a28a5c1606971a7ee7.js',
  './_expo/static/js/web/maplibre-gl-8080759d0392767534e8f510fc4b3937.js',
  './_expo/static/js/web/mod-log-89e299d098c0447de4cdcce6486ed851.js',
  './_expo/static/js/web/new-6bf01eda0a3fc8c09d32ce21020d65f5.js',
  './_expo/static/js/web/new-f35c5434281112274da3db21e4c42e90.js',
  './_expo/static/js/web/offline-bf1110c774e01b1fc38770c60782b113.js',
  './_expo/static/js/web/onboarding-77cf16066e2e4747b3e18cb8e8b3349c.js',
  './_expo/static/js/web/park-map-ce836c5fcd3967422770b9e43f5c1d95.js',
  './_expo/static/js/web/prerun-938af241a766a913fb5f0a0feb7a1cb9.js',
  './_expo/static/js/web/Print-3e0237ccb0ae08c429f9def6dc6fa1ec.js',
  './_expo/static/js/web/profile-91735042b4b3703efa4a87c5325ae957.js',
  './_expo/static/js/web/ride-test-40cafcf42dec096953479d3512b95487.js',
  './_expo/static/js/web/route-58f0ba06bab5f5fded0a4d1ac660b711.js',
  './_expo/static/js/web/service-f6833a02c7846ef3e84d80350ae63f3b.js',
  './_expo/static/js/web/settings-5d24ceed14fd2fd96d5f47ecefc1c2e6.js',
  './_expo/static/js/web/sign-in-3f8942b4d9f0a55032c18e719d86cab0.js',
  './_expo/static/js/web/solo-sag-a13503b88844b94c02e1c79f7233756f.js',
  './_expo/static/js/web/spring-stack-183048541bdd48382461b1199f04d2a7.js',
  './_expo/static/js/web/steering-30be4f56d04b69df1497962b431c1d93.js',
  './_expo/static/js/web/sway-bars-0da9711f628b02199d5e5ebec4061d36.js',
  './_expo/static/js/web/sxs-adjust-b11d2228487976e43ec5dddc10c88efd.js',
  './_expo/static/js/web/track-06a73dc5a210b0a34e63dc61ad1849a1.js',
  './_expo/static/js/web/travel-import-d525bb492a301f1eb2affd800a9878e4.js',
  './_expo/static/js/web/tuning-log-c619b8929407ae6a6ff10384d39b3084.js',
  './_expo/static/js/web/tyre-temps-684e0f04da7c7066c9a65c63cea794ee.js',
  './_expo/static/js/web/upgrade-5590f388f26a35f73f94331720fe6915.js',
  './_expo/static/js/web/waypoints-11c6e9d2d5eacbae18435a37e6306741.js',
  './_expo/static/js/web/wheel-speed-b1e7b7cd3b27afd6c489722fdb2f4a36.js',
  './_expo/static/js/web/wizard-1413ccc81e2bcdf989f0a90f880fcf22.js',
  './_expo/static/js/web/[handle]-2510c2ad9425966ad018d6ddb8c4c39e.js',
  './_expo/static/js/web/[id]-02d69f106cf83ba0c503012486f11bf9.js',
  './_expo/static/js/web/[id]-0a921f9d08e1b8673b7fbcd441571b0f.js',
  './_expo/static/js/web/[id]-2bea49be5691e8e91163def7bb3ae0f5.js',
  './_expo/static/js/web/[id]-4f41bee9f956bf5c0f7b8a4c0d81277a.js',
  './_expo/static/js/web/[id]-753458bae01a2ff1a4207e0a22213654.js',
  './_expo/static/js/web/[id]-b38e92030da6dfa7721c7f832aaddc08.js',
  './_expo/static/js/web/[id]-c90502797b8bbe6d1f37fec2128c761f.js',
  './_expo/static/js/web/[id]-dee1f311c86dc2317d754d597c360172.js',
  './_expo/static/js/web/[topic]-a6cd1dfb3348bd4fd29a6b7ea630eb65.js',
  './_expo/static/js/web/_layout-4919ad36bc967ead8cda49f30070cb01.js',
  './_expo/static/js/web/_layout-677bd2d844c695208279c1fc326a9977.js',
  './_expo/static/js/web/_layout-7eac40ef11742a4393873bcacd44adf7.js',
  './_expo/static/js/web/_layout-860b7dd68ff387a79d779abd01276a33.js',
  './_expo/static/js/web/_layout-d008cf429780bd94ebadbbe2937ffaec.js',
  './_expo/static/js/web/__common-6e7bc1b159f724d7c89a81bb8532b30e.js',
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
