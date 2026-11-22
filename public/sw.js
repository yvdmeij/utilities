// Offline support: keeps the app shell (page, bundle, fonts) in the Cache API so
// the home-screen app starts without a connection. Exchange rates are not cached
// here — the currency tool already keeps the last fetched rates in localStorage.

const SHELL = 'quietkit-shell';
const FONTS = 'quietkit-fonts';
const INDEX = new URL('./', self.location).href;
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

// Hashed build files referenced by a page, e.g. ./assets/index-abc123.js.
function assetUrls(html) {
  return [...html.matchAll(/(?:src|href)="([^"]+\/assets\/[^"]+)"/g)].map(
    (m) => new URL(m[1], self.location).href,
  );
}

// Store the page and its build files, and drop build files from older deploys.
async function cacheShell(response) {
  const cache = await caches.open(SHELL);
  const html = await response.clone().text();
  const assets = assetUrls(html);
  await cache.put(INDEX, response.clone());
  await Promise.all(
    assets.map(async (url) => {
      if (!(await cache.match(url))) await cache.add(url);
    }),
  );
  for (const req of await cache.keys()) {
    if (req.url !== INDEX && !assets.includes(req.url)) await cache.delete(req);
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    fetch(INDEX, { cache: 'no-store' })
      .then((res) => (res.ok ? cacheShell(res) : undefined))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Page loads: network first so a new deploy shows up, falling back to the cached
// page when offline or when the network is too slow.
async function handleNavigation(request) {
  try {
    const res = await Promise.race([
      fetch(request),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('timeout')), 4000),
      ),
    ]);
    if (res.ok) await cacheShell(res.clone());
    return res;
  } catch {
    const cached = await caches.match(INDEX);
    if (cached) return cached;
    throw new Error('Offline and no cached page');
  }
}

// Hashed build files and fonts never change at a given URL: cache first.
async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const res = await fetch(request);
  if (res.ok || res.type === 'opaque') {
    const cache = await caches.open(cacheName);
    await cache.put(request, res.clone());
  }
  return res;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (request.mode === 'navigate' && url.origin === self.location.origin) {
    event.respondWith(handleNavigation(request));
  } else if (
    url.origin === self.location.origin &&
    url.pathname.includes('/assets/')
  ) {
    event.respondWith(cacheFirst(request, SHELL));
  } else if (FONT_HOSTS.includes(url.hostname)) {
    event.respondWith(cacheFirst(request, FONTS));
  }
  // Everything else (exchange-rate APIs) goes straight to the network.
});
