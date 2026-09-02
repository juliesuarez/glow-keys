/* Offline-first service worker for Glow Keys.
   Caches the whole app shell so it runs with no internet. */

const CACHE = "glow-keys-v9";
// Words per letter (matches app.js LETTERS + the generated audio clips).
const WORD_COUNT = {
  a:3,b:3,c:3,d:4,e:3,f:3,g:3,h:3,i:3,j:3,k:3,l:3,m:3,
  n:3,o:3,p:3,q:3,r:3,s:3,t:3,u:3,v:3,w:3,x:2,y:3,z:3,
};
const AUDIO = [];
for (const [l, n] of Object.entries(WORD_COUNT)) {
  for (let i = 0; i < n; i++) AUDIO.push("audio/" + l + i + ".wav"); // "letter + word"
}
for (let n = 1; n <= 10; n++) AUDIO.push("audio/num-" + n + ".wav");  // spoken numbers
const ASSETS = [
  "./",
  "index.html",
  "styles.css",
  "app.js",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  ...AUDIO, // pre-recorded voice clips, so every word has sound offline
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
