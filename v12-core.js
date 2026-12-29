/* Weekend Tribe V12: private location math and safe, canonical public share URLs. */
(function(root){
 'use strict';
 function coordinates(lat,lng){if(lat===null||lng===null||lat===undefined||lng===undefined||String(lat).trim()===''||String(lng).trim()==='')return null;const a=Number(lat),b=Number(lng);return Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a)<=90&&Math.abs(b)<=180?{lat:a,lng:b}:null}
 function publicLocation(lat,lng){const p=coordinates(lat,lng);return p?{lat100:Math.round(p.lat*100),lng100:Math.round(p.lng*100)}:null}
 function validPublic(p){return !!(p&&Number.isInteger(p.lat100)&&Math.abs(p.lat100)<=9000&&Number.isInteger(p.lng100)&&Math.abs(p.lng100)<=18000)}
 function km(a,b){if(!a||!validPublic(b))return null;const p=coordinates(a.lat,a.lng);if(!p)return null;const r=Math.PI/180,da=(b.lat100/100-p.lat)*r,db=(b.lng100/100-p.lng)*r,x=Math.sin(da/2)**2+Math.cos(p.lat*r)*Math.cos(b.lat100/100*r)*Math.sin(db/2)**2;return 6371*2*Math.asin(Math.sqrt(Math.max(0,Math.min(1,x))))}
 function distanceText(a,b){const d=km(a,b);return d===null?'Distance not available':d<1?'Approx. under 1 km away':'Approx. '+Math.round(d)+' km away'}
 function shareURL(q,current,configured){
  const fallback='https://weekendtribepune.web.app/';
  let base;
  for(const x of [configured,current,fallback]){try{const u=new URL(x);if(u.protocol==='https:'&&!u.username&&!u.password){base=u;break}}catch{}}
  base.search='';base.hash='';
  if(/\/(?:demo|explore|market)\.html$/i.test(base.pathname))base.pathname=base.pathname.replace(/[^/]+$/,'');
  for(const [k,v] of new URLSearchParams(q)){if(['s','r','g','gn','c'].includes(k))base.searchParams.set(k,v)}
  base.hash='week';
  return base.href
 }
 function locationError(code){return code===1?'Location permission denied. You can still browse; enable location in browser settings if you want distance.':code===3?'Location timed out. Try again outside or with location on.':'Location is unavailable. Try again or browse by area.'}
 function askLocation(geo){return new Promise((resolve,reject)=>{if(!geo?.getCurrentPosition)return reject({code:0});geo.getCurrentPosition(p=>{const v=coordinates(p.coords.latitude,p.coords.longitude);if(!v)return reject({code:2});resolve({...v,accuracy:p.coords.accuracy})},reject,{enableHighAccuracy:true,timeout:12000,maximumAge:0})})}
 function sameAppReferrer(current,ref){try{const a=new URL(current),b=new URL(ref);return a.origin===b.origin&&a.pathname!==b.pathname}catch{return false}}
 function subNav(name,tabs,initial,draw,fallback){const tag='wt12'+name,here=()=>tabs.includes(location.hash.slice(1))?location.hash.slice(1):initial;let last='';function stamp(n,t){return {[tag]:{n,t}}}function sync(){const t=here(),old=history.state?.[tag];if(!old||old.t!==t)history.replaceState({...history.state,...stamp(last?1:0,t)},'');if(last!==t){last=t;draw(t)}}function go(t){if(!tabs.includes(t))return;if(t===here()){draw(t);return}const n=history.state?.[tag]?.n||0,u=new URL(location.href);u.hash=t;history.pushState(stamp(n+1,t),'',u);sync()}function back(){if((history.state?.[tag]?.n||0)>0||(history.length>1&&sameAppReferrer(location.href,document.referrer))){history.back();return}location.href=fallback}addEventListener('popstate',sync);addEventListener('hashchange',sync);sync();return {go,back}}
 function fallbackRoute(page){return ({event:'week',pro:'pros',trip:'trips',listvilla:'villas',my:'week',myplan:'my-party',myway:'my-party',myride:'my-party',mylist:'my-party',myevent:'my-party',pay:'my-party',npass:'tonight',nsongs:'tonight',nbingo:'tonight',ngang:'tonight',nwall:'tonight',nhome:'tonight',nfood:'tonight',nkara:'tonight',ndress:'tonight',nlost:'tonight',nhelp:'tonight',nsplit:'tonight',gdaily:'games',gguess:'games',gtop:'games',gwheel:'games',gact:'games',gsing:'games',gtruth:'games',gteams:'games',memories:'club',stage:'pros',organiser:'admin-overview',dates:'party',plans:'week',villas:'week',chat:'week',invite:'friends',show:'week'})[page]||'home'}
 root.WT12={coordinates,publicLocation,validPublic,km,distanceText,shareURL,locationError,askLocation,sameAppReferrer,subNav,fallbackRoute};
})(typeof window!=='undefined'?window:globalThis);
