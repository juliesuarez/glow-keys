/* Offline-first service worker for Glow Keys.
   Caches the whole app shell so it runs with no internet. */

const CACHE = "glow-keys-v4";
const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");
const ASSETS = [
  "./",
  "index.html",
  "styles.css",
  "app.js",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  // Pre-recorded voice clips, so every letter has sound offline.
  ...LETTERS.map(l => "audio/" + l + ".wav"),
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Network-first for same-origin GETs: always fresh when online, and the
// cache is kept up to date as a fallback so the app still works fully offline.
self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;
  if (new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then(resp => {
        if (resp.ok) {
          const copy = resp.clone();
          caches.open(CACHE).then(c => c.put(request, copy));
        }
        return resp;
      })
      .catch(() =>
        caches.match(request).then(cached => cached || caches.match("index.html"))
      )
  );
});
