// Zeigt online immer die neueste Fassung und ohne Internet die zuletzt geladene
const LAGER="justcare";
const DATEIEN=["./","web.js","app.webmanifest","symbol-180.png","symbol-192.png","symbol-512.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(LAGER).then(c=>c.addAll(DATEIEN.map(d=>new Request(d,{cache:"reload"})))))});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin)return;
  const key=e.request.mode==="navigate"?"./":e.request;
  const netz=fetch(u.href,{cache:"no-cache"}).then(async r=>{if(r.ok)await(await caches.open(LAGER)).put(key,r.clone());return r});
  e.waitUntil(netz.catch(()=>{}));
  e.respondWith((async()=>{
    const alt=await caches.match(key,{ignoreSearch:true});
    if(!alt)return netz;
    // Bei schlechtem Netz nach 4 Sekunden die gespeicherte Fassung zeigen
    const warten=new Promise(y=>setTimeout(y,4000,alt));
    return Promise.race([netz.then(r=>r.ok?r:alt,()=>alt),warten]);
  })());
});
