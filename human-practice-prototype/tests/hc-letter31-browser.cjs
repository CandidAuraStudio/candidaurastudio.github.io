/* Real Chromium mobile + desktop navigation & service worker offline recovery (HC v308).
   Run against python3 -m http.server 8765 from repository root. */
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=process.env.HEARTCLEAR_QA_URL||'http://127.0.0.1:8765/human-practice-prototype/';
const canonical=new URL('human-knowledge/ali-letter-31.html',base).href;
const output=process.env.HC_LETTER31_ARTIFACTS||'/tmp/hc-letter31-review';
fs.mkdirSync(output,{recursive:true});

async function blockExternal(context){
 await context.route('**/*',route=>{
  const u=route.request().url();
  if(u.startsWith('http://127.0.0.1:')||u.startsWith('http://localhost:')||u.startsWith('data:')||u.startsWith('blob:'))return route.continue();
  return route.abort();
 });
}

(async()=>{
 const launchOpts={headless:true,args:['--no-sandbox']};
 if(process.env.HC_CHROME_PATH)launchOpts.executablePath=process.env.HC_CHROME_PATH;
 const browser=await chromium.launch(launchOpts);
 const errors=[];
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
  await context.addInitScript(()=>{
   try{localStorage.setItem('sb-usowucqnxbzwleoyngty-auth-token',JSON.stringify({
    access_token:'hc-test-session-token',refresh_token:'hc-test-refresh-token',expires_at:2100000000,
    user:{id:'test-friend-v311',email:'friend@heartclear.test',user_metadata:{full_name:'Friend'}}
   }));}catch(_){}
  });
  await blockExternal(context);
  const page=await context.newPage();
  page.setDefaultTimeout(20000);
  page.on('dialog',d=>d.dismiss());
  page.on('pageerror',err=>errors.push('mobile:'+err.message));

  const home=async()=>{
   await page.goto(base,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>!document.documentElement.classList.contains('hc-booting'));
   await page.locator('#hcCinemaLibrary').waitFor({state:'visible'});
  };

  const checkReaderLoaded=async(expectedTab)=>{
   await page.waitForURL(canonical);
   await page.waitForFunction(()=>
    document.querySelectorAll('#englishLetter p').length===28 &&
    document.querySelectorAll('#tamilLetter p').length===28 &&
    document.querySelectorAll('#arabicLetter p').length>5
   );
   assert.equal(await page.locator('header img').getAttribute('src'),'../icon.svg?v=297');
   assert.equal(await page.locator('#'+expectedTab).getAttribute('aria-selected'),'true','Default tab must be '+expectedTab);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No horizontal overflow on load');
  };

  // 1. EN mode default opens directly to full in-app English reading (no off-site redirect).
  await home();
  await page.evaluate(()=>localStorage.setItem('hcAppLanguageV245','en'));
  await page.locator('#hcCinemaLibrary').click();
  await page.locator('#library a[href="./human-knowledge/ali-letter-31.html"]').click();
  await checkReaderLoaded('tabEnglish');
  assert(await page.locator('#sectionEnglish').isVisible());
  const enText=await page.locator('#englishLetter').innerText();
  assert(enText.includes('From the mortal father')&&enText.includes('Peace be upon you.'),'Complete English reading rendered in-app');
  await page.screenshot({path:output+'/letter31-english-mobile.png',fullPage:false});

  // 2. Switch to தமிழ் tab -> full clear modern Tamil rendered with zero horizontal overflow.
  await page.locator('#tabTamil').click();
  assert(await page.locator('#sectionTamil').isVisible());
  const taText=await page.locator('#tamilLetter').innerText();
  assert(taText.includes('மறையக்கூடிய தந்தையிடமிருந்து')&&taText.includes('உன்மீது சாந்தி உண்டாகட்டும்.'),'Complete Tamil reading rendered in-app');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No horizontal overflow on Tamil tab');
  await page.screenshot({path:output+'/letter31-tamil-mobile.png',fullPage:false});

  // 3. Switch to العربية tab -> full 2,488-word RTL Arabic preserved, fits 390px and 320px viewports.
  await page.locator('#tabArabic').click();
  assert(await page.locator('#sectionArabic').isVisible());
  assert.equal(await page.locator('#arabicLetter').getAttribute('lang'),'ar');
  assert.equal(await page.locator('#arabicLetter').evaluate(e=>getComputedStyle(e).direction),'rtl');
  const arText=(await page.locator('#arabicLetter').innerText()).trim();
  assert(arText.endsWith('والسلام'),'Complete Arabic text ends with والسلام');
  const arWords=(arText.match(/\p{Script=Arabic}+/gu)||[]).filter(t=>!/^\p{Decimal_Number}+$/u.test(t));
  assert.equal(arWords.length,2488,'Arabic tab renders all 2,488 transmitted words');
  await page.locator('#arabicLetter p').first().scrollIntoViewIfNeeded();
  await page.screenshot({path:output+'/letter31-arabic-mobile.png',fullPage:false});
  await page.setViewportSize({width:320,height:720});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No overflow at 320px');
  await page.setViewportSize({width:390,height:844});

  // 4. Compact external proof footer contains Sayyid Ali Reza al-islam.org link opening safely in a new tab.
  assert(await page.locator('#sourceFooter').isVisible());
  const proofLink=page.locator('#sourceFooter a[href^="https://al-islam.org/nahjul-balagha-part-2-letters-and-sayings/letter-31-"]');
  assert.equal(await proofLink.count(),1);
  assert.equal(await proofLink.getAttribute('target'),'_blank');
  assert.equal(await proofLink.getAttribute('rel'),'noopener noreferrer');
  assert((await page.locator('#sourceFooter').innerText()).includes('Sayyid Ali Reza'));

  // 5. Private Notes persistence, separation from all 3 texts, and keyboard tab navigation.
  await page.evaluate(()=>localStorage.setItem('clearWithinHistory','{"letter31PreservationProbe":true}'));
  await page.locator('#tabNotes').click();
  assert(await page.locator('#sectionNotes').isVisible());
  assert.equal(await page.locator('#myNote').inputValue(),'');
  await page.locator('#myNote').fill('My separate reflection · سكينة · அமைதி');
  await page.locator('#saveNote').click();
  await page.reload({waitUntil:'domcontentloaded'});
  await checkReaderLoaded('tabEnglish');
  await page.locator('#tabNotes').click();
  assert.equal(await page.locator('#myNote').inputValue(),'My separate reflection · سكينة · அமைதி');
  assert.equal(await page.evaluate(()=>localStorage.getItem('clearWithinHistory')),'{"letter31PreservationProbe":true}');
  assert(!(await page.locator('#englishLetter').textContent()).includes('My separate reflection'));
  assert(!(await page.locator('#tamilLetter').textContent()).includes('My separate reflection'));
  assert(!(await page.locator('#arabicLetter').textContent()).includes('My separate reflection'));
  await page.locator('#tabEnglish').focus();
  await page.keyboard.press('End');
  assert.equal(await page.locator('#tabNotes').getAttribute('aria-selected'),'true');
  await page.keyboard.press('Home');
  assert.equal(await page.locator('#tabEnglish').getAttribute('aria-selected'),'true');

  // 6. TA global language mode opens directly to தமிழ் tab on load.
  await page.evaluate(()=>localStorage.setItem('hcAppLanguageV245','ta'));
  await page.reload({waitUntil:'domcontentloaded'});
  await checkReaderLoaded('tabTamil');
  assert(await page.locator('#sectionTamil').isVisible());
  await page.evaluate(()=>localStorage.setItem('hcAppLanguageV245','en'));

  // 7. Desktop 1280x800 check (zero horizontal overflow across all 4 tabs).
  await page.setViewportSize({width:1280,height:800});
  for(const tabId of ['tabEnglish','tabTamil','tabArabic','tabNotes']){
   await page.locator('#'+tabId).click();
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No desktop overflow on '+tabId);
  }
  await page.setViewportSize({width:390,height:844});

  // 8. Reading Books -> English and Explore -> Human Knowledge route to the same canonical reader.
  await home();await page.locator('#hcCinemaLibrary').click();
  await page.locator('#library button[onclick="openCollection(\'readingLanguages\')"]').click();
  await page.locator('#collection button[onclick="openCollection(\'reading-en\')"]').click();
  assert.equal(await page.locator('#collectionList > .hc-reading-book-list > .hc-human-reading-entry').count(),3);
  await page.locator('#collection a[href="./human-knowledge/ali-letter-31.html"]').click();
  await checkReaderLoaded('tabEnglish');

  await home();await page.locator('#hcCinemaExplore').click();
  await page.locator('#hcFlowExploreGrid button').filter({hasText:'Human Knowledge'}).click();
  await page.locator('#hcHeritageMain a[href="./human-knowledge/ali-letter-31.html"]').click();
  await checkReaderLoaded('tabEnglish');

  // Return cleanly to HeartClear via the header Back link.
  await page.locator('header a[href="../"]').click();
  await page.waitForURL(base);
  await page.locator('#hcCinemaLibrary').waitFor({state:'visible'});
  await context.close();

  // 9. Real Service Worker (heartclear-v308) offline reload for English, Tamil, and Arabic + preserved heartclear-media-v1.
  const offline=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await offline.addInitScript(()=>{
   try{localStorage.setItem('sb-usowucqnxbzwleoyngty-auth-token',JSON.stringify({
    access_token:'hc-test-session-token',refresh_token:'hc-test-refresh-token',expires_at:2100000000,
    user:{id:'test-friend-v311',email:'friend@heartclear.test',user_metadata:{full_name:'Friend'}}
   }));}catch(_){}
  });
  await blockExternal(offline);
  const reader=await offline.newPage();
  reader.setDefaultTimeout(20000);
  reader.on('pageerror',err=>errors.push('offline:'+err.message));
  await reader.goto(base,{waitUntil:'domcontentloaded'});
  await reader.evaluate(async()=>{
   await navigator.serviceWorker.ready;
   if(!navigator.serviceWorker.controller)await new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));
   const saved=await caches.open('heartclear-media-v1');
   await saved.put(new URL('./letter31-preservation-probe.mp3',location.href),new Response('saved-original'));
  });
  await reader.waitForFunction(async()=>{
   const names=await caches.keys();const name=names.find(n=>n==='heartclear-v310');if(!name)return false;
   const cache=await caches.open(name);
   return !!(await cache.match('./human-knowledge/ali-letter-31.html'))
    &&!!(await cache.match('./human-knowledge/ali-letter-31-arabic.js'))
    &&!!(await cache.match('./human-knowledge/ali-letter-31-english.js'))
    &&!!(await cache.match('./human-knowledge/ali-letter-31-tamil.js'));
  });
  await offline.setOffline(true);
  await reader.goto(canonical,{waitUntil:'domcontentloaded'});
  await reader.waitForFunction(()=>
   document.querySelectorAll('#englishLetter p').length===28 &&
   document.querySelectorAll('#tamilLetter p').length===28 &&
   document.querySelectorAll('#arabicLetter p').length>5
  );
  assert(await reader.locator('#sectionEnglish').isVisible());
  assert((await reader.locator('#englishLetter').innerText()).includes('Peace be upon you.'));
  await reader.locator('#tabTamil').click();
  assert(await reader.locator('#sectionTamil').isVisible());
  assert((await reader.locator('#tamilLetter').innerText()).includes('உன்மீது சாந்தி உண்டாகட்டும்.'));
  await reader.locator('#tabArabic').click();
  assert(await reader.locator('#sectionArabic').isVisible());
  assert((await reader.locator('#arabicLetter').innerText()).trim().endsWith('والسلام'));
  await reader.locator('#tabNotes').click();
  await reader.locator('#myNote').fill('Offline note');
  await reader.locator('#saveNote').click();
  await reader.reload({waitUntil:'domcontentloaded'});
  await reader.locator('#tabNotes').click();
  assert.equal(await reader.locator('#myNote').inputValue(),'Offline note');
  assert.equal(await reader.evaluate(async()=>{const c=await caches.open('heartclear-media-v1');return(await c.match(new URL('../letter31-preservation-probe.mp3',location.href))).text()}),'saved-original');
  await reader.locator('#tabEnglish').click();
  await reader.screenshot({path:output+'/letter31-offline-mobile.png',fullPage:false});
  await offline.close();

  assert.equal(errors.length,0,'Zero uncaught pageerrors expected: '+errors.join('; '));
  console.log('PASS: HC v310 Letter 31 in-app EN/TA/AR reader, EN & TA language defaults, 320/390/1280 layouts, external proof footer, persistent notes, 3 canonical routes, real heartclear-v310 offline reload, and preserved heartclear-media-v1');
 }finally{
  await browser.close();
 }
})().then(()=>process.exit(0)).catch(e=>{console.error(e.stack||e);process.exit(1)});
