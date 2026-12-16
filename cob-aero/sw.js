// COB, versão de teste Frutiger Aero — service worker (escopo /cob-aero/, separado do COB e do Grimório)
// Os roteiros de dados são os do COB (../cob/...), por isso entram aqui com esse caminho.
// index.html e manifest: rede primeiro. Scripts com ?v=N, ícones e fontes: cache primeiro.
// Ao mudar lua.js, biblioteca.js ou aulas.js, suba o ?v= no index.html e o CACHE aqui.
const CACHE='aero-cob-v1';
const SHELL=['./','index.html','../cob/config.js','manifest.webmanifest'];
const STATIC=['../cob/lua.js?v=1','../cob/biblioteca.js?v=6','../cob/aulas.js?v=2','../cob/trilhas.js?v=8','../cob/termos.js?v=4','../cob/fonts/Garet-Heavy.woff2','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(async c=>{
    await Promise.all(SHELL.map(u=>fetch(u,{cache:'no-cache'}).then(r=>{if(r.ok)return c.put(u,r);}).catch(()=>{})));
    await c.addAll(STATIC).catch(()=>{});
  }));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('aero-cob-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request, url=new URL(req.url);
  if(req.method!=='GET')return;
  const local=url.origin===location.origin;
  if(local&&!/^\/cob(-aero)?\//.test(url.pathname))return;
  if(local&&(req.mode==='navigate'||/(\/|\.html|config\.js|manifest\.webmanifest)$/.test(url.pathname))){
    e.respondWith(fetch(req,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp));}return res;})
      .catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('./'))));
    return;
  }
  if(!local&&!/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname))return;
  e.respondWith(caches.match(req).then(r=>r||fetch(req).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp));}return res;})));
});
