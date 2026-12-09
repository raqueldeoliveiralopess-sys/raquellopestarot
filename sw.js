/* Funciona sem internet: páginas e código buscam a versão nova quando há rede; fotos vêm do cache. */
const C = 'treino-v1';
const SHELL = ['./', 'styles.css', 'data.js', 'app.js', 'icon.svg', 'manifest.webmanifest'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(SHELL))); });
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const put = (res) => { if (res.ok) { const copy = res.clone(); caches.open(C).then((c) => c.put(e.request, copy)); } return res; };
  if (u.pathname.includes('/img/')) e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then(put)));
  else e.respondWith(fetch(e.request).then(put).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
