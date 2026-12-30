/**
 * KaigoNihongo — sw.js (Offline-First Universal PWA Service Worker v4)
 * Caches seluruh modul arsitektur baru (js/db.js, js/audio-engine.js, js/ai-engine.js,
 * js/translator.js, js/data-*.js, js/app.js) serta runtime CDN Tailwind & Google Fonts.
 */

const CACHE_NAME = "kaigonihongo-worldclass-v9.0";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./manifest.json",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./js/db.js",
  "./js/audio-engine.js",
  "./js/ai-engine.js",
  "./js/translator.js",
  "./js/medical-numbers.js",
  "./js/data-kana.js",
  "./js/data-mnemonics.js",
  "./js/data-vocab-n5n4.js",
  "./js/data-kaigo.js",
  "./js/data-bunpou.js",
  "./js/data-scenarios.js",
  "./js/data-quiz.js",
  "./js/app.js",
  "./js/v4-engine.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((oldKey) => caches.delete(oldKey))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const reqUrl = new URL(event.request.url);

  // Jangan pernah cache panggilan langsung ke Gemini API
  if (reqUrl.hostname.includes("generativelanguage.googleapis.com")) return;

  const isSameOrigin = reqUrl.origin === self.location.origin;
  const isTrustedCDN =
    reqUrl.hostname.includes("tailwindcss.com") ||
    reqUrl.hostname.includes("googleapis.com") ||
    reqUrl.hostname.includes("gstatic.com");

  if (!isSameOrigin && !isTrustedCDN) return;

  // Network-First untuk file aplikasi (HTML, JS, CSS) agar update selalu langsung masuk
  const isAppCode =
    isSameOrigin &&
    (event.request.mode === "navigate" ||
      reqUrl.pathname.endsWith(".html") ||
      reqUrl.pathname.endsWith(".js") ||
      reqUrl.pathname.endsWith(".css") ||
      reqUrl.pathname.endsWith("/"));

  if (isAppCode) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return networkResponse;
        })
        .catch(() => caches.match(event.request, { ignoreSearch: true }))
    );
    return;
  }

  // Cache-First untuk aset statis CDN & ikon
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const fetchPromise = fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && (networkResponse.status === 200 || networkResponse.type === "opaque")) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    })
  );
});
