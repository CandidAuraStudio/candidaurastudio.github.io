/* HeartClear v310 Playwright browser verification on mobile (390x844) & desktop (1280x800).
 * Strict 60s timeout, local static server, zero external network calls.
 * Verifies:
 *  1. Non-intrusive "Update Available — Tap to Refresh" banner stays hidden on clean load,
 *     shows on waiting worker, dismisses cleanly, and posts SKIP_WAITING + reloads on tap.
 *  2. Interactive breathwork pacing ring (#hcBreathRingProgress), preset + custom cadences
 *     (Box 4-4-4-4, 4-7-8 Relax, Coherent 5.5-5.5, Custom persistence), and optional Web Audio
 *     API harmonic phase-transition chimes (active when enabled, silent when unchecked).
 *  3. Local-first Daily Reflection & Streak card (#hcDailyReflectionCard): 1-tap mood check-in,
 *     note persistence across reload, consecutive-day streak calculation, XSS-safe rendering,
 *     invalid JSON rejection, and JSON export/import backup round-trip via file input.
 * Run: node human-practice-prototype/tests/hc-v310-pwa-breath-reflection-browser.cjs
 */
'use strict';
const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');

const TIMEOUT_MS=60000;
const watchdog=setTimeout(()=>{
  console.error('FAIL: HC v310 Playwright browser suite exceeded strict 60s timeout');
  process.exit(1);
},TIMEOUT_MS);
watchdog.unref?.();

const repoRoot=path.resolve(__dirname,'../..');
const MIME={
  '.html':'text/html; charset=utf-8',
  '.js':'application/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8',
  '.svg':'image/svg+xml',
  '.png':'image/png',
  '.jpg':'image/jpeg',
  '.jpeg':'image/jpeg',
  '.webmanifest':'application/manifest+json',
  '.json':'application/json; charset=utf-8'
};

