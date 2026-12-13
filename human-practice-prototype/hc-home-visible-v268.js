/* HeartClear v322 — Streamlined Home order:
   1. Top: Brand bar, local-time Greeting (+ member name), and Tamil / Karthigai Calendar.
   2. Middle: Universal calm listening (Daily Meditation, 15 Guided Meditations, Nature Sounds,
      Shadows of Truth Audiobook EN/தமிழ், quick Listening & Explore).
   3. Bottom: Three Traditions grouped cleanly together (Qur'an, Bible, Hindu / Bhagavad Gita).
   Reuses all existing original elements, audio players, and controls without cloning. */
(function(){
 'use strict';
 const home=document.getElementById('home');
 const greeting=home?.querySelector('.hc-home-greeting-row');
 const brand=document.getElementById('hcHomeBrandBar');
 const paths=document.getElementById('hcCorePathsClassic');
 const calendar=document.getElementById('hcHomeCalendarMonth');
 if(!home||!greeting||!brand||!paths||document.getElementById('hcHomeVersion268'))return;

 // 1. Top of Home: Brand -> Greeting -> Tamil / Karthigai Calendar -> Universal Listening.
 greeting.before(brand);
 if(calendar){
   greeting.after(calendar);
   calendar.after(paths);
 }else{
   greeting.after(paths);
 }

 const hero=paths.querySelector('.hc-path-hero');
 const faith=paths.querySelector('.hc-path-faith');
 const main=paths.querySelector('.hc-path-main');
 const otherHeading=[...paths.children].find(el=>el.tagName==='H2'&&!el.classList.contains('hc-path-period'));
 const caption=paths.querySelector('.hc-path-cap');
 const status=document.getElementById('hcCorePathStatus');

 if(hero){
   paths.prepend(hero);
 }
 if(faith){
   for(const group of document.querySelectorAll('#home .hc-path-faith')){
     for(const btn of group.querySelectorAll('button[data-path]')){
       const labels={islam:'Qur’an',bible:'Bible',hindu:'Bhagavad Gita'};
       if(labels[btn.dataset.path]){
         const title=btn.querySelector('strong');if(title)title.textContent=labels[btn.dataset.path];
         btn.setAttribute('aria-label','Open '+labels[btn.dataset.path]+' player on this page');
       }
     }
   }
 }
 if(main){
   const extras=document.createElement('details');extras.id='hcHomeMorePaths268';
   const summary=document.createElement('summary');summary.textContent='Explore more';
   extras.append(summary);
   if(otherHeading)extras.append(otherHeading);
   extras.append(main);
   if(status)extras.append(status);
   paths.append(extras);
 }
 if(caption)caption.remove();

 // Brand wordmark beside language selector.
 if(brand&&!document.getElementById('hcHomeWordmarkDesign')){
   const word=document.createElement('strong');
   word.id='hcHomeWordmarkDesign';
   word.textContent='HeartClear';
   const selector=document.getElementById('hcAppLanguageHome');
   brand.insertBefore(word,selector&&selector.parentElement===brand?selector:null);
 }
 const copy=greeting.querySelector('.hc-home-greeting-copy');
 if(copy&&!document.getElementById('hcHomeIntroDesign')){
   const intro=document.createElement('p');
   intro.id='hcHomeIntroDesign';
   intro.textContent='A calm moment for yourself.';
   copy.append(intro);
 }

 // 2. Middle of Home: Universal Calm Listening hub (15 Guided Meditations, Nature Sounds, Shadows of Truth Audiobook).
 if(hero&&!document.getElementById('hcHomeUniversalListening')){
   const period=hero.querySelector('.hc-path-period');
   if(period&&!hero.querySelector('.hc-path-subtitle')){
     const subtitle=document.createElement('small');
     subtitle.className='hc-path-subtitle';
     subtitle.textContent='One tap. Just listen.';
     period.after(subtitle);
   }

   const universal=document.createElement('section');
   universal.id='hcHomeUniversalListening';
   universal.className='hc-home-universal';
   universal.setAttribute('aria-label','Universal calm listening');
   universal.innerHTML=
     '<div class="hc-home-sec-head">'+
       '<div><span class="hc-home-sec-kicker">UNIVERSAL CALM LISTENING</span><h2>Meditations, Nature &amp; Audiobook</h2></div>'+
       '<button id="hcCinemaExplore" class="hc-home-explore-pill" type="button" aria-label="Explore all experiences" aria-expanded="false">Explore ›</button>'+
     '</div>'+
     '<div class="hc-home-universal-grid">'+
       '<button type="button" class="hc-universal-tile" id="hcHomeOpenMed15" aria-label="Open 15 Guided Meditations">'+
         '<span class="hc-universal-badge" aria-hidden="true">15</span>'+
         '<span class="hc-universal-copy"><strong>15 Guided Meditations</strong><small>Breathwork &amp; restful MP3 sessions</small></span>'+
         '<span class="hc-universal-action">Listen</span>'+
       '</button>'+
       '<button type="button" class="hc-universal-tile" id="hcHomeOpenNature" aria-label="Open Nature Sounds">'+
         '<span class="hc-universal-badge" aria-hidden="true">♫</span>'+
         '<span class="hc-universal-copy"><strong>Nature Sounds</strong><small>Ocean waves, bansuri &amp; calm mixes</small></span>'+
         '<span class="hc-universal-action">Listen</span>'+
       '</button>'+
       '<button type="button" class="hc-universal-tile is-featured" id="hcHomeOpenAudiobook" aria-label="Open Shadows of Truth Audiobook">'+
         '<span class="hc-universal-badge" aria-hidden="true">60</span>'+
         '<span class="hc-universal-copy"><strong>Shadows of Truth · Audiobook</strong><small>English &amp; தமிழ் · 60 studio-mastered chapters</small></span>'+
         '<span class="hc-universal-action">Play</span>'+
       '</button>'+
     '</div>';

   universal.querySelector('#hcHomeOpenMed15').addEventListener('click',()=>{
     if(typeof window.hcOpenAllListening==='function')window.hcOpenAllListening();
     else window.show?.('hcListening');
   });
   universal.querySelector('#hcHomeOpenNature').addEventListener('click',()=>{
     if(typeof window.openSoundLab==='function')window.openSoundLab();
     else window.show?.('soundLab');
   });
   universal.querySelector('#hcHomeOpenAudiobook').addEventListener('click',()=>{
     if(window.hcShadowsAudiobook&&typeof window.hcShadowsAudiobook.open==='function'){
       window.hcShadowsAudiobook.open({autoplay:false});
     }else{
       window.show?.('library');
     }
   });
   universal.querySelector('#hcCinemaExplore').addEventListener('click',()=>{
     if(window.hcFlow&&typeof window.hcFlow.openExplore==='function')window.hcFlow.openExplore();
   });
   hero.after(universal);
 }

 if(hero&&!document.getElementById('hcHomeWorldsDesign')){
   const worlds=document.createElement('div');
   worlds.id='hcHomeWorldsDesign';
   worlds.className='hc-home-worlds';
   worlds.setAttribute('role','group');
   worlds.setAttribute('aria-label','Quick access');
   const cards=[
     ['books','Books','<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'],
     ['nature','Nature','<path d="m12 22 0-8"/><path d="m6 14 6-12 6 12z"/><path d="M3 22h18"/>'],
     ['kitchen','Kitchen','<path d="M4 9h14v5a7 7 0 0 1-14 0z"/><path d="M18 9h1a3 3 0 0 1 0 6h-1"/><path d="M4 22h14"/>'],
     ['audio','Listening','<path d="M3 14v-3a9 9 0 0 1 18 0v3"/><rect x="2" y="13" width="4" height="8" rx="2"/><rect x="18" y="13" width="4" height="8" rx="2"/>']
   ];
   for(const [key,label,shape] of cards){
     const button=document.createElement('button');
     button.type='button';
     button.className='hc-world-card';
     button.dataset.path=key;
     button.setAttribute('aria-label','Open '+label);
     button.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shape+'</svg>';
     const name=document.createElement('strong');
     name.textContent=label;
     button.append(name);
     worlds.append(button);
   }
   const universal=document.getElementById('hcHomeUniversalListening');
   if(universal&&universal.parentElement===paths)universal.after(worlds);
   else hero.after(worlds);
 }

 // Place .hc-simple-start right after #hcCorePathsClassic in the middle universal listening zone.
 const simpleStart=home.querySelector('.hc-simple-start');
 if(simpleStart){
   paths.insertAdjacentElement('afterend',simpleStart);
 }

 // 3. Bottom of Home: Group the Three Traditions (Qur'an, Bible, Hindu / Bhagavad Gita) cleanly below universal listening.
 const traditions=document.createElement('section');
 traditions.id='hcHomeTraditionsSection';
 traditions.className='hc-home-traditions';
 traditions.setAttribute('aria-label','Three Traditions — Qur’an, Bible, and Bhagavad Gita');
 traditions.innerHTML=
   '<div class="hc-home-sec-head">'+
     '<div><span class="hc-home-sec-kicker">THREE TRADITIONS</span><h2>Qur’an, Bible &amp; Bhagavad Gita</h2><p class="hc-home-sec-sub">Read and listen in English, தமிழ், and original voice whenever you wish.</p></div>'+
   '</div>';

 // Mount Three Traditions near the bottom of #home (after Daily Reflection / simpleStart / secondary blocks).
 const homeMore=document.getElementById('hcHomeMore');
 if(homeMore){
   homeMore.insertAdjacentElement('afterend',traditions);
 }else{
   home.append(traditions);
 }

 const quran=document.getElementById('hcQuranFirst');
 const bible=document.getElementById('hcGenesisCard');
 const gita=document.getElementById('hcHinduHome');
 const gitaStatus=document.getElementById('hcHinduHomeStatus');
 if(faith){
   traditions.append(faith);
   faith.addEventListener('click',ev=>{
     const btn=ev.target.closest?.('button[data-path]');
     if(!btn)return;
     const targetId={islam:'hcQuranFirst',bible:'hcGenesisCard',hindu:'hcHinduHome'}[btn.dataset.path];
     const el=targetId?document.getElementById(targetId):null;
     if(el)el.scrollIntoView({behavior:'smooth',block:'start'});
   });
 }
 for(const item of [quran,bible,gita,gitaStatus]){
   if(item)traditions.append(item);
 }

 // Single authoritative version stamp in Settings.
 const settings=document.getElementById('settings');
 if(settings){
   const label=settings.querySelector('.app-version');
   if(label)label.textContent='HeartClear · HC v322';
   const stamp=document.createElement('span');
   stamp.id='hcHomeVersion268';stamp.hidden=true;settings.append(stamp);
 }else{
   const stamp=document.createElement('span');stamp.id='hcHomeVersion268';stamp.hidden=true;home.append(stamp);
 }
 home.classList.add('hc-home-layout-268');
})();
