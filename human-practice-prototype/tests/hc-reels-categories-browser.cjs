/* HeartClear Reels two-stream category filter & attribution badges — Playwright Chromium test.
 * Verifies on BOTH mobile (390x844) and desktop (1280x800), with strict 60s timeout & zero external calls:
 *  1. Default empty manifest (hc-reels-direct-sources-v1.json untouched) keeps all 122 Drive Reels working:
 *     - Category pills (All, My Talks & Reflections, Awareness Reels) visible, inside viewport, non-overlapping
 *     - Uncategorized Drive Reels gracefully default to "Awareness" attribution & play in both All and Awareness Reels
 *     - Switching to "My Talks & Reflections" when empty stops Drive cleanly, shows honest empty state + "Show All Reels"
 *     - Reopening Reels after closing on an empty category recovers gracefully to All
 *  2. Verified mixed external manifest (intercepted in-memory; manifest file on disk untouched):
 *     - "My Talks & Reflections" filters strictly to category: "my-talks" (native + Drive fallback), badge "Akmal • Reflection"
 *     - "Awareness Reels" filters strictly to category: "awareness" + unspecified default items (0 my-talks), badge "Awareness"
 *     - "All" merges both streams with native prioritized first & dynamic badge switching between "Akmal • Reflection" and "Awareness"
 *     - No overlap between Close button, category pills, counter badge, attribution badge, swipe lanes, and native controls
 * Run: node human-practice-prototype/tests/hc-reels-categories-browser.cjs
 */
'use strict';
const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');

const TIMEOUT_MS=60000;
const watchdog=setTimeout(()=>{
  console.error('FAIL: HeartClear Reels category Playwright suite exceeded strict 60s timeout');
  process.exit(1);
},TIMEOUT_MS);
watchdog.unref?.();

const repoRoot=path.resolve(__dirname,'../..');

// Tiny valid 3-second silent VP8 WebM buffer generated in-memory; zero video binaries in Git.
const TINY_WEBM=Buffer.from(
  'GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwH/////////EU2bdKtNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHNTbuMU6uEElTDZ1OsggEa7AEAAAAAAABoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmpyrXsYMPQkBNgI1MYXZmNjMuMTYuMTAwV0GNTGF2ZjYzLjE2LjEwMBZUrmvIrgEAAAAAAAA/14EBc8WIhVTlEJlFwWGcgQAitZyDdW5kiIEAhoVWX1ZQOIOBASPjg4QL68IA4JCwgRC6gRCagQJVsIRVuYEBElTDZ9hzc6BjwIBnyJpFo4dFTkNPREVSRIeNTGF2ZjYzLjE2LjEwMHNzsmPAi2PFiIVU5RCZRcFhZ8ihRaOHRU5DT0RFUkSHlExhdmM2My4yNC4xMDAgbGlidnB4H0O2dUCl54EAo62BAACAMAIAnQEqEAAQAABHCIWFiIWEiAICAnT0b0+A/v9VYfh3c3XrT7HtcACjlYEAyACxAQABEBAAGAAYWC/0AAgAAKOVgQGQALEBAAEQEAAYABhYL/QACAAAo5WBAlgAsQEAARAQABgAGFgv9AAIAACjlYEDIACxAQABEBAAGAAYWC/0AAgAAKOVgQPoALEBAAEQEAAYABhYL/QACAAAH0O2dUCO54IEsKOVgQAAALEBAAEQEAAYABhYL/QACAAAo5WBAMgAsQEAARAQFGAAYWC/0AAgAACjlYEBkACxAQABEBAAGAAYWC/0AAgAAKOVgQJYALEBAAEQEAAYABhYL/QACAAAo5WBAyAAsQEAARAQABgAGFgv9AAIAACjlYED6ACxAQABEBAAGAAYWC/0AAgAAB9DtnXJ54IJYKOVgQAAALEBAAEQEAAYABhYL/QACAAAo5WBAMgAsQEAARAQABgAGFgv9AAIAACjlYEBkACxAQABEBAAGAAYWC/0AAgAAA==',
  'base64'
);

