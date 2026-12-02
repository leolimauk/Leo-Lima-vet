// Service worker do Clínica Vet Pro (versão web): funciona offline e atualiza sozinho.
const C = "cvp-v1";
self.addEventListener("install", e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(["./", "./index.html", "./manifest.webmanifest", "./pwa/icon-192.png"])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || u.pathname.includes("/odonto/") || u.pathname.includes("/legal/") || u.pathname.includes("/assinar/") || u.pathname.includes("/jogo-heroina/")) return;
  const page = r.mode === "navigate" || u.pathname.endsWith("/index.html") || u.pathname.endsWith("/data.json");
  if (page) {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(r.mode === "navigate" ? "./index.html" : r, cp)); } return res; })
      .catch(() => caches.match(r.mode === "navigate" ? "./index.html" : r).then(m => m || caches.match("./index.html"))));
    return;
  }
  if (u.pathname.includes("/img/") || u.pathname.includes("/pwa/")) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); } return res; })));
  }
});
