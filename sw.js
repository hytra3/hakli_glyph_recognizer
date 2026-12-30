// Hakli Glyph Recognizer - Service Worker
// Network First for same-origin app code (no stale .js after deploy);
// a separate UNVERSIONED "stable" cache holds the heavy immutable deps
// (OpenCV.js, chart+templates, libraries) so offline recognition survives
// both a fresh install and every deploy.

const CACHE_VERSION = 'v261230l';
const CACHE_NAME = `hakli-${CACHE_VERSION}`;          // app shell (versioned)
const RUNTIME_CACHE = `hakli-runtime-${CACHE_VERSION}`; // same-origin app code (versioned)
const STABLE_CACHE = 'hakli-stable-v1';               // heavy immutable deps (NOT purged on deploy)
const ARCHIVE_CACHE = 'hakli-archive-v1';             // published inscriptions and letter sounds (NOT purged on deploy)

// The public archive, as the Viewer, Sounds and Record pages read it.
const ARCHIVE_LISTS = {
  inscriptions: 'https://us-central1-tawkin-blue.cloudfunctions.net/listInscriptions',
  sounds: 'https://us-central1-tawkin-blue.cloudfunctions.net/listGlyphSounds'
};
const ARCHIVE_FILES = 'https://storage.googleapis.com/hakli-archive-tawkin-blue/';
const ARCHIVE_MAX_ENTRIES = 150; // newest first, so a growing archive can't fill a phone
const SLOW_MS = 4000;            // on a weak signal, use the stored copy after this long

// The app itself. Without all of these it can't open offline, so if one fails to
// download the install fails too: the previous version stays in charge and the
// browser tries again later.
const ESSENTIAL_ASSETS = [
  './',
  './index.html',
  `./dist/app.js?v=${CACHE_VERSION.slice(1)}`,
  `./dist/app.css?v=${CACHE_VERSION.slice(1)}`
];

// Scripts of the standalone pages, tagged with the same version as the app
const PAGE_SCRIPTS = [
  'src/core/lang.js',
  'src/utils/photo.js',
  'src/utils/offline.js',
  'src/auth/firebase-auth.js'
].map((p) => `./${p}?v=${CACHE_VERSION.slice(1)}`);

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
  './hakli-viewer.html',
  './sounds.html',
  './record.html',
  './intro/',
  './intro/hudhud.jpg',
  './fieldwork/',
  './fieldwork/start-ar.webp',
  './fieldwork/start-en.webp',
  './fieldwork/clean-ar.webp',
  './fieldwork/clean-en.webp',
  './fieldwork/review-ar.webp',
  './fieldwork/review-en.webp',
  './fieldwork/save-ar.webp',
  './fieldwork/save-en.webp',
  './visitors/',
  './visitors/browse-ar.webp',
  './visitors/browse-en.webp',
  './visitors/listen-ar.webp',
  './visitors/listen-en.webp',
  './visitors/booklet-ar.webp',
  './visitors/booklet-en.webp',
  './visitors/voice-ar.webp',
  './visitors/voice-en.webp',
  './researchers/',
  './researchers/reading-ar.webp',
  './researchers/reading-en.webp',
  './researchers/other-ar.webp',
  './researchers/other-en.webp',
  './researchers/export-ar.webp',
  './researchers/export-en.webp',
  './examples/KMH_9-10.png',
  './fonts/DhofariHakli-Regular.woff2'
];

// Heavy, (near-)immutable deps required for offline recognition.
// These go in STABLE_CACHE and persist across deploys.
//  - opencv.js            : WASM CV engine (~10MB), never changes between deploys
//  - Hakli_glyphs.JSON    : the chart + all 66 templates embedded as data: URIs
//  - React + ReactDOM     : libraries, with their version in the file name
// Each is downloaded once. If a file changes, change its name or STABLE_CACHE.
const STABLE_SAME_ORIGIN = [
  './dist/react-18.3.1.js',
  './Hakli_glyphs.JSON',
  './opencv.js'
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

// Store the published archive: both lists, then every file they name that isn't stored
// yet or has changed since. Files no longer listed (hidden or deleted) are removed.
async function warmArchive() {
  await stableFile(new URL('./Hakli_glyphs.JSON', self.location.href).href); // letters for Sounds and Record
  const cache = await caches.open(ARCHIVE_CACHE);
  const list = async (url) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`bad status ${res.status} for ${url}`);
    const data = await res.clone().json();
    await cache.put(url, res);
    return data;
  };
  const items = (await list(ARCHIVE_LISTS.inscriptions)).items;
  const sounds = (await list(ARCHIVE_LISTS.sounds)).sounds;
  if (!Array.isArray(items) || !sounds) return;

  const wanted = new Map(); // address -> when that entry last changed
  const want = (url, stamp) => { if (String(url).startsWith(ARCHIVE_FILES)) wanted.set(url, String(stamp || '')); };
  Object.values(sounds).forEach((takes) => takes.forEach((take) => want(take.url, take.createdAt)));
  items.slice(0, ARCHIVE_MAX_ENTRIES).forEach((it) => {
    const stamp = it.updatedAt || it.createdAt;
    want(it.blobUrl, stamp);
    want(`${ARCHIVE_FILES}inscriptions/${encodeURIComponent(it.id)}.img`, stamp);
  });

  for (const request of await cache.keys()) {
    if (request.url.startsWith(ARCHIVE_FILES) && !wanted.has(request.url)) await cache.delete(request);
  }
  for (const [url, stamp] of wanted) {
    try {
      const stored = await cache.match(url, { ignoreVary: true });
      if (stored && stored.headers.get('x-archive-stamp') === stamp) continue;
      const res = await fetch(url, { cache: 'no-cache' });
      if (!res.ok) continue; // some older entries have no small picture
      await cache.put(url, new Response(await res.blob(), {
        headers: { 'Content-Type': res.headers.get('Content-Type') || '', 'x-archive-stamp': stamp }
      }));
    } catch (e) { console.warn('[SW] not stored for offline yet:', url, e.message); }
  }
}

