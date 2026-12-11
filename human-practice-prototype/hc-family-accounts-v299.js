/* HeartClear Family Accounts v299
   Email/password accounts for a trusted family group.
   Each account receives an isolated private state area through Supabase RLS.
   Only a small allow-list of text preferences and progress is synced.
   Personal media, video files, local audio blobs and auth tokens are never synced.
*/
(function(){
'use strict';
if(document.getElementById('hcFamilyAccountDialog'))return;

const CONFIG={
  url:'https://aogimhztdbqzaozlrdmm.supabase.co',
  publishableKey:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvZ2ltaHp0ZGJxemFvemxyZG1tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg3MzM0NjUsImV4cCI6MjA3NDMwOTQ2NX0.PTswqfU4cq3r4RyLnfiBfeHyufkvdMCHHMV9XS3q4l0',
  storageTable:'hc_family_state'
};
const META_KEY='hcFamilySyncMetaV1';
const LAST_USER_KEY='hcFamilyLastUserV1';
const SYNC_EXACT=new Set([
  'clearWithinHistory','clearWithinLastSession','clearWithinReducedMotion',
  'heartclearLastBook','heartclearReaderFont','heartclearBookSpeed',
  'heartclearReturnJourney','heartclearActiveMedia','heartclearAutoNext',
  'heartclearClosingAutoplay','heartclearSoundLoopV2',
  'heartclearNatureAfterSecondsV2','heartclearNatureAfterTrack',
  'heartclearRecentMixV1','hcFatihaLanguage','hcLivingQuranLanguage',
  'sufiLastPractice','sufiVolume','heartclearFearStats',
  'heartclearBlur','hcKitchenLangV1'
]);
const SYNC_PREFIXES=['clearWithinResume:','heartclearBookPos:','heartclearReaderPage:'];
const isSyncKey=key=>SYNC_EXACT.has(key)||SYNC_PREFIXES.some(prefix=>key.startsWith(prefix));
let client=null,clientPromise=null,currentUser=null,syncTimer=null,syncBusy=false;
let syncMeta={userId:null,keys:{}},lastSyncLabel='Not synced yet',passwordRecovery=false;
let accountRow=null,accountButton=null,accountCaption=null,accountStatus=null;

const style=document.createElement('style');
style.textContent=[
'#hcFamilyAccountDialog{width:min(440px,calc(100vw - 24px));max-height:88vh;overflow:auto;border:1px solid rgba(220,190,135,.28);border-radius:20px;padding:20px;background:#090e13;color:#f5f4ef;box-shadow:0 24px 80px #000b;font:14px system-ui,-apple-system,Segoe UI,sans-serif}',
'#hcFamilyAccountDialog::backdrop{background:rgba(0,0,0,.78)}',
'#hcFamilyAccountDialog *{box-sizing:border-box}',
'#hcFamilyAccountDialog h2{font-size:22px;margin:0;color:#f4d49b}',
'#hcFamilyAccountDialog p{color:#bdc8ce;line-height:1.55;margin:10px 0}',
'#hcFamilyAccountDialog label{display:block;color:#e8e5de;font-size:12px;margin:12px 0 5px}',
'#hcFamilyAccountDialog input{display:block;width:100%;min-height:44px;margin-top:6px;border:1px solid #53616a;border-radius:11px;background:#101b23;color:#fff;padding:10px 12px;font:inherit}',
'#hcFamilyAccountDialog input:focus-visible,#hcFamilyAccountDialog button:focus-visible{outline:2px solid #e8c788;outline-offset:3px}',
'#hcFamilyAccountDialog button{min-height:42px;border-radius:12px;border:1px solid #6b5b40;padding:9px 13px;background:linear-gradient(180deg,#e9cf9d,#c79758);color:#101820;font:inherit;font-weight:700;cursor:pointer}',
'#hcFamilyAccountDialog button.secondary{background:#14212a;color:#ecedf0;border-color:#53616a}',
'#hcFamilyAccountDialog button.text-button{padding:7px 0;min-height:32px;background:transparent;border:0;color:#e6c68f;text-decoration:underline;font-weight:500}',
'#hcFamilyAccountDialog button:disabled{opacity:.55;cursor:not-allowed}',
'#hcFamilyAccountDialog .hc-family-head{display:flex;align-items:center;justify-content:space-between;gap:12px}',
'#hcFamilyAccountDialog .hc-family-head button{width:38px;min-height:38px;padding:0;font-size:20px}',
'#hcFamilyAccountDialog .hc-family-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:14px}',
'#hcFamilyAccountDialog .hc-family-actions button{flex:1}',
'#hcFamilyAccountDialog .hc-family-note{padding:12px;border:1px solid rgba(226,194,138,.18);border-radius:13px;background:#111b22;margin:12px 0;color:#c5d0d5;font-size:12px;line-height:1.5}',
'#hcFamilyAccountDialog .hc-family-status{min-height:20px;margin:12px 0;color:#e8c98f;font-size:12px;line-height:1.5}',
'#hcFamilyAccountDialog [hidden]{display:none!important}',
'#hcFamilyAccountDialog .hc-family-muted{font-size:11px;color:#90a2ad}'
].join('\n');
document.head.append(style);

const modal=document.createElement('dialog');
modal.id='hcFamilyAccountDialog';
modal.setAttribute('aria-labelledby','hcFamilyTitle');
modal.innerHTML=
'<div class="hc-family-head"><h2 id="hcFamilyTitle">HeartClear family account</h2><button type="button" class="secondary" id="hcFamilyClose" aria-label="Close">×</button></div>'+
'<p>Use your own email and password on each device. Your saved progress and preferences stay private to your account.</p>'+
'<div class="hc-family-note">The shared HeartClear library and Kitchen remain the same for everyone. Personal account data is separated between family members. Video and audio files are not uploaded.</div>'+
'<div id="hcFamilyStatus" class="hc-family-status" role="status" aria-live="polite"></div>'+
'<section id="hcFamilyGuest">'+
'<label id="hcFamilyNameLabel">Display name<input id="hcFamilyName" type="text" autocomplete="name" maxlength="60" placeholder="How your name appears"></label>'+
'<label>Email address<input id="hcFamilyEmail" type="email" autocomplete="email" inputmode="email" maxlength="254" placeholder="you@example.com"></label>'+
'<label>Password<input id="hcFamilyPassword" type="password" autocomplete="current-password" minlength="12" maxlength="128" placeholder="At least 12 characters"></label>'+
'<div class="hc-family-actions"><button type="button" id="hcFamilyCreate">Create account</button><button type="button" id="hcFamilySignIn" class="secondary">Sign in</button></div>'+
'<button type="button" class="text-button" id="hcFamilyForgot">Forgot password?</button>'+
'<p class="hc-family-muted">Each family member uses their own email address. No pre-approved email list is required. Confirm your email when Supabase sends the verification message.</p>'+
'</section>'+
'<section id="hcFamilyMember" hidden>'+
'<div class="hc-family-note" id="hcFamilyMemberText"></div>'+
'<div class="hc-family-note" id="hcFamilySyncStatus">Preparing private sync…</div>'+
'<div class="hc-family-actions"><button type="button" id="hcFamilySyncNow">Sync now</button><button type="button" id="hcFamilySignOut" class="secondary">Sign out</button></div>'+
'<p class="hc-family-muted">Sign in with the same account on your other devices to restore this account’s saved progress.</p>'+
'</section>'+
'<section id="hcFamilyReset" hidden>'+
'<label>New password<input id="hcFamilyNewPassword" type="password" autocomplete="new-password" minlength="12" maxlength="128"></label>'+
'<button type="button" id="hcFamilySetPassword">Save new password</button>'+
'</section>';
document.body.append(modal);
const $=id=>document.getElementById(id);
const say=message=>{$('hcFamilyStatus').textContent=String(message||'')};
const visible=(id,show)=>{$(id).hidden=!show};
function safeGet(key){try{return localStorage.getItem(key)}catch{return null}}
function safeSet(key,value){try{if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value)}catch{}}
function readMeta(){
  try{
    const parsed=JSON.parse(safeGet(META_KEY)||'null');
    if(parsed&&typeof parsed==='object'&&parsed.keys&&typeof parsed.keys==='object')return parsed;
  }catch{}
  return {userId:null,keys:{}};
}
function writeMeta(){safeSet(META_KEY,JSON.stringify(syncMeta))}
function localSyncKeys(){
  const keys=[];
  try{
    for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i);
      if(key&&isSyncKey(key))keys.push(key);
    }
  }catch{}
  return keys;
}
function clearSyncedLocalData(){
  localSyncKeys().forEach(key=>safeSet(key,null));
  syncMeta={userId:currentUser?.id||null,keys:{}};
  writeMeta();
}
function displayName(user){
  const supplied=String(user?.user_metadata?.display_name||'').trim();
  return supplied||String(user?.email||'Family member').split('@')[0];
}
function updateAccountRow(){
  if(!accountRow)return;
  if(currentUser){
    accountStatus.textContent='Signed in as '+displayName(currentUser)+' · private sync';
    accountButton.textContent='Manage';
  }else{
    accountStatus.textContent='Keep your own progress private across devices';
    accountButton.textContent='Sign in';
  }
}
function render(){
  const signedIn=!!currentUser;
  visible('hcFamilyGuest',!signedIn&&!passwordRecovery);
  visible('hcFamilyMember',signedIn&&!passwordRecovery);
  visible('hcFamilyReset',passwordRecovery);
  if(signedIn){
    $('hcFamilyMemberText').textContent=displayName(currentUser)+' · '+(currentUser.email||'');
    $('hcFamilySyncStatus').textContent=lastSyncLabel;
  }
  $('hcFamilyNameLabel').hidden=!$('hcFamilyCreate').dataset.createMode;
  $('hcFamilyPassword').autocomplete='current-password';
  updateAccountRow();
}
function stopSyncTimer(){
  if(syncTimer){clearInterval(syncTimer);syncTimer=null}
}
function setSyncStatus(text){
  lastSyncLabel=text;
  if(!$('hcFamilySyncStatus').hidden)$('hcFamilySyncStatus').textContent=text;
}
async function getClient(){
  if(client)return client;
  if(clientPromise)return clientPromise;
  clientPromise=(async()=>{
    const module=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.95.0/+esm');
    client=module.createClient(CONFIG.url,CONFIG.publishableKey,{
      auth:{
        persistSession:true,
        autoRefreshToken:true,
        detectSessionInUrl:true,
        storageKey:'hc-family-auth-v1'
      }
    });
    client.auth.onAuthStateChange((event,session)=>{
      setTimeout(()=>{
        if(session?.user){
          handleUser(session.user).then(()=>{
            if(event==='PASSWORD_RECOVERY'){
              passwordRecovery=true;
              if(!modal.open)modal.showModal();
              render();
            }
          }).catch(error=>setSyncStatus('Signed in. Sync will retry when connected.'));
        }else if(event==='SIGNED_OUT'){
          stopSyncTimer();
          clearSyncedLocalData();
          safeSet(LAST_USER_KEY,null);
          currentUser=null;
          syncMeta={userId:null,keys:{}};
          writeMeta();
          passwordRecovery=false;
          render();
        }
      },0);
    });
    return client;
  })();
  try{return await clientPromise}catch(error){clientPromise=null;throw error}
}
async function getRemoteRows(){
  const {data,error}=await client.from(CONFIG.storageTable)
    .select('state_key,value,updated_at');
  if(error)throw error;
  return Array.isArray(data)?data:[];
}
async function pushRows(items){
  if(!items.length)return [];
  const payload=items.map(item=>({
    user_id:currentUser.id,
    state_key:item.key,
    value:item.value,
    updated_at:new Date().toISOString()
  }));
  const {data,error}=await client.from(CONFIG.storageTable)
    .upsert(payload,{onConflict:'user_id,state_key'})
    .select('state_key,value,updated_at');
  if(error)throw error;
  return Array.isArray(data)?data:[];
}
function applyRemote(row){
  safeSet(row.state_key,row.value===null?null:String(row.value));
}
async function initialSync(){
  if(!currentUser||syncBusy)return;
  syncBusy=true;
  setSyncStatus('Preparing your private progress…');
  try{
    const lastUser=safeGet(LAST_USER_KEY);
    if(lastUser&&lastUser!==currentUser.id)clearSyncedLocalData();
    safeSet(LAST_USER_KEY,currentUser.id);
    syncMeta=readMeta();
    if(syncMeta.userId&&syncMeta.userId!==currentUser.id){
      clearSyncedLocalData();
      syncMeta={userId:currentUser.id,keys:{}};
    }
    syncMeta.userId=currentUser.id;
    const remote=await getRemoteRows();
    const remoteMap=new Map(remote.map(row=>[row.state_key,row]));
    const allKeys=new Set([...localSyncKeys(),...remoteMap.keys(),...Object.keys(syncMeta.keys||{})]);
    const toPush=[];
    for(const key of allKeys){
      if(!isSyncKey(key))continue;
      const local=safeGet(key);
      const old=syncMeta.keys[key];
      const cloud=remoteMap.get(key);
      if(!old){
        if(cloud)applyRemote(cloud);
        else if(local!==null)toPush.push({key,value:local});
      }else{
        const localChanged=local!==old.value;
        const remoteChanged=!!cloud&&cloud.updated_at!==old.updatedAt;
        if(remoteChanged)applyRemote(cloud);
        else if(localChanged)toPush.push({key,value:local});
        else if(cloud&&cloud.value!==local)applyRemote(cloud);
      }
    }
    if(toPush.length)await pushRows(toPush);
    const latest=await getRemoteRows();
    syncMeta={userId:currentUser.id,keys:{}};
    latest.forEach(row=>{
      if(!isSyncKey(row.state_key))return;
      syncMeta.keys[row.state_key]={value:row.value,updatedAt:row.updated_at};
    });
    localSyncKeys().forEach(key=>{
      if(!syncMeta.keys[key])syncMeta.keys[key]={value:safeGet(key),updatedAt:null};
    });
    writeMeta();
    lastSyncLabel='Private sync active · '+new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
    setSyncStatus(lastSyncLabel);
  }catch(error){
    setSyncStatus('Saved on this device. Cloud sync will retry when connected.');
  }finally{syncBusy=false}
}
async function syncTick(){
  if(!currentUser||syncBusy||!navigator.onLine)return false;
  syncBusy=true;
  try{
    const remote=await getRemoteRows();
    const remoteMap=new Map(remote.map(row=>[row.state_key,row]));
    const allKeys=new Set([...localSyncKeys(),...remoteMap.keys(),...Object.keys(syncMeta.keys||{})]);
    const toPush=[];
    for(const key of allKeys){
      if(!isSyncKey(key))continue;
      const local=safeGet(key);
      const old=syncMeta.keys[key];
      const cloud=remoteMap.get(key);
      if(!old){
        if(cloud)applyRemote(cloud);
        else if(local!==null)toPush.push({key,value:local});
      }else{
        const localChanged=local!==old.value;
        const remoteChanged=!!cloud&&cloud.updated_at!==old.updatedAt;
        if(remoteChanged)applyRemote(cloud);
        else if(localChanged)toPush.push({key,value:local});
        else if(cloud&&cloud.value!==local)applyRemote(cloud);
      }
    }
    if(toPush.length)await pushRows(toPush);
    const latest=await getRemoteRows();
    syncMeta={userId:currentUser.id,keys:{}};
    latest.forEach(row=>{
      if(isSyncKey(row.state_key))syncMeta.keys[row.state_key]={value:row.value,updatedAt:row.updated_at};
    });
    localSyncKeys().forEach(key=>{
      if(!syncMeta.keys[key])syncMeta.keys[key]={value:safeGet(key),updatedAt:null};
    });
    writeMeta();
    lastSyncLabel='Private sync active · '+new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
    setSyncStatus(lastSyncLabel);
    return true;
  }catch(error){
    setSyncStatus('Saved on this device. Cloud sync will retry when connected.');
    return false;
  }finally{syncBusy=false}
}
async function handleUser(user){
  if(!user)return;
  const changed=currentUser?.id!==user.id;
  currentUser=user;
  passwordRecovery=false;
  render();
  if(changed){
    stopSyncTimer();
    syncMeta=readMeta();
    await initialSync();
    syncTimer=setInterval(syncTick,12000);
  }
  render();
}
async function openDialog(){
  if(!modal.open)modal.showModal();
  render();
  try{
    await getClient();
    const {data,error}=await client.auth.getSession();
    if(error)throw error;
    if(data?.session?.user)await handleUser(data.session.user);
  }catch(error){
    say('Account service is not reachable. Your existing local progress is unchanged.');
  }
}
function setCreateMode(enabled){
  $('hcFamilyCreate').dataset.createMode=enabled?'1':'';
  $('hcFamilyNameLabel').hidden=!enabled;
  $('hcFamilyCreate').classList.toggle('secondary',!enabled);
  $('hcFamilySignIn').classList.toggle('secondary',enabled);
}
$('hcFamilyClose').addEventListener('click',()=>modal.close());
$('hcFamilyCreate').addEventListener('click',async()=>{
  const name=$('hcFamilyName').value.trim();
  const email=$('hcFamilyEmail').value.trim();
  const password=$('hcFamilyPassword').value;
  if(!name){say('Enter the name you want displayed.');return}
  if(!email||!email.includes('@')){say('Enter a valid email address.');return}
  if(password.length<12){say('Use a password with at least 12 characters.');return}
  say('Creating your account…');
  try{
    const c=await getClient();
    const {data,error}=await c.auth.signUp({
      email,password,
      options:{
        data:{display_name:name},
        emailRedirectTo:location.origin+location.pathname
      }
    });
    if(error)throw error;
    if(data.session?.user){
      await handleUser(data.session.user);
      say('Account created. Your private sync is ready.');
    }else{
      say('Account created. Check your email and confirm the address before signing in.');
    }
  }catch(error){
    say(error?.message||'Account creation failed. Please try again.');
  }
});
$('hcFamilySignIn').addEventListener('click',async()=>{
  const email=$('hcFamilyEmail').value.trim();
  const password=$('hcFamilyPassword').value;
  if(!email||!password){say('Enter your email address and password.');return}
  say('Signing in…');
  try{
    const c=await getClient();
    const {data,error}=await c.auth.signInWithPassword({email,password});
    if(error)throw error;
    await handleUser(data.user);
    say('Signed in. Your private progress is available.');
  }catch(error){say(error?.message||'Sign-in failed. Check your details and try again.')}
});
$('hcFamilyForgot').addEventListener('click',async()=>{
  const email=$('hcFamilyEmail').value.trim();
  if(!email||!email.includes('@')){say('Enter your account email first.');return}
  say('Sending a password reset email…');
  try{
    const c=await getClient();
    const {error}=await c.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
    if(error)throw error;
    say('Check your email for the password reset link.');
  }catch(error){say(error?.message||'Could not send the reset email.')}
});
$('hcFamilySetPassword').addEventListener('click',async()=>{
  const password=$('hcFamilyNewPassword').value;
  if(password.length<12){say('Use a password with at least 12 characters.');return}
  try{
    const c=await getClient();
    const {error}=await c.auth.updateUser({password});
    if(error)throw error;
    passwordRecovery=false;
    $('hcFamilyNewPassword').value='';
    say('Password updated.');
    const {data}=await c.auth.getSession();
    if(data?.session?.user)await handleUser(data.session.user);
    render();
  }catch(error){say(error?.message||'Could not update the password.')}
});
$('hcFamilySyncNow').addEventListener('click',()=>syncTick());
$('hcFamilySignOut').addEventListener('click',async()=>{
  if(!navigator.onLine){
    say('Connect to the internet before signing out so your latest progress can be saved.');
    return;
  }
  say('Saving the latest progress…');
  try{
    const saved=await syncTick();
    if(!saved){
      say('The latest progress could not be confirmed as saved. Stay signed in and try again.');
      return;
    }
    const {error}=await client.auth.signOut();
    if(error)throw error;
    say('Signed out. Your synced progress remains in your account.');
  }catch(error){say('Sign-out could not complete. Please try again.')}
});

