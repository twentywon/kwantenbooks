// The shell never contains a key. The page separately caches one authenticated,
// encrypted game for this scope after successfully opening it on this device.
const base=self.registration.scope;
const prefix='turtle-shell:'+base+':';
const name=prefix+'345a6b070f7ec8d7';
const files=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']
  .map(file=>new URL(file,base).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(name);
  await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==name)await caches.delete(k);
  await self.clients.claim()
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
    return (await cache.match(page?base:url.href))||fetch(request)
  })())
});
