const { chromium } = require('playwright');
const fs = require('fs'), http = require('http'), path = require('path'), assert = require('assert/strict');
const root=path.resolve(__dirname,'..'),fake=fs.readFileSync(path.join(__dirname,'fake-cloud.js'),'utf8');
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
const server=http.createServer((q,r)=>{
 const pathname=new URL(q.url,'http://localhost').pathname;
 if(pathname==='/config.js'){r.writeHead(200,{'content-type':'application/javascript'});return r.end("window.WT_CONFIG={apiKey:'test'};window.WT_ASK=async()=>({id:window.__profile.id,name:'Test Visitor '+window.__profile.id,email:window.__profile.email});")}
 if(pathname==='/cloud.js'){r.writeHead(200,{'content-type':'application/javascript'});return r.end(fake+"\nif(window.__profile.delay)window.WT.ready=new Promise(ok=>setTimeout(ok,window.__profile.delay));if(window.__profile.error)window.WT.signIn=async()=>{throw {code:window.__profile.error}};");}
 const file=path.join(root,pathname==='/'?'index.html':pathname);
 if(!file.startsWith(root)||!fs.existsSync(file)||!fs.statSync(file).isFile()){r.writeHead(404);return r.end('not found')}
 r.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(r)
});
const devices=[
 ['Compact Android',320,568,'Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 Chrome/124 Mobile Safari/537.36'],
 ['Android medium',360,640,'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/123 Mobile Safari/537.36'],
 ['iPhone compact',375,667,'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile Safari/604.1'],
 ['iPhone standard',390,844,'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 Version/17.4 Mobile Safari/604.1'],
 ['Android large',412,915,'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/125 Mobile Safari/537.36'],
 ['Phone landscape',667,375,'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 Version/17.4 Mobile Safari/604.1'],
 ['Small tablet',600,960,'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/123 Safari/537.36'],
 ['iPad portrait',768,1024,'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile Safari/604.1'],
 ['Tablet landscape',1024,768,'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Safari/604.1'],
 ['Desktop',1280,800,'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36']
];
const cohorts=['First visit','Guest route','Google login','Email account','In-app browser','Recovery','Explore filters','Explore community','Marketplace','Role and return safety'];
const routes=['private','office','creators','list-villa','be-pro','my-show','apna-event','trips','safety','pros'];
const errorCodes=['auth/popup-blocked','auth/network-request-failed','auth/popup-closed-by-user','auth/unauthorized-domain','auth/web-storage-unsupported','auth/too-many-requests','auth/operation-not-allowed','auth/invalid-credential','wt/slow','auth/popup-blocked'];
const personas=[];for(let cohort=0;cohort<10;cohort++)for(let n=0;n<10;n++){
 const k=cohort*10+n+1, d=devices[(n+cohort)%devices.length], language=[0,2,4].includes(cohort)?['en','hi','mr'][n%3]:'en';
 const q={id:'WT-'+String(k).padStart(3,'0'),email:'wt-'+k+'@example.invalid',cohort,journey:cohorts[cohort],device:d[0],w:d[1],h:d[2],ua:d[3],language,n,path:'',seed:[6,7].includes(cohort),returning:[1,5].includes(cohort)};
 if(cohort===1)q.path='#'+routes[n];
 if(cohort===4)q.ua=(n%2?'Mozilla/5.0 (Linux; Android 14)':'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')+(n%3?' Instagram 310.0':' FBAN/FB4A;FBAV/400');
 if(cohort===5){q.path='#home';q.delay=n===0||n===1?3000:0;q.error=errorCodes[n]}
 if(cohort===6)q.path='explore.html';
 if(cohort===7)q.path='explore.html'+(n%2?'#create':'');
 if(cohort===8)q.path='market.html';
 if(cohort===9)q.path=n<5?'market.html':'?signin=explore#home';
 personas.push(q);
}
const wait=l=>l.waitFor({state:'visible',timeout:8000});
const click=async l=>{await wait(l);await l.click({timeout:8000})};
const text=async(l,expected)=>{await wait(l);let actual=await l.innerText();assert.ok(actual.includes(expected),JSON.stringify({expected,actual}))};
const awaitText=async(p,l,expected)=>{await p.waitForFunction(({selector,expected})=>document.querySelector(selector)?.textContent?.includes(expected),{selector:l,expected},{timeout:8000})};
const visibleBox=async(p,l)=>{await wait(l);const b=await l.boundingBox(),v=p.viewportSize();assert.ok(b&&b.x>=-.5&&b.x+b.width<=v.width+.5,JSON.stringify({b,v}));return b};
const D=p=>p.locator('#dr9'),G=p=>D(p).locator('button.drg'),H=p=>p.locator('#me99'),S=p=>p.locator('.wt-start-signin'),B=p=>p.locator('.wt-start-guest'),E=p=>D(p).locator('#de9'),P=p=>D(p).locator('#dp9');
const authForm=async p=>{await click(S(p));await wait(D(p));await wait(E(p));await wait(G(p))};
const signIn=async p=>{await click(G(p));await p.waitForFunction(()=>window.WT?.who()?.guest===false,{},{timeout:12000})};
const logged=async p=>{await p.waitForFunction(()=>window.WT?.who()?.guest===false&&!!window.WT?.who()?.email,{},{timeout:12000});assert.equal(await p.evaluate(()=>window.WT.who().email),p.__email)};
const fakeDay=()=>{const d=new Date();d.setDate(d.getDate()+2);return d.toISOString().slice(0,10)};
const openExplore=async p=>{await click(p.locator('#dates4').getByRole('button',{name:'Any date',exact:true}));await awaitText(p,'#resultCount','3 matching plans')};
const setValue=async (p,sel,val)=>{await wait(p.locator(sel));await p.locator(sel).fill(String(val))};
const ensureGuest=p=>p.evaluate(()=>window.WT?.who()?.guest===true);
async function journey(p,q){
 const idx=q.cohort;
 if(idx===0){
  for(const c of [S(p),B(p)]){const b=await visibleBox(p,c);assert.ok(b.y>=-1&&b.y+b.height<=q.h+1,'Welcome CTA vertically clipped: '+JSON.stringify(b))}if(q.language!=='en')await p.waitForFunction(()=>document.querySelector('.wt-start-signin')?.textContent?.trim()!=='Sign in / Sign up',{},{timeout:5000});
  await authForm(p);const g=await visibleBox(p,G(p)),e=await visibleBox(p,E(p));assert.ok(g.y<e.y,'Google must precede email input');assert.ok(g.height>=44,'Google tap target too small');
  return;
 }
 if(idx===1){
  await p.waitForFunction(id=>{const x=document.getElementById(id),m=document.querySelector('#dr9');return m?.open||(x&&x.getBoundingClientRect().height>0&&getComputedStyle(x).display!=='none')},routes[q.n],{timeout:8000});if(await D(p).count()){await wait(D(p));await wait(E(p));}else{await visibleBox(p,H(p));await click(H(p));await wait(E(p));}assert.ok(await ensureGuest(p));return;
 }
 if(idx===2){
  await authForm(p);await signIn(p);await logged(p);await wait(H(p));return;
 }
 if(idx===3){
  await authForm(p);await click(D(p).locator('form button[type=submit]'));await awaitText(p,'#dr9 .dr3','Write your email.');
  await click(D(p).locator('.dru .drl'));await wait(D(p).locator('#dn9'));await setValue(p,'#dn9','Test Visitor');await setValue(p,'#de9',q.email);await setValue(p,'#dp9','TestPass567!');await click(D(p).locator('form button[type=submit]'));await logged(p);return;
 }
 if(idx===4){
  await click(S(p));await wait(D(p).locator('.wt-google-help'));assert.equal(await G(p).count(),0);
  await visibleBox(p,D(p).locator('.wt-copy'));await click(D(p).locator('.wt-copy'));await p.waitForFunction(()=>document.querySelector('.wt-copy-status')?.textContent?.trim().length>0);
  await wait(E(p));await wait(P(p));return;
 }
 if(idx===5){
  await visibleBox(p,H(p));await click(H(p));await wait(G(p));await click(G(p));await p.waitForFunction(()=>{const e=document.querySelector('#dr9 .dr3');return e?.textContent?.trim()&&e.textContent!=='One second'});
  assert.ok(await G(p).isEnabled());await click(D(p).locator('.drf'));await wait(D(p).locator('#de9'));await setValue(p,'#de9',q.email);await click(D(p).locator('form button[type=submit]'));await awaitText(p,'#dr9 .dr3','If this email has an account');return;
 }
 if(idx===6){
  await openExplore(p);await p.locator('#search').fill('Hinjewadi');await awaitText(p,'#resultCount','1 matching plans');
  await click(p.locator('#feed').getByRole('button',{name:'Save',exact:true}));await click(p.locator('.v4nav [data-tab=profile]'));await wait(p.locator('#saved4 h3'));await text(p.locator('#saved4'),'Test Party');
  await click(p.locator('#profile details summary').first());await click(p.locator('#preferences7 label').filter({hasText:'Party'}).locator('input'));assert.ok((await p.evaluate(()=>JSON.parse(localStorage.getItem('wt7prefs')))).includes('Party'));await click(p.locator('#clearLocal7'));assert.equal(await p.evaluate(()=>localStorage.getItem('wt4saved')),null);assert.equal(await p.evaluate(()=>localStorage.getItem('wt7prefs')),null);return;
 }
 if(idx===7){
  await click(p.locator('#login'));await wait(G(p));await signIn(p);await p.waitForURL(/explore\.html/,{timeout:12000});await logged(p);await awaitText(p,'#login','Account');
  if(q.n%2){await wait(p.locator('#createForm'));await setValue(p,'#createForm [name=title]','Persona Meetup '+q.id);await p.locator('#createCat').selectOption('Social');await setValue(p,'#createForm [name=date]',fakeDay());await setValue(p,'#createForm [name=time]','17:00');await setValue(p,'#createForm [name=area]','Pune public park');await setValue(p,'#createForm [name=details]','Simulated meetup only');await p.locator('#createForm input[type=checkbox]').check();await click(p.locator('#createForm button[type=submit]'));await awaitText(p,'#notice','Submitted for moderation');await text(p.locator('#mine4'),'Review');}
  else {await openExplore(p);const card=p.locator('#feed article').filter({hasText:'Test Party'});await click(card.getByRole('button',{name:'Request to join',exact:true}));await awaitText(p,'#notice','Request sent');await text(card,'Requested');}return;
 }
 if(idx===8){
  await click(p.locator('#marketLogin'));await wait(G(p));await signIn(p);await p.waitForURL(/market\.html/,{timeout:12000});await logged(p);await wait(p.locator('#tabs'));assert.equal(await p.locator('[data-tab=admin]').isVisible(),false);
  if(q.n%2){await click(p.locator('[data-tab=partner]'));await wait(p.getByRole('heading',{name:'Partner onboarding'}));await setValue(p,'#content form [name=name]','Test partner '+q.id);await p.locator('#content form [name=category]').selectOption('DJ');await click(p.getByRole('button',{name:'Apply for approval'}));await p.waitForFunction(()=>document.querySelector('#content')?.textContent.includes('Awaiting admin approval'),{},{timeout:8000});}
  else {await wait(p.getByRole('heading',{name:'Request a custom experience'}));let f=p.locator('#content form').first();await f.locator('[name=category]').selectOption('Villa');await f.locator('[name=area]').fill('Pune');await f.locator('[name=date]').fill(fakeDay());await f.locator('[name=people]').fill('12');await f.locator('[name=budget]').fill('15000');await f.locator('[name=details]').fill('Simulated quote request only');await click(f.getByRole('button',{name:'Submit requirement'}));await awaitText(p,'#status','Saved successfully');}return;
 }
 if(idx===9){
  if(q.n<5){await click(p.locator('#marketLogin'));await wait(G(p));await signIn(p);await p.waitForURL(/market\.html/,{timeout:12000});await logged(p);await wait(p.locator('#tabs'));assert.equal(await p.locator('[data-tab=admin]').isVisible(),false);}
  else{await wait(G(p));await signIn(p);await p.waitForURL(/explore\.html/,{timeout:12000});assert.ok(p.url().startsWith('http://127.0.0.1:'));await logged(p);}return;
 }
}
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port;const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const results=[];let next=0;
 async function worker(){while(next<personas.length){const q=personas[next++];let ctx, p;const began=Date.now();let errors=[];try{
 ctx=await browser.newContext({viewport:{width:q.w,height:q.h},userAgent:q.ua,locale:q.language==='en'?'en-IN':q.language==='hi'?'hi-IN':'mr-IN',serviceWorkers:'block',reducedMotion:'reduce'});await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await ctx.addInitScript(q=>{window.__profile=q;if(localStorage.getItem('persona-init')===q.id)return;localStorage.setItem('persona-init',q.id);localStorage.setItem('wt-lang',q.language);if(q.returning){localStorage.setItem('wt-hi','1');sessionStorage.setItem('wt-look','1')}if(q.cohort===9&&q.n>=5)sessionStorage.setItem('wt-login-return','https://example.invalid/explore.html');if(q.seed){const x=new Date();x.setDate(x.getDate()+2);const date=x.toISOString().slice(0,10),S={};for(const [id,title,category,area,cost] of [['party','Test Party','Party','Hinjewadi','Free'],['trek','Test Trek','Trips','Sinhagad','Own expenses'],['coffee','Test Coffee','Social','Koregaon Park','Free']])S['communityPlans/'+id]={uid:'simulated-host',title,category,area,cost,date,time:'17:00',details:'Simulated fixture',capacity:8,status:'Open',at:new Date().toISOString()};localStorage.setItem('wt-demo',JSON.stringify({S,U:null}));}},q);
 p=await ctx.newPage();p.__email=q.email;p.on('pageerror',e=>errors.push(e.message));await p.goto(base+'/'+q.path,{waitUntil:'domcontentloaded'});await journey(p,q);assert.equal(errors.length,0,errors.join('; '));results.push({...q,status:'PASS',elapsedMs:Date.now()-began});
 }catch(e){const reason=String(e).slice(0,500);results.push({...q,status:'FAIL',reason,errors,elapsedMs:Date.now()-began});if(p){try{fs.mkdirSync('persona-failures',{recursive:true});await p.screenshot({path:'persona-failures/'+q.id+'.png'})}catch{}}}
 finally{const r=results.find(r=>r.id===q.id);console.log(r.status,q.id,q.journey,q.device,q.language,r.reason?JSON.stringify(r.reason):'');if(ctx)await ctx.close()}
 }}
 await Promise.all(Array.from({length:4},()=>worker()));await browser.close();server.close();
 const by=Object.fromEntries(cohorts.map(c=>[c,{pass:results.filter(r=>r.journey===c&&r.status==='PASS').length,fail:results.filter(r=>r.journey===c&&r.status==='FAIL').length}]));
 const summary={total:results.length,passed:results.filter(r=>r.status==='PASS').length,failed:results.filter(r=>r.status==='FAIL').length,by};console.log('PERSONA_SUMMARY',JSON.stringify(summary));fs.writeFileSync('persona-results.json',JSON.stringify({summary,results},null,2));process.exit(summary.failed?1:0)
})().catch(e=>{console.error(e);process.exit(1)})
