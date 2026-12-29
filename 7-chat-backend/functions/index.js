'use strict';
const {onDocumentCreated}=require('firebase-functions/v2/firestore');
const {defineSecret,defineString}=require('firebase-functions/params');
const {initializeApp}=require('firebase-admin/app');
const {getFirestore,Timestamp}=require('firebase-admin/firestore');
const {getAuth}=require('firebase-admin/auth');
const {logger}=require('firebase-functions');
const {validInput,validNonce,alias,messageId,moderateText,transition}=require('./moderation.cjs');
initializeApp();
const db=getFirestore(),auth=getAuth();
const moderationKey=defineSecret('CHAT_MODERATION_API_KEY');
const moderationModel=defineString('CHAT_MODERATION_MODEL',{default:'gpt-4.1-mini'});
const REF=(c,id)=>db.collection(c).doc(id);
function ts(ms){return Timestamp.fromMillis(ms)}
async function enforceBan(uid){
 const snap=await REF('chatState',uid).get();
 if(!snap.exists||!snap.data().banned||!snap.data().authDisablePending)return;
 try{await auth.updateUser(uid,{disabled:true});await auth.revokeRefreshTokens(uid)}
 catch(e){if(e.code!=='auth/user-not-found')throw e}
 await db.runTransaction(async tx=>{const ref=REF('chatState',uid),fresh=await tx.get(ref);if(fresh.data()?.banned)tx.update(ref,{authDisablePending:false})});
}
exports.moderateCommunityChat=onDocumentCreated({document:'chatOutbox/{uid}',secrets:[moderationKey],retry:true,timeoutSeconds:60,maxInstances:10},async event=>{
 const original=event.data?.data(),uid=event.params.uid;
 if(!original||original.uid!==uid||!validNonce(original.nonce))return;
 const ref=REF('chatOutbox',uid),stateRef=REF('chatState',uid),banRef=REF('bans',uid),boardRef=REF('board','main'),receiptRef=REF('chatReceipts',messageId(uid,original.nonce));
 // Read before the model call, then compare and enforce again in one transaction.
 const [before,state0,ban0,board0,receipt0]=await Promise.all([ref.get(),stateRef.get(),banRef.get(),boardRef.get(),receiptRef.get()]);
 if(!before.exists||before.data().nonce!==original.nonce){await enforceBan(uid);return}
 const now0=Date.now(),st0=state0.data()||{};
 let verdict='hold';
 if(!receipt0.exists&&!ban0.exists&&!st0.banned&&board0.data()?.chatEnabled===true&&validInput(original.text)&&(!(st0.nextAllowed?.toMillis?.()>now0)))verdict=await moderateText(original.text,{apiKey:moderationKey.value(),model:moderationModel.value()});
 let ban=false;
 await db.runTransaction(async tx=>{
  const [pendingSnap,stateSnap,banSnap,boardSnap,receiptSnap]=await Promise.all([tx.get(ref),tx.get(stateRef),tx.get(banRef),tx.get(boardRef),tx.get(receiptRef)]);
  if(!pendingSnap.exists||pendingSnap.data().nonce!==original.nonce)return; // at-least-once delivery safe
  const pending=pendingSnap.data(),st=stateSnap.data()||{},now=Date.now();
  if(receiptSnap.exists||st.nonce===original.nonce){tx.delete(ref);return}
  const existingBan=banSnap.exists,enabled=boardSnap.data()?.chatEnabled===true;
  let outcome=transition(st,(!enabled||existingBan||pending.text!==original.text)?'hold':verdict,now);
  if(st.nextAllowed?.toMillis?.()>now&&!st.banned)outcome={strikes:st.strikes||0,banned:false,result:'rate'};
  if(existingBan&&!st.banned)outcome={strikes:st.strikes||0,banned:false,result:'hold'};
  ban=outcome.banned;
  if(ban&&!existingBan)tx.set(banRef,{why:'Repeated confirmed abuse in community chat',till:'',name:alias(uid),at:new Date(now).toISOString()});
  // Message only exists if final verdict is ALLOW. Never store or log offensive text in public collection.
  if(outcome.result==='allowed'&&!outcome.banned&&enabled&&!existingBan){
   tx.set(REF('chatMessages',messageId(uid,original.nonce)),{sender:alias(uid),text:pending.text.trim(),at:new Date(now).toISOString(),expiresAt:ts(now+7*86400000)});
  }
  tx.set(stateRef,{uid,...outcome,nonce:original.nonce,at:new Date(now).toISOString(),nextAllowed:ts(now+4000),authDisablePending:ban&&(st.authDisablePending!==false||!st.banned)},{merge:false});
  tx.set(receiptRef,{expiresAt:ts(now+30*86400000)});
  tx.delete(ref); // rejected/held/approved raw submission removed atomically
 });
 if(ban)await enforceBan(uid); // retries are idempotent; Auth disabling occurs outside transaction
 logger.info('Chat moderation finished',{result:verdict==='abuse'?'blocked-or-held':verdict==='allow'?'checked':'held'}); // no raw messages or account IDs
});
