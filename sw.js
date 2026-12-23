// Przy każdej aktualizacji gry podbij numer wersji – telefony kumpli wtedy ją pobiorą.
const VERSION = 'v0.32.0';
const CACHE = 'caserush-' + VERSION;
const FILES = ['./', './index.html', './app.js', './app.css', './fonts/barlow-semi-condensed-latin-500-normal.woff2', './fonts/barlow-semi-condensed-latin-600-normal.woff2', './fonts/barlow-condensed-latin-600-normal.woff2', './fonts/barlow-condensed-latin-700-normal.woff2', './net.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Gra prosi o aktywację nowej wersji, gdy gracz dotknie komunikatu.
self.addEventListener('message', e => {
  if (e.data === 'update') self.skipWaiting();
});

// Najpierw sieć (żeby szybko łapać nowości), a bez internetu – kopia z telefonu.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }) // zawsze pytaj serwer o najnowszą wersję
      .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
