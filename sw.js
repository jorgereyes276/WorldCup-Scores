/* World Cup Live Scores — Service Worker
   Strategy:
   - App shell (same-origin): cache-first, refreshed in the background.
   - CDN assets (Tailwind, icons): stale-while-revalidate.
   - Live scores API (site.api.espn.com): network-only (never serve stale scores).
*/

const CACHE = 'wc-scores-v1';
const SHELL = [
  './',
  './index.html',
  './manifest.json',
];

// Live data host — must never be cached so scores stay fresh.
const LIVE_API_HOST = 'site.api.espn.com';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // 1) Live scores — always go to the network. No caching of match data.
  if (url.hostname === LIVE_API_HOST) {
    event.respondWith(fetch(req).catch(() => Response.error()));
    return;
  }

  // 2) Navigation requests — serve cached shell instantly, update in background.
  if (req.mode === 'navigate') {
    event.respondWith(
      caches.match('./index.html').then((cached) => {
        const network = fetch(req).then((res) => {
          caches.open(CACHE).then((c) => c.put('./index.html', res.clone()));
          return res;
        }).catch(() => cached);
        return cached || network;
      })
    );
    return;
  }

  // 3) Same-origin shell assets — cache-first.
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then((cached) => cached || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      }))
    );
    return;
  }

  // 4) Cross-origin CDN (Tailwind, fonts, icons) — stale-while-revalidate.
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req).then((res) => {
        if (res && (res.ok || res.type === 'opaque')) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
