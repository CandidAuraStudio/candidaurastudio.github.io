/* HeartClear Kitchen Akmal recipe regression contract · v300 */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('index.html');
const sw = read('sw.js');
const source = read('hc-kitchen-akmal-guides-v300.js');

const scriptTag = '<script src="./hc-kitchen-akmal-guides-v300.js?v=300"></script>';
const languageTag = '<script src="./hc-kitchen-language-v234.js?v=299"></script>';
assert.ok(html.includes(scriptTag), 'Detailed recipe module must be loaded by HeartClear');
assert.ok(html.indexOf(scriptTag) > html.indexOf(languageTag),
  'Akmal guides must load after the Kitchen search module');
assert.ok(sw.includes("'./hc-kitchen-akmal-guides-v300.js?v=300'"),
  'Offline app-shell precache must include the v300 guide module');

const registration = html.match(/navigator\.serviceWorker\.register\('\.\/sw\.js\?v=(\d+)'\)/);
const cache = sw.match(/const APP_CACHE='heartclear-v(\d+)'/);
const settings = html.match(/HeartClear · HC v(\d+)/);
assert.ok(registration && cache && settings, 'App-shell version markers must exist');
assert.equal(registration[1], '300');
assert.equal(cache[1], '300');
assert.equal(settings[1], '300');

const appWindow = {
  HCKitchenWorldRecipes: {
    catalog: () => [{en:'Existing world recipe', ta:'முன்னைய உலகச் செய்முறை', source:'world'}],
    detail: name => name === 'Existing world recipe' ? {text:'original world recipe remains'} : null
  },
  HCKitchenUniversal: {
    catalog: () => [{en:'Existing universal recipe', ta:'முன்னைய பொதுச் செய்முறை', source:'universal'}],
    detail: name => name === 'Existing universal recipe' ? {text:'original universal recipe remains'} : null
  },
  HCKitchenSearchGuide: {
    personal: [{en:'Pepper chicken', ta:'மிளகுக் கோழி', source:'personal'}],
    detail: () => ({en:'Pepper chicken', ta:'மிளகுக் கோழி', text:'Earlier no-milk version: half a chicken, onion, tomato, ginger, garlic, curry leaves, chilli, turmeric, cumin and 1½ teaspoons pepper. Fry aromatics with chicken, add water and cook through; finish with pepper.'})
  }
};
vm.runInNewContext(source, {window:appWindow});

const world = appWindow.HCKitchenWorldRecipes;
const expected = [
  'Chicken Shawarma','Chicken Pizza','Pepper Chicken','Paruppu Vadai',
  'Baby Octopus Curry','Tamil Masala Fish Fry','Basmati Rice','Red Lentil Soup',
  'Coconut Sambol','Honey Yoghurt Banana Bowl','Milk Powder Gulab Jamun',
  'Akkaraipattu-style Payaru Bonda (Home Adaptation)'
];
const worldCatalog = world.catalog();
for (const name of expected) assert.ok(worldCatalog.some(item => item.en === name), 'Missing world-search recipe: '+name);
assert.ok(worldCatalog.some(item => item.en === 'Existing world recipe'), 'Existing world catalogue entries must remain available');
const universalCatalog = appWindow.HCKitchenUniversal.catalog();
assert.ok(universalCatalog.some(item => item.en === 'Existing universal recipe'), 'Existing universal catalogue must remain separate and preserved');

const sections = ['INGREDIENTS /','METHOD /','COOKING CHECK /','SIMPLE SWAPS /','FOOD SAFETY /'];
for (const name of expected) {
  const detail = world.detail(name);
  assert.ok(detail && detail.text.length > 900, 'Expected detailed content for '+name);
  assert.match(detail.text, /(serves 2|2 people|2 பேருக்கு)/i, 'Two-person yield missing: '+name);
  assert.match(detail.text, /[\u0B80-\u0BFF]/, 'Tamil translation missing: '+name);
  assert.match(detail.text, /1 standard cup = 240 ml/, 'Household measure key missing: '+name);
  for (const heading of sections) assert.ok(detail.text.includes(heading), 'Missing '+heading+' in '+name);
}
const gulab = world.detail('Milk Powder Gulab Jamun');
assert.match(gulab.text, /20 mini pieces/);
assert.match(gulab.text, /Divide into exactly 20 equal mini portions/);
assert.match(gulab.text, /சரியாக 20 சமமான சிறிய பங்குகளாகப் பிரிக்கவும்/);

