// Service worker: rende installabili Carico Merce e Magazzino e li fa aprire anche senza rete.
// Le richieste verso Google (POST allo script) non vengono toccate.
const CACHE = "carico-merce-v15";
const PRECACHE = [
  "./", "./index.html", "./magazzino.html",
  "./manifest.json", "./manifest-magazzino.json",
  "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png",
  "./icon-magazzino-192.png", "./icon-magazzino-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(PRECACHE.map(u => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then(r => {
          if (r) return r;
          if (req.mode === "navigate") {
            const isMag = new URL(req.url).pathname.endsWith("/magazzino.html");
            return caches.match(isMag ? "./magazzino.html" : "./");
          }
          return Response.error();
        })
      )
  );
});