function startStaticServer(){
  const server=http.createServer((req,res)=>{
    const reqPath=decodeURIComponent((req.url||'/').split('?')[0]);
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

function localDateKeyOffset(deltaDays){
  const dt=new Date();
  dt.setDate(dt.getDate()+deltaDays);
  const y=dt.getFullYear();
  const m=String(dt.getMonth()+1).padStart(2,'0');
  const d=String(dt.getDate()).padStart(2,'0');
  return `${y}-${m}-${d}`;
}

async function runViewportSuite(browser,origin,label,viewport){
  const isMobile=viewport.width<700;
  const context=await browser.newContext({
    viewport,
    isMobile,
    hasTouch:isMobile,
    serviceWorkers:'block'
  });

  // Seed authenticated invite-only friend session + spy on Web Audio API oscillator synthesis.
  await context.addInitScript(()=>{
    try{localStorage.setItem('sb-usowucqnxbzwleoyngty-auth-token',JSON.stringify({
      access_token:'hc-test-session-token',
      refresh_token:'hc-test-refresh-token',
      expires_at:2100000000,
      user:{id:'test-friend-v311',email:'friend@heartclear.test',user_metadata:{full_name:'Friend'}}
    }));}catch(_){}
    window.__hcOscLog=[];
    class MockAudioContext{
      constructor(){this.state='running';this.currentTime=0;this.destination={}}
      resume(){this.state='running';return Promise.resolve()}
      createOscillator(){
        const entry={type:'sine',freq:0,started:false};
        return {
          get type(){return entry.type},
          set type(v){entry.type=v},
          frequency:{setValueAtTime(f){entry.freq=f}},
          connect(){},
          start(){entry.started=true;window.__hcOscLog.push({type:entry.type,freq:entry.freq})},
          stop(){}
        };
      }
      createGain(){
        return {
          gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},
          connect(){}
        };
      }
    }
    window.AudioContext=MockAudioContext;
    window.webkitAudioContext=MockAudioContext;
  });

  const page=await context.newPage();
  const pageErrors=[];
  page.on('pageerror',err=>pageErrors.push(String(err)));
  await page.route('**/*',route=>{
    const u=route.request().url();
    if(u.startsWith(origin)||u.startsWith('data:')||u.startsWith('blob:'))return route.continue();
    return route.abort();
  });

  const appUrl=`${origin}/human-practice-prototype/index.html`;
  await page.goto(appUrl,{waitUntil:'domcontentloaded'});
  await page.waitForSelector('#hcDailyReflectionCard',{state:'attached'});

  // --- 1. Version stamp & SW Update Banner ("Update Available — Tap to Refresh" + SKIP_WAITING reload) ---
  const versionText=await page.locator('.app-version').first().textContent();
  assert(versionText && versionText.includes('HC v310'),`${label}: expected HC v310 version stamp, got ${versionText}`);

  const initialSwState=await page.evaluate(()=>window.hcSwUpdate.getState());
  assert.equal(initialSwState.shown,false,`${label}: update banner must stay hidden on initial clean load`);

  // Trigger banner with a mock waiting worker, verify copy & dismiss.
  await page.evaluate(()=>{
    window.hcSwUpdate.show({
      postMessage(msg){sessionStorage.setItem('hcV310SwPosted',JSON.stringify(msg))}
    });
  });
  await page.waitForSelector('#updateBanner.show',{state:'visible'});
  const bannerText=await page.locator('#updateBanner').textContent();
  assert(bannerText.includes('Update Available — Tap to Refresh'),`${label}: banner text mismatch: ${bannerText}`);
  await page.click('#hcUpdateDismissBtn');
  assert.equal(await page.evaluate(()=>window.hcSwUpdate.getState().shown),false,`${label}: dismiss button must hide update banner`);

  // Re-show and tap "Tap to Refresh" -> verify SKIP_WAITING is posted and page reloads cleanly.
  await page.evaluate(()=>{
    sessionStorage.removeItem('hcV310SwPosted');
    window.hcSwUpdate.show({
      postMessage(msg){sessionStorage.setItem('hcV310SwPosted',JSON.stringify(msg))}
    });
  });
  await page.waitForSelector('#updateBanner.show',{state:'visible'});
  await Promise.all([
    page.waitForNavigation({waitUntil:'domcontentloaded'}),
    page.click('#hcUpdateRefreshBtn')
  ]);
  const postedMsg=await page.evaluate(()=>sessionStorage.getItem('hcV310SwPosted'));
  assert.equal(postedMsg,'{"type":"SKIP_WAITING"}',`${label}: tapping refresh must post SKIP_WAITING to waiting worker`);
  assert.equal(await page.evaluate(()=>window.hcSwUpdate.getState().shown),false,`${label}: banner must be hidden after reload`);

  // --- 2. Breathwork Pacing Ring, Presets + Custom Cadence, and Web Audio Harmonic Chimes ---
  await page.evaluate(()=>show('practices'));
  await page.waitForSelector('#hcOpenBreathPacerBtn',{state:'visible'});
  await page.click('#hcOpenBreathPacerBtn');
  await page.waitForSelector('#quietTimer.active',{state:'visible'});
  await page.waitForSelector('#hcBreathRingProgress',{state:'visible'});

  // Verify presets: Box 4-4-4-4 -> 4-7-8 Relax -> Coherent 5.5-5.5 -> Custom.
  assert.equal(await page.getAttribute('#hcBreathPresets button[data-cadence="4,4,4,4"]','aria-pressed'),'true',`${label}: Box 4-4-4-4 should default active`);

  await page.click('#hcBreathPresets button[data-cadence="4,7,8,0"]');
  const relaxCadence=await page.evaluate(()=>window.hcBreathPacer.getCadence());
  assert.equal(relaxCadence.inhale,4);
  assert.equal(relaxCadence.holdIn,7);
  assert.equal(relaxCadence.exhale,8);
  assert.equal(relaxCadence.holdOut,0);
  assert.equal(relaxCadence.phases.length,3,`${label}: 4-7-8 Relax should have 3 non-zero phases`);

  await page.click('#hcBreathPresets button[data-cadence="5.5,0,5.5,0"]');
  const coherentCadence=await page.evaluate(()=>window.hcBreathPacer.getCadence());
  assert.equal(coherentCadence.inhale,5.5);
  assert.equal(coherentCadence.exhale,5.5);
  assert.equal(coherentCadence.phases.length,2,`${label}: Coherent 5.5-5.5 should have 2 non-zero phases`);

  // Switch to Custom and configure fast 1-1-1-1 cadence so we can observe all transitions & ring animation.
  await page.click('#hcBreathPresets button[data-cadence="custom"]');
  await page.waitForSelector('#hcTimerCustomRow',{state:'visible'});
  await page.fill('#hcCustomInhale','1');
  await page.fill('#hcCustomHoldIn','1');
  await page.fill('#hcCustomExhale','1');
  await page.fill('#hcCustomHoldOut','1');
  await page.dispatchEvent('#hcCustomHoldOut','change');

  // Verify custom cadence persists across reload.
  await page.reload({waitUntil:'domcontentloaded'});
  await page.evaluate(()=>hcOpenBreathPacer());
  await page.waitForSelector('#hcTimerCustomRow',{state:'visible'});
  const persistedCadence=await page.evaluate(()=>window.hcBreathPacer.getCadence());
  assert.equal(persistedCadence.preset,'custom',`${label}: custom cadence preset must persist across reload`);
  assert.equal(persistedCadence.tag,'1-1-1-1',`${label}: custom cadence seconds must persist across reload`);

  // Start breathwork timer with phase chimes enabled and observe ring offset, phase transitions, and harmonic cues.
  await page.evaluate(()=>{
    window.__hcOscLog.length=0;
    document.getElementById('hcTimerBell').checked=false;
    document.getElementById('hcTimerPhaseChime').checked=true;
    hcBreathChimePrefChanged();
  });
  await page.click('#hcTimerStart');

  const observedPhases=new Set();
  const observedOffsets=new Set();
  const pollStart=Date.now();
  while(Date.now()-pollStart<3600){
    const snap=await page.evaluate(()=>({
      phase:document.getElementById('hcTimerDisc')?.dataset.phase||'',
      offset:document.getElementById('hcBreathRingProgress')?.style.strokeDashoffset||''
    }));
    if(snap.phase)observedPhases.add(snap.phase);
    if(snap.offset)observedOffsets.add(snap.offset);
    if(observedPhases.has('inhale')&&observedPhases.has('holdIn')&&observedPhases.has('exhale')&&observedOffsets.size>=4)break;
    await page.waitForTimeout(120);
  }
  assert(observedPhases.has('inhale'),`${label}: pacing disc must enter inhale phase`);
  assert(observedPhases.has('holdIn'),`${label}: pacing disc must transition to holdIn phase`);
  assert(observedPhases.has('exhale'),`${label}: pacing disc must transition to exhale phase`);
  assert(observedOffsets.size>=3,`${label}: SVG pacing ring strokeDashoffset must animate smoothly`);

  const chimeFreqs=await page.evaluate(()=>window.__hcOscLog.map(x=>x.freq));
  assert(chimeFreqs.includes(396)&&chimeFreqs.includes(594),`${label}: expected inhale harmonic pair (396/594Hz), got ${JSON.stringify(chimeFreqs)}`);
  assert(chimeFreqs.includes(440)&&chimeFreqs.includes(660),`${label}: expected holdIn harmonic pair (440/660Hz), got ${JSON.stringify(chimeFreqs)}`);
  assert(chimeFreqs.includes(330)&&chimeFreqs.includes(495),`${label}: expected exhale harmonic pair (330/495Hz), got ${JSON.stringify(chimeFreqs)}`);

  // Stop timer and verify silent mode when phase chime is unchecked.
  await page.click('#quietTimer .hc-quiet-actions button.secondary');
  assert.equal(await page.getAttribute('#hcTimerDisc','data-phase'),'idle',`${label}: stopping timer must reset disc to idle`);
  await page.uncheck('#hcTimerPhaseChime');
  await page.evaluate(()=>{
    window.__hcOscLog.length=0;
    window.hcBreathPacer.phaseChime('exhale');
  });
  const mutedChimes=await page.evaluate(()=>window.__hcOscLog.length);
  assert.equal(mutedChimes,0,`${label}: unchecked harmonic chime toggle must stay completely silent`);

  // --- 3. Daily Reflection & Streak + Persistence + XSS Safety + JSON Export/Import ---
  await page.evaluate(()=>show('practices'));
  await page.waitForSelector('#hcDailyReflectionCard',{state:'visible'});
  assert.equal((await page.locator('#hcReflectionStreak').textContent()).trim(),'0 day streak');

  await page.click('#hcReflectionMoods button[data-mood="grounded"]');
  await page.fill('#hcReflectionNote','Steady breath after Box 4-4-4-4.');
  await page.click('#hcReflectionSaveBtn');

  assert.equal((await page.locator('#hcReflectionStreak').textContent()).trim(),'1 day streak',`${label}: saving today must set 1 day streak`);
  assert.equal(await page.getAttribute('#hcReflectionMoods button[data-mood="grounded"]','aria-pressed'),'true');

  // Verify persistence across reload.
  await page.reload({waitUntil:'domcontentloaded'});
  await page.evaluate(()=>show('practices'));
  await page.waitForSelector('#hcDailyReflectionCard',{state:'visible'});
  assert.equal((await page.locator('#hcReflectionStreak').textContent()).trim(),'1 day streak',`${label}: streak must persist after reload`);
  assert.equal(await page.inputValue('#hcReflectionNote'),'Steady breath after Box 4-4-4-4.',`${label}: reflection note must persist after reload`);

  // Verify invalid JSON is rejected safely without losing saved entry.
  const badRes=await page.evaluate(()=>window.hcDailyReflection.importJson('{not-valid-json'));
  assert.equal(badRes.ok,false,`${label}: malformed JSON import must return ok:false`);
  assert.equal((await page.locator('#hcReflectionStreak').textContent()).trim(),'1 day streak');

  // Import two consecutive prior days (including an HTML/XSS-like string to confirm textContent escaping).
  const y1=localDateKeyOffset(-1);
  const y2=localDateKeyOffset(-2);
  const seedPayload=JSON.stringify({
    schema:1,
    app:'HeartClear',
    entries:{
      [y1]:{date:y1,mood:'calm',note:'<img src=x onerror="window.__hcXss=1">Quiet evening',updatedAt:Date.now()-86400000},
      [y2]:{date:y2,mood:'grateful',note:'Morning stillness',updatedAt:Date.now()-172800000}
    }
  });
  const importRes=await page.evaluate(txt=>window.hcDailyReflection.importJson(txt),seedPayload);
  assert.equal(importRes.ok,true);
  assert.equal(importRes.imported,2);
  assert.equal((await page.locator('#hcReflectionStreak').textContent()).trim(),'3 day streak',`${label}: 3 consecutive days must compute 3 day streak`);

  // Expand recent reflections and verify safe rendering.
  await page.click('#hcReflectionHistoryDetails summary');
  const recentCount=await page.locator('#hcReflectionRecentList li').count();
  assert.equal(recentCount,3,`${label}: expected 3 items in recent local reflections list`);
  const xssTriggered=await page.evaluate(()=>Boolean(window.__hcXss));
  assert.equal(xssTriggered,false,`${label}: reflection list must escape HTML via textContent`);

  // Export JSON backup, wipe localStorage, reload, then restore via the real <input type="file"> element.
  const exportedJson=await page.evaluate(()=>window.hcDailyReflection.exportJson());
  const parsedExport=JSON.parse(exportedJson);
  assert.equal(parsedExport.schema,1);
  assert.equal(Object.keys(parsedExport.entries).length,3);

  await page.evaluate(()=>localStorage.removeItem('heartclearDailyReflectionV1'));
  await page.reload({waitUntil:'domcontentloaded'});
  await page.evaluate(()=>show('practices'));
  await page.waitForSelector('#hcDailyReflectionCard',{state:'visible'});
  assert.equal((await page.locator('#hcReflectionStreak').textContent()).trim(),'0 day streak');

  await page.setInputFiles('#hcReflectionImportFile',{
    name:'heartclear-reflections-backup.json',
    mimeType:'application/json',
    buffer:Buffer.from(exportedJson,'utf8')
  });
  await page.waitForFunction(()=>document.getElementById('hcReflectionStreak')?.textContent?.trim()==='3 day streak');
  assert.equal(await page.inputValue('#hcReflectionNote'),'Steady breath after Box 4-4-4-4.',`${label}: file import must restore today's note`);

  assert.deepEqual(pageErrors,[],`${label}: expected zero uncaught pageerror exceptions, got: ${pageErrors.join(' | ')}`);
  await context.close();
  console.log(`PASS [${label}]: SW update banner (SKIP_WAITING + reload), breathwork ring/cadences/chimes, Daily Reflection streak & JSON backup`);
}

(async()=>{
  const server=await startStaticServer();
  const browser=await chromium.launch({headless:true});
  try{
    const origin=`http://127.0.0.1:${server.address().port}`;
    await runViewportSuite(browser,origin,'mobile-390x844',{width:390,height:844});
    await runViewportSuite(browser,origin,'desktop-1280x800',{width:1280,height:800});
  }finally{
    await browser.close();
    await new Promise(resolve=>server.close(resolve));
    clearTimeout(watchdog);
  }
})().catch(err=>{
  console.error('FAIL:',err);
  process.exit(1);
});
