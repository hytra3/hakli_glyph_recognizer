// Hakli Glyph Recognizer - Service Worker
// Network First for same-origin app code (no stale .js after deploy);
// a separate UNVERSIONED "stable" cache holds the heavy immutable deps
// (OpenCV.js, chart+templates, libraries) so offline recognition survives
// both a fresh install and every deploy.

const CACHE_VERSION = 'v261230a';
const CACHE_NAME = `hakli-${CACHE_VERSION}`;          // app shell (versioned)
const RUNTIME_CACHE = `hakli-runtime-${CACHE_VERSION}`; // same-origin app code (versioned)
const STABLE_CACHE = 'hakli-stable-v1';               // heavy immutable deps (NOT purged on deploy)

// The app itself. Without all of these it can't open offline, so if one fails to
// download the install fails too: the previous version stays in charge and the
// browser tries again later.
const ESSENTIAL_ASSETS = [
  './',
  './index.html',
  `./dist/app.js?v=${CACHE_VERSION.slice(1)}`,
  `./dist/app.css?v=${CACHE_VERSION.slice(1)}`
];

// Small shell files to cache on install (resilient, per-item).
const CORE_ASSETS = [
  './splash-icon.webp',
  './header-logo.webp',
  './favicon.ico',
  './favicon-96x96.png',
  './icon-192.png',
  './apple-touch-icon.png',
  './manifest.json',
  './manifest-viewer.json',
  './script.html',
  './fonts/DhofariHakli-Regular.woff2'
];

// Heavy, (near-)immutable deps required for offline recognition.
// These go in STABLE_CACHE and persist across deploys.
//  - opencv.js            : WASM CV engine (~10MB), never changes between deploys
//  - Hakli_glyphs.JSON    : the chart + all 66 templates embedded as data: URIs
//  - React + ReactDOM, jsPDF : libraries, with their version in the file name
// Each is downloaded once. If a file changes, change its name or STABLE_CACHE.
const STABLE_SAME_ORIGIN = [
  './dist/react-18.3.1.js',
  './Hakli_glyphs.JSON',
  './opencv.js',
  './dist/jspdf-2.5.1.js'
];
// The chart changes occasionally (community adds glyphs); serve it
// stale-while-revalidate so it is offline-safe AND self-freshens online.
const SWR_PATHS = ['/Hakli_glyphs.JSON'];

// Cache each URL independently so one failure can't abort the whole batch
// (the old cache.addAll was atomic — a single 404 cached nothing).
// 'no-cache' asks the server whether the browser's copy is still current, so a file
// the page has just loaded isn't downloaded a second time.
async function cacheEachInto(cacheName, urls) {
  const cache = await caches.open(cacheName);
  const results = await Promise.allSettled(
    urls.map(async (url) => {
      const res = await fetch(url, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`bad status ${res.status} for ${url}`);
      await cache.put(url, res);
    })
  );
  const failed = results.filter((r) => r.status === 'rejected');
  failed.forEach((r) => console.warn('[SW] precache skipped:', r.reason && r.reason.message));
  console.log(`[SW] precached ${urls.length - failed.length}/${urls.length} into ${cacheName}`);
  return failed.length === 0;
}

// A heavy file from the stable cache, downloading it only if it isn't there yet.
// Concurrent requests for the same file share one download.
const stableDownloads = new Map();
async function stableFile(url) {
  const cache = await caches.open(STABLE_CACHE);
  const cached = await cache.match(url);
  if (cached) return cached;
  if (!stableDownloads.has(url)) {
    stableDownloads.set(url, (async () => {
      const res = await fetch(url);
      if (res.ok) await cache.put(url, res.clone());
      return res;
    })().finally(() => stableDownloads.delete(url)));
  }
  return (await stableDownloads.get(url)).clone();
}

// One at a time, in order, so a slow connection finishes something useful first.
async function warmStable() {
  for (const path of STABLE_SAME_ORIGIN) {
    try { await stableFile(new URL(path, self.location.href).href); }
    catch (e) { console.warn('[SW] not stored for offline yet:', path, e.message); }
  }
}

