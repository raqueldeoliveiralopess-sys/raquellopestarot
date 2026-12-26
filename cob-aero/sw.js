// A versão de teste do tema Frutiger Aero foi aposentada (o tema agora é uma opção dentro do COB).
// Este service worker só existe para se desligar nos aparelhos que abriram o teste.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('aero-cob-')).map(k=>caches.delete(k)))).then(()=>self.registration.unregister()).then(()=>self.clients.matchAll({type:'window'})).then(cs=>cs.forEach(c=>c.navigate(c.url))).catch(()=>{}));});
