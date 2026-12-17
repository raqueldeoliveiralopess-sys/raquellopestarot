// Grimório Lenormand — service worker (escopo /lenormand/, separado do COB e do Grimório Arcano)
// index.html, config.js e manifest: rede primeiro. Scripts com ?v=N, ícones, imagens das cartas e fontes: cache primeiro.
// Ao mudar cartas.js, tiragens.js ou auth.js, suba o ?v= no index.html e o CACHE aqui.
const CACHE='lenormand-v16';
const SHELL=['./','index.html','config.js','manifest.webmanifest'];
const STATIC=['cartas.js?v=8','img/destiny/p/verso.webp','tiragens.js?v=3','auth.js?v=1','../vendor/supabase-2.117.2.js','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(async c=>{
    await Promise.all(SHELL.map(u=>fetch(u,{cache:'no-cache'}).then(r=>{if(r.ok)return c.put(u,r);}).catch(()=>{})));
    await c.addAll(STATIC).catch(()=>{});
  }));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('lenormand-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request, url=new URL(req.url);
  if(req.method!=='GET')return;
  const local=url.origin===location.origin;
  // a arte das cartas só é entregue ao app: abrir o endereço da imagem direto no navegador não mostra nada
  if(local&&url.pathname.startsWith('/lenormand/img/')&&(req.mode==='navigate'||req.destination==='document')){e.respondWith(new Response('Imagem protegida. As cartas do Destiny.exe só abrem dentro do Grimório Lenormand.',{status:403,headers:{'content-type':'text/plain; charset=utf-8'}}));return;}
  if(local&&!url.pathname.startsWith('/lenormand/')&&!url.pathname.startsWith('/vendor/'))return;
  if(local&&(req.mode==='navigate'||/(\/|\.html|config\.js|manifest\.webmanifest)$/.test(url.pathname))){
    e.respondWith(fetch(req,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp));}return res;})
      .catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('./'))));
    return;
  }
  if(!local&&!/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname))return;
  e.respondWith(caches.match(req).then(r=>r||fetch(req).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp));}return res;})));
});
