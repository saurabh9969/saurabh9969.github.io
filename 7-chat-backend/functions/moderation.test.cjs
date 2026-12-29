'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const M=require('./moderation.cjs');
test('English, Hindi, Marathi, Spanish, Arabic, Russian abuse fixtures blocked locally',()=>{for(const word of ['fuck','मादरचोद','आईघाल्या','mierda','كسمك','блядь'])assert.equal(M.localAbuse(word),true)});
test('normalized zero width character bypasses are caught',()=>assert(M.localAbuse('fu\u200bck')));
test('no innocent substring false positive',()=>assert(!M.localAbuse('Scunthorpe is a town. Assistant is helpful.')));
test('empty and overlong private submissions rejected',()=>{assert(!M.validInput(' '));assert(!M.validInput('x'.repeat(401)))});
test('three confirmed abuse strikes ban account, held cases do not add strikes',()=>{let s=M.transition({},'abuse');assert.equal(s.strikes,1);s=M.transition(s,'hold');assert.equal(s.strikes,1);s=M.transition(s,'abuse');assert.equal(s.strikes,2);s=M.transition(s,'abuse');assert(s.banned);assert.equal(s.strikes,3)});
test('normal posts after first warning do not reset cumulative strike count',()=>assert.equal(M.transition({strikes:1},'allow').strikes,1));
test('banned state never allows later message',()=>assert.equal(M.transition({strikes:3,banned:true},'allow').result,'blocked'));
test('model failure or no credentials HOLD not publish or strike',async()=>assert.equal(await M.moderateText('hello'), 'hold'));
test('mock multilingual classifier returns allow for neutral text',async()=>assert.equal(await M.moderateText('नमस्कार',{apiKey:'fake',model:'test',fetchImpl:async()=>({ok:true,json:async()=>({choices:[{message:{content:'{"verdict":"allow"}'}}]})})}),'allow'));
test('mock multilingual classifier blocks evasive text not in lexicon',async()=>assert.equal(await M.moderateText('some evasive fixture',{apiKey:'fake',model:'test',fetchImpl:async()=>({ok:true,json:async()=>({choices:[{message:{content:'{"verdict":"abuse"}'}}]})})}),'abuse'));
test('malformed or unexpected classifier verdict is held',async()=>{for(const x of ['nonsense','{"verdict":"publish"}','{"verdict":true}'])assert.equal(M.parseVerdict(x),'hold')});
test('network failures fail closed',async()=>assert.equal(await M.moderateText('hello',{apiKey:'fake',model:'test',fetchImpl:async()=>{throw Error('network')}}),'hold'));
test('public alias and document ID are not raw account UIDs',()=>{assert(!M.alias('my-private-uid').includes('my-private-uid'));assert.match(M.messageId('uid','nonce'),/^[a-f0-9]{64}$/)});
function fixture(){
 const docs=new Map([['board/main',{chatEnabled:true}]]),disabled=[],revoked=[];let now=Date.now();
 class FakeDate extends Date{static now(){return now}}
 const snap=p=>({exists:docs.has(p),data:()=>docs.get(p)}),ref=(c,id)=>({path:c+'/'+id,get:async()=>snap(c+'/'+id)});
 const db={collection:c=>({doc:i=>ref(c,i)}),runTransaction:async f=>{const ops=[];const tx={get:async r=>snap(r.path),set:(r,v)=>ops.push(()=>docs.set(r.path,v)),update:(r,v)=>ops.push(()=>docs.set(r.path,{...docs.get(r.path),...v})),delete:r=>ops.push(()=>docs.delete(r.path))};await f(tx);ops.forEach(x=>x())}};
 const exports={},api=vm.createContext({exports,Date:FakeDate,console,require:k=>({ 'firebase-functions/v2/firestore':{onDocumentCreated:(_,f)=>f},'firebase-functions/params':{defineSecret:()=>({value:()=>''}),defineString:()=>({value:()=>''})},'firebase-admin/app':{initializeApp(){}},'firebase-admin/firestore':{getFirestore:()=>db,Timestamp:{fromMillis:n=>({toMillis:()=>n})}},'firebase-admin/auth':{getAuth:()=>({updateUser:async(uid,v)=>{disabled.push([uid,v.disabled])},revokeRefreshTokens:async uid=>revoked.push(uid)})},'firebase-functions':{logger:{info(){}}},'./moderation.cjs':{...M,moderateText:async t=>t==='polite'?'allow':t==='uncertain'?'hold':'abuse'}})[k]});
 vm.runInContext(fs.readFileSync(__dirname+'/index.js','utf8'),api);
 let n=0;async function send(text){now+=5000;const v={uid:'person',text,nonce:String(++n).padStart(32,'0'),at:new Date(now).toISOString()};docs.set('chatOutbox/person',v);const evt={params:{uid:'person'},data:{data:()=>v}};await exports.moderateCommunityChat(evt);return evt}
 return{docs,send,repeat:e=>exports.moderateCommunityChat(e),disabled,revoked};
}
test('actual backend handler publishes only approved content and deletes private queue',async()=>{const x=fixture();await x.send('polite');assert.equal([...x.docs.keys()].filter(k=>k.startsWith('chatMessages/')).length,1);assert(!x.docs.has('chatOutbox/person'));await x.send('uncertain');assert.equal([...x.docs.keys()].filter(k=>k.startsWith('chatMessages/')).length,1);assert.equal(x.docs.get('chatState/person').strikes,0)});
test('actual backend handler 3 unique abusive events creates ban, disables account, revokes refresh tokens, never publishes raw abuse',async()=>{const x=fixture(),a=await x.send('abusive fixture');await x.repeat(a);assert.equal(x.docs.get('chatState/person').strikes,1);await x.send('abusive fixture');const b=await x.send('abusive fixture');assert(x.docs.has('bans/person'));assert(x.docs.get('chatState/person').banned);assert.deepEqual(x.disabled,[['person',true]]);assert.deepEqual(x.revoked,['person']);assert.equal([...x.docs.keys()].filter(k=>k.startsWith('chatMessages/')).length,0);assert(!x.docs.has('chatOutbox/person'));await x.repeat(b);assert.equal(x.disabled.length,1)});
test('backend off switch prevents publication even if an event is somehow queued',async()=>{const x=fixture();x.docs.set('board/main',{chatEnabled:false});await x.send('polite');assert.equal([...x.docs.keys()].filter(k=>k.startsWith('chatMessages/')).length,0);assert.equal(x.docs.get('chatState/person').result,'hold')});
