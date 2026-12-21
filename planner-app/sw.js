// Planner Bruxa Natural 2027 — funciona sem internet depois da primeira visita.
// A página é buscada na rede primeiro (para receber atualizações); imagens, ícones e fontes vêm do cache.
const CACHE='planner-bn-v4';
const CASCA=['./','index.html','manifest.webmanifest','manifest-verde.webmanifest','icon-192.png','icon-512.png','icon-verde-192.png','icon-verde-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CASCA.map(u=>fetch(u,{cache:'no-cache'}).then(r=>{if(r.ok)return c.put(u,r);}).catch(()=>{})))));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('planner-bn-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET')return;
  const local=url.origin===location.origin;
  if(!local&&!/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname))return;
  if(local&&(req.mode==='navigate'||/(\/|\.html|\.webmanifest|sw\.js)$/.test(url.pathname))){
    e.respondWith(fetch(req,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp));}return res;}).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(req).then(r=>r||fetch(req).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp));}return res;})));
});
