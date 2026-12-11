const {chromium}=require(require.resolve('playwright',{paths:[process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||process.cwd()]}));
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:360,height:800}});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.stack||error.message));
  await page.route('**/*',route=>{
   const url=route.request().url();
   return url.startsWith('http://127.0.0.1:8765/')?route.continue():route.abort();
  });
  await page.goto('http://127.0.0.1:8765/human-practice-prototype/',{waitUntil:'domcontentloaded'});
  const trigger=page.locator('#hcExploreOpen');
  await trigger.waitFor({state:'visible',timeout:15000});
  await trigger.click();
  const dialog=page.locator('#hcExploreDialog');
  await page.waitForFunction(()=>document.querySelector('#hcExploreDialog')?.open===true);
  const text=await dialog.innerText();
  assert.match(text,/A little discovery\./);
  assert.doesNotMatch(text,/Guess my thought|source-linked public figures|A match needs supporting clues/i);
  assert.equal(await dialog.locator('[data-mode="game"]').count(),0);
  assert.equal(await page.evaluate(()=>typeof window.HCMindCatalog),'undefined','Mind Game catalogue must not load in the visitor app');
  assert.deepEqual(errors,[]);
  await page.screenshot({path:path.join(__dirname,'hc-explore-no-game-mobile.png')});
  console.log('PASS: visitor Explore has no Guess my thought entry; archived engine files are not exposed in the menu.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
