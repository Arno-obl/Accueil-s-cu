// Accueil sécurité — cache hors ligne
const CACHE = "accueil-securite-v4";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  // Page : réseau d'abord (pour recevoir les mises à jour), cache si hors ligne
  if (e.request.mode === "navigate") {
    // si le site renvoie une erreur (404, dépôt passé en privé…), on garde la version en cache
    e.respondWith(fetch(e.request).then(r => {
      if (!r.ok) return caches.match("./index.html").then(hit => hit || r);
      const c = r.clone(); caches.open(CACHE).then(x => x.put("./index.html", c)); return r;
    }).catch(() => caches.match("./index.html")));
    return;
  }
  // Polices et fichiers : cache d'abord
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok || r.type === "opaque") { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); }
    return r;
  }).catch(() => hit)));
});
