// Network first, so an updated dashboard appears; cache when offline or slow.
const CACHE='bz4x-v1'
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png']
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE)
    const cached=await cache.match(e.request,{ignoreSearch:true})
    const fresh=fetch(e.request).then(r=>{if(r.ok)cache.put(e.request,r.clone());return r})
    if(!cached)return fresh
    const slow=new Promise(done=>setTimeout(done,2500,cached))
    return Promise.race([fresh.then(r=>r.ok?r:cached),slow]).catch(()=>cached)
  })())
})