const settings=document.querySelector('#settings .hc-settings-stack');
if(settings){
  accountRow=document.createElement('div');
  accountRow.className='setting-row';
  accountCaption=document.createElement('div');
  accountCaption.innerHTML='<strong>Family account</strong><small>Private progress across your devices</small>';
  accountStatus=accountCaption.querySelector('small');
  accountCaption.replaceChildren(Object.assign(document.createElement('strong'),{textContent:'Family account'}),accountStatus);
  accountButton=document.createElement('button');
  accountButton.className='offline-action';
  accountButton.type='button';
  accountButton.addEventListener('click',openDialog);
  accountRow.append(accountCaption,accountButton);
  settings.prepend(accountRow);
  updateAccountRow();
}
window.addEventListener('online',()=>{if(currentUser)syncTick()});
window.addEventListener('focus',()=>{if(currentUser)syncTick()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&currentUser)syncTick()});
window.addEventListener('pagehide',()=>{if(currentUser)syncTick()});

// Restore a signed-in family member quietly. Failures never block the public app.
if(navigator.onLine){
  setTimeout(async()=>{
    try{
      const c=await getClient();
      const {data}=await c.auth.getSession();
      if(data?.session?.user)await handleUser(data.session.user);
    }catch{}
  },1200);
}
setCreateMode(true);
render();
})();