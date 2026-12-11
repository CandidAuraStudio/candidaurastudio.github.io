/* HeartClear Kitchen Akmal recipe contract: node tests/hc-kitchen-akmal-guides-v298.cjs */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const html=read('index.html');
const sw=read('sw.js');
const source=read('hc-kitchen-akmal-guides-v298.js');

const scriptTag='<script src="./hc-kitchen-akmal-guides-v298.js?v=298"></script>';
assert.ok(html.includes(scriptTag),'Detailed recipe module must be loaded by HeartClear');
assert.ok(html.indexOf(scriptTag)>html.indexOf('hc-kitchen-worldwide-v207.js'),
  'Recipe override must load after the existing Kitchen catalog and search engine');
assert.ok(sw.includes("'./hc-kitchen-akmal-guides-v298.js?v=298'"),
  'Offline app-shell precache must include the new recipe module');

const registration=html.match(/navigator\.serviceWorker\.register\('\.\/sw\.js\?v=(\d+)'\)/);
const cache=sw.match(/const APP_CACHE='heartclear-v(\d+)'/);
const settings=html.match(/HeartClear · HC v(\d+)/);
assert.ok(registration&&cache&&settings,'App-shell version markers must exist');
assert.equal(registration[1],cache[1],'Service-worker registration and app-shell cache must match');
assert.equal(settings[1],cache[1],'Settings version must match the app-shell cache');

const appWindow={
  HCKitchenWorldRecipes:{
    catalog:()=>[{en:'Existing protected recipe',ta:'முன்னைய செய்முறை',source:'world'}],
    detail:name=>name==='Existing protected recipe'?{text:'original recipe remains'}:null
  },
  HCKitchenUniversal:{
    catalog:()=>[{en:'Existing universal recipe',ta:'முன்னைய பொதுச் செய்முறை',source:'universal'}],
    detail:name=>name==='Existing universal recipe'?{text:'original universal recipe remains'}:null
  },
  HCKitchenSearchGuide:{
    personal:[{en:'Pepper chicken',ta:'மிளகுக் கோழி',source:'personal'}],
    detail:()=>({en:'Pepper chicken',ta:'மிளகுக் கோழி',text:'Earlier no-milk version: half a chicken, onion, tomato, ginger, garlic, curry leaves, chilli, turmeric, cumin and 1½ teaspoons pepper. Fry aromatics with chicken, add water and cook through; finish with pepper.'})
  }
};
vm.runInNewContext(source,{window:appWindow});

const world=appWindow.HCKitchenWorldRecipes;
const catalog=world.catalog();
for(const name of ['Chicken Shawarma','Chicken Pizza','Pepper Chicken','Paruppu Vadai','Existing protected recipe']){
  assert.ok(catalog.some(item=>item.en===name),'Missing catalog item: '+name);
}
assert.ok(appWindow.HCKitchenUniversal.catalog().some(item=>item.en==='Existing universal recipe'),
  'Existing universal catalog must remain present');

const sections=['INGREDIENTS /','METHOD /','COOKING CHECK /','SIMPLE SWAPS /','FOOD SAFETY /'];
for(const name of ['Chicken Shawarma','Chicken Pizza','Pepper Chicken','Paruppu Vadai']){
  const detail=world.detail(name);
  assert.ok(detail&&detail.text.length>1500,'Expected a complete detailed recipe for '+name);
  assert.match(detail.text,/(serves 2|2 people|2 பேருக்கு)/i,'Recipe must be portioned for two: '+name);
  assert.match(detail.text,/[\u0B80-\u0BFF]/,'Tamil translation missing: '+name);
  assert.match(detail.text,/1 standard cup = 240 ml/,'Measurement key missing: '+name);
  for(const heading of sections)assert.ok(detail.text.includes(heading),'Missing '+heading+' in '+name);
}

const pepper=appWindow.HCKitchenSearchGuide.detail('Pepper chicken','மிளகுக் கோழி');
assert.equal(pepper.en,'Pepper Chicken');
assert.match(pepper.text,/74°C/,'Pepper chicken search must use the detailed cooking guide');
assert.match(pepper.text,/half a chicken/,'The earlier personal pepper chicken method must remain visible');
assert.match(pepper.text,/1½ teaspoons pepper/,'The earlier pepper quantity must remain visible');
assert.match(pepper.text,/practical estimates, not a verbatim record/i,'Adapted two-person quantities must be labelled honestly');

const pancakes=appWindow.HCKitchenUniversal.detail('Pancakes');
assert.match(pancakes.text,/serves 2 people/i);
assert.match(pancakes.text,/slow, thick ribbon/i);
assert.match(pancakes.text,/golden and cooked through/i);

assert.equal(world.detail('Existing protected recipe').text,'original recipe remains');
assert.equal(appWindow.HCKitchenUniversal.detail('Existing universal recipe').text,
  'original universal recipe remains');
assert.equal(appWindow.HCKitchenAkmalGuidesV298.detail('Not in the guide'),null,
  'Unknown recipe lookups should return null rather than throw');
console.log('PASS HeartClear Kitchen detailed two-person recipes, search overrides, version alignment and preservation');
