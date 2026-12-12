/* HeartClear v306 — Private On-Device Audio (IndexedDB).
 * Stores user-selected MP3/M4A/WAV files privately on this device only.
 * Completely separate from heartclear-media-v1 and APP_CACHE; never uploads files.
 * Routes all playback, ±10s seek, volume and resume through the single existing
 * Sound Lab HTMLAudioElement and universal mini-player (no second audio player).
 */
(function(){
  'use strict';
  if(window.hcPrivateAudio||document.getElementById('hcPrivateAudioCard'))return;

  const DB_NAME='heartclear-private-audio-v1';
  const STORE='tracks';
  const TRACK_PREFIX='hcPrivateAudio-';
  const POSITION_PREFIX='heartclearPrivateAudioPosV1:';
  const ALLOWED_EXT=new Set(['.mp3','.m4a','.wav','.aac','.ogg','.opus','.flac']);
  const VIDEO_EXT=new Set(['.mp4','.mov','.m4v','.mkv','.avi','.wmv','.webm']);
  const MIME_BY_EXT={
    '.mp3':'audio/mpeg','.m4a':'audio/mp4','.wav':'audio/wav',
    '.aac':'audio/aac','.ogg':'audio/ogg','.opus':'audio/ogg','.flac':'audio/flac'
  };
  const MAX_BYTES=256*1024*1024;

  const tracks=[];
  const blobUrls=new Map();
  let db=null;
  let loading=true;
  let seq=0;
  let lastSavedAt=0;
  let pendingDeleteId='';

  function trackKey(id){return TRACK_PREFIX+id;}
  function isPrivateKey(key){return typeof key==='string'&&key.startsWith(TRACK_PREFIX);}
  function posKey(id){return POSITION_PREFIX+id;}
  function formatBytes(bytes){
    const n=Number(bytes)||0;
    if(n>=1048576)return (n/1048576).toFixed(1)+' MB';
    if(n>=1024)return Math.round(n/1024)+' KB';
    return n+' B';
  }
  function formatTime(sec){
    const s=Math.max(0,Math.floor(Number(sec)||0));
    const h=Math.floor(s/3600),m=Math.floor((s%3600)/60),r=s%60;
    return h?h+':'+String(m).padStart(2,'0')+':'+String(r).padStart(2,'0'):m+':'+String(r).padStart(2,'0');
  }
  function getPosition(id){
    try{
      const v=Number(localStorage.getItem(posKey(id)));
      return Number.isFinite(v)&&v>=5?v:0;
    }catch(_){return 0;}
  }
  function clearPosition(id){
    try{localStorage.removeItem(posKey(id));}catch(_){}
  }
  function savePosition(force=false){
    if(typeof currentSoundKey==='undefined'||!isPrivateKey(currentSoundKey))return;
    if(typeof soundLabAudio==='undefined'||!soundLabAudio||typeof soundLabTracks==='undefined'||!soundLabTracks[currentSoundKey])return;
    if(soundLabAudio.getAttribute('src')!==soundLabTracks[currentSoundKey].url)return;
    const now=Date.now();
    if(!force&&now-lastSavedAt<4000)return;
    lastSavedAt=now;
    const id=currentSoundKey.slice(TRACK_PREFIX.length);
    const dur=Number(soundLabAudio.duration);
    const pos=Number(soundLabAudio.currentTime)||0;
    if(pos<5)return;
    if(Number.isFinite(dur)&&dur-pos<4)return;
    try{localStorage.setItem(posKey(id),String(pos));}catch(_){}
  }

  function notify(){
    renderSettingsCard();
    document.dispatchEvent(new Event('hc-private-audio-changed'));
  }

  function setStatus(message){
    const el=document.getElementById('hcPrivateAudioStatus');
    if(el)el.textContent=message||'';
  }

  function registerTrack(record,blob){
    if(!record||!record.id||!(blob instanceof Blob))return false;
    const prev=blobUrls.get(record.id);
    if(prev){
      if(typeof currentSoundKey!=='undefined'&&currentSoundKey===trackKey(record.id)&&typeof soundLabAudio!=='undefined'&&soundLabAudio.getAttribute('src')===prev){
        soundLabAudio.pause();
        soundLabAudio.removeAttribute('src');
        soundLabAudio.load();
      }
      URL.revokeObjectURL(prev);
    }
    const url=URL.createObjectURL(blob);
    blobUrls.set(record.id,url);
    if(typeof soundLabTracks!=='undefined'){
      soundLabTracks[trackKey(record.id)]={
        title:record.title,
        desc:'Private '+record.format+' · this device only',
        url,
        duration:0
      };
    }
    return true;
  }

  function openDb(){
    return new Promise((resolve,reject)=>{
      if(!window.indexedDB)return reject(new Error('IndexedDB unavailable'));
      const req=indexedDB.open(DB_NAME,1);
      req.onupgradeneeded=()=>{
        const database=req.result;
        if(!database.objectStoreNames.contains(STORE)){
          database.createObjectStore(STORE,{keyPath:'id'});
        }
      };
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error||new Error('IndexedDB open failed'));
      req.onblocked=()=>reject(new Error('IndexedDB busy'));
    });
  }

  function dbGetAll(){
    return new Promise((resolve,reject)=>{
      const req=db.transaction(STORE,'readonly').objectStore(STORE).getAll();
      req.onsuccess=()=>resolve(Array.isArray(req.result)?req.result:[]);
      req.onerror=()=>reject(req.error);
    });
  }

  function dbPut(record){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,'readwrite');
      tx.objectStore(STORE).put(record);
      tx.oncomplete=()=>resolve();
      tx.onerror=()=>reject(tx.error||new Error('Could not save private audio'));
      tx.onabort=()=>reject(tx.error||new Error('Save aborted'));
    });
  }

  function dbDelete(id){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,'readwrite');
      tx.objectStore(STORE).delete(id);
      tx.oncomplete=()=>resolve();
      tx.onerror=()=>reject(tx.error||new Error('Could not delete private audio'));
      tx.onabort=()=>reject(tx.error||new Error('Delete aborted'));
    });
  }

  function validateFile(file){
    const name=String(file?.name||'');
    const ext=(name.match(/\.[^.]+$/)||[''])[0].toLowerCase();
    const mime=String(file?.type||'').toLowerCase();
    if(mime.startsWith('video/')||VIDEO_EXT.has(ext)){
      return 'Video files cannot be imported here. Convert to audio-only MP3, M4A or WAV first.';
    }
    if(!ALLOWED_EXT.has(ext)&&!mime.startsWith('audio/')){
      return 'Choose an audio file (MP3, M4A, WAV, AAC, OGG, OPUS or FLAC).';
    }
    const size=Number(file?.size);
    if(!Number.isFinite(size)||size<1||size>MAX_BYTES){
      return 'File is empty or larger than the 256 MB per-file limit.';
    }
    return '';
  }

  async function importFiles(fileList){
    const summary={added:0,rejected:[]};
    if(loading){
      summary.rejected.push('Private audio storage is still opening. Try again in a moment.');
      setStatus(summary.rejected[0]);
      return summary;
    }
    if(!db){
      summary.rejected.push('Private on-device storage is unavailable in this browser.');
      setStatus(summary.rejected[0]);
      return summary;
    }
    for(const file of Array.from(fileList||[])){
      const err=validateFile(file);
      if(err){
        summary.rejected.push((file?.name||'File')+': '+err);
        continue;
      }
      const name=String(file.name||'Private audio');
      const ext=(name.match(/\.[^.]+$/)||['.mp3'])[0].toLowerCase();
      const format=(ext.slice(1)||'AUDIO').toUpperCase();
      const mime=file.type||MIME_BY_EXT[ext]||'audio/mpeg';
      const id='pa-'+Date.now()+'-'+(++seq);
      const title=name.replace(/\.[^.]+$/,'').trim()||name;
      const blob=file.type?file:new Blob([file],{type:mime});
      const meta={
        id,
        title,
        fileName:name,
        format,
        size:Number(file.size)||blob.size,
        mimeType:mime,
        createdAt:Date.now()
      };
      try{
        await dbPut({...meta,blob});
        tracks.unshift(meta);
        registerTrack(meta,blob);
        summary.added++;
      }catch(e){
        summary.rejected.push(name+': '+(e?.name==='QuotaExceededError'?'Device storage is full.':'Could not save on this device.'));
      }
    }
    if(summary.added){
      pendingDeleteId='';
      notify();
      setStatus(summary.added===1
        ?'Saved 1 audio file privately on this device.'
        :'Saved '+summary.added+' audio files privately on this device.');
    }
    if(summary.rejected.length){
      setStatus(summary.rejected.join(' '));
    }
    return summary;
  }

  function has(id){return blobUrls.has(id);}
  function isLoading(){return loading;}
  function list(){
    return tracks.map(t=>({...t,detail:'Private '+t.format+' · '+formatBytes(t.size)+' · this device only'}));
  }
  function playing(id){
    return typeof currentSoundKey!=='undefined'&&currentSoundKey===trackKey(id)&&typeof soundLabAudio!=='undefined'&&!soundLabAudio.paused;
  }

  function play(id){
    const meta=tracks.find(t=>t.id===id);
    if(!meta||!blobUrls.has(id)||typeof soundLabTracks==='undefined'||!soundLabTracks[trackKey(id)]){
      setStatus('This private recording is not available right now.');
      return false;
    }
    if(typeof hcDriveActiveKey!=='undefined'&&hcDriveActiveKey&&typeof hcStopDriveVideo==='function')hcStopDriveVideo(true);
    if(typeof hcCloseOneTapDrive==='function')hcCloseOneTapDrive();
    if(typeof hcMixStop==='function'&&((typeof hcMixRunning!=='undefined'&&hcMixRunning)||(typeof hcMixDecks!=='undefined'&&hcMixDecks.length)))hcMixStop(false);
    const nativeKey=trackKey(id);
    const same=typeof currentSoundKey!=='undefined'&&currentSoundKey===nativeKey&&
      typeof soundLabAudio!=='undefined'&&soundLabAudio.getAttribute('src')===soundLabTracks[nativeKey].url;
    if(!same&&typeof soundLabAudio!=='undefined'){
      const seek=getPosition(id);
      if(seek){
        const target=nativeKey;
        soundLabAudio.addEventListener('loadedmetadata',function restore(){
          if(typeof currentSoundKey==='undefined'||currentSoundKey!==target)return;
          const dur=Number(soundLabAudio.duration);
          if(Number.isFinite(dur)&&seek<dur-4){
            try{soundLabAudio.currentTime=seek;}catch(_){}
          }
        },{once:true});
      }
    }
    if(typeof hcQuickPlaySound!=='function'){
      setStatus('Universal audio player is unavailable.');
      return false;
    }
    const result=hcQuickPlaySound(nativeKey);
    if(result&&typeof result.catch==='function'){
      result.catch(()=>setStatus('Playback could not start. Tap Play again.'));
    }
    setStatus('Playing through universal mini-player: '+meta.title);
    notify();
    return true;
  }

  async function remove(id){
    const idx=tracks.findIndex(t=>t.id===id);
    if(idx<0)return false;
    const meta=tracks[idx];
    const nativeKey=trackKey(id);
    const url=blobUrls.get(id);
    if(typeof soundLabAudio!=='undefined'&&typeof currentSoundKey!=='undefined'&&currentSoundKey===nativeKey){
      try{
        soundLabAudio.pause();
        soundLabAudio.removeAttribute('src');
        soundLabAudio.load();
      }catch(_){}
      if(typeof hcMiniPinnedKey!=='undefined'&&hcMiniPinnedKey==='soundlab')hcMiniPinnedKey=null;
    }
    if(url){
      URL.revokeObjectURL(url);
      blobUrls.delete(id);
    }
    if(typeof soundLabTracks!=='undefined')delete soundLabTracks[nativeKey];
    clearPosition(id);
    tracks.splice(idx,1);
    pendingDeleteId='';
    if(db){
      try{await dbDelete(id);}catch(_){}
    }
    if(typeof renderGlobalMini==='function')renderGlobalMini();
    notify();
    setStatus('Removed "'+meta.title+'" from this device.');
    return true;
  }

  function injectStyles(){
    if(document.getElementById('hcPrivateAudioStyleV306'))return;
    const style=document.createElement('style');
    style.id='hcPrivateAudioStyleV306';
    style.textContent=[
      '#hcPrivateAudioCard .hc-pa-actions{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}',
      '#hcPrivateAudioCard .hc-pa-btn{min-height:42px;padding:9px 14px;border-radius:12px;border:1px solid var(--hc-ui-border,#514333);background:var(--hc-ui-raised,#2a241d);color:var(--hc-ui-type,#f5f1e8);font:650 13px system-ui;cursor:pointer}',
      '#hcPrivateAudioCard .hc-pa-btn.primary{border-color:var(--hc-ui-gold,#d8b477);color:var(--hc-ui-gold,#d8b477)}',
      '#hcPrivateAudioCard .hc-pa-btn.danger{border-color:var(--hc-ui-border,#514333);color:var(--hc-ui-secondary,#c8bfaf)}',
      '#hcPrivateAudioCard .hc-pa-btn.confirm{background:var(--hc-ui-gold,#d8b477);color:var(--hc-ui-bg,#100e0b);border-color:var(--hc-ui-gold,#d8b477)}',
      '#hcPrivateAudioList{display:grid;gap:8px;margin-top:10px}',
      '.hc-pa-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 12px;border:1px solid var(--hc-ui-border,#514333);border-radius:13px;background:var(--hc-ui-bg,#100e0b)}',
      '.hc-pa-info{min-width:0;flex:1}',
      '.hc-pa-info strong{display:block;color:var(--hc-ui-type,#f5f1e8);font-size:13px;line-height:1.3;overflow-wrap:anywhere}',
      '.hc-pa-info small{display:block;color:var(--hc-ui-secondary,#c8bfaf);font-size:11px;margin-top:3px;line-height:1.35}',
      '.hc-pa-controls{display:flex;align-items:center;gap:6px;flex-wrap:wrap;flex-shrink:0}',
      '#hcPrivateAudioStatus{margin:6px 0 0;font-size:12px;color:var(--hc-ui-gold,#d8b477);min-height:16px}',
      '.hc-pa-empty{margin:8px 0 0;font-size:12px;color:var(--hc-ui-secondary,#c8bfaf)}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function mountSettingsCard(){
    const stack=document.querySelector('#settings .hc-settings-stack');
    if(!stack||document.getElementById('hcPrivateAudioCard'))return;
    injectStyles();
    const card=document.createElement('details');
    card.className='hc-settings-section';
    card.id='hcPrivateAudioCard';
    card.innerHTML=
      '<summary><span><b>Private Audio</b><small id="hcPrivateAudioSummary">0 saved · this device only</small></span><span class="hc-settings-chevron" aria-hidden="true">›</span></summary>'+
      '<div class="hc-settings-detail">'+
        '<p class="hc-settings-hint">Import your own MP3, M4A or WAV audio files privately on this device. Stored in local IndexedDB, never uploaded, and played through HeartClear’s universal mini-player.</p>'+
        '<div class="hc-pa-actions">'+
          '<input id="hcPrivateAudioInput" type="file" accept=".mp3,.m4a,.wav,.aac,.ogg,.opus,.flac,audio/*" multiple hidden>'+
          '<button type="button" class="hc-pa-btn primary" id="hcPrivateAudioAddBtn">Import audio files</button>'+
        '</div>'+
        '<p id="hcPrivateAudioStatus" role="status" aria-live="polite"></p>'+
        '<div id="hcPrivateAudioList" aria-label="Saved private audio files"></div>'+
      '</div>';
    const profile=document.getElementById('hcLocalProfileCard');
    if(profile&&profile.parentNode===stack)profile.after(card);
    else stack.prepend(card);

    const input=document.getElementById('hcPrivateAudioInput');
    const addBtn=document.getElementById('hcPrivateAudioAddBtn');
    addBtn.addEventListener('click',()=>input.click());
    input.addEventListener('change',async()=>{
      const files=input.files;
      if(files&&files.length)await importFiles(files);
      input.value='';
    });
  }

  function renderSettingsCard(){
    const summary=document.getElementById('hcPrivateAudioSummary');
    const listEl=document.getElementById('hcPrivateAudioList');
    if(!summary||!listEl)return;
    if(loading){
      summary.textContent='Opening private storage…';
      return;
    }
    summary.textContent=tracks.length===1
      ?'1 saved · this device only'
      :tracks.length+' saved · this device only';
    listEl.replaceChildren();
    if(!tracks.length){
      const p=document.createElement('p');
      p.className='hc-pa-empty';
      p.textContent='No private audio imported yet.';
      listEl.appendChild(p);
      return;
    }
    for(const t of tracks){
      const row=document.createElement('div');
      row.className='hc-pa-row';
      row.dataset.privateTrack=t.id;

      const info=document.createElement('div');
      info.className='hc-pa-info';
      const title=document.createElement('strong');
      title.textContent=t.title;
      const savedPos=getPosition(t.id);
      const small=document.createElement('small');
      small.textContent=t.format+' · '+formatBytes(t.size)+(savedPos?' · Resume '+formatTime(savedPos):' · This device only');
      info.append(title,small);

      const controls=document.createElement('div');
      controls.className='hc-pa-controls';
      const playBtn=document.createElement('button');
      playBtn.type='button';
      playBtn.className='hc-pa-btn primary';
      playBtn.dataset.privatePlay=t.id;
      const active=playing(t.id);
      playBtn.textContent=active?'Pause':'Play';
      playBtn.setAttribute('aria-label',(active?'Pause ':'Play ')+t.title);
      playBtn.addEventListener('click',()=>play(t.id));
      controls.appendChild(playBtn);

      if(pendingDeleteId===t.id){
        const confirmBtn=document.createElement('button');
        confirmBtn.type='button';
        confirmBtn.className='hc-pa-btn confirm';
        confirmBtn.dataset.privateConfirmRemove=t.id;
        confirmBtn.textContent='Confirm remove';
        confirmBtn.addEventListener('click',()=>remove(t.id));
        const cancelBtn=document.createElement('button');
        cancelBtn.type='button';
        cancelBtn.className='hc-pa-btn danger';
        cancelBtn.textContent='Cancel';
        cancelBtn.addEventListener('click',()=>{pendingDeleteId='';renderSettingsCard();});
        controls.append(confirmBtn,cancelBtn);
      }else{
        const rmBtn=document.createElement('button');
        rmBtn.type='button';
        rmBtn.className='hc-pa-btn danger';
        rmBtn.dataset.privateRemove=t.id;
        rmBtn.textContent='Remove';
        rmBtn.setAttribute('aria-label','Remove '+t.title);
        rmBtn.addEventListener('click',()=>{pendingDeleteId=t.id;renderSettingsCard();});
        controls.appendChild(rmBtn);
      }

      row.append(info,controls);
      listEl.appendChild(row);
    }
  }

  if(typeof soundLabAudio!=='undefined'&&soundLabAudio){
    soundLabAudio.addEventListener('timeupdate',()=>savePosition(false));
    soundLabAudio.addEventListener('pause',()=>{savePosition(true);notify();});
    soundLabAudio.addEventListener('play',()=>notify());
    soundLabAudio.addEventListener('ended',()=>{
      if(!isPrivateKey(currentSoundKey))return;
      clearPosition(currentSoundKey.slice(TRACK_PREFIX.length));
      notify();
    });
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)savePosition(true);});
  window.addEventListener('pagehide',()=>savePosition(true));

  window.hcPrivateAudio={
    DB_NAME,
    TRACK_PREFIX,
    list,
    has,
    isLoading,
    playing,
    play,
    importFiles,
    remove
  };

  mountSettingsCard();
  renderSettingsCard();

  (async()=>{
    try{
      db=await openDb();
      const saved=await dbGetAll();
      saved.sort((a,b)=>(Number(b.createdAt)||0)-(Number(a.createdAt)||0));
      for(const rec of saved){
        if(!rec||!rec.id||!(rec.blob instanceof Blob))continue;
        const meta={
          id:rec.id,
          title:rec.title||rec.fileName||'Private audio',
          fileName:rec.fileName||rec.title||'audio',
          format:rec.format||'AUDIO',
          size:Number(rec.size)||rec.blob.size,
          mimeType:rec.mimeType||rec.blob.type||'audio/mpeg',
          createdAt:Number(rec.createdAt)||0
        };
        tracks.push(meta);
        registerTrack(meta,rec.blob);
      }
    }catch(_){
      // Private storage unavailable; keep the rest of HeartClear working.
    }finally{
      loading=false;
      notify();
    }
  })();
})();
