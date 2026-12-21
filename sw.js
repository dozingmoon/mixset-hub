const SHELL_CACHE = 'mixset-shell-v1';
const AUDIO_CACHE = 'mixset-audio-v1';

const SHELL_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './data/shows.js',
  './manifest.json',
  './icons/icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== SHELL_CACHE && k !== AUDIO_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Serve cached offline audio if present in AUDIO_CACHE
  event.respondWith(
    caches.open(AUDIO_CACHE).then(async (audioCache) => {
      const cachedAudio = await audioCache.match(req.url);
      if (cachedAudio) return cachedAudio;

      // App shell: network-first with cache fallback for same-origin
      if (url.origin === self.location.origin) {
        try {
          const fresh = await fetch(req);
          if (fresh && fresh.ok) {
            const shellCache = await caches.open(SHELL_CACHE);
            shellCache.put(req, fresh.clone());
          }
          return fresh;
        } catch {
          const cached = await caches.match(req);
          if (cached) return cached;
        }
      }

      return fetch(req);
    })
  );
});
