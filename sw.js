const prefix='huhu-mobile-'+new URL(self.registration.scope).pathname+'-';
const current=prefix+'88e00027401c';
const files=["audio.json", "base.png", "home.png", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "knob.png", "manifest.webmanifest", "maskable.png"];
const root=new URL(self.registration.scope);
const allowed=new Set(files.map(file=>new URL(file,root).href));
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(current);
  await cache.addAll(files.map(file=>new Request(new URL(file,root),{cache:'reload'})));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==current)await caches.delete(k);
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);if(url.origin!==root.origin)return;
 if(url.pathname===root.pathname)url.pathname+='index.html';
 url.search='';url.hash='';
 if(!allowed.has(url.href))return;
 event.respondWith(caches.open(current).then(async c=>await c.match(url.href)||fetch(event.request)));
});