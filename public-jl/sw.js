const cacheName='aves-jl-v9';
const assets=['/','/manifest.webmanifest','/jl-180.png','/jl-192.png','/jl-512.png','/jl-mask.png','/asado-jl.webp','/papa.webp','/bandeja.webp','/platano.webp','/entrada-jl.jpg','/comedor-jl.webp'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(assets);
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('aves-jl-')&&key!==cacheName)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin||req.headers.has('range'))return;
 const path=url.pathname==='/index.html'?'/':url.pathname;
 if(!assets.includes(path)||path==='/'&&req.mode!=='navigate')return;
 event.respondWith((async()=>{
  let response;
  try{response=await fetch(req,{cache:'no-cache'})}catch{}
  if(response&&response.ok&&!response.redirected){
   try{const cache=await caches.open(cacheName);await cache.put(path,response.clone())}catch{}
   return response;
  }
  const fallback=await caches.match(path,{cacheName});
  if(fallback&&path==='/'){
   const html=(await fallback.text()).replace('<main>','<main><p class="jlOffline">Carta guardada. Los precios pueden haber cambiado. Vuelve a cargar con conexión antes de pedir.</p>');
   return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}});
  }
  return fallback||response||Response.error();
 })());
});