// Offline preparation runs one job at a time, so the recognizer's own files come first.
let warming = Promise.resolve();
function warmNext(job) {
  warming = warming.then(job).catch((e) => console.warn('[SW] offline preparation stopped:', e.message));
  return warming;
}

// The network's answer, or the stored copy when there is no connection, the server
// fails, or the signal is so weak that nothing has come after SLOW_MS.
async function networkFirst(event, { save, saved }) {
  const { request } = event;
  const network = fetch(request).then((res) => {
    if (res.status === 200) {
      event.waitUntil(save(res.clone()).catch((e) => console.warn('[SW] not stored:', request.url, e.message)));
    }
    return res;
  });
  const settled = network.catch(() => null);
  event.waitUntil(settled);
  const first = await Promise.race([settled, new Promise((done) => setTimeout(done, SLOW_MS, null))]);
  if (first && first.status < 500) return first;
  return (await saved()) || network;
}

// Audio players ask for part of a file and some refuse the whole one.
async function partOf(request, res) {
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range') || '');
  if (!res || !range) return res;
  const bytes = await res.arrayBuffer();
  const from = Number(range[1]);
  const to = range[2] ? Math.min(Number(range[2]), bytes.byteLength - 1) : bytes.byteLength - 1;
  return new Response(bytes.slice(from, to + 1), {
    status: 206,
    headers: {
      'Content-Type': res.headers.get('Content-Type') || '',
      'Content-Range': `bytes ${from}-${to}/${bytes.byteLength}`,
      'Accept-Ranges': 'bytes'
    }
  });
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
      await cacheEachInto(CACHE_NAME, [...PAGE_SCRIPTS, ...CORE_ASSETS]);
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
                         n !== STABLE_CACHE &&    // keep the stable deps across deploys
                         n !== ARCHIVE_CACHE)
          .map((n) => { console.log('[SW] Deleting old cache:', n); return caches.delete(n); })
      ))
      .then(dropUnusedStable)
      .then(() => { console.log('[SW] Activated'); return self.clients.claim(); })
  );
});

function isStableRequest(url) {
  return STABLE_SAME_ORIGIN.some((p) => url.href === new URL(p, self.location.href).href);
}

// This version's own scripts and styles: the ?v= in the address changes on every deploy
function isVersionedApp(url) {
  return [...ESSENTIAL_ASSETS, ...PAGE_SCRIPTS].some((p) => p.includes('?v=') && url.href === new URL(p, self.location.href).href);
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

  // 0. The public archive - Network First, stored copy offline.
  const isList = Object.values(ARCHIVE_LISTS).includes(url.href);
  if (isList || url.href.startsWith(ARCHIVE_FILES)) {
    event.respondWith(networkFirst(event, {
      save: async (res) => {
        const cache = await caches.open(ARCHIVE_CACHE);
        // Files already stored are kept up to date by warmArchive
        if (isList || !await cache.match(url.href, { ignoreVary: true })) await cache.put(url.href, res);
      },
      saved: async () => {
        const cache = await caches.open(ARCHIVE_CACHE);
        return partOf(request, await cache.match(url.href, { ignoreVary: true }));
      }
    }));
    return;
  }

  // The rest of our own backend (sign-in only answers) - never stored.
  if (url.hostname.endsWith('.cloudfunctions.net')) return;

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

  // The stored copy, ignoring ?v= tags if that exact address isn't stored
  const savedPage = async () => (await caches.match(request)) || caches.match(request, { ignoreSearch: true });

  // 3. HTML / navigation - Network First (always get the latest shell online,
  //    fall back to cache offline).
  if (request.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')) {
    event.respondWith(networkFirst(event, {
      save: async (res) => (await caches.open(CACHE_NAME)).put(request, res),
      saved: savedPage
    }));
    return;
  }

  // 4. Same-origin app code (.jsx, src/*.js) - Network First into versioned
  //    runtime, so code updates take effect on deploy; offline falls back to cache.
  if (url.origin === self.location.origin) {
    event.respondWith(networkFirst(event, {
      save: async (res) => (await caches.open(RUNTIME_CACHE)).put(request, res),
      saved: savedPage
    }));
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
    event.waitUntil(warmNext(warmStable));
  }
  if (event.data && event.data.type === 'WARM_ARCHIVE') {
    event.waitUntil(warmNext(warmArchive));
  }
});

console.log(`[SW] Service worker script loaded - ${CACHE_VERSION}`);
