// Deixa a agenda abrir sem internet. Guarda só a casca do app (telas, letras e ícones).
// Os passos e os números nunca passam por aqui: eles ficam no aparelho depois da senha.
const VERSAO = "agenda-2027-v9";
const CASCA = [
  "/", "/app.css", "/manifest.webmanifest",
  "/js/app.js", "/js/datas.js", "/js/guarda.js", "/js/ics.js", "/js/mescla.js", "/js/modelo.js",
  "/fontes/cormorant-garamond.woff2", "/fontes/figtree.woff2",
  "/icones/icone-192.png", "/icones/icone-512.png", "/icones/icone-180.png",
];

self.addEventListener("install", (ev) => {
  ev.waitUntil(caches.open(VERSAO).then((c) => c.addAll(CASCA)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (ev) => {
  ev.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== VERSAO).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (ev) => {
  const url = new URL(ev.request.url);
  if (ev.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
  const chave = ev.request.mode === "navigate" ? "/" : ev.request;
  ev.respondWith((async () => {
    const cache = await caches.open(VERSAO);
    const guardado = await cache.match(chave);
    // Com internet, busca a versão nova e guarda para a próxima vez.
    const daRede = fetch(ev.request).then((r) => {
      if (r.ok && r.type === "basic") cache.put(chave, r.clone());
      return r;
    });
    if (guardado) { daRede.catch(() => {}); return guardado; }
    return daRede;
  })());
});
