// The page itself comes fresh from the internet, but never waits longer than 2.5 seconds for it. Everything with a version in its name is kept on the phone.
const C='wt-fab61431',F=["./","config.js","app.js?v=66623175","app.css?v=b70f8dd4","cloud.js?v=c6d18472","lang-hi.js?v=c726f4d5","lang-mr.js?v=09051256","manifest.webmanifest","icon-192.png","icon-180.png","a/show.woff2","a/text.woff2","a/p-gang.webp","a/p-group.webp","a/p-portal.webp","a/p-n-pool.webp"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
const keep=(q,r)=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(q,c))}return r};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||e.request.headers.has('range'))return;
  if(u.searchParams.has('v')||u.pathname.includes('/a/')||/icon-\d+\.png$/.test(u.pathname)){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(r=>keep(e.request,r))));return}
  const nav=e.request.mode==='navigate',key=nav?'./':e.request,net=fetch(e.request).then(r=>keep(key,r)),old=()=>caches.match(key,{ignoreSearch:nav});
  e.respondWith(Promise.race([net,new Promise((ok,no)=>setTimeout(no,2500))]).catch(()=>old().then(r=>r||net)).catch(()=>caches.match('./')))});
// a message was tapped: open the app
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l[0]?l[0].focus():clients.openWindow('./#my-party')))});
// ready for messages from a server, if one is ever switched on
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}const n=d.notification||d.data||d;e.waitUntil(self.registration.showNotification(n.title||'Weekend Tribe',{body:n.body||'',icon:'icon-192.png',badge:'icon-192.png'}))});
