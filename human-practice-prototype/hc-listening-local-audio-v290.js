/* HeartClear v298 — All Listening private native audio.
 * Only already-saved, authorized native MP3/WAV play in Listening.
 * Never prompt to upload a missing recording. Existing IndexedDB files use the EXISTING Sound Lab
 * HTMLAudioElement + universal mini-player (no second player or server upload).
 * Original HC_DRIVE_COLLECTIONS identifiers and dedicated archive stay intact.
 */
(function(){
  'use strict';
  const TRACK_PREFIX='hcLocalListening-';
  const DB_NAME='heartclear-local-listening-audio-v1';
  const STORE='audio';
  const USER_STORE='userAudio';
  const SAFE_EXTENSIONS=new Set(['.mp3','.m4a','.aac','.wav','.ogg','.opus','.flac','.aiff','.aif']);
  const SAFE_MIME_BY_EXT={'.mp3':'audio/mpeg','.m4a':'audio/mp4','.aac':'audio/aac','.wav':'audio/wav','.ogg':'audio/ogg','.opus':'audio/ogg','.flac':'audio/flac','.aiff':'audio/aiff','.aif':'audio/aiff'};
  const RESTRICTED_NAME=/(sandy|breath|breathing|breathwork|\\bhold\\b|\\bretention\\b|guided|exercise|\\brounds?\\b|somatic|pranayama|rebirthing|hyperventilation|holotropic|psychedelic)/i;
  const MAX_IMPORT_BYTES=256*1024*1024;
  const POSITION_PREFIX='heartclearLocalListeningPositionV1:';
  const sources=new Map();
  const userItems=[];
  let importSequence=0;
  let db=null;
  let loading=true;
  let lastSavedAt=0;

  function say(message){
    if(typeof window.hcListeningSay==='function')window.hcListeningSay(message);
  }
  function changed(){
    document.dispatchEvent(new Event('hc-local-listening-audio-changed'));
  }
  function itemFor(key){
    const personal=userItems.find(item=>item.key===key);
    if(personal)return personal;
    return typeof HC_DRIVE_COLLECTIONS!=='undefined'
      ?HC_DRIVE_COLLECTIONS.find(item=>item.key===key):null;
  }
  function keyFor(key){return TRACK_PREFIX+key;}
  function isPrivateKey(key){return typeof key==='string'&&key.startsWith(TRACK_PREFIX);}
  function has(key){return sources.has(key);}
  function isLoading(){return loading;}
  function playing(key){
    return currentSoundKey===keyFor(key)&&!soundLabAudio.paused;
  }
  function positionKey(key){return POSITION_PREFIX+key;}
  function getPosition(key){
    try{
      const saved=Number(localStorage.getItem(positionKey(key)));
      return Number.isFinite(saved)&&saved>=5?saved:0;
    }catch(e){return 0;}
  }
  function savePosition(force=false){
    if(!isPrivateKey(currentSoundKey)||!soundLabAudio||!soundLabTracks[currentSoundKey])return;
    if(soundLabAudio.getAttribute('src')!==soundLabTracks[currentSoundKey].url)return;
    const now=Date.now();
    if(!force&&now-lastSavedAt<4000)return;
    lastSavedAt=now;
    const key=currentSoundKey.slice(TRACK_PREFIX.length);
    const duration=Number(soundLabAudio.duration);
    const position=Number(soundLabAudio.currentTime)||0;
    if(position<5)return;
    if(Number.isFinite(duration)&&duration-position<4)return;
    try{localStorage.setItem(positionKey(key),String(position));}catch(e){}
  }
  function register(key,blob){
    const item=itemFor(key);
    if(!item||!(blob instanceof Blob))return false;
    const previous=sources.get(key);
    if(previous){
      if(currentSoundKey===keyFor(key)&&soundLabAudio.getAttribute('src')===previous){
        soundLabAudio.pause();
        soundLabAudio.removeAttribute('src');
        soundLabAudio.load();
      }
      URL.revokeObjectURL(previous);
    }
    const url=URL.createObjectURL(blob);
    sources.set(key,url);
    soundLabTracks[keyFor(key)]={
      title:item.name,
      desc:item.privateLocal
        ?('Private '+item.format+' · original file · this device only')
        :'Private MP3/WAV · this device only',
      url,
      duration:0
    };
    changed();
    return true;
  }
  function openDb(){
    return new Promise((resolve,reject)=>{
      if(!window.indexedDB)return reject(new Error('Local storage unavailable'));
      const request=indexedDB.open(DB_NAME,2);
      request.onupgradeneeded=()=>{
        const database=request.result;
        if(!database.objectStoreNames.contains(STORE))database.createObjectStore(STORE);
        if(!database.objectStoreNames.contains(USER_STORE))database.createObjectStore(USER_STORE);
      };
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error||new Error('Local storage unavailable'));
      request.onblocked=()=>reject(new Error('Local storage busy'));
    });
  }
  function read(key){
    return new Promise((resolve,reject)=>{
      const request=db.transaction(STORE,'readonly').objectStore(STORE).get(key);
      request.onsuccess=()=>resolve(request.result||null);
      request.onerror=()=>reject(request.error);
    });
  }
  function readUserItems(){
    return new Promise((resolve,reject)=>{
      const request=db.transaction(USER_STORE,'readonly').objectStore(USER_STORE).getAll();
      request.onsuccess=()=>resolve(Array.isArray(request.result)?request.result:[]);
      request.onerror=()=>reject(request.error);
    });
  }
  function writeUserItem(record){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(USER_STORE,'readwrite');
      tx.objectStore(USER_STORE).put(record,record.key);
      tx.oncomplete=resolve;
      tx.onerror=()=>reject(tx.error||new Error('Local audio could not be saved'));
      tx.onabort=()=>reject(tx.error||new Error('Local audio save was cancelled'));
    });
  }
  function importProblem(file){
    const name=String(file?.name||'');
    const path=String(file?.webkitRelativePath||'');
    if(RESTRICTED_NAME.test(name+' '+path))
      return 'This file appears to be guided breathing material. It is not accepted in the ambient music library.';
    const ext=(name.match(/\\.[^.]+$/)||[''])[0].toLowerCase();
    const mime=String(file?.type||'').toLowerCase();
    if(mime.startsWith('video/')||/\\.(mp4|mov|m4v|mkv|avi|wmv)$/i.test(name))
      return 'This is a video file, not a native audio file. The original has not been changed or converted.';
    if(!SAFE_EXTENSIONS.has(ext)|| (mime && !mime.startsWith('audio/')))
      return 'Choose an audio-only MP3, M4A, AAC, WAV, OGG, OPUS, FLAC or AIFF file.';
    if(!Number.isFinite(Number(file.size))||file.size<1||file.size>MAX_IMPORT_BYTES)
      return 'This file is empty or exceeds the 256 MB per-file limit.';
    return '';
  }
  async function importFiles(files){
    const result={added:0,rejected:[]};
    if(loading){result.rejected.push('Your saved audio library is still opening. Try again once it has loaded.');return result;}
    if(!db){result.rejected.push('Private browser storage is unavailable on this device.');return result;}
    for(const file of Array.from(files||[])){
      const problem=importProblem(file);
      if(problem){result.rejected.push(String(file?.name||'Unnamed file')+': '+problem);continue;}
      const ext=(file.name.match(/\\.[^.]+$/)||[''])[0].toLowerCase();
      const mime=String(file.type||SAFE_MIME_BY_EXT[ext]);
      const key='private-'+Date.now()+'-'+(++importSequence);
      const item={key,name:file.name.replace(/\\.[^.]+$/,''),fileName:file.name,format:ext.slice(1).toUpperCase(),detail:'Private '+ext.slice(1).toUpperCase()+' · saved on this device',privateLocal:true,size:file.size,mimeType:mime};
      // A fallback MIME label changes only the Blob header. The file bytes and extension remain intact.
      const blob=file.type?file:new Blob([file],{type:mime});
      try{
        await writeUserItem({...item,blob,lastModified:Number(file.lastModified)||0,createdAt:Date.now()});
        userItems.push(item);
        if(!register(key,blob))throw new Error('Audio player registration failed');
        result.added++;
      }catch(error){
        result.rejected.push(file.name+': '+(error?.name==='QuotaExceededError'?'Not enough browser storage is available.':'Could not save this audio on the device.'));
      }
    }
    if(result.added)changed();
    return result;
  }
  function play(key){
    if(!sources.has(key)||!soundLabTracks[keyFor(key)])return false;
    if(hcDriveActiveKey)hcStopDriveVideo(true); // Close stale Drive iframe once.
    if(hcMixRunning||hcMixDecks.length)hcMixStop(false);
    const nativeKey=keyFor(key);
    const same=currentSoundKey===nativeKey&&
      soundLabAudio.getAttribute('src')===soundLabTracks[nativeKey].url;
    if(!same){
      const seek=getPosition(key);
      if(seek){
        const target=nativeKey;
        soundLabAudio.addEventListener('loadedmetadata',function restore(){
          if(currentSoundKey!==target)return;
          const duration=Number(soundLabAudio.duration);
          if(Number.isFinite(duration)&&seek<duration-4){
            try{soundLabAudio.currentTime=seek;}catch(e){}
          }
        },{once:true});
      }
    }
    // This is the existing full Sound Lab audio player, not an iframe or new player.
    const result=hcQuickPlaySound(nativeKey);
    if(result&&typeof result.catch==='function'){
      result.catch(()=>say('Audio could not start. Tap Play again.'));
    }
    say('Private audio · '+soundLabTracks[nativeKey].title+' · use the mini-player to pause or seek.');
    return true;
  }
  function chooseOrPlay(key){
    if(!itemFor(key))return false;
    if(loading){say('Restoring saved recordings.');return false;}
    // A row never opens a picker. Only files explicitly saved in this device library play.
    if(!has(key)){say('This recording is not available as audio yet.');return false;}
    return play(key);
  }
  soundLabAudio.addEventListener('timeupdate',()=>savePosition());
  soundLabAudio.addEventListener('pause',()=>{savePosition(true);changed();});
  soundLabAudio.addEventListener('play',changed);
  soundLabAudio.addEventListener('ended',()=>{
    if(!isPrivateKey(currentSoundKey))return;
    try{localStorage.setItem(positionKey(currentSoundKey.slice(TRACK_PREFIX.length)),'0');}catch(e){}
    changed();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)savePosition(true);});
  window.addEventListener('pagehide',()=>savePosition(true));

  window.hcLocalListeningAudio={chooseOrPlay,has,isLoading,playing,importFiles,listUserItems:()=>userItems.map(item=>({...item}))};
  (async()=>{
    try{
      db=await openDb();
      const entries=typeof HC_DRIVE_COLLECTIONS!=='undefined'?HC_DRIVE_COLLECTIONS:[];
      for(const item of entries){
        try{
          const saved=await read(item.key);
          if(saved?.blob instanceof Blob)register(item.key,saved.blob);
        }catch(e){}
      }
      try{
        const savedItems=await readUserItems();
        for(const saved of savedItems){
          if(!saved||typeof saved.key!=='string'||!(saved.blob instanceof Blob))continue;
          const item={key:saved.key,name:saved.name||saved.fileName||'Private audio',fileName:saved.fileName||'',format:saved.format||'AUDIO',detail:saved.detail||'Private audio · saved on this device',privateLocal:true,size:saved.size||saved.blob.size,mimeType:saved.mimeType||saved.blob.type};
          userItems.push(item);
          register(item.key,saved.blob);
        }
      }catch(e){}
    }catch(e){
      // No IndexedDB: one-off audio selection still works during this page session.
    }finally{
      loading=false;
      changed();
    }
  })();
})();