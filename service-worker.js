const CACHE_NAME = "ilac-hatirlaticisi-v2";
const urlsToCache = [
  ".",
  "index.html",
  "app.css",
  "app.js",
  "icon-192.png",
  "icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(urlsToCache);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) return caches.delete(key);
        })
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request);
    })
  );
});

// Push Notification (tarayıcıdan tetiklenebilir)
self.addEventListener("push", event => {
  const data = event.data ? event.data.text() : "İlaç zamanı!";
  event.waitUntil(
    self.registration.showNotification("💊 İlaç Hatırlatıcısı", {
      body: data,
      icon: "icon-192.png",
      badge: "icon-192.png"
    })
  );
});
