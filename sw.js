// Newest page first; the saved copy only when there is no internet.
const C='wt-13',F=['./','index.html','config.js','cloud.js','manifest.webmanifest','icon-192.png','icon-180.png','scene3d.js','a/show.woff2','a/text.woff2','a/k-Pool.webp','a/m-pool.webp','a/m-dj.webp','a/m-bbq.webp','a/m-bonfire.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request.mode==='navigate'?'./':e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))))});