// Install - cache the app and its small shell files. The heavy files are stored
// after the page asks for them (WARM_STABLE), once the app is on screen.
self.addEventListener('install', (event) => {
  console.log(`[SW] Installing ${CACHE_VERSION}...`);
  event.waitUntil(
    (async () => {
      if (!await cacheEachInto(CACHE_NAME, ESSENTIAL_ASSETS)) {
        throw new Error('app files did not download');
      }
      await cacheEachInto(CACHE_NAME, CORE_ASSETS);
      await stableFile(new URL('./dist/react-18.3.1.js', self.location.href).href);
      console.log('[SW] Install complete');
      // Don't skipWaiting - let the page decide when to activate the update.
    })()
  );
});

// Remove files that a past version kept in the stable cache and this one doesn't use.
async function dropUnusedStable() {
  const cache = await caches.open(STABLE_CACHE);
  const keep = STABLE_SAME_ORIGIN.map((p) => new URL(p, self.location.href).href);
  for (const request of await cache.keys()) {
    if (!keep.includes(request.url)) await cache.delete(request);
  }
}

// Activate - delete old versioned caches, but NEVER the stable cache.
self.addEventListener('activate', (event) => {
  console.log(`[SW] Activating ${CACHE_VERSION}...`);
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(
        names
          .filter((n) => n.startsWith('hakli-') &&
                         n !== CACHE_NAME &&
                         n !== RUNTIME_CACHE &&
                         n !== STABLE_CACHE)      // keep the stable deps across deploys
          .map((n) => { console.log('[SW] Deleting old cache:', n); return caches.delete(n); })
      ))
      .then(dropUnusedStable)
      .then(() => { console.log('[SW] Activated'); return self.clients.claim(); })
  );
});

function isStableRequest(url) {
  return STABLE_SAME_ORIGIN.some((p) => url.href === new URL(p, self.location.href).href);
}

// This version's own dist/ files: the ?v= in the address changes on every deploy
function isVersionedApp(url) {
  return ESSENTIAL_ASSETS.some((p) => p.includes('?v=') && url.href === new URL(p, self.location.href).href);
}

function isSwr(url) {
  return SWR_PATHS.some((p) => url.pathname.endsWith(p));
}

// Fetch routing
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== 'GET') return;
  if (url.protocol === 'chrome-extension:') return;

  // Google APIs (Drive, OAuth) - always network, never intercept.
  if (url.hostname.includes('googleapis.com') ||
      url.hostname.includes('google.com') ||
      url.hostname.includes('gstatic.com') ||
      url.hostname.includes('accounts.google')) {
    return;
  }

  // 1. Chart JSON (templates) - Stale-While-Revalidate into STABLE.
  //    Offline-safe (serves cache) and self-freshening (updates in background).
  if (isSwr(url)) {
    event.respondWith(
      caches.open(STABLE_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const network = fetch(request).then((res) => {
          if (res && res.status === 200) cache.put(request, res.clone());
          return res;
        }).catch(() => null);
        return cached || (await network) || caches.match(request);
      })
    );
    return;
  }

  // 2. Heavy immutable deps (OpenCV, libraries) - Cache-First into STABLE.
  //    These never change between deploys, so cache-first is safe and fast,
  //    and they survive version bumps.
  if (isStableRequest(url)) {
    event.respondWith(stableFile(url.href));
    return;
  }

  // 2b. The compiled app of this same version - Cache First, so opening the app
  //     again doesn't download it again.
  if (isVersionedApp(url)) {
    event.respondWith(caches.match(request).then((cached) => cached || fetch(request)));
    return;
  }

  // 3. HTML / navigation - Network First (always get the latest shell online,
  //    fall back to cache offline).
  if (request.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // 4. Same-origin app code (.jsx, src/*.js) - Network First into versioned
  //    runtime, so code updates take effect on deploy; offline falls back to cache.
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(RUNTIME_CACHE).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // 5. Any other cross-origin - Cache First into runtime.
  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).then((res) => {
      if (res && res.status === 200) {
        const copy = res.clone();
        caches.open(RUNTIME_CACHE).then((c) => c.put(request, copy));
      }
      return res;
    }))
  );
});

// Messages from the app
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    console.log('[SW] Skip waiting requested');
    self.skipWaiting();
  }
  if (event.data && event.data.type === 'GET_VERSION') {
    event.ports[0].postMessage({ version: CACHE_VERSION });
  }
  // Belt-and-suspenders: let the app ask the SW to store the heavy deps
  // into the stable cache, e.g. right after a successful online load.
  if (event.data && event.data.type === 'WARM_STABLE') {
    event.waitUntil(warmStable());
  }
});

console.log(`[SW] Service worker script loaded - ${CACHE_VERSION}`);
