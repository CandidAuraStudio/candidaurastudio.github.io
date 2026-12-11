/* HeartClear v100 real Chromium smoke/regression checks.
   No voice files, notes, or external user data accessed. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const context=await browser.newContext({serviceWorkers:'allow',viewport:{width:393,height:852}});
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',e=>{
    // The third-party Google Drive preview sometimes evaluates its own optional
    // writeEmbed hook late, even after the iframe is minimized/removed.
    // No first-party HeartClear source refers to writeEmbed; isolate that known
    // provider exception, but keep all app errors fatal.
    if(e.message==='writeEmbed is not defined'){
      console.warn('WARN: external Drive preview script error:',e.message);
      return;
    }
    errors.push(e.message);
  });
  const url='http://127.0.0.1:8765/human-practice-prototype/';
  try{
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
    await page.waitForSelector('#home.active',{timeout:20000});
    assert.match(await page.locator('body').innerText(),/HeartClear|Good morning|Good afternoon|Good evening/);
    assert.equal(await page.locator('#timeGreeting').isVisible(),true,'Original time-based Home greeting must be visible');
    assert.equal(await page.locator('.hc-simple-start').isVisible(),true,'Approved One tap. Just listen section must be visible');
    // The v279 Home intentionally places the daily guided session behind one primary button.
    // Preserve the original routine DOM without forcing the expanded old card to remain visible.
    assert.equal(await page.locator('#hcHomeRoutineV155').count(),1,'Daily guided sessions must remain mounted');
    assert.equal(await page.locator('#hcCorePathsClassic .hc-path-begin').count()>0,true,'One-tap daily guided action must remain available');
    assert.equal(await page.locator('#home').evaluate(el=>el.classList.contains('hc-bubble-mode')),false,'Home must not be replaced by the bubble carousel');
    let playing=await page.locator('audio').evaluateAll(els=>els.filter(x=>!x.paused).map(x=>x.id));
    assert.deepEqual(playing,[],'App must be silent on first open');
    console.log('PASS: launch stays silent');
    assert.equal((await page.locator('.hc-daily-family').innerText()).trim(),'Welcome to HeartClear');
    console.log('PASS: welcome subtitle is available under the changing daily greeting');

    // A phone app must not scale its document in response to accidental pinch/double-tap.
    const viewportContent=await page.locator('meta[name="viewport"]').getAttribute('content');
    assert.match(viewportContent,/width=device-width/);
    assert.match(viewportContent,/viewport-fit=cover/);
    assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).touchAction),'pan-x pan-y');
    console.log('PASS: responsive mobile viewport and one-finger scroll handling');

    // Family accounts are optional; existing app content remains available to guests.
    // Opening the screen must not upload personal data or require sign-in.
    const backendRequests=[];
    page.on('request',req=>{
      if(req.url().includes('.supabase.co/'))backendRequests.push(req.url());
    });
    const initial=await page.evaluate(()=>({
      history:localStorage.getItem('clearWithinHistory'),
      localProfile:localStorage.getItem('heartclearLocalProfileV1'),
      privacy:localStorage.getItem('heartclearPrivacyPreferencesV1')
    }));
    await page.locator('[data-nav="settings"]').evaluate(el=>el.click());
    await page.waitForSelector('#settings.active',{timeout:10000});
    const accountButton=page.locator('#settings .setting-row').filter({hasText:'Family account'}).locator('button');
    assert.equal(await accountButton.count(),1,'The family account screen is reachable from Settings');
    await accountButton.click();
    const account=page.locator('#hcFamilyAccountDialog');
    assert.equal(await account.isVisible(),true);
    assert.match(await account.innerText(),/saved progress and preferences stay private|private to your account/i);
    assert.equal(await account.locator('#hcFamilyGuest').isVisible(),true,'Family sign-in is optional; guests can still use the app');
    assert.equal(await account.locator('#hcFamilyCreate').isVisible(),true,'Family members can create an account');
    assert.equal(await account.locator('#hcFamilySignIn').isVisible(),true,'Family members can sign in');
    await account.locator('#hcAccountClose').click();
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>!document.documentElement.classList.contains('hc-booting'),{timeout:20000});
    const restored=await page.evaluate(()=>({
      history:localStorage.getItem('clearWithinHistory'),
      localProfile:localStorage.getItem('heartclearLocalProfileV1'),
      privacy:localStorage.getItem('heartclearPrivacyPreferencesV1')
    }));
    assert.deepEqual(restored,initial,'Opening the family account screen must not change local data during refresh');
    assert.deepEqual(backendRequests,[],'No background account backend or sharing');
    console.log('PASS: optional family sign-in, local data preserved, no backend calls while browsing');

    const tabs=[['practices','practices'],['soundHub','soundLab'],['library','library'],['settings','settings'],['home','home']];
    for(const [nav,screen] of tabs){
      await page.locator('[data-nav="'+nav+'"]').evaluate(el=>el.click());
      await page.waitForFunction(id=>document.getElementById(id)?.classList.contains('active'),screen,{timeout:10000});
    }
    console.log('PASS: five primary bottom navigation routes');

    // The approved Home 'Begin meditation' starts existing guided audio on Home
    // with the persistent mini-player. The legacy recommended-card Begin button
    // is no longer the primary entry and must not be used to assert navigation.
    await page.evaluate(()=>{
      window.hcObservedPlay=[];
      window.hcOldPlay=HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play=function(){
        window.hcObservedPlay.push(this.id);
        return Promise.reject(new DOMException('Test gesture stub','NotAllowedError'));
      };
    });
    await page.locator('#hcCorePathsClassic .hc-path-begin').evaluate(el=>el.click());
    assert.ok(await page.locator('#home').evaluate(el=>el.classList.contains('active')),
      'Begin should keep the simple Home visible while launching guided listening');
    assert.ok((await page.evaluate(()=>window.hcObservedPlay)).includes('audio'),
      'Begin must request existing guided audio immediately');
    assert.ok(await page.locator('#globalMini').evaluate(el=>el.classList.contains('show')),
      'Home Begin must reveal the persistent mini-player');
    await page.evaluate(()=>{HTMLMediaElement.prototype.play=window.hcOldPlay});
    console.log('PASS: one-click Home Begin requests guided audio and shows mini-player');
    assert.equal((await page.locator('#globalMiniPlay').innerText()).trim(),'▶',
      'Blocked audio must show Play rather than a false playing state');
    await page.locator('#globalMini .global-mini-copy').evaluate(el=>el.click());
    assert.ok(await page.locator('#player').evaluate(el=>el.classList.contains('active')),
      'Mini title must open the existing original full player');
    await page.locator('#player .hc-minimize-audio').evaluate(el=>el.click());
    assert.ok(await page.locator('#home').evaluate(el=>el.classList.contains('active')),
      'Minimize must return Home without losing the guided session');
    assert.ok(await page.locator('#globalMini').evaluate(el=>el.classList.contains('show')),
      'Minimizing should leave mini-player visible');
    await page.locator('#globalMini .global-mini-copy').evaluate(el=>el.click());
    assert.ok(await page.locator('#player').evaluate(el=>el.classList.contains('active')),
      'Mini-title reopen must retain the original player');
    console.log('PASS: Home Begin, full-player expansion and minimize/reopen preserve controls');
    await page.locator('#finishBtn').evaluate(el=>el.click());
    assert.ok(await page.locator('#home').evaluate(el=>el.classList.contains('active')),
      'Finish should go straight to Home, not another Done screen');
    assert.equal(await page.evaluate(()=>localStorage.getItem('heartclearOptInReportingV1')),null,
      'Visitor activity must remain unshared until explicitly consented');
    console.log('PASS: Finish returns Home; reporting remains off by default');
    await page.evaluate(()=>hcQuickStartTimer('quiet',3));
    assert.ok(await page.locator('#quietTimer').evaluate(el=>el.classList.contains('active')));
    assert.equal(await page.evaluate(()=>hcTimerActive),true);
    assert.equal((await page.locator('#hcTimerStart').innerText()).trim(),'Pause');
    await page.evaluate(()=>show('home'));
    console.log('PASS: quick timer starts immediately and exposes Pause');

    await page.locator('[data-nav="practices"]').evaluate(el=>el.click());
    await page.locator('#practices [data-practice-filter="sacred"]').evaluate(el=>el.click());
    assert.ok(await page.locator('#practices [data-group="sacred"] .practice-card').count()>=3,
      'Sacred practice catalog now includes Adhkar, Fatiha, and Allahu; do not treat growth as a regression');
    assert.equal(await page.locator('#practices [data-group="guided"]').evaluate(el=>el.hidden),true);
    await page.locator('#practices [data-session="islamHu"]').evaluate(el=>el.click());
    // The original Drive recording opens in the existing floating player,
    // not an obsolete full-screen hcDriveMedia route.
    const drive=page.locator('#hcOneTapDrive');
    assert.equal(await drive.evaluate(el=>el.hidden),false,'One-tap Drive player must open');
    assert.match(await page.locator('#hcOtTitle').innerText(),/Hu Hu Hu Allah/);
    const expectedDrivePreview='https://drive.google.com/file/d/11Sgca-PXcd4-5DRaPQPslynyc7QtkVYx/preview?autoplay=1';
    assert.equal(await page.locator('#hcOtFrame').getAttribute('src'),expectedDrivePreview,
      'Original Google Drive recording must load without a second Begin');
    assert.equal(await page.locator('#hcOtSource').getAttribute('href'),
      'https://drive.google.com/file/d/11Sgca-PXcd4-5DRaPQPslynyc7QtkVYx/view');
    assert.ok(await page.locator('#practices').evaluate(el=>el.classList.contains('active')),
      'Drive dock should not disrupt the original practice page');
    await page.locator('#hcOtMinimize').evaluate(el=>el.click());
    const compact=await drive.evaluate(el=>{
      const r=el.getBoundingClientRect(),frame=el.querySelector('iframe');
      return {collapsed:el.classList.contains('hc-ot-collapsed'),width:r.width,height:r.height,
        thumbnail:getComputedStyle(frame).opacity,frameSrc:frame.getAttribute('src')};
    });
    assert.ok(compact.collapsed&&compact.width<=370&&compact.height<=155,
      'Minimize must leave a compact visible Drive preview above nav');
    assert.equal(compact.thumbnail,'1','Video thumbnail should not disappear into a hidden 1px iframe');
    assert.equal(compact.frameSrc,expectedDrivePreview,'Minimize must not reload the original recording');
    assert.equal((await page.locator('#hcOtMinimize').innerText()).trim(),'Resume');
    await page.locator('#hcOtMinimize').evaluate(el=>el.click());
    assert.equal(await drive.evaluate(el=>el.classList.contains('hc-ot-collapsed')),false,
      'Resume expands the same existing Drive player');
    assert.equal(await page.locator('#hcOtFrame').getAttribute('src'),expectedDrivePreview);
    await page.locator('#hcOtClose').evaluate(el=>el.click());
    assert.equal(await drive.evaluate(el=>el.hidden),true,'Close hides the floating Drive dock');
    assert.ok(await page.locator('#practices').evaluate(el=>el.classList.contains('active')),
      'Closing a Drive recording returns to underlying Practice');
    console.log('PASS: Drive one-tap, visible minimized preview, Resume and explicit Close');
    await page.evaluate(()=>{show('sacred');openSacred('islamic')});
    // The original Drive videos are intentionally under the 'Older videos' disclosure.
    await page.locator('#hcSacredDriveCards details.hc-more-recordings summary').evaluate(el=>el.click());
    const sacredDrive=await page.locator('#hcSacredDriveCards').innerText();
    assert.match(sacredDrive,/Hu Hu Hu Allah/,'Original Islamic video entry must remain');
    console.log('PASS: Allahu one-tap playback, Sacred filter, return and original Islamic entry');

    await page.evaluate(()=>hcOpenReels());
    const initialReel=await page.locator('#hcReelFrame').getAttribute('src');
    assert.ok(initialReel?.includes('drive.google.com/file/d/'),'Reel should load on opening');
    await page.evaluate(()=>hcReelNext());
    const nextReel=await page.locator('#hcReelFrame').getAttribute('src');
    assert.ok(nextReel?.includes('drive.google.com/file/d/'));
    assert.notEqual(nextReel,initialReel,'Next reel must automatically load a different video');
    await page.evaluate(()=>hcReelAllSeen());
    assert.equal(await page.locator('#hcReelAllSeen button').filter({hasText:'Watch again'}).count(),1);
    await page.evaluate(()=>hcReelReplayAll());
    assert.ok(await page.locator('#hcReelFrame').getAttribute('src'),'Replay must restore video');
    await page.evaluate(()=>hcCloseReels());
    console.log('PASS: auto-load on swipe and replay watched reels');

    // Intercept source APIs, validating the app's parsing and layouts without third-party outages.
    // Optional real-provider probe; the functional checks below still use local stubs.
    const sourceProbe=await page.evaluate(async()=>{
      const urls=['https://api.alquran.cloud/v1/surah/1/quran-uthmani','https://quranenc.com/api/v1/translation/sura/english_saheeh/1','https://quranenc.com/api/v1/translation/sura/tamil_omar/1'];
      return Promise.all(urls.map(async url=>{
        const ctrl=new AbortController();const stop=setTimeout(()=>ctrl.abort(),5000);
        try{const r=await fetch(url,{signal:ctrl.signal});return {url,status:r.status,ok:r.ok,sample:(await r.text()).slice(0,120)}}
        catch(e){return {url,error:e.name+': '+e.message}}finally{clearTimeout(stop)}
      }));
    });
    console.log('QURAN_LIVE_SOURCES',JSON.stringify(sourceProbe));
    // Stub fetch inside the page, before the installed PWA service worker intercepts requests.
    await page.evaluate(()=>{
      window.hcPreTestFetch=window.fetch;
      window.fetch=(input,opts)=>{
        const url=String(typeof input==='string'?input:input.url);
        if(url==='https://api.alquran.cloud/v1/surah'){
          const chapters=Array.from({length:114},(_,i)=>({number:i+1,englishName:'Surah '+(i+1),numberOfAyahs:i===4?2:7}));
          return Promise.resolve(new Response(JSON.stringify({data:chapters}),{status:200,headers:{'Content-Type':'application/json'}}));
        }
        if(url==='https://api.alquran.cloud/v1/surah/5/quran-uthmani'){
          return Promise.resolve(new Response(JSON.stringify({data:{ayahs:[{text:'بِسْمِ اللَّهِ'},{text:'الْحَمْدُ لِلَّهِ'}]}}),{status:200,headers:{'Content-Type':'application/json'}}));
        }
        if(url.startsWith('https://quranenc.com/api/v1/translation/sura/')){
          const tamil=url.includes('tamil_omar'),five=url.endsWith('/5');
          return Promise.resolve(new Response(JSON.stringify([{sura:five?5:41,aya:five?1:7,translation:tamil?'தமிழ் பொருள் சோதனை':'English source translation test'}]),{status:200,headers:{'Content-Type':'application/json'}}));
        }
        return window.hcPreTestFetch(input,opts);
      };
    });
    await page.evaluate(()=>hcOpenQuranStudy(41,7));
    await page.waitForFunction(()=>document.querySelector('#hcqs-verse-41-7 .hcqs-translation-columns')?.textContent.includes('English source translation test'),null,{timeout:15000});
    assert.equal(await page.locator('#hcqs-surah-select option').count(),114);
    assert.ok((await page.locator('#hcqs-verse-41-7 .hcqs-translation-columns').innerText()).includes('தமிழ் பொருள் சோதனை'));
    const cols=await page.locator('#hcqs-verse-41-7 .hcqs-translation-columns').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length);
    assert.equal(cols,2,'English and Tamil should be two columns on mobile');
    await page.locator('#hcqs-surah-select').selectOption('5');
    await page.waitForFunction(()=>!!document.querySelector('#hcqs-verse-5-1 .hcqs-arabic')?.textContent.includes('اللَّهِ'),null,{timeout:15000});
    assert.ok((await page.locator('#hcqs-verse-5-1 .hcqs-translation-columns').innerText()).includes('English source translation test'));
    await page.evaluate(()=>{window.fetch=window.hcPreTestFetch});
    console.log('PASS: 114 surahs, QuranEnc English/Tamil, Arabic source and two-column layout');

    await page.locator('[data-nav="soundHub"]').evaluate(el=>el.click());
    await page.locator('button[data-filter="flute"]').evaluate(el=>el.click());
    const fluteRows=await page.locator('#hcSoundTrackList .hc-sound-row').count();
    assert.ok(fluteRows>=4,'Expected original and 7/10/15 minute acoustic flute');
    console.log('PASS: flute catalog and live filtering ('+fluteRows+' rows)');

    // Ensure every HeartClear Play/Pause button is compact, accessible, and white.
    const playerStyle=await page.evaluate(()=>{
      const ids=['playBtn','soundLabPlayBtn','fearPlayBtn','adhkarPlayBtn','bookPlayBtn',
        'naturePlayBtn','bookMiniPlay','globalMiniPlay','hcMixPlayBtn',
        'humanStartBtn','humanSoundBtn','hcTimerStart','introPlayBtn'];
      return ids.map(id=>{
        const el=document.getElementById(id);
        if(!el)return{id,missing:true};
        const s=getComputedStyle(el);
        return {id,color:s.backgroundColor,minHeight:parseFloat(s.minHeight),maxWidth:parseFloat(s.maxWidth)};
      });
    });
    for(const b of playerStyle){
      assert.ok(!b.missing,'Missing player control: '+b.id);
      assert.equal(b.color,'rgb(255, 255, 255)','Not white: '+b.id);
      assert.ok(b.minHeight>=44,'Tap target too small: '+b.id);
      assert.ok(b.maxWidth<=154,'Control too wide: '+b.id);
    }
    const rowStyle=await page.locator('#soundLab .hc-sound-icon-btn').first().evaluate(el=>{
      const s=getComputedStyle(el);
      return {color:s.backgroundColor,width:parseFloat(s.width),height:parseFloat(s.height)};
    });
    assert.equal(rowStyle.color,'rgb(255, 255, 255)');
    assert.equal(rowStyle.width,44);
    assert.equal(rowStyle.height,44);
    console.log('PASS: all compact white playback controls and Sound row circles');
    await page.locator('[data-nav="library"]').evaluate(el=>el.click());
    // Reading Books now uses a language shelf and standalone original readers.
    // Never replace original book files with the former inline placeholder.
    await page.locator('#library button[onclick*="readingLanguages"]').evaluate(el=>el.click());
    await page.locator('#collectionList button[onclick*="reading-en"]').evaluate(el=>el.click());
    const firstBook=page.locator('#collectionList a[href*="shadows-of-truth-reader.html?lang=en"]');
    assert.equal(await firstBook.count(),1,'Original English Shadows of Truth reader link must remain');
    assert.ok((await page.locator('#collectionList').innerText()).includes('HUMAN — WHEN YOU ARE ALONE'),
      'Original second English reading book must remain');
    const reader=await page.evaluate(async()=>{
      const res=await fetch('./books/shadows-of-truth-reader.html?lang=en');
      const html=await res.text();
      return {ok:res.ok,html:html.slice(0,60000)};
    });
    assert.ok(reader.ok&&reader.html.length>1500&&/Shadows of Truth|SHADOWS OF TRUTH/i.test(reader.html),
      'Original standalone English reader must be accessible with real content');
    console.log('PASS: Reading Books > English retains both books and the original reader');
    await page.locator('[data-nav="settings"]').evaluate(el=>el.click());
    await page.locator('#hcPlaybackChecks').evaluate(el=>el.open=true);
    await page.locator('#hcRunPlaybackCheckBtn').evaluate(el=>el.click());
    await page.waitForFunction(()=>/checks passed|did not finish/.test(document.getElementById('hcPlaybackCheckStatus')?.textContent||''),null,{timeout:40000});
    const playbackStatus=await page.locator('#hcPlaybackCheckStatus').textContent();
    assert.match(playbackStatus,/checks passed/,'Playback diagnostics must complete instead of silently stopping');
    // Settings nests diagnostics in a collapsible panel. innerText can return
    // empty for a visually collapsed ancestor even when results are populated.
    const checkText=await page.locator('#hcPlaybackCheckResults').textContent();
    assert.match(checkText,/Rain hosted audio/);
    assert.match(checkText,/Frogs hosted audio/);
    assert.match(checkText,/Flute · 10 min hosted audio/);
    assert.ok(await page.locator('#hcCopyPlaybackCheckBtn').isEnabled());
    console.log('PASS: on-device playback diagnostics');

    // Fear remains an existing screen even when Settings no longer displays the
    // legacy 'More shortcuts' grid. Open its real app action, not a removed button.
    await page.evaluate(()=>openFearPractice());
    assert.ok(await page.locator('#fearPractice').evaluate(el=>el.classList.contains('active')));
    await page.locator('#fearPractice button').filter({hasText:'Frogs & Waterfall'}).evaluate(el=>el.click());
    assert.ok(await page.locator('#fearPlayer').evaluate(el=>el.classList.contains('active')));
    assert.equal(await page.locator('#fearVolume').inputValue(),'15');
    assert.deepEqual(await page.locator('#fearBeforeRating button').allTextContents(),['Comfortable','Unsure','Too much']);
    assert.equal(await page.locator('#fearAudio').evaluate(el=>el.paused),true);
    console.log('PASS: frogs sound available, silent until Play, gentle comfort check-in');

    const saved=await page.evaluate(async()=>{
      await navigator.serviceWorker.ready;
      const url='./media/cc0-nature/fire_original.mp3';
      await saveOfflineUrl(url);
      return await cacheHas(url);
    });
    assert.ok(saved,'Offline-save cache missing');
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:15000});
    await context.setOffline(true);
    const partial=await page.evaluate(async()=>{
      const r=await fetch('./media/cc0-nature/fire_original.mp3',{headers:{Range:'bytes=100-999'}});
      return {status:r.status,count:(await r.arrayBuffer()).byteLength,range:r.headers.get('Content-Range')};
    });
    assert.equal(partial.status,206,'Saved audio should answer byte range while offline');
    assert.equal(partial.count,900,'Byte slice wrong');
    assert.ok(String(partial.range).startsWith('bytes 100-999/'));
    console.log('PASS: offline cached audio returns seekable HTTP 206 range');
    assert.deepEqual(errors,[],'Uncaught browser errors: '+errors.join('; '));
    console.log('PASS: no uncaught JavaScript page errors');
    console.log('HEARTCLEAR CHROMIUM SMOKE PASSED');
  } catch(e){
    console.error('HEARTCLEAR CHROMIUM SMOKE FAILED: ',e);
    console.error('Uncaught page errors: ',errors);
    await page.screenshot({path:'/tmp/heartclear-regression-failed.png',fullPage:true}).catch(()=>{});
    process.exitCode=1;
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
