// Keep the launcher offline independently of the last verified game bundle.
const base=self.registration.scope;
const prefix='turtle-shell:'+base+':';
const name=prefix+'public-2bf6da256a8995ce';
const files=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']
  .map(file=>new URL(file,base).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(name);
  await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const previous=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==name);
  const legacy=previous.some(k=>!k.startsWith(prefix+'public-'));
  for(const k of previous)await caches.delete(k);
  await self.clients.claim();
  // An older worker may have just served the locked launcher. Refresh that
  // launcher once when no game was downloaded. Leave active games alone.
  if(legacy&&!await caches.match(base+'last-good.bin',{cacheName:'turtle-content:'+base})){
    for(const client of await self.clients.matchAll({type:'window'})){
      const url=new URL(client.url);
      url.search='';url.hash='';
      if(url.href===base||url.href===base+'index.html')client.navigate(base).catch(()=>{})
    }
  }
})()));
self.addEventListener('fetch',event=>{
  const {request}=event;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  url.search='';url.hash='';
  const page=url.href===base||url.href===base+'index.html';
  if(!page&&!files.includes(url.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(name);
    const key=page?base:url.href;
    const saved=await cache.match(key);
    if(saved)return saved;
    // Storage pressure can evict the launcher without unregistering the worker.
    // Restore the canonical file, even when entering via an old bookmark.
    const response=await fetch(key,{cache:'reload'});
    if(response.status===200&&!response.redirected){
      try{await cache.put(key,response.clone())}catch{} // Still playable online if full.
    }
    return response
  })())
});

self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil((async()=>{
    const pages=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const game=pages.find(page=>page.url.startsWith(base));
    return game?game.focus():self.clients.openWindow(base)
  })())
});
