const CACHE_NAME = "waterapp-cache-v1";
const urlsToCache = [
"/WaterRefillSystem/",
  "/WaterRefillSystem/index.html",
  "/WaterRefillSystem/style.css",
  "/WaterRefillSystem/script.js",
  "/WaterRefillSystem/jspdf.umd.min.js",
  "/WaterRefillSystem/vscode.plugin.autotable.min.js",
  "/WaterRefillSystem/manifest.json"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(urlsToCache).catch(err => {
        console.error("Cache addAll failed:", err);
      });
    })
  );
});


self.addEventListener("fetch", event => {
  event.respondWith(
    caches.match(event.request).then(response => response || fetch(event.request))
  );
});
