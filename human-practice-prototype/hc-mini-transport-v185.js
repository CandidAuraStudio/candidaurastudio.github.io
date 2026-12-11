/* HeartClear v185 — one compact transport for every native audio source.
   The cross-origin Google Drive and Reels iframe players are not seekable here. */
(function(){
 'use strict';
 const mini=document.getElementById('globalMini');
 const previous=document.getElementById('hcMiniPrev');
 const next=document.getElementById('hcMiniNext');
 if(!mini||!previous||!next||document.getElementById('hcMiniSeek'))return;
 const style=document.createElement('style');
 style.textContent=`
 /* Allow the document to scroll through unused space around the fixed mini-player. */
 #globalMini{touch-action:pan-y;pointer-events:none;max-width:520px;margin:0 auto;flex-wrap:wrap;align-content:center}
 #globalMini :is(button,input){pointer-events:auto;touch-action:manipulation}
 #globalMini .global-mini-copy{touch-action:pan-y}
 #globalMini .hc-global-mini-progress{display:none!important}
 #globalMini .hc-mini-scrubber{display:flex;flex:0 0 100%;order:9;flex-direction:column;gap:4px;min-width:0;padding:2px 3px 4px}
 #globalMini .hc-mini-scrubber[hidden]{display:none!important}
 #globalMini .hc-mini-seekline{display:flex;align-items:center;gap:6px;min-width:0}
 #globalMini .hc-mini-seekline input[type=range]{width:100%;min-width:24px;flex:1;height:23px;accent-color:#f1f1ec;cursor:pointer;touch-action:pan-x}
 #globalMini .hc-mini-scrubber time{flex:none;color:var(--hc-ui-secondary);font-size:10px;font-variant-numeric:tabular-nums;min-width:32px;text-align:center}
 #globalMini .hc-mini-extra{display:flex;align-items:center;justify-content:flex-end;gap:7px;min-width:0}
 #globalMini .hc-mini-extra button{min-width:34px;min-height:28px;height:28px;padding:0 7px;border:1px solid var(--hc-ui-border);border-radius:9px;background:var(--hc-ui-bg);color:#fff;font:600 11px system-ui}
 #globalMini .hc-mini-extra #hcMiniSpeed{min-width:42px}
 #globalMini .hc-mini-volume{display:flex;align-items:center;gap:6px;color:var(--hc-ui-secondary);font:600 10px system-ui}
 #globalMini .hc-mini-extra input[type=range]{width:82px;min-width:60px;height:20px;accent-color:#f1f1ec;touch-action:pan-x}
 #globalMini .hc-mini-track{font-size:12px!important;font-weight:650;font-variant-numeric:tabular-nums}
 #globalMini .global-mini-btn{min-height:38px}
 body.hc-mini-visible:not(.hc-reels-active) .app{padding-bottom:calc(var(--nav-h,68px) + var(--safe-bottom,0px) + 154px)}
 @media(max-width:360px){
  #globalMini .hc-mini-scrubber{gap:5px}
  #globalMini .hc-mini-scrubber time{font-size:9px;min-width:28px}
  #globalMini .hc-mini-track{min-width:32px}
  #globalMini .hc-mini-expand,#globalMini .global-mini-stop{min-width:29px}
 }
 `;
 document.head.appendChild(style);
 const row=document.createElement('div');
 row.className='hc-mini-scrubber';
 row.id='hcMiniSeek';
 const seekline=document.createElement('div');
 seekline.className='hc-mini-seekline';
 const elapsed=document.createElement('time');elapsed.id='hcMiniElapsed';elapsed.textContent='0:00';
 const back10=document.createElement('button');back10.type='button';back10.id='hcMiniBack10';back10.textContent='−10';
 back10.title='Rewind 10 seconds';back10.setAttribute('aria-label','Rewind 10 seconds');
 const slider=document.createElement('input');
 slider.type='range';slider.min='0';slider.max='1000';slider.step='1';slider.value='0';
 slider.id='hcMiniSeekRange';slider.setAttribute('aria-label','Seek within this audio recording');
 const forward10=document.createElement('button');forward10.type='button';forward10.id='hcMiniForward10';forward10.textContent='+10';
 forward10.title='Forward 10 seconds';forward10.setAttribute('aria-label','Forward 10 seconds');
 const total=document.createElement('time');total.id='hcMiniTotal';total.textContent='0:00';
 seekline.append(elapsed,back10,slider,forward10,total);
 const extra=document.createElement('div');extra.className='hc-mini-extra';
 const restart=document.createElement('button');restart.type='button';restart.id='hcMiniRestart';restart.textContent='↺';
 restart.title='Restart this recording';restart.setAttribute('aria-label','Restart this recording');
 const speed=document.createElement('button');speed.id='hcMiniSpeed';speed.type='button';speed.textContent='1×';
 speed.title='Playback speed';speed.setAttribute('aria-label','Playback speed 1 times');
 const volumeLabel=document.createElement('label');volumeLabel.className='hc-mini-volume';volumeLabel.append(document.createTextNode('Volume'));
 const volume=document.createElement('input');volume.type='range';volume.id='hcMiniVolume';
 volume.min='0';volume.max='1';volume.step='0.05';volume.value='1';
 volume.setAttribute('aria-label','Playback volume');volume.title='Playback volume';
 volumeLabel.appendChild(volume);
 extra.append(restart,speed,volumeLabel);
 row.append(seekline,extra);
 mini.appendChild(row);
 let scrubbing=false;
 function state(){
  return typeof getActiveMediaState==='function'?getActiveMediaState():null;
 }
 function format(seconds){
  if(!Number.isFinite(seconds)||seconds<0)return '--:--';
  const value=Math.floor(seconds),m=Math.floor(value/60),s=value%60;
  return m+':'+String(s).padStart(2,'0');
 }
 function limit(media){
  const duration=Number(media?.duration);
  if(Number.isFinite(duration)&&duration>0)return duration;
  try{
   const seekable=media?.seekable;
   if(seekable?.length){
    const end=seekable.end(seekable.length-1);
    if(Number.isFinite(end)&&end>0)return end;
   }
  }catch(e){}
  return null;
 }
 function available(s){return !!s?.el && s.key!=='mix' && !s.el.error;}
 function seek(seconds){
  const s=state();if(!available(s))return false;
  const el=s.el,cap=limit(el);
  const current=Number(el.currentTime)||0;
  const target=Math.max(0,cap===null?seconds:Math.min(seconds,cap));
  if(!Number.isFinite(target))return false;
  try{
   if(target<=1&&s.key==='gita'&&typeof window.hcGitaClearPosition==='function')window.hcGitaClearPosition();
   // Native audio supports seeking; for unseekable streams browsers may ignore it.
   if(typeof el.fastSeek==='function'&&Math.abs(target-current)>1)el.fastSeek(target);
   else el.currentTime=target;
   if(s.key==='meditation'&&typeof sync==='function')sync();
   else if(s.key==='adhkar'&&typeof syncAdhkar==='function')syncAdhkar();
   else if(s.key==='soundlab'&&typeof syncSoundLab==='function')syncSoundLab();
   else if(s.key==='fear'&&typeof syncFear==='function')syncFear();
   else if(s.key==='book'&&typeof syncBookAudio==='function')syncBookAudio();
   if(typeof hcCaptureReturnState==='function')hcCaptureReturnState(true);
   update();return true;
  }catch(e){return false;}
 }
 function jump(seconds){
  const s=state();if(!available(s))return;
  seek((Number(s.el.currentTime)||0)+seconds);
 }
 back10.addEventListener('click',()=>jump(-10));
 forward10.addEventListener('click',()=>jump(10));
 restart.addEventListener('click',()=>seek(0));
 volume.addEventListener('input',()=>{
  const s=state();if(!available(s)||s.key==='mix')return;
  try{s.el.volume=Math.max(0,Math.min(1,Number(volume.value)))}catch(e){}
 });
 slider.addEventListener('input',()=>{
  scrubbing=true;
  const s=state(),duration=limit(s?.el);
  if(duration!==null)elapsed.textContent=format(duration*Number(slider.value)/1000);
 });
 slider.addEventListener('change',()=>{
  const s=state(),duration=limit(s?.el);
  if(duration!==null)seek(duration*Number(slider.value)/1000);
  scrubbing=false;update();
 });
 slider.addEventListener('blur',()=>{scrubbing=false;update()});
 const speeds=[1,1.25,1.5,2];
 speed.addEventListener('click',()=>{
  const s=state();if(!available(s))return;
  const rate=Number(s.el.playbackRate)||1;
  const nextRate=speeds[(speeds.findIndex(x=>x>=rate-.01)+1)%speeds.length]||1;
  try{s.el.playbackRate=nextRate}catch(e){return}
  update();
 });
 let mediaSessionHandlersInstalled=false,lastMetadataKey='';
 function configureMediaSession(s){
  const mediaSession=navigator.mediaSession;
  if(!mediaSession)return;
  if(!mediaSessionHandlersInstalled){
   const bind=(action,handler)=>{try{mediaSession.setActionHandler(action,handler)}catch(e){}};
   bind('play',()=>{
    const active=state();if(!active?.el)return;
    if(active.key==='mix'){if(typeof hcMixToggle==='function')hcMixToggle();return}
    try{Promise.resolve(active.el.play()).then(update).catch(()=>{})}catch(e){}
   });
   bind('pause',()=>{
    const active=state();if(!active?.el)return;
    if(active.key==='mix'){if(typeof hcMixToggle==='function')hcMixToggle();return}
    try{active.el.pause();update()}catch(e){}
   });
   bind('seekbackward',details=>jump(-Math.abs(Number(details?.seekOffset)||10)));
   bind('seekforward',details=>jump(Math.abs(Number(details?.seekOffset)||10)));
   bind('seekto',details=>{const target=Number(details?.seekTime);if(Number.isFinite(target))seek(target)});
   bind('previoustrack',()=>{if(typeof window.hcMiniMove==='function')window.hcMiniMove(-1)});
   bind('nexttrack',()=>{if(typeof window.hcMiniMove==='function')window.hcMiniMove(1)});
   mediaSessionHandlersInstalled=true;
  }
  if(!s?.el){
   try{mediaSession.playbackState='none';mediaSession.metadata=null}catch(e){}
   return;
  }
  try{mediaSession.playbackState=s.el.paused?'paused':'playing'}catch(e){}
  const metadataKey=(s.key||'')+'|'+(s.title||'');
  if(metadataKey!==lastMetadataKey&&typeof window.MediaMetadata==='function'){
   try{
    mediaSession.metadata=new MediaMetadata({title:s.title||'HeartClear',artist:'HeartClear',album:'Personal reflection'});
    lastMetadataKey=metadataKey;
   }catch(e){}
  }
  const duration=limit(s.el),position=Number(s.el.currentTime)||0,playbackRate=Number(s.el.playbackRate)||1;
  if(duration&&Number.isFinite(duration)&&typeof mediaSession.setPositionState==='function'){
   try{mediaSession.setPositionState({duration,position:Math.max(0,Math.min(duration,position)),playbackRate})}catch(e){}
  }
 }
 function update(){
  const s=state(),active=mini.classList.contains('show');
  document.body.classList.toggle('hc-mini-visible',active&&document.body.classList.contains('hc-reels-active')===false);
  configureMediaSession(s);
  if(!active)return;
  const enabled=available(s),duration=enabled?limit(s.el):null;
  const seekable=enabled&&duration!==null&&Number.isFinite(duration)&&duration>0;
  back10.disabled=forward10.disabled=restart.disabled=!enabled;
  volume.disabled=!enabled||s.key==='mix';
  volumeLabel.hidden=!enabled||s.key==='mix';
  row.hidden=!enabled;
  if(!enabled)return;
  slider.disabled=!seekable;
  volume.value=String(Math.max(0,Math.min(1,Number(s.el.volume)||0)));
  const pos=Math.max(0,Number(s.el.currentTime)||0);
  total.textContent=format(duration);
  if(!scrubbing){
   elapsed.textContent=format(pos);
   slider.value=seekable?String(Math.max(0,Math.min(1000,Math.round(pos/duration*1000)))):'0';
  }
  const rate=Number(s.el.playbackRate)||1;
  speed.textContent=String(Number(rate.toFixed(2)))+'×';
  speed.setAttribute('aria-label','Playback speed '+rate+' times');
  speed.title='Playback speed '+rate+'×';
 }
 const oldRender=window.renderGlobalMini;
 if(typeof oldRender==='function')window.renderGlobalMini=function(){
  const result=oldRender.apply(this,arguments);
  update();return result;
 };
 // Text-only duration updates do not need to re-render all audio controls.
 document.addEventListener('timeupdate',e=>{if(e.target===state()?.el)update()},true);
 document.addEventListener('durationchange',e=>{if(e.target===state()?.el)update()},true);
 document.addEventListener('ratechange',e=>{if(e.target===state()?.el)update()},true);
 document.addEventListener('ended',e=>{if(e.target===state()?.el)update()},true);
 document.addEventListener('play',e=>{if(e.target===state()?.el)update()},true);
 document.addEventListener('pause',e=>{if(e.target===state()?.el)update()},true);
 window.addEventListener('pageshow',update);
 window.addEventListener('scroll',update,{passive:true});
 window.hcMiniTransport={jump,seek,update};
 update();
})();
