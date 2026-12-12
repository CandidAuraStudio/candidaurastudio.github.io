'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({headless:true});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844}});
    await page.route('**/*',route=>{
      const u=route.request().url();
      if(u.startsWith('http://127.0.0.1:')||u.startsWith('http://localhost:')||u.startsWith('data:')||u.startsWith('blob:'))return route.continue();
      return route.abort();
    });
    await page.addInitScript(()=>{
      try{localStorage.setItem('sb-usowucqnxbzwleoyngty-auth-token',JSON.stringify({
        access_token:'hc-test-session-token',refresh_token:'hc-test-refresh-token',expires_at:2100000000,
        user:{id:'test-friend-v311',email:'friend@heartclear.test',user_metadata:{full_name:'Friend'}}
      }));}catch(_){}
      const NativeDate=Date;
      const fixedTime=NativeDate.UTC(2026,11,11,12,0,0);
      class FixedDate extends NativeDate{
        constructor(...args){super(...(args.length?args:[fixedTime]))}
        static now(){return fixedTime}
      }
      window.Date=FixedDate;
    });
    await page.goto('http://127.0.0.1:8765/human-practice-prototype/',{waitUntil:'domcontentloaded'});
    const card=page.locator('#hcHomeCalendarMonth');
    await card.waitFor({timeout:15000});
    let text=await card.innerText();
    assert.match(text,/December/);
    assert.match(text,/Friday, 11 December 2026/);
    assert.match(text,/கார்த்திகை/);
    assert.match(text,/Karthigai/);
    assert.match(text,/Day 25/);
    assert.match(text,/மார்கழி/);
    assert.match(text,/Margazhi/);
    assert.match(text,/Begins 16 December/);
    assert.equal(await page.locator('.brand-mark img').getAttribute('src'),'./icon.svg?v=297');
    assert.match(await page.locator('#settings .app-version').textContent(),/v310/);
    const position=await page.evaluate(()=>{
      const greeting=document.querySelector('.hc-home-greeting-row');
      return greeting?.nextElementSibling?.id||null;
    });
    assert.equal(position,'hcHomeCalendarMonth','Calendar should sit directly below the greeting.');
    let size=await card.boundingBox();
    assert.ok(size&&size.width<=390,'Calendar must fit a 390px mobile viewport.');
    await page.setViewportSize({width:320,height:760});
    size=await card.boundingBox();
    const overflow=await card.evaluate(el=>el.scrollWidth>el.clientWidth+1);
    assert.ok(size&&size.width<=320&&!overflow,'Calendar must not overflow a 320px viewport.');

    await page.evaluate(()=>{
      const NativeDate=window.Date;
      const fixedTime=NativeDate.UTC(2026,11,16,12,0,0);
      class FixedDate extends NativeDate{
        constructor(...args){super(...(args.length?args:[fixedTime]))}
        static now(){return fixedTime}
      }
      window.Date=FixedDate;
      window.hcRefreshTamilCalendar();
    });
    text=await card.innerText();
    assert.match(text,/மார்கழி/);
    assert.match(text,/Margazhi/);
    assert.match(text,/Day 1/);
    assert.match(text,/தை/);
    assert.match(text,/Thai/);
    assert.match(text,/Begins 15 January/);
    console.log('HeartClear Tamil calendar desktop/home version v310: passed (Dec 11 → Dec 16, mobile layout).');
  }finally{
    await browser.close();
  }
})().catch(error=>{
  console.error(error);
  process.exitCode=1;
});
