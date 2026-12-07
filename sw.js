// Offline support: app shell cache-first, map tiles cached as you browse.
const VERSION = 'divelog-v0.18.0';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/app.js', 'js/db.js', 'js/zip.js', 'js/pluscode.js', 'js/knowledge.js', 'js/schildi.js', 'js/wizard.js',
  'vendor/leaflet/leaflet.js', 'vendor/leaflet/leaflet.css',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
];
const TILE_HOSTS = ['server.arcgisonline.com'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== 'tiles').map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (TILE_HOSTS.some((h) => url.hostname.endsWith(h))) {
    e.respondWith(
      caches.open('tiles').then(async (c) => {
        const hit = await c.match(e.request);
        if (hit) return hit;
        try {
          const res = await fetch(e.request);
          if (res.ok || res.type === 'opaque') c.put(e.request, res.clone());
          return res;
        } catch {
          return new Response('', { status: 504 });
        }
      })
    );
    return;
  }
  if (url.origin === location.origin) {
    // Offline first: answer from the cache right away, refresh the cache in the background.
    e.respondWith(
      caches.open(VERSION).then(async (c) => {
        const hit = await c.match(e.request, { ignoreSearch: true });
        const fresh = fetch(e.request)
          .then((res) => {
            if (res.ok) c.put(e.request, res.clone());
            return res;
          })
          .catch(() => null);
        if (hit) {
          e.waitUntil(fresh);
          return hit;
        }
        return (await fresh) || (await c.match('index.html')) || new Response('Offline', { status: 503 });
      })
    );
  }
});