assert.equal(appWindow.HCKitchenAkmalGuidesV300.archiveCount,39,'All 39 source recipes must be imported');
const ownerArchiveNames=["Red / Parboiled Rice","Dosa","Boiled Eggs","Egg Curry","Fish Curry","Tamarind Fish Curry","Chicken Curry","Prawn Curry","Dhal Curry","Pittu","String Hoppers (Idiyappam)","Chapati","Wheat Roti","Finger Millet Roti","Egg Appam","Cooked Green Gram","Cooked Cowpeas","Cooked Chickpeas","Green Gram Porridge","Vegetable Egg Kothu","Home-style Chicken Biryani","Vegetable Soup","Okra Stir-fry","Leafy Greens Mallum","Green Beans Curry","Brinjal Curry","Pumpkin Curry","Cabbage Poriyal","Snake Gourd Curry","Bitter Gourd Curry","Cucumber Salad","Plain Unsweetened Yoghurt","Coconut Milk Rice","Rice and Green Gram Porridge","Chickpea Sundal","Green Gram Sundal","Cowpea Sundal","Spinach and Coconut Roti","Savoury Green Gram Kozhukattai"];
for (const name of ownerArchiveNames) {
  const entry = world.detail(name);
  assert.ok(entry && entry.text.length > 700, 'Missing owner archive recipe: '+name);
  assert.match(entry.text, /serves 2|2 people|2 பேருக்கு/i, 'Two-person portion missing: '+name);
  assert.match(entry.text, /[஀-௿]/, 'Tamil original missing: '+name);
  assert.ok(world.catalog().some(item=>String(item.en||'').toLowerCase()===name.toLowerCase()),'Recipe missing from the existing Kitchen search registry: '+name);
}

assert.ok(world.catalog().some(item=>item.en==='Chickpea Sundal'),'Owner archive snack recipes must enter the existing searchable world catalogue');
assert.ok(world.catalog().some(item=>item.en==='Savoury Green Gram Kozhukattai'),'Saturday-style household snack must be searchable');
assert.ok(world.detail('Chickpea Sundal').text.includes('1 standard cup = 240 ml'));
assert.ok(world.detail('Red / Parboiled Rice'),'Existing rice archive recipe must resolve');
assert.ok(world.detail('Prawn Curry'),'Existing seafood archive recipe must resolve');
assert.ok(world.detail('Savoury Green Gram Kozhukattai').text.includes('12–15 minutes'));
const coconut = world.detail('Coconut Sambol');
assert.match(coconut.text, /Do not add water or coconut milk/i);
assert.match(coconut.text, /நீர் சேர்க்க வேண்டாம்/);
const octopus = world.detail('Baby Octopus Curry');
assert.match(octopus.text, /5–10 minute intervals/);
const fish = world.detail('Tamil Masala Fish Fry');
assert.match(fish.text, /63°C/);
const payaru = world.detail('Akkaraipattu-style Payaru Bonda (Home Adaptation)');
assert.match(payaru.text, /not presented as the one definitive local recipe/i);

const pepper = appWindow.HCKitchenSearchGuide.detail('Pepper chicken', 'மிளகுக் கோழி');
assert.equal(pepper.en, 'Pepper Chicken');
assert.match(pepper.text, /74°C/);
assert.match(pepper.text, /half a chicken/);
assert.match(pepper.text, /1½ teaspoons pepper/);
assert.match(pepper.text, /practical estimates, not a verbatim record/i);
const pancakes = appWindow.HCKitchenUniversal.detail('Pancakes');
assert.match(pancakes.text, /serves 2 people/i);
assert.match(pancakes.text, /slow, thick ribbon/i);
assert.match(pancakes.text, /golden and cooked through/i);

assert.equal(world.detail('Existing world recipe').text, 'original world recipe remains');
assert.equal(appWindow.HCKitchenUniversal.detail('Existing universal recipe').text, 'original universal recipe remains');
assert.equal(appWindow.HCKitchenAkmalGuidesV300.detail('Not in the guide'), null);
console.log('PASS HeartClear Kitchen v300 Akmal guides plus 39 owner-archive recipes, Tamil-English content, catalogue preservation and offline version alignment');