const MIME={
  '.html':'text/html; charset=utf-8',
  '.js':'application/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8',
  '.svg':'image/svg+xml',
  '.png':'image/png',
  '.jpg':'image/jpeg',
  '.jpeg':'image/jpeg',
  '.webmanifest':'application/manifest+json',
  '.json':'application/json; charset=utf-8',
  '.webm':'video/webm'
};

function sendBufferWithRanges(req,res,buf,contentType){
  const headers={'Content-Type':contentType,'Accept-Ranges':'bytes','Access-Control-Allow-Origin':'*'};
  const range=req.headers.range;
  if(range){
    const m=/bytes=(\d+)-(\d*)/.exec(range);
    if(m){
      const start=Number(m[1]);
      const end=m[2]?Math.min(Number(m[2]),buf.length-1):buf.length-1;
      if(start<buf.length&&end>=start){
        res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${buf.length}`,'Content-Length':end-start+1});
        res.end(buf.subarray(start,end+1));
        return;
      }
    }
  }
  res.writeHead(200,{...headers,'Content-Length':buf.length});
  res.end(buf);
}

function startStaticServer(){
  const server=http.createServer((req,res)=>{
    const reqPath=decodeURIComponent((req.url||'/').split('?')[0]);
    if(reqPath.startsWith('/__test_cat_reels/')){
      if(reqPath.includes('broken')){
        res.writeHead(404,{'Content-Type':'text/plain','Access-Control-Allow-Origin':'*'});
        res.end('Simulated broken stream');
        return;
      }
      sendBufferWithRanges(req,res,TINY_WEBM,'video/webm');
      return;
    }
    let filePath=path.join(repoRoot,reqPath);
    if(reqPath.endsWith('/'))filePath=path.join(filePath,'index.html');
    if(!filePath.startsWith(repoRoot)){res.writeHead(403);res.end();return}
    fs.stat(filePath,(err,stat)=>{
      if(err||!stat.isFile()){res.writeHead(404);res.end('Not found');return}
      const ext=path.extname(filePath).toLowerCase();
      res.writeHead(200,{'Content-Type':MIME[ext]||'application/octet-stream','Content-Length':stat.size});
      fs.createReadStream(filePath).pipe(res);
    });
  });
  return new Promise((resolve,reject)=>{
    server.once('error',reject);
    server.listen(0,'127.0.0.1',()=>resolve(server));
  });
}

function rectsOverlap(a,b){
  if(!a||!b||a.width<=0||a.height<=0||b.width<=0||b.height<=0)return false;
  return a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1;
}

async function assertReelsChromeGeometry(page,label,mode,viewport){
  const g=await page.evaluate(()=>{
    const r=el=>{
      if(!el)return null;
      const st=getComputedStyle(el);
      if(el.hidden||st.display==='none'||st.visibility==='hidden')return null;
      const b=el.getBoundingClientRect();
      return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:b.width,height:b.height};
    };
    const pills=[...document.querySelectorAll('#hcReelCategories .hc-reel-cat-pill')].map(el=>({
      cat:el.dataset.reelCategory,
      text:el.textContent.trim(),
      pressed:el.getAttribute('aria-pressed'),
      rect:r(el)
    }));
    return {
      close:r(document.querySelector('#hcReels .hc-reels-back')),
      catBar:r(document.getElementById('hcReelCategories')),
      pills,
      badge:r(document.getElementById('hcReelNumber')),
      attr:r(document.getElementById('hcReelAttribution')),
      swipeLeft:r(document.getElementById('hcReelSwipeLeft')),
      controls:r(document.getElementById('hcReelNativeControls'))
    };
  });

  assert.ok(g.close,`${label} [${mode}] Close button visible`);
  assert.ok(g.catBar,`${label} [${mode}] Category bar visible`);
  assert.equal(g.pills.length,3,`${label} [${mode}] Strictly 3 category pills`);
  for(const p of g.pills){
    assert.ok(p.rect,`${label} [${mode}] Pill "${p.text}" visible`);
    assert.ok(p.rect.left>=0&&p.rect.right<=viewport.width+1,`${label} [${mode}] Pill "${p.text}" fits inside viewport (${p.rect.left}..${p.rect.right} <= ${viewport.width})`);
    assert.ok(p.rect.height>=30,`${label} [${mode}] Pill "${p.text}" tappable height (${p.rect.height}px)`);
  }
  assert.equal(rectsOverlap(g.close,g.catBar),false,`${label} [${mode}] Category bar must not overlap Close button`);
  if(g.badge){
    assert.equal(rectsOverlap(g.catBar,g.badge),false,`${label} [${mode}] Category bar must not overlap counter badge`);
  }
  if(g.attr){
    assert.equal(rectsOverlap(g.catBar,g.attr),false,`${label} [${mode}] Attribution badge must not overlap category bar`);
    assert.equal(rectsOverlap(g.close,g.attr),false,`${label} [${mode}] Attribution badge must not overlap Close button`);
    if(g.controls){
      assert.equal(rectsOverlap(g.attr,g.controls),false,`${label} [${mode}] Attribution badge must not overlap native controls`);
      assert.ok(g.attr.bottom<=g.controls.top+1,`${label} [${mode}] Attribution badge sits cleanly above native controls`);
    }
  }
  if(g.swipeLeft&&mode==='drive'){
    assert.equal(rectsOverlap(g.catBar,g.swipeLeft),false,`${label} [${mode}] Category bar must not overlap Drive swipe lane`);
  }
}

async function runViewportSuite(browser,origin,label,viewport){
  const isMobile=viewport.width<700;
  const baseDriveItems=JSON.parse(
    fs.readFileSync(path.join(repoRoot,'human-practice-prototype/index.html'),'utf8')
      .match(/const hcReelItems=(\[[\s\S]*?\]);/)[1]
  );
  assert.equal(baseDriveItems.length,122,'Base Drive Reels count must be 122');

  // --- PASS 1: Untouched empty manifest (122 existing Drive Reels) ---
  {
    const context=await browser.newContext({
      viewport,isMobile,hasTouch:isMobile,serviceWorkers:'block',reducedMotion:'reduce'
    });
    await context.addInitScript(()=>{
      try{localStorage.setItem('sb-usowucqnxbzwleoyngty-auth-token',JSON.stringify({
        access_token:'hc-test-session-token',refresh_token:'hc-test-refresh-token',expires_at:2100000000,
        user:{id:'test-friend-v311',email:'friend@heartclear.test',user_metadata:{full_name:'Friend'}}
      }));}catch(_){}
    });
    const page=await context.newPage();
    page.setDefaultTimeout(12000);
    const pageErrors=[];
    page.on('pageerror',err=>pageErrors.push(err.stack||err.message));
    page.on('dialog',d=>d.dismiss());
    await page.route('**/*',route=>{
      const u=route.request().url();
      if(u.startsWith(origin)||u.startsWith('data:')||u.startsWith('blob:'))return route.continue();
      return route.abort();
    });

    try{
      await page.goto(origin+'/human-practice-prototype/',{waitUntil:'domcontentloaded',timeout:20000});
      await page.waitForFunction(()=>!document.documentElement.classList.contains('hc-booting'),undefined,{timeout:12000});
      await page.waitForFunction(()=>window.HCNativeReels?.isReady?.(),undefined,{timeout:10000});

      const initState=await page.evaluate(()=>({
        total:window.hcReelItemsForNative().length,
        status:window.HCNativeReels.getStatus()
      }));
      assert.equal(initState.total,122,label+' All 122 existing Drive Reels loaded');
      assert.equal(initState.status.mapped,0,label+' Default manifest stays empty (0 mapped)');
      assert.equal(initState.status.externalUrl,'',label+' Default externalManifestUrl stays empty');

      // Open Reels -> default All stream plays existing Drive Reels with graceful "Awareness" attribution.
      await page.evaluate(()=>hcOpenReels());
      await page.locator('#hcReels.active').waitFor({timeout:8000});
      await assertReelsChromeGeometry(page,label,'drive',viewport);

      const driveAll=await page.evaluate(()=>({
        activeCat:window.hcReelsCategory.get(),
        queueLen:hcReelShuffleOrder.length,
        frameHidden:document.getElementById('hcReelFrame').hidden,
        frameSrc:document.getElementById('hcReelFrame').getAttribute('src')||'',
        attrHidden:document.getElementById('hcReelAttribution').hidden,
        attrCat:document.getElementById('hcReelAttribution').dataset.reelCategory,
        attrText:document.getElementById('hcReelAttributionLabel').textContent.trim(),
        allPressed:document.querySelector('[data-reel-category="all"]').getAttribute('aria-pressed')
      }));
      assert.equal(driveAll.activeCat,'all');
      assert.equal(driveAll.allPressed,'true');
      assert.equal(driveAll.queueLen,122,label+' All queue holds all 122 Drive Reels');
      assert.equal(driveAll.frameHidden,false,label+' Drive iframe plays normally');
      assert.match(driveAll.frameSrc,/^https:\/\/drive\.google\.com\/file\/d\/[A-Za-z0-9_-]+\/preview\?autoplay=1$/);
      assert.equal(driveAll.attrHidden,false,label+' Attribution badge visible on Drive card');
      assert.equal(driveAll.attrCat,'awareness',label+' Uncategorized Drive reel defaults gracefully to awareness');
      assert.equal(driveAll.attrText,'Awareness',label+' Attribution label defaults gracefully to Awareness');

      // Click "Awareness Reels" -> all remaining unseen Drive Reels default into Awareness Reels cleanly.
      await page.locator('#hcReelCategories button[data-reel-category="awareness"]').click();
      const driveAware=await page.evaluate(()=>({
        activeCat:window.hcReelsCategory.get(),
        pressed:document.querySelector('#hcReelCategories button[data-reel-category="awareness"]').getAttribute('aria-pressed'),
        queueLen:hcReelShuffleOrder.length,
        frameHidden:document.getElementById('hcReelFrame').hidden,
        frameSrc:document.getElementById('hcReelFrame').getAttribute('src')||'',
        attrText:document.getElementById('hcReelAttributionLabel').textContent.trim()
      }));
      assert.equal(driveAware.activeCat,'awareness');
      assert.equal(driveAware.pressed,'true');
      assert.ok(driveAware.queueLen>=121,label+' Awareness Reels gracefully includes legacy Drive Reels ('+driveAware.queueLen+')');
      assert.equal(driveAware.frameHidden,false,label+' Drive Reel still plays in Awareness Reels');
      assert.match(driveAware.frameSrc,/^https:\/\/drive\.google\.com\/file\/d\/[A-Za-z0-9_-]+\/preview\?autoplay=1$/);
      assert.equal(driveAware.attrText,'Awareness');

      // Advance one reel in Drive mode to confirm existing navigation stays intact.
      const prevSrc=driveAware.frameSrc;
      await page.evaluate(()=>hcReelNext());
      const nextSrc=await page.evaluate(()=>document.getElementById('hcReelFrame').getAttribute('src')||'');
      assert.match(nextSrc,/^https:\/\/drive\.google\.com\/file\/d\/[A-Za-z0-9_-]+\/preview\?autoplay=1$/);
      assert.notEqual(nextSrc,prevSrc,label+' Swiping next advances to another Drive Reel');

      // Click "My Talks & Reflections" while manifest is empty -> clean empty-stream UI (no broken iframe).
      await page.locator('#hcReelCategories button[data-reel-category="my-talks"]').click();
      const emptyTalks=await page.evaluate(()=>({
        activeCat:window.hcReelsCategory.get(),
        pressed:document.querySelector('#hcReelCategories button[data-reel-category="my-talks"]').getAttribute('aria-pressed'),
        frameHidden:document.getElementById('hcReelFrame').hidden,
        frameSrc:document.getElementById('hcReelFrame').getAttribute('src'),
        allSeenHidden:document.getElementById('hcReelAllSeen').hidden,
        title:document.getElementById('hcReelEmptyTitle').textContent.trim(),
        replayHidden:document.getElementById('hcReelReplayBtn').hidden,
        showAllHidden:document.getElementById('hcReelShowAllBtn').hidden,
        attrHidden:document.getElementById('hcReelAttribution').hidden
      }));
      assert.equal(emptyTalks.activeCat,'my-talks');
      assert.equal(emptyTalks.pressed,'true');
      assert.equal(emptyTalks.frameHidden,true,label+' Drive iframe hidden on empty my-talks stream');
      assert.equal(emptyTalks.frameSrc,null,label+' Drive iframe unloaded on empty my-talks stream');
      assert.equal(emptyTalks.allSeenHidden,false,label+' Empty-stream state shown');
      assert.equal(emptyTalks.title,'My Talks & Reflections');
      assert.equal(emptyTalks.replayHidden,true,label+' Replay hidden when 0 items in category');
      assert.equal(emptyTalks.showAllHidden,false,label+' Show All Reels button visible');
      assert.equal(emptyTalks.attrHidden,true,label+' Attribution badge hidden on empty screen');

      // Close Reels while on empty my-talks, then reopen -> gracefully resets to All so Drive Reels play.
      await page.locator('#hcReels .hc-reels-back').click();
      await page.locator('#hcReels.active').waitFor({state:'hidden',timeout:8000});
      await page.evaluate(()=>hcOpenReels());
      await page.locator('#hcReels.active').waitFor({timeout:8000});
      const recovered=await page.evaluate(()=>({
        activeCat:window.hcReelsCategory.get(),
        frameHidden:document.getElementById('hcReelFrame').hidden,
        allSeenHidden:document.getElementById('hcReelAllSeen').hidden
      }));
      assert.equal(recovered.activeCat,'all',label+' Reopening Reels recovers cleanly to All');
      assert.equal(recovered.frameHidden,false);
      assert.equal(recovered.allSeenHidden,true);

      // Switch back to empty my-talks and recover via the "Show All Reels" CTA button.
      await page.locator('#hcReelCategories button[data-reel-category="my-talks"]').click();
      await page.locator('#hcReelShowAllBtn').click();
      assert.equal(await page.evaluate(()=>window.hcReelsCategory.get()),'all',label+' Show All Reels button restores All');
      assert.equal(await page.evaluate(()=>document.getElementById('hcReelFrame').hidden),false);

      assert.deepEqual(pageErrors,[],label+' Pass 1 must have 0 uncaught pageerrors');
    }finally{
      await context.close();
    }
  }

  // --- PASS 2: Verified mixed external manifest (my-talks + awareness + uncategorized + Drive fallback) ---
  {
    const context=await browser.newContext({
      viewport,isMobile,hasTouch:isMobile,serviceWorkers:'block',reducedMotion:'reduce'
    });
    await context.addInitScript(()=>{
      try{localStorage.setItem('sb-usowucqnxbzwleoyngty-auth-token',JSON.stringify({
        access_token:'hc-test-session-token',refresh_token:'hc-test-refresh-token',expires_at:2100000000,
        user:{id:'test-friend-v311',email:'friend@heartclear.test',user_metadata:{full_name:'Friend'}}
      }));}catch(_){}
    });
    const page=await context.newPage();
    page.setDefaultTimeout(12000);
    const pageErrors=[];
    page.on('pageerror',err=>pageErrors.push(err.stack||err.message));
    page.on('dialog',d=>d.dismiss());

    const mockManifest={
      schema:2,
      items:[
        // 3 standalone "my-talks"
        {id:'talk-001',url:`${origin}/__test_cat_reels/talk-001.webm`,type:'video/webm',category:'my-talks',new:true,title:'Morning Stillness Talk'},
        {id:'talk-002',url:`${origin}/__test_cat_reels/talk-002.webm`,type:'video/webm',category:'my-talks',title:'Breath & Heart Reflection'},
        {id:'talk-003',url:`${origin}/__test_cat_reels/talk-003.webm`,type:'video/webm',category:'my-talks',title:'Quiet Evening Note'},
        // 2 Drive-backed "my-talks" (one valid native, one broken to confirm Drive fallback keeps "Akmal • Reflection")
        {driveId:baseDriveItems[0].id,url:`${origin}/__test_cat_reels/drive-talk-ok.webm`,type:'video/webm',category:'my-talks',title:'Drive Reflection OK'},
        {driveId:baseDriveItems[1].id,url:`${origin}/__test_cat_reels/broken-drive-talk.webm`,type:'video/webm',category:'my-talks',title:'Drive Reflection Fallback'},
        // 3 standalone "awareness"
        {id:'aware-001',url:`${origin}/__test_cat_reels/aware-001.webm`,type:'video/webm',category:'awareness',new:true,title:'Presence in Sound'},
        {id:'aware-002',url:`${origin}/__test_cat_reels/aware-002.webm`,type:'video/webm',category:'awareness',title:'Notice Before Naming'},
        {id:'aware-003',url:`${origin}/__test_cat_reels/aware-003.webm`,type:'video/webm',category:'awareness',title:'Gentle Return'},
        // 2 standalone items with NO category field (graceful default -> awareness)
        {id:'legacy-001',url:`${origin}/__test_cat_reels/legacy-001.webm`,type:'video/webm',title:'Legacy Uncategorized 1'},
        {id:'legacy-002',url:`${origin}/__test_cat_reels/legacy-002.webm`,type:'video/webm',title:'Legacy Uncategorized 2'}
      ]
    };

    await page.route('**/*',route=>{
      const u=route.request().url();
      if(u.includes('/human-practice-prototype/hc-reels-direct-sources-v1.json')){
        return route.fulfill({
          status:200,
          contentType:'application/json',
          body:JSON.stringify({
            schema:2,
            externalManifestUrl:`${origin}/__test_cat_manifest.json`,
            maxItems:200,
            items:[]
          })
        });
      }
      if(u===`${origin}/__test_cat_manifest.json`){
        return route.fulfill({
          status:200,
          contentType:'application/json',
          headers:{'Access-Control-Allow-Origin':'*'},
          body:JSON.stringify(mockManifest)
        });
      }
      if(u.startsWith(origin)||u.startsWith('data:')||u.startsWith('blob:'))return route.continue();
      return route.abort();
    });

    try{
      await page.goto(origin+'/human-practice-prototype/',{waitUntil:'domcontentloaded',timeout:20000});
      await page.waitForFunction(()=>!document.documentElement.classList.contains('hc-booting'),undefined,{timeout:12000});
      await page.waitForFunction(()=>window.HCNativeReels?.isReady?.(),undefined,{timeout:10000});

      const loaded=await page.evaluate(()=>({
        total:window.hcReelItemsForNative().length,
        mapped:window.HCNativeReels.getStatus().mapped,
        myTalksCount:window.hcReelsCategory.countFor('my-talks'),
        awarenessCount:window.hcReelsCategory.countFor('awareness'),
        videoNodes:document.querySelectorAll('#hcReelsStage video').length
      }));
      assert.equal(loaded.mapped,10,label+' All 10 mixed manifest videos mapped');
      assert.equal(loaded.total,122+8,label+' 122 Drive + 8 standalone = 130 total items');
      assert.equal(loaded.myTalksCount,5,label+' Exactly 5 my-talks items (3 standalone + 2 Drive-backed)');
      assert.equal(loaded.awarenessCount,125,label+' Remaining 125 items (3 explicit + 2 uncategorized + 120 Drive) default to awareness');
      assert.equal(loaded.videoNodes,2,label+' Strictly 2 <video> DOM nodes');

      // Open Reels in "All" -> plays verified native <video> immediately & check geometry in native mode.
      await page.evaluate(()=>hcOpenReels());
      await page.waitForFunction(()=>{
        const v=document.getElementById('hcReelNativeVideo');
        return v&&!v.hidden&&v.readyState>=1&&!v.paused;
      },undefined,{timeout:10000});
      await assertReelsChromeGeometry(page,label,'native',viewport);

      // Click "My Talks & Reflections" pill -> strictly my-talks stream, badge "Akmal • Reflection".
      await page.locator('#hcReelCategories button[data-reel-category="my-talks"]').click();
      await page.waitForFunction(()=>window.hcReelsCategory.get()==='my-talks',undefined,{timeout:6000});

      const myTalksQueue=await page.evaluate(()=>{
        const items=hcReelItemsForNative();
        return {
          len:hcReelShuffleOrder.length,
          allMyTalks:hcReelShuffleOrder.every(i=>window.hcReelsCategory.categoryOf(items[i])==='my-talks'),
          ids:hcReelShuffleOrder.map(i=>items[i].id),
          attrCat:document.getElementById('hcReelAttribution').dataset.reelCategory,
          attrText:document.getElementById('hcReelAttributionLabel').textContent.trim(),
          pressed:document.querySelector('#hcReelCategories button[data-reel-category="my-talks"]').getAttribute('aria-pressed')
        };
      });
      assert.equal(myTalksQueue.pressed,'true');
      assert.ok(myTalksQueue.len>=4&&myTalksQueue.len<=5,label+' My Talks queue has only my-talks items ('+myTalksQueue.len+')');
      assert.equal(myTalksQueue.allMyTalks,true,label+' Every item in My Talks queue has category "my-talks"');
      assert.equal(myTalksQueue.attrCat,'my-talks');
      assert.equal(myTalksQueue.attrText,'Akmal • Reflection',label+' My Talks card displays "Akmal • Reflection"');

      // Explicitly load the broken Drive-backed "my-talks" item -> confirms automatic Drive fallback keeps "Akmal • Reflection"!
      await page.evaluate((brokenDriveId)=>{
        const idx=hcReelItemsForNative().findIndex(x=>x.id===brokenDriveId);
        hcReelShuffleOrder=[idx];
        hcReelShuffleCursor=0;
        hcReelIndex=idx;
        hcReelAutoload=true;
        hcReelRender();
      },baseDriveItems[1].id);
      await page.waitForFunction(()=>{
        const f=document.getElementById('hcReelFrame');
        return f&&!f.hidden&&(f.getAttribute('src')||'').includes('drive.google.com/file/d/');
      },undefined,{timeout:10000});
      const fallbackBadge=await page.evaluate(()=>({
        attrHidden:document.getElementById('hcReelAttribution').hidden,
        attrCat:document.getElementById('hcReelAttribution').dataset.reelCategory,
        attrText:document.getElementById('hcReelAttributionLabel').textContent.trim()
      }));
      assert.equal(fallbackBadge.attrHidden,false,label+' Attribution stays visible on Drive fallback');
      assert.equal(fallbackBadge.attrCat,'my-talks',label+' Drive fallback preserves my-talks category');
      assert.equal(fallbackBadge.attrText,'Akmal • Reflection',label+' Drive fallback preserves "Akmal • Reflection"');

      // Click "Awareness Reels" pill -> strictly awareness + uncategorized default items, 0 my-talks, badge "Awareness".
      await page.locator('#hcReelCategories button[data-reel-category="awareness"]').click();
      await page.waitForFunction(()=>{
        const v=document.getElementById('hcReelNativeVideo');
        return window.hcReelsCategory.get()==='awareness'&&v&&!v.hidden&&v.readyState>=1&&!v.paused;
      },undefined,{timeout:10000});

      const awareQueue=await page.evaluate(()=>{
        const items=hcReelItemsForNative();
        const queued=hcReelShuffleOrder.map(i=>items[i]);
        return {
          len:queued.length,
          hasAnyMyTalks:queued.some(x=>window.hcReelsCategory.categoryOf(x)==='my-talks'),
          includesLegacy001:queued.some(x=>x.id==='legacy-001'),
          includesLegacy002:queued.some(x=>x.id==='legacy-002'),
          firstNativeCount:queued.slice(0,4).filter(x=>!!window.HCNativeReels.sourceFor(x)).length,
          attrCat:document.getElementById('hcReelAttribution').dataset.reelCategory,
          attrText:document.getElementById('hcReelAttributionLabel').textContent.trim(),
          pressed:document.querySelector('#hcReelCategories button[data-reel-category="awareness"]').getAttribute('aria-pressed')
        };
      });
      assert.equal(awareQueue.pressed,'true');
      assert.equal(awareQueue.hasAnyMyTalks,false,label+' Awareness queue must never contain my-talks items');
      assert.equal(awareQueue.includesLegacy001,true,label+' Uncategorized legacy-001 gracefully appears in Awareness Reels');
      assert.equal(awareQueue.includesLegacy002,true,label+' Uncategorized legacy-002 gracefully appears in Awareness Reels');
      assert.equal(awareQueue.firstNativeCount,4,label+' Native awareness items prioritized ahead of legacy Drive items');
      assert.equal(awareQueue.attrCat,'awareness');
      assert.equal(awareQueue.attrText,'Awareness',label+' Awareness card displays "Awareness"');

      // Click "All" pill -> both streams present, and switching between items dynamically swaps attribution badge.
      await page.locator('#hcReelCategories button[data-reel-category="all"]').click();
      await page.waitForFunction(()=>window.hcReelsCategory.get()==='all',undefined,{timeout:6000});

      const swapCheck=await page.evaluate(()=>{
        const items=hcReelItemsForNative();
        const talkIdx=items.findIndex(x=>x.id==='talk-001');
        const awareIdx=items.findIndex(x=>x.id==='aware-001');
        hcReelShuffleOrder=[talkIdx,awareIdx];
        hcReelShuffleCursor=0;
        hcReelIndex=talkIdx;
        hcReelAutoload=true;
        hcReelRender();
        const first={
          cat:document.getElementById('hcReelAttribution').dataset.reelCategory,
          text:document.getElementById('hcReelAttributionLabel').textContent.trim()
        };
        hcReelNext();
        const second={
          cat:document.getElementById('hcReelAttribution').dataset.reelCategory,
          text:document.getElementById('hcReelAttributionLabel').textContent.trim()
        };
        return {first,second};
      });
      assert.equal(swapCheck.first.cat,'my-talks');
      assert.equal(swapCheck.first.text,'Akmal • Reflection',label+' All stream shows "Akmal • Reflection" on my-talks item');
      assert.equal(swapCheck.second.cat,'awareness');
      assert.equal(swapCheck.second.text,'Awareness',label+' All stream dynamically switches to "Awareness" on awareness item');

      assert.deepEqual(pageErrors,[],label+' Pass 2 must have 0 uncaught pageerrors');
      console.log(`PASS [${label} ${viewport.width}x${viewport.height}]: HeartClear Reels categories (122 Drive Reels intact, graceful defaults, My Talks & Reflections vs Awareness Reels filtering, Akmal • Reflection vs Awareness badges, clean geometry, 0 pageerrors)`);
    }finally{
      await context.close();
    }
  }
}

(async()=>{
  let server=null,browser=null;
  try{
    server=await startStaticServer();
    const origin='http://127.0.0.1:'+server.address().port;
    browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
    await runViewportSuite(browser,origin,'mobile',{width:390,height:844});
    await runViewportSuite(browser,origin,'desktop',{width:1280,height:800});
    console.log('PASS: HeartClear Reels categories Playwright Chromium verification complete (mobile 390x844 + desktop 1280x800, 0 pageerrors)');
  }finally{
    clearTimeout(watchdog);
    if(browser)await browser.close().catch(()=>{});
    if(server)await new Promise(resolve=>server.close(resolve));
  }
})().then(()=>process.exit(0)).catch(err=>{
  clearTimeout(watchdog);
  console.error('FAIL:',err.stack||err);
  process.exit(1);
});
