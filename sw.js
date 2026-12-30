const prefix='huhu-mobile-'+new URL(self.registration.scope).pathname+'-';
const current=prefix+'090fb37dd3e3';
const files=["audio.json", "base.png", "home.png", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "knob.png", "manifest.webmanifest", "maskable.png", "piano-13.mp3"];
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
// Safari asks for a small range before streaming or seeking a cached MP3.
async function rangeAudio(hit,header){
 const m=/^bytes=(\d*)-(\d*)$/i.exec(header.trim());
 if(!m||(!m[1]&&!m[2]))return hit;
 const blob=await hit.blob(),size=blob.size;
 let start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]));
 let end=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1;
 if(start>=size||end<start)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 return new Response(blob.slice(start,end+1,'audio/mpeg'),{status:206,headers:{
  'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+size,
  'Content-Length':String(end-start+1)
 }});
}
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);if(url.origin!==root.origin)return;
 if(url.pathname===root.pathname)url.pathname+='index.html';
 url.search='';url.hash='';
 if(!allowed.has(url.href))return;
 event.respondWith(caches.open(current).then(async c=>{
  const hit=await c.match(url.href);
  if(!hit)return fetch(event.request);
  const range=event.request.headers.get('range');
  return range&&url.pathname.endsWith('.mp3')?rangeAudio(hit,range):hit;
 }));
});