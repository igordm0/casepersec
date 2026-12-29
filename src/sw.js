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
  './gl.js',
  './fonts/saira.woff2',
  './fonts/saira-stencil.woff2',
  './fonts/b612mono-regular.woff2',
  './fonts/b612mono-bold.woff2',
  './fonts/znaki.woff2',
  './gfx/bg-a.webp',
  './gfx/bg-b.webp',
  './gfx/bg-c.webp',
  './gfx/crate.webp',
  './gfx/crate.bin',
  './gfx/crate-col.webp',
  './gfx/crate-orm.webp',
  './gfx/crate-nrm.webp',
  './gfx/crate-msk.webp',
  './gfx/sfx.mp3',
  './gfx/g_crash.webp',
  './gfx/g_plk.webp',
  './gfx/g_sl.webp',
  './gfx/g_tw.webp',
  './gfx/g_dc.webp',
  './gfx/g_mn.webp',
  './gfx/g_rou.webp',
  './gfx/g_jack.webp',
  './gfx/g_bj.webp',
  './gfx/g_bt.webp',
  './gfx/g_cf.webp',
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
