/* HeartClear v301 — owner-supplied Drive recordings through the existing native audio player.
   MP4 sources are read by HTMLAudioElement only: no video preview, no re-encoding, no audio edits.
   Six owner-supplied breathwork recordings are exposed as audio-only review entries. No video UI is used. */
(function(){
'use strict';
if(typeof HC_DRIVE_COLLECTIONS==='undefined'||typeof soundLabTracks==='undefined'||
   typeof hcQuickPlaySound!=='function')return;
const idsOK=/^[A-Za-z0-9_-]+$/;
const durations={islamDhir120:7200,islamSufiDrum:3139,hinduKrishnaFlute:3938,hinduOm:12813,hclBreath0:600,hclBreath1:900,hclBreath2:1508,hclBreath3:2400,hclBreath4:3600,hclBreath5:3600};
function audioOnlyUrl(id){return 'https://drive.usercontent.google.com/download?id='+encodeURIComponent(id)+'&export=download&confirm=t';}
const playable=new Map();
for(const item of HC_DRIVE_COLLECTIONS){
 if(!item||!idsOK.test(String(item.id||'')))continue;
 if(item.key==='islamHuAkmal'||item.key==='generalDuduk')continue;
 const trackKey='hcDrive_'+item.key;
 if(!Object.prototype.hasOwnProperty.call(soundLabTracks,trackKey)){
  soundLabTracks[trackKey]={title:item.name,duration:durations[item.key]||0,url:audioOnlyUrl(item.id),
   desc:item.section==='meditation'?'Original Drive recording · audio-only review · owner review pending':'Original Drive recording · audio-only stream · no video player'};
 }
 playable.set(item.key,trackKey);
}
function nativeKey(key){
 if(key==='islamHuAkmal')return 'allahuAkmal';
 if(key==='generalDuduk')return 'dudukApril';
 return playable.get(key)||null;
}
function playDrive(key){
 const track=nativeKey(key);
 if(!track||typeof hcQuickPlaySound!=='function')return false;
 try{return hcQuickPlaySound(track)}catch(e){
  const status=document.getElementById('soundLabStatus');
  if(status)status.textContent='This original recording could not start as audio. No video was opened.';
  return false;
 }
}
window.hcPlayDriveAudio=playDrive;
window.openHcDriveMedia=function(key){return playDrive(key)};
window.hcOpenOmVoice=function(){return playDrive('hinduOm')};
window.hcOpenOmAudioMini=window.hcOpenOmVoice;
window.openOmVideo=window.hcOpenOmVoice;
window.hcLoadDrivePreview=function(){
 const status=document.getElementById('hcDriveVideoStatus');
 if(status)status.textContent='Video previews are disabled. Choose the audio-only player in HeartClear.';
};
window.hcExpandDriveVideo=function(){return false};
window.hcMinimizeDriveVideo=function(destination){
 if(typeof window.hcStopDriveVideo==='function')window.hcStopDriveVideo(true);
 if(typeof window.show==='function')window.show(destination||'home');
};
window.hcToggleDrivePlayerView=function(){return false};

window.hcDriveCard=function(item){
 const track=nativeKey(item.key);if(!track)return null;
 const button=document.createElement('button');button.type='button';button.dataset.driveKey=item.key;
 button.className='soundlab-card hc-drive-card';button.style.width='100%';button.style.textAlign='left';
 const icon=document.createElement('span');icon.className='soundlab-icon';icon.textContent='♫';
 const body=document.createElement('span'),title=document.createElement('b'),meta=document.createElement('small');
 title.textContent=item.name;
 meta.textContent=item.section==='meditation'
   ?'Audio-only review · '+(item.type||'original recording')
   :item.key==='generalDuduk'
   ?'2:57 · separate licensed Duduk audio · existing HeartClear recording'
   :item.key==='islamHuAkmal'
     ?'24:32 · your original narration · existing HeartClear audio'
     :durations[item.key]
       ?'Original recording · '+Math.floor(durations[item.key]/60)+' min · audio-only'
       :'Original recording · audio-only stream';
 body.append(title,meta);
 const action=document.createElement('span');action.className='soundlab-duration';action.textContent=item.section==='meditation'?'Listen & check':'Listen';
 button.append(icon,body,action);
 button.setAttribute('aria-label',(item.section==='meditation'?'Listen to and review ':'Listen to ')+item.name+' using HeartClear audio controls');
 button.addEventListener('click',()=>playDrive(item.key));
 return button;
};
window.hcRenderDriveCards=function(section,containerId){
 const target=document.getElementById(containerId);if(!target)return;
 target.replaceChildren();
 const items=HC_DRIVE_COLLECTIONS.filter(item=>item.section===section&&nativeKey(item.key));
 target.hidden=!items.length;
 items.forEach(item=>{const card=window.hcDriveCard(item);if(card)target.append(card)});
 if(typeof window.hcSyncInlineAudioButtons==='function')window.hcSyncInlineAudioButtons();
};
window.hcSyncDriveSections=function(){
 window.hcRenderDriveCards('general','hcGeneralDriveCards');
 window.hcRenderDriveCards('meditation','hcMeditationDriveCards');
};
window.hcRenderDriveCardsAudioOnly=window.hcRenderDriveCards;
function closeLegacyVideoPlayers(){
 try{if(typeof window.hcCloseOneTapDrive==='function')window.hcCloseOneTapDrive()}catch(e){}
 try{if(typeof window.hcStopDriveVideo==='function')window.hcStopDriveVideo(true)}catch(e){}
 try{const frame=document.getElementById('hcDriveVideoFrame');if(frame){frame.removeAttribute('src');frame.src='about:blank'}}catch(e){}
 try{const frame=document.getElementById('hcOtFrame');if(frame){frame.removeAttribute('src');frame.src='about:blank'}}catch(e){}
 try{document.getElementById('hcOneTapDrive')?.setAttribute('hidden','')}catch(e){}
}
closeLegacyVideoPlayers();
const originalShow=window.show;
if(typeof originalShow==='function')window.show=function(id){
 if(id==='hcDriveMedia'||id==='omVideo'){
  const status=document.getElementById('soundLabStatus');
  if(status)status.textContent='Video previews are disabled. Choose a recording from the audio-only library.';
  return originalShow.call(this,'soundLab');
 }
 return originalShow.apply(this,arguments);
};
const originalMiniMove=window.hcMiniMove;
function activeCollection(){
 if(currentSoundKey==='allahuAkmal')return 'islamic';
 if(currentSoundKey==='dudukApril')return 'general';
 if(typeof currentSoundKey!=='string'||!currentSoundKey.startsWith('hcDrive_'))return null;
 const id=currentSoundKey.slice('hcDrive_'.length);
 return HC_DRIVE_COLLECTIONS.find(item=>item.key===id)?.section||null;
}
window.hcMiniMove=function(direction){
 const group=activeCollection();
 if(!group){if(typeof originalMiniMove==='function')return originalMiniMove(direction);return}
 const items=HC_DRIVE_COLLECTIONS.filter(item=>item.section===group&&nativeKey(item.key));
 const keys=items.map(item=>nativeKey(item.key)).filter(Boolean);
 if(keys.length<2){
  const status=document.getElementById('soundLabStatus');
  if(status)status.textContent='There is no next recording in this collection.';
  return;
 }
 const current=keys.indexOf(currentSoundKey);
 const start=current<0?(direction<0?0:-1):current;
 const next=keys[(start+(direction<0?-1:1)+keys.length)%keys.length];
 return hcQuickPlaySound(next);
};
soundLabAudio.addEventListener('ended',event=>{
 if(!activeCollection())return;
 event.stopImmediatePropagation();
 soundLabPlayRequested=false;
 try{hcClearSoundBookmark()}catch(e){}
 const status=document.getElementById('soundLabStatus');
 if(status)status.textContent='Recording finished. Choose another item from this same collection when ready.';
 if(typeof window.renderGlobalMini==='function')window.renderGlobalMini();
},true);
window.hcRefreshDriveAudio=function(){
 closeLegacyVideoPlayers();
 if(typeof window.hcSyncDriveSections==='function')window.hcSyncDriveSections();
 document.dispatchEvent(new Event('hc-drive-audio-ready'));
};
window.hcRefreshDriveAudio();
const originalOpenSacred=window.openSacred;
if(typeof originalOpenSacred==='function')window.openSacred=function(kind){
 const result=originalOpenSacred.apply(this,arguments);
 if(kind==='islamic'||kind==='hindu')window.hcRenderDriveCards(kind,'hcSacredDriveCards');
 return result;
};
})();