/* Provador: abre sem internet. A casca do app é buscada na rede primeiro (para receber atualizações);
   as fotos (as suas, as das peças e as dos looks) ficam guardadas depois da primeira vez. */
const C = "provador-v1";
const CASCA = ["./", "index.html", "app.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(CASCA)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  const guarda = resp => { if (resp && resp.ok) { const copia = resp.clone(); caches.open(C).then(c => c.put(r, copia)); } return resp; };
  if (/\/(eu|pecas|looks)\//.test(u.pathname)) e.respondWith(caches.match(r).then(m => m || fetch(r).then(guarda)));
  else e.respondWith(fetch(r).then(guarda).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match("index.html"))));
});
