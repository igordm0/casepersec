// Service worker: działanie bez internetu. Numer wersji wstawia scripts/build.mjs.
const VERSION = '__VERSION__';
const CACHE = 'caserush-' + VERSION;
const FILES = [
  './',
  './index.html',
  './app.js',
  './app.css',
  './net.js',
  './data.json',
  './fonts/rubik-latin-wght-normal.woff2',
  './fonts/rubik-latin-ext-wght-normal.woff2',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
];
const KNOWN = new Set(FILES.map((f) => new URL(f, self.registration.scope).pathname));

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))));
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener('message', (e) => {
  if (e.data === 'update') self.skipWaiting();
});

// Najpierw sieć, bez internetu kopia z telefonu. W pamięci zostają tylko znane pliki i tylko poprawne odpowiedzi,
// zawsze pod adresem bez „?v=…". Dzięki temu pamięć nie rośnie z każdym sprawdzeniem wersji.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('/ver.txt')) return;
  const key = url.origin + url.pathname,
    known = KNOWN.has(url.pathname);
  e.respondWith(
    fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })
      .then((res) => {
        if (known && res.ok && res.type === 'basic') {
          const copy = res.clone();
          e.waitUntil(caches.open(CACHE).then((c) => c.put(key, copy)));
        }
        return res;
      })
      .catch(async () => {
        const hit = await caches.match(key);
        if (hit) return hit;
        if (e.request.mode === 'navigate') return caches.match(new URL('./index.html', self.registration.scope).href);
        return Response.error();
      }),
  );
});
