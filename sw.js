// The page itself comes fresh from the internet, but never waits longer than 2.5 seconds for it. Everything with a version in its name is kept on the phone.
const C='wt-v12-auth-c0c341a1',F=["./","config.js","explore.html","market.html","two.js","v12-core.js?v=f91698cb","app.js?v=c0c341a1","cloud.js?v=d3b35776","explore.js?v=6931f394","market.js?v=a514a2d4","app.css?v=76a04fdc","explore.css?v=2e258dd6","market.css?v=2f2e78a2","lang-hi.js?v=bb8af783","lang-mr.js?v=8ce345d8","manifest.webmanifest","icon-192.png","icon-180.png","a/show.woff2","a/text.woff2","a/p-group.webp","a/p-portal.webp","a/p-h-pool.webp","a/p-h-meet.webp"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('wt-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
const keep=(q,r)=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(q,c))}return r};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||e.request.headers.has('range'))return;
  if(u.searchParams.has('v')||u.pathname.includes('/a/')||/icon-\d+\.png$/.test(u.pathname)){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(r=>keep(e.request,r))));return}
  const nav=e.request.mode==='navigate',key=nav?(u.pathname.endsWith('/')||u.pathname.endsWith('/index.html')?'./':u.pathname):e.request,net=fetch(e.request).then(r=>keep(key,r)),old=()=>caches.match(key,{ignoreSearch:nav});
  e.respondWith(Promise.race([net,new Promise((ok,no)=>setTimeout(no,2500))]).catch(()=>old().then(r=>r||net)).catch(()=>new Response(nav?'You are offline. Reconnect and open this page again.':'Offline',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})))});
// a message was tapped: open the app
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l[0]?l[0].focus():clients.openWindow('./#my-party')))});
// ready for messages from a server, if one is ever switched on
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}const n=d.notification||d.data||d;e.waitUntil(self.registration.showNotification(n.title||'Weekend Tribe',{body:n.body||'',icon:'icon-192.png',badge:'icon-192.png'}))});
