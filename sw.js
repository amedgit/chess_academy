/* ============================================================
   Service Worker — Trampas de Apertura (PWA offline-first)
   ------------------------------------------------------------
   - App shell y datos de Lichess: caché primero con revalidación.
   - Navegación: red primero, con fallback a index.html.
   - API de Lichess (GET): red primero, con fallback a caché.
   ============================================================ */
const VERSION = 'trampas-v4';
const API_CACHE = 'trampas-api-v1';

const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/app.bundle.js',
  './js/lichess-data.js',
  './js/vendor/chess.js',
  './js/engine/stockfish.js',
  './js/engine/stockfish.wasm',
  './js/engine/stockfish.asm.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/pieces/wK.svg',
  './js/pieces/wQ.svg',
  './js/pieces/wR.svg',
  './js/pieces/wB.svg',
  './js/pieces/wN.svg',
  './js/pieces/wP.svg',
  './js/pieces/bK.svg',
  './js/pieces/bQ.svg',
  './js/pieces/bR.svg',
  './js/pieces/bB.svg',
  './js/pieces/bN.svg',
  './js/pieces/bP.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(ASSETS))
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
            .filter((key) => key.startsWith('trampas-') && key !== VERSION && key !== API_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function isLichessApi(url) {
  return /(^|\.)lichess\.(org|ovh)$/.test(url.hostname);
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    const networkFirst = req.mode === 'navigate' || /\/(js\/app\.bundle\.js|js\/lichess-data\.js|js\/engine\/stockfish\.js|css\/styles\.css)$/.test(url.pathname);
    if (networkFirst) {
      event.respondWith(
        fetch(req)
          .then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(VERSION).then((cache) => cache.put(req, copy));
            }
            return res;
          })
          .catch(async () => {
            const cache = await caches.open(VERSION);
            return (
              (await cache.match(req)) ||
              (await cache.match('./index.html')) ||
              (await cache.match('./')) ||
              new Response('Sin conexión', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
            );
          }),
      );
      return;
    }
    event.respondWith(
      caches.match(req).then((cached) => {
        const network = fetch(req)
          .then((res) => {
            if (res && res.ok && res.type === 'basic') {
              const copy = res.clone();
              caches.open(VERSION).then((cache) => cache.put(req, copy));
            }
            return res;
          })
          .catch(() => cached);
        return cached || network;
      }),
    );
    return;
  }

  if (isLichessApi(url)) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === 'cors') {
            const copy = res.clone();
            caches.open(API_CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(req);
          if (cached) return cached;
          return new Response(JSON.stringify({ error: 'offline' }), {
            status: 503,
            headers: { 'Content-Type': 'application/json' },
          });
        }),
    );
  }
});
