const prefix = "neduh:" + self.registration.scope + ":";
const version = prefix + "__REVISION__";
const files = __FILES__;
const root = self.registration.scope;
const urls = files.map((file) => new URL(file, root).href);

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      await cache.addAll(
        urls.map((url) => new Request(url, { cache: "reload" })),
      );
      await self.skipWaiting();
    })(),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const old = (await caches.keys()).filter(
        (k) => k.startsWith(prefix) && k !== version,
      );
      await Promise.all(old.map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  url.search = "";
  const key = url.href === root ? new URL("index.html", root).href : url.href;
  if (!urls.includes(key)) return;
  event.respondWith(
    (async () => {
      // Prefer live pages so a new deployment is visible without closing the game.
      if (event.request.mode === "navigate") {
        try {
          const response = await fetch(event.request, { cache: "no-cache" });
          if (response.ok) return response;
        } catch {}
      }
      return (
        (await caches.match(key, { cacheName: version })) ||
        fetch(event.request)
      );
    })(),
  );
});
self.addEventListener("message", (event) => {
  if (event.data !== "offline-check" || !event.ports[0]) return;
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      const keys = (await cache.keys()).map((req) => req.url);
      event.ports[0].postMessage(urls.every((url) => keys.includes(url)));
    })(),
  );
});
