/* HeartClear v189: dedicated three-level Heritage Reader, not nested Home dropdowns.
   Source-linked chapters are inherited unchanged from the prior heritage catalog.
   Browser back + on-screen back preserve topic / article progression. */
(function(){
'use strict';
const catalog=window.HCHeritageCatalogV189,home=document.getElementById('home');
if(!catalog||!home||document.getElementById('hcHeritageReader'))return;
const data=catalog.data,verses=catalog.verses,oldSources=catalog.sources;
const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ORIGIN='hcHeritageReadingProgressV189';
let lang='ta',origin='home',originY=0,route={level:'index',topic:null,item:null},sessionNumber=0;
try{const x=JSON.parse(localStorage.getItem(ORIGIN)||'null');if(x?.language==='en')lang='en'}catch(_){}
const tr=(en,ta)=>lang==='ta'?ta:en;
const topics=[
 ['quran','Qur’an · Islam','குர்ஆன் · இஸ்லாம்'],
 ['newtestament','Bible · New Testament','பைபிள் · புதிய ஏற்பாடு'],
 ['oldtestament','Old Testament · Hebrew Bible','பழைய ஏற்பாடு · எபிரேய வேதாகமம்'],
 ['gita','Bhagavad Gita','பகவத் கீதை'],
 ['vedas','Vedas · Rigveda','வேதங்கள் · ரிக்வேதம்'],
 ['ayurveda','Ayurveda · classical writings','ஆயுர்வேதம் · பழைய நூல்கள்'],
 ['teeth','Teeth & history','பற்கள் · வரலாறு'],
 ['water','Water & wudu','நீர் · உளூ'],
 ['food','Food & farming','உணவு · விவசாயம்'],
 ['hair','Hair & family stories','முடி · குடும்பம்'],
 ['whole','Body & everyday life','உடலும் அன்றாட வாழ்வும்'],
 ['medicine','Medical science · 17 body topics','மருத்துவ அறிவியல் · 17 உடல் தலைப்புகள்']
]
const bodyRows=[
['eyes','Eyes & vision','கண்கள் · பார்வை','Why blinking matters','இமைப்பதன் முக்கியம்','Blinking supports the eye’s tear film. Long periods looking at a screen can make eyes uncomfortable. Traditional preparations placed directly in eyes are not automatically safe.','இமைத்தல் கண்ணீர்ப் படலத்திற்கு உதவுகிறது. அதிக நேரம் திரையைப் பார்த்தால் கண்களுக்கு அசௌகரியம் வரலாம். பழைய முறையில் பயன்படுத்திய எல்லா கலவைகளும் கண்களுக்குப் பாதுகாப்பானவை அல்ல.','Rest your eyes, use clean hands, and seek examination for pain or changes in vision.','கண்களுக்கு ஓய்வு, சுத்தமான கைகள்; வலி அல்லது பார்வை மாற்றம் இருந்தால் பரிசோதிக்கவும்.'],
['ears','Ears & hearing','காதுகள் · கேள்வி','How ears protect themselves','காது இயற்கையாகப் பாதுகாக்கும் முறை','The ear canal usually moves wax outward. Putting sticks or oils deep inside can interfere. Ear-care customs should be traced to real communities, not assumed to be universal.','காது மெழுகு பொதுவாகத் தானே வெளியே நகரும். உள்ளே குச்சி அல்லது எண்ணெய் வைப்பது பிரச்சினை தரலாம். மரபு முறைகள் எல்லா இடங்களுக்கும் பொதுவானவை என்று கருத வேண்டாம்.','Clean the outer ear only. Keep headphones at a comfortable volume.','காதின் வெளிப்புறத்தை மட்டும் சுத்தம் செய்து ஹெட்போன் சத்தத்தைக் குறைக்கவும்.'],
['breath','Nose · breath · lungs','மூக்கு · மூச்சு · நுரையீரல்','Breathing without forcing','வற்புறுத்தாத மூச்சு','Breathing supplies oxygen and removes carbon dioxide. Meditation traditions can help people attend to breath, but they do not replace care for breathing problems.','மூச்சு ஆக்சிஜனை வழங்கி கார்பன் டைஆக்சைடை வெளியேற்றுகிறது. தியான மரபுகள் மூச்சைக் கவனிக்க உதவலாம்; மூச்சுப் பிரச்சினைக்கு மருத்துவ உதவியை மாற்றாது.','Keep living spaces ventilated. Breathe naturally; do not force breath-holds.','வீட்டில் காற்றோட்டம் வைத்துக் கொள்ளவும்; மூச்சை வலுக்கட்டாயமாக அடக்க வேண்டாம்.'],
['mouth','Teeth · tongue · taste','பற்கள் · நாக்கு · சுவை','More than a toothbrush','பிரஷைத் தாண்டி','Teeth cut and grind food; the tongue helps move it, sense tastes and form speech. Historically, dental tools differed greatly across places. The Teeth timeline records documented examples of charcoal, siwak and bristle brushes.','பற்கள் உணவை மென்று சிறிதாக்கும்; நாக்கு சுவை, உணவை நகர்த்துதல், பேசுதல் ஆகியவற்றில் உதவுகிறது. பழைய பல் சுத்தக் கருவிகள் இடத்திற்கேற்ப மாறின. கரி, மிஸ்வாக், பிரஷ் வரலாறு பற்கள் பகுதியில் உள்ளது.','Read the Teeth timeline, then care gently for your mouth with established methods.','பற்கள் வரலாற்றைப் படித்து, பாதுகாப்பான முறையில் வாயைப் பராமரிக்கவும்.'],
['skin','Skin & bathing','தோல் · குளியல்','The skin as a barrier','தோல் ஒரு பாதுகாப்பு','Very hot water and harsh scrubbing may irritate skin. Ancient bathing places also had social and religious roles; not every historical bath was used by every household.','மிகச் சூடான நீர், கடுமையான தேய்த்தல் தோலுக்கு எரிச்சல் தரலாம். பழைய குளியலறைகளுக்கு சமூக, மதப் பங்கும் இருந்தது; எல்லா வீடுகளும் ஒரே முறையைக் கடைப்பிடிக்கவில்லை.','Wash comfortably, dry gently, and use moisturiser if needed.','வசதியான நீரில் குளித்து மெதுவாக உலர்த்தி தேவைக்கேற்ப ஈரப்பதம் அளிக்கவும்.'],
['heart','Heart & circulation','இதயம் · இரத்த ஓட்டம்','Daily care, not miracle cleansing','அதிசயச் சுத்திகரிப்பு அல்ல','The heart moves blood through the body. Different cultures used the heart as a spiritual metaphor, but this should be separated from what anatomy and medicine can establish.','இதயம் உடலில் இரத்தத்தைச் செலுத்துகிறது. பல மரபுகள் இதயத்தை ஆன்மிக உருவகமாகப் பயன்படுத்தின; அது உடற்கூறியல், மருத்துவ ஆதாரத்திலிருந்து வேறுபடும்.','Rest, eat varied meals, avoid tobacco, and move comfortably.','ஓய்வு, பலவகை உணவு, புகை தவிர்த்தல், இயல்பான இயக்கம்.'],
['organs','Liver · kidney · digestion','கல்லீரல் · சிறுநீரகம் · செரிமானம்','What organs already do','உறுப்புகள் இயல்பாகச் செய்வது','The liver processes substances; kidneys filter waste and balance fluids; digestion breaks down food and absorbs nutrients. “Ancient detox” claims need evidence: natural herbs can affect health and medications.','கல்லீரல் பல பொருட்களைச் செயல்படுத்தும்; சிறுநீரகம் கழிவை வடிகட்டி நீரை ஒழுங்குபடுத்தும்; செரிமானம் உணவைச் சிதைத்து சத்தை உறிஞ்சும். “பழைய நச்சுநீக்கம்” கூற்றுக்கு ஆதாரம் தேவை. மூலிகைகளாலும் பாதிப்பு வரலாம்.','Use ordinary food and water, not unverified cleansing mixtures.','வழக்கமான உணவு, நீரைப் பயன்படுத்தி சோதிக்காத சுத்திகரிப்புக் கலவைகளைத் தவிர்க்கவும்.'],
['feet','Legs · feet · nails','கால்கள் · பாதம் · நகங்கள்','Care from the ground up','பாதத்திலிருந்து தொடங்கும் பராமரிப்பு','Feet carry the body’s weight, while toes support balance. Household grooming customs vary. Trim toenails straight across with clean tools and keep skin between toes dry.','பாதங்கள் உடல் எடையைத் தாங்குகின்றன; விரல்கள் சமநிலைக்கு உதவுகின்றன. நகப் பராமரிப்பு மரபுகள் மாறுபடும். சுத்தமான கருவியால் கால்நகங்களை நேராக வெட்டிப் பாதவிரல் இடைவெளியை உலர்த்தவும்.','Keep footwear comfortable; ask for help with pain or lasting inflammation.','வசதியான காலணி; வலி அல்லது நீடிக்கும் வீக்கம் இருந்தால் உதவி பெறவும்.'],
['house','A clean, shared home','சுத்தமான பகிர்ந்த வீடு','Cleanliness without blame','குற்றம் சொல்லாத சுத்தம்','Clean water, storing food safely, a dry bathroom, fresh towels and shared chores are all part of care. Ritual purity, including wudu, has spiritual dimensions beyond household cleaning.','சுத்தமான நீர், பாதுகாப்பான உணவுச் சேமிப்பு, உலர் குளியலறை, துணிகள், வேலை பகிர்வு அனைத்தும் பராமரிப்பு. உளூ போன்ற வழிபாட்டுத் தூய்மைக்கு வீட்டுச் சுத்தத்தைத் தாண்டிய ஆன்மிகப் பொருள் உண்டு.','Share small, practical chores fairly.','சிறிய வீட்டு வேலைகளை நியாயமாகப் பகிரவும்.'],
['learning','Lifelong learning','வாழ்நாள் கல்வி','Auntie’s English wish matters','அத்தையின் ஆங்கிலக் கனவும் முக்கியம்','Knowledge is not only about care of the body. Learning to speak, read and participate at any age is part of everyday dignity. Ask what someone actually wants to learn; preserve their own voice.','அறிவு என்பது உடல் பராமரிப்பு மட்டும் அல்ல. எந்த வயதிலும் வாசித்தல், பேசுதல், சமூகத்தில் பங்கேற்றல் முக்கியம். ஒருவர் எதைப் படிக்க விரும்புகிறார் என்று கேட்டு அவர் சொற்களை மதிக்கவும்.','One practical sentence a day is a reasonable start.','தினமும் பயனுள்ள ஒரு வாக்கியம் கற்பது நல்ல தொடக்கம்.']
];
const bodyChapter=x=>({id:x[0],era:'Everyday learning',place:'Family home',title:[x[1],x[2]],summary:[x[3],x[4]],details:[x[5],x[6]],meaning:[x[5],x[6]],apply:[x[7],x[8]],refs:[]});
const medicalRows=()=>{const items=window.HCBodyScienceCatalogV193||[];return items.map(x=>({id:x.id,era:'Medical science · Anatomy',place:'Human body',title:[x.en,x.ta],summary:x.what,details:x.what,meaning:x.daily,apply:x.notice,refs:[{label:'Medical reference · MedlinePlus / NIH',url:x.link}]}))};
const rows=topic=>topic==='medicine'?medicalRows():topic==='whole'?bodyRows.map(bodyChapter):topic==='quran'?verses:data[topic]?.rows||[];
const topicLabel=id=>{const x=topics.find(y=>y[0]===id);return x?tr(x[1],x[2]):''};
const chTitle=x=>tr(x.title?.[0]||x.label?.[0],x.title?.[1]||x.label?.[1]);
const chShort=x=>tr(x.summary?.[0]||x.detail?.[0],x.summary?.[1]||x.detail?.[1]);
const allowedHosts=new Set(['ada.org','www.ada.org','loc.gov','www.loc.gov','americanhistory.si.edu','www.americanhistory.si.edu','metmuseum.org','www.metmuseum.org','quran.com','legacy.quran.com','pmc.ncbi.nlm.nih.gov','pubmed.ncbi.nlm.nih.gov','aad.org','www.aad.org','cdc.gov','www.cdc.gov','cambridge.org','www.cambridge.org','www.biblegateway.com','biblegateway.com','heritage.iitk.ac.in','www.gitasupersite.iitk.ac.in','gitasupersite.iitk.ac.in','www.wisdomlib.org','wisdomlib.org','www.carakasamhitaonline.com','carakasamhitaonline.com','medlineplus.gov','www.medlineplus.gov','www.merckmanuals.com','www.niddk.nih.gov']);
function href(s){
 if(!s||typeof s.url!=='string')return '';
 try{const u=new URL(s.url);if(u.protocol!=='https:'||!allowedHosts.has(u.hostname.toLowerCase()))return '';
 return '<a class="hc-heritage-source" target="_blank" rel="noopener noreferrer" href="'+E(s.url)+'">'+E(s.label)+' ↗</a>';
 }catch(_){return ''}
}
const el=document.createElement('section');el.id='hcHeritageReader';el.className='screen hc-heritage-screen';
el.innerHTML='<header class="hc-heritage-header"><button type="button" id="hcHeritageBack" aria-label="Back">← <span>Back</span></button><div><strong id="hcHeritageHeaderTitle">Knowledge</strong><small id="hcHeritageTrail">HeartClear</small></div><div class="hc-heritage-tools"><button type="button" id="hcHeritageLanguage" aria-label="Switch reading language">EN</button><button type="button" id="hcHeritageAll">All</button></div></header><main id="hcHeritageMain"></main><footer id="hcHeritageFooter"></footer>';
home.insertAdjacentElement('afterend',el);
const main=el.querySelector('#hcHeritageMain'),back=el.querySelector('#hcHeritageBack'),all=el.querySelector('#hcHeritageAll'),languageButton=el.querySelector('#hcHeritageLanguage'),trail=el.querySelector('#hcHeritageTrail'),head=el.querySelector('#hcHeritageHeaderTitle'),footer=el.querySelector('#hcHeritageFooter');
const quick=document.createElement('nav');
quick.className='hc-heritage-quicknav';quick.setAttribute('aria-label','Reader navigation');
quick.innerHTML='<button type="button" id="hcHeritageBottomBack">← <span>Back</span></button><button type="button" id="hcHeritageBottomList">▤ <span>Subjects</span></button><button type="button" id="hcHeritageBottomTop">↑ <span>Top</span></button>';
el.append(quick);
const bottomBack=quick.querySelector('#hcHeritageBottomBack'),bottomList=quick.querySelector('#hcHeritageBottomList'),bottomTop=quick.querySelector('#hcHeritageBottomTop');
const css=document.createElement('style');css.id='hcHeritageReaderCssV189';
css.textContent=[
'#hcHeritageReader.screen{display:none;flex:1;justify-content:flex-start;align-items:stretch;min-width:0;width:100%;padding:0 0 calc(120px + env(safe-area-inset-bottom,0px));color:#f6f6f4}',
'#hcHeritageReader.screen.active{display:flex}',
'#hcHeritageReader *{box-sizing:border-box;min-width:0}',
'#hcHeritageReader button{font:inherit;color:inherit;cursor:pointer}',
'#hcHeritageReader .hc-heritage-header{position:sticky;top:0;z-index:6;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:8px;align-items:center;min-height:65px;padding:8px 0;background:#101010;border-bottom:1px solid #4c4c4c}',
'#hcHeritageReader .hc-heritage-header button{min-height:43px;padding:9px 11px;background:#252525;border:1px solid #5e5e5e;border-radius:8px;font-size:12px}',
'#hcHeritageReader .hc-heritage-tools{display:flex;gap:5px;align-items:center}',
'#hcHeritageReader .hc-heritage-tools button{font-size:11px;padding:7px 8px}',
'#hcHeritageReader .hc-heritage-header strong{font-size:13px;line-height:1.5;display:block;overflow-wrap:anywhere}',
'#hcHeritageReader .hc-heritage-header small{font-size:10px;color:#c6c6c4;line-height:1.4;display:block}',
'#hcHeritageReader #hcHeritageMain{padding:16px 0;flex:1}',
'#hcHeritageReader .hc-heritage-kicker{font-size:11px;letter-spacing:.08em;color:#c5c4c2;font-weight:700}',
'#hcHeritageReader h1{font-size:clamp(23px,6vw,30px);line-height:1.3;margin:7px 0 13px;overflow-wrap:anywhere}',
'#hcHeritageReader h2{font-size:16px;margin:21px 0 8px;line-height:1.45;overflow-wrap:anywhere}',
'#hcHeritageReader p{font-size:14px;line-height:1.82;color:#dfdeda;margin:8px 0 16px;overflow-wrap:anywhere}',
'#hcHeritageReader .hc-heritage-list{display:grid;gap:8px;margin:14px 0}',
'#hcHeritageReader .hc-heritage-tile{width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 12px;min-height:63px;text-align:left;border:1px solid #4a4a4a;background:#202020;border-radius:11px}',
'#hcHeritageReader .hc-heritage-tile strong{display:block;font-size:14px;line-height:1.5}',
'#hcHeritageReader .hc-heritage-tile small{display:block;font-size:11px;color:#c7c5c2;line-height:1.6;margin-top:5px}',
'#hcHeritageReader .hc-heritage-tile .chev{font-size:19px;color:#bcbab6}',
'#hcHeritageReader .hc-heritage-when{font-size:11px;color:#bcbab6;line-height:1.5;display:block;margin-bottom:3px}',
'#hcHeritageReader .hc-heritage-note{border:1px solid #5d5d5d;background:#242424;border-radius:9px;padding:13px;margin:13px 0}',
'#hcHeritageReader .hc-heritage-note p{margin:7px 0;color:#f6f6f4}',
'#hcHeritageReader .hc-heritage-sources{display:flex;gap:7px;flex-wrap:wrap;margin:9px 0 19px}',
'#hcHeritageReader a.hc-heritage-source{color:#f6f6f4;border:1px solid #777;border-radius:8px;text-decoration:none;display:inline-flex;align-items:center;min-height:40px;padding:9px 10px;font-size:12px;line-height:1.45}',
'#hcHeritageReader #hcHeritageFooter{display:flex;gap:8px;margin:0 0 24px}',
'#hcHeritageReader #hcHeritageFooter button{flex:1;background:#282828;border:1px solid #6a6a6a;border-radius:9px;min-height:44px;font-size:12px;padding:9px}',
'#hcHeritageReader #hcHeritageFooter button:disabled{opacity:.36;cursor:default}',
'#hcHeritageReader :is(button,a):focus-visible{outline:2px solid #fff;outline-offset:2px}',
'@media(max-width:370px){#hcHeritageReader .hc-heritage-header{gap:5px}#hcHeritageReader .hc-heritage-header button{font-size:11px;padding:8px}}'
].join('\n');
css.textContent+=`
/* Keep header controls on their own row so Tamil titles have the full width. */
#hcHeritageReader .hc-heritage-header{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;grid-template-areas:"back tools" "heading heading";gap:8px 10px!important;min-height:0!important;max-width:100%;padding:10px 2px 12px;background:#101010}
#hcHeritageReader #hcHeritageBack{grid-area:back;justify-self:start;white-space:nowrap}
#hcHeritageReader .hc-heritage-header>div:nth-child(2){grid-area:heading;min-width:0;width:100%}
#hcHeritageReader .hc-heritage-tools{grid-area:tools;justify-self:end;flex-wrap:nowrap;gap:7px;min-width:max-content}
#hcHeritageReader .hc-heritage-header strong,body.hc-flow-enabled #hcHeritageReader .hc-heritage-header strong{display:block;font-size:clamp(21px,5.5vw,26px)!important;line-height:1.4!important;letter-spacing:0!important;overflow-wrap:normal!important;word-break:normal!important;hyphens:none!important;white-space:normal!important}
#hcHeritageReader .hc-heritage-header small,body.hc-flow-enabled #hcHeritageReader .hc-heritage-header small{display:block;font-size:13px!important;line-height:1.5!important;margin-top:3px}
#hcHeritageReader .hc-heritage-header button,body.hc-flow-enabled #hcHeritageReader .hc-heritage-header button{min-height:48px!important;font-size:clamp(15px,4vw,18px)!important;line-height:1.3!important;border-radius:16px!important;padding:8px 11px!important}
#hcHeritageReader #hcHeritageLanguage{min-width:61px;white-space:nowrap}
#hcHeritageReader #hcHeritageAll{min-width:52px;white-space:nowrap}
body.hc-flow-enabled #hcHeritageReader.active>#hcFlowTop{display:none!important}
#hcHeritageReader #hcHeritageMain{min-width:0;width:100%;padding-bottom:30px}
#hcHeritageReader #hcHeritageMain :is(h1,h2,p,.hc-heritage-tile strong,.hc-heritage-tile small){word-break:normal;hyphens:none}
#hcHeritageReader #hcHeritageFooter{margin-bottom:42px}
#hcHeritageReader .hc-heritage-quicknav{position:fixed;z-index:99;bottom:calc(101px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);width:min(96vw,540px);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;padding:7px;background:#151515;border:1.5px solid #565656;border-radius:22px;box-shadow:0 8px 24px #000a}
#hcHeritageReader:not(.active) .hc-heritage-quicknav{display:none!important}
#hcHeritageReader .hc-heritage-quicknav button,body.hc-flow-enabled #hcHeritageReader .hc-heritage-quicknav button{min-height:52px!important;min-width:0;border:0;border-radius:16px!important;background:#292929;color:#f4f4f3;font-size:clamp(15px,3.7vw,18px)!important;font-weight:700;line-height:1.3;padding:7px 4px!important;white-space:nowrap}
#hcHeritageReader .hc-heritage-quicknav button:active{background:#393939}
body.hc-flow-enabled:has(.global-mini.show) #hcHeritageReader .hc-heritage-quicknav{bottom:calc(176px + env(safe-area-inset-bottom,0px))}
@media(max-width:365px){#hcHeritageReader .hc-heritage-quicknav{bottom:calc(95px + env(safe-area-inset-bottom,0px))}#hcHeritageReader .hc-heritage-header{gap:6px!important}}

/* v284: one Human Knowledge heading with native charcoal surfaces */
body.hc-cinema #hcHeritageReader.active > #hcCinemaHero{display:none!important}
#hcHeritageReader[data-hc-heritage-level="index"] .hc-heritage-header{
 grid-template-areas:"back tools"!important;
 grid-template-columns:minmax(0,1fr) auto!important;
 min-height:0!important;align-items:center!important;padding:6px 0 11px!important;
}
#hcHeritageReader[data-hc-heritage-level="index"] .hc-heritage-header>div:nth-child(2),
#hcHeritageReader[data-hc-heritage-level="index"] .hc-heritage-quicknav,
#hcHeritageReader[data-hc-heritage-level="index"] .hc-heritage-kicker{display:none!important}
#hcHeritageReader .hc-heritage-header{background:#101010!important;border-bottom:1px solid #424242!important}
#hcHeritageReader .hc-heritage-tile,
#hcHeritageReader .hc-heritage-note,
#hcHeritageReader .hc-heritage-header button{
 box-shadow:none!important;backdrop-filter:none!important;
}
#hcHeritageReader #hcHeritageMain{padding-top:12px!important}
#hcHeritageReader #hcHeritageMain h1{font-size:clamp(22px,5.8vw,28px)!important;line-height:1.25!important}
#hcHeritageReader .hc-heritage-tile{min-height:66px!important;padding:12px 13px!important;border-radius:13px!important}
#hcHeritageReader .hc-heritage-tile strong{font-size:clamp(14px,3.8vw,16px)!important}
#hcHeritageReader .hc-heritage-quicknav{box-shadow:none!important}
#hcHeritageReader .hc-heritage-quicknav button:focus-visible{outline:2px solid #fff!important}
@media(max-width:390px){
 #hcHeritageReader .hc-heritage-header button{min-height:44px!important;font-size:14px!important}
 #hcHeritageReader .hc-heritage-quicknav button{font-size:13px!important}
}
`;
css.textContent+=`
/* HC v296: one compact human question under the existing article content. */
#hcHeritageReader .hc-human-book-reflection{margin:18px 0 23px;padding:16px 14px;border:1px solid #79674b;border-radius:16px;background:#191715;color:#f5f1e8}
#hcHeritageReader .hc-human-book-label{display:block;font-size:10px;letter-spacing:.08em;line-height:1.5;color:#edc68b}
#hcHeritageReader .hc-human-book-insight{font-size:13px;line-height:1.65;color:#dbd7ce;margin:10px 0}
#hcHeritageReader .hc-human-book-question{font-size:17px;font-weight:650;line-height:1.55;color:#fff;margin:8px 0 12px}
#hcHeritageReader .hc-human-book-hint,#hcHeritageReader .hc-human-book-notes{border-top:1px solid #514638;padding:8px 0;margin:6px 0}
#hcHeritageReader .hc-human-book-reflection summary{cursor:pointer;color:#efce9b;font-size:13px;min-height:36px;padding:8px 0}
#hcHeritageReader .hc-human-book-reflection details p{font-size:13px;line-height:1.55;margin:3px 0 8px;color:#d9d5cf}
#hcHeritageReader .hc-human-book-notes label{display:block;font-size:12px;color:#e5dfd3;margin:7px 0}
#hcHeritageReader .hc-human-book-notes textarea{display:block;width:100%;max-width:100%;min-height:90px;resize:vertical;background:#101010;color:#f8f8f5;border:1px solid #787066;border-radius:10px;padding:11px;font:inherit;font-size:14px;line-height:1.5}
#hcHeritageReader .hc-human-book-reflection small{display:block;font-size:11px;line-height:1.55;color:#b7b2aa;margin:7px 0}
#hcHeritageReader .hc-human-book-read{display:inline-flex;align-items:center;justify-content:center;max-width:100%;min-height:44px;margin:13px 0 3px;padding:9px 12px;background:#d8b47e;border-radius:10px;color:#18120b;font-weight:750;font-size:13px;text-decoration:none;overflow-wrap:anywhere}
#hcHeritageReader .hc-human-book-reflection :is(summary,textarea,a):focus-visible{outline:2px solid #fff4d9;outline-offset:3px}
`;
document.head.append(css);
function activeScreen(){return document.querySelector('.screen.active')?.id||'home'}
function showReader(){
 if(typeof show==='function')show('hcHeritageReader');
 else {document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));el.classList.add('active')}
 const context=document.getElementById('topContext');if(context)context.textContent='Knowledge · அறிவு';
}
function hideReader(){
 const dest=document.getElementById(origin)?origin:'home';
 if(typeof show==='function')show(dest);else{el.classList.remove('active');document.getElementById(dest)?.classList.add('active')}
 if(dest==='home'){try{window.scrollTo(0,originY)}catch(_){}}
}
function navigate(level,topic=null,item=null,push=true){
 route={level,topic,item};
 if(push&&typeof history!=='undefined'&&history.pushState){
  try{history.pushState({hcHeritage189:true,sessionNumber,...route},'',location.href)}catch(_){}
 }
 render();
 try{window.scrollTo({top:0,behavior:'instant'})}catch(_){try{window.scrollTo(0,0)}catch(__){}}
}
function open(topic=null,item=null){
 if(activeScreen()!=='hcHeritageReader'){origin=activeScreen();originY=window.scrollY||0;sessionNumber++}
 const valid=topics.some(t=>t[0]===topic);
 showReader();
 navigate(valid?(item?'article':'topic'):'index',valid?topic:null,valid?item:null,true);
}
function backLocal(){
 if(route.level==='article')navigate('topic',route.topic,null,false);
 else if(route.level==='topic')navigate('index',null,null,false);
 else hideReader();
}
function goBack(){
 if(history.state?.hcHeritage189&&history.back)history.back();
 else backLocal();
}
window.addEventListener('popstate',evt=>{
 if(evt.state?.hcHeritage189&&evt.state.sessionNumber===sessionNumber){route={level:evt.state.level||'index',topic:evt.state.topic||null,item:evt.state.item||null};showReader();render();try{window.scrollTo(0,0)}catch(_){}}
 else if(el.classList.contains('active'))hideReader();
});

/* Reader-only prompts inspired by chapters in HUMAN — WHEN YOU ARE ALONE.
   This is new editorial reflection, not a quotation or medical guidance. */
const humanBookThemes={
 hair:{chapter:26,title:'Preserve the Principle, Not the Century',
  insight:['A family practice carries more than a method. Look for the care and memory beneath it.','குடும்ப வழக்கம் என்பது செய்முறை மட்டும் அல்ல. அதற்குப் பின்னுள்ள அக்கறையையும் நினைவையும் கவனியுங்கள்.'],
  question:['If this family practice disappeared, what wisdom would you want to keep?','இந்தக் குடும்ப வழக்கம் மறைந்தால், அதிலிருந்து எந்த அறிவை நீங்கள் காப்பாற்ற விரும்புவீர்கள்?'],
  hint:['Ask an elder why they did it before deciding whether to repeat it.','அதை ஏன் செய்தார்கள் என்று ஒரு பெரியவரிடம் கேட்டு, பிறகு தொடர வேண்டுமா எனச் சிந்தியுங்கள்.']},
 food:{chapter:24,title:'When Unity Has Not Entered the Kitchen',
  insight:['A kitchen tells a story about who gives care and who carries the work.','ஒரு சமையலறை யார் அக்கறை காட்டுகிறார்கள், யார் வேலைச் சுமையை ஏற்கிறார்கள் என்பதைக் காட்டுகிறது.'],
  question:['Who does the quiet work that makes your household function?','உங்கள் வீடு இயங்க அமைதியாக உழைப்பவர் யார்?'],
  hint:['Notice one everyday task you could share without being asked.','யாரும் கேட்காமல் நீங்கள் பகிர்ந்து செய்யக்கூடிய ஒரு சிறிய வேலையைக் கவனியுங்கள்.']},
 teeth:{chapter:26,title:'Preserve the Principle, Not the Century',
  insight:['Tools change with time. The deeper question is what they were meant to protect.','காலத்துடன் கருவிகள் மாறும். அவை எதைப் பாதுகாக்க உருவானவை என்பதே ஆழமான கேள்வி.'],
  question:['How can I respect an old custom without assuming every old method is safe?','பழைய எல்லா முறைகளும் பாதுகாப்பானவை என்று எண்ணாமல் ஒரு மரபை எப்படி மதிக்கலாம்?'],
  hint:['Preserve useful care, and check practical claims against reliable evidence.','பயனுள்ள அக்கறையைப் பாதுகாத்து, நடைமுறைக் கூற்றுகளை நம்பகமான ஆதாரத்துடன் ஒப்பிடுங்கள்.']},
 water:{chapter:20,title:'The Body Before the System',
  insight:['Before debating a system, notice what everyday care makes possible.','ஒரு முறையை விவாதிப்பதற்கு முன், அன்றாட அக்கறையின் பயனைக் கவனியுங்கள்.'],
  question:['Do my daily habits show the same care I speak about?','நான் பேசும் அக்கறை என் அன்றாடப் பழக்கங்களிலும் தெரிகிறதா?'],
  hint:['Choose one simple, safe habit rather than a grand promise.','பெரிய வாக்குறுதிக்குப் பதிலாக ஒரு எளிய பாதுகாப்பான பழக்கத்தைத் தேர்ந்தெடுங்கள்.']},
 whole:{chapter:20,title:'The Body Before the System',
  insight:['Knowing something about the body is a beginning. How we care for it is the next question.','உடலைப் பற்றி அறிதல் ஒரு தொடக்கம். அதை எப்படிப் பராமரிக்கிறோம் என்பதே அடுத்த கேள்வி.'],
  question:['What is one kind thing I can practise toward my body today?','இன்று என் உடலுக்காக நான் செய்யக்கூடிய ஒரு அக்கறையான செயல் என்ன?'],
  hint:['Think of rest, cleanliness, comfort or asking for help when needed.','ஓய்வு, சுத்தம், வசதி அல்லது தேவைப்பட்டால் உதவி கேட்பதை நினையுங்கள்.']},
 ayurveda:{chapter:26,title:'Preserve the Principle, Not the Century',
  insight:['A tradition can hold human experience while individual claims still need evidence.','ஒரு மரபில் மனித அனுபவம் இருக்கலாம்; அதன் தனித்தனி கூற்றுகளுக்குச் சான்று தேவை.'],
  question:['What can I honour in a tradition without accepting every claim unquestioningly?','ஒரு மரபின் எல்லாக் கூற்றுகளையும் கேள்வியின்றி ஏற்காமல் எதை மதிக்க முடியும்?'],
  hint:['Separate a practice’s meaning from evidence for any treatment claim.','ஒரு வழக்கின் பண்பாட்டுப் பொருளையும் சிகிச்சைக் கூற்றுக்கான ஆதாரத்தையும் வேறுபடுத்துங்கள்.']}
};
function humanBookReflection(group){
 const idea=humanBookThemes[group];if(!idea)return '';
 return '<section class="hc-human-book-reflection" aria-label="'+E(tr('A thought from HUMAN','HUMAN நூலிலிருந்து ஒரு சிந்தனை'))+'">'+
  '<strong class="hc-human-book-label">'+E(tr('FROM HUMAN · WHEN YOU ARE ALONE','HUMAN · WHEN YOU ARE ALONE நூலிலிருந்து'))+'</strong>'+
  '<p class="hc-human-book-insight">'+E(tr(...idea.insight))+'</p>'+
  '<p class="hc-human-book-question">'+E(tr(...idea.question))+'</p>'+
  '<details class="hc-human-book-hint"><summary>'+E(tr('A small hint','ஒரு சிறிய குறிப்பு'))+'</summary><p>'+E(tr(...idea.hint))+'</p></details>'+
  '<details class="hc-human-book-notes"><summary>'+E(tr('My private note (optional)','என் தனிப்பட்ட குறிப்பு (விருப்பம்)'))+'</summary>'+
  '<label for="hcHumanBookNote">'+E(tr('What did this make you notice?','இது உங்களுக்கு எதை உணர்த்தியது?'))+'</label>'+
  '<textarea id="hcHumanBookNote" maxlength="600" rows="3" placeholder="'+E(tr('One thought is enough.','ஒரு எண்ணம் போதும்.'))+'"></textarea>'+
  '<small>'+E(tr('Stored in this browser on this device. Not uploaded by this feature.','இந்தச் சாதனத்தின் உலாவியில் மட்டும் சேமிக்கப்படும். இந்த வசதி குறிப்பைப் பதிவேற்றாது.'))+'</small></details>'+
  '<a class="hc-human-book-read" href="./books/human-when-you-are-alone.html" target="_blank" rel="noopener">'+E(tr('Read HUMAN · Chapter '+idea.chapter,'HUMAN நூலை வாசிக்கவும் · அத்தியாயம் '+idea.chapter))+'</a>'+
  '<small>'+E(tr('Choose Chapter '+idea.chapter+': '+idea.title+' in the book.','நூலில் அத்தியாயம் '+idea.chapter+'-ஐத் தேர்ந்தெடுக்கவும்: '+idea.title+'.'))+'</small></section>';
}
function attachHumanBookNote(group,itemId){
 const field=main.querySelector('#hcHumanBookNote');if(!field)return;
 const key='hc:human-book-note:v1:'+encodeURIComponent(group+':'+itemId);
 try{field.value=localStorage.getItem(key)||''}catch(_){}
 field.addEventListener('input',()=>{try{localStorage.setItem(key,field.value.slice(0,600))}catch(_){}});
}

function render(){
  el.setAttribute('data-hc-heritage-level',route.level);
 const group=route.topic,chapter=rows(group),subject=topicLabel(group);
 head.textContent=route.level==='index'?tr('Knowledge Library','அறிவுக் களஞ்சியம்'):subject;
 el.setAttribute('lang',lang);
  languageButton.textContent=lang==='ta'?'EN':'தமிழ்';
  languageButton.setAttribute('aria-label',lang==='ta'?'Switch to English':'தமிழுக்கு மாற்று');
  all.textContent=tr('All','அனைத்து');
  bottomBack.querySelector('span').textContent=route.level==='index'?tr('Close','மூடு'):tr('Back','திரும்பு');
  bottomList.querySelector('span').textContent=tr('Subjects','தலைப்புகள்');
  bottomTop.querySelector('span').textContent=tr('Top','மேலே');
 trail.textContent=route.level==='index'?'HeartClear':route.level==='topic'?tr('All subjects › Subject','அனைத்தும் › தலைப்பு'):tr('Subject › Article','தலைப்பு › கட்டுரை');
 back.querySelector('span').textContent=route.level==='index'?tr('Close','மூடு'):tr('Back','திரும்பு');
 all.hidden=route.level==='index';
 footer.innerHTML='';
 if(route.level==='index'){
  main.innerHTML='<span class="hc-heritage-kicker">HEARTCLEAR · READ</span><h1>'+tr('Human Knowledge','மனித அறிவு')+'</h1>'+
  '<p>'+tr('Explore Qur’an, Bible, Vedas and traditions in their own contexts, alongside everyday knowledge.','குர்ஆன், பைபிள், வேதம், பிற மரபுகள் மற்றும் அன்றாட அறிவை அவற்றின் சொந்தச் சூழலில் அறியலாம்.')+'</p>'+
  '<div class="hc-heritage-list">'+
  '<a class="hc-heritage-tile" style="color:inherit;text-decoration:none" href="./human-knowledge/ali-letter-31.html" aria-label="Read Letter 31: A Letter to a Son, A Letter for Every Human"><span><strong>A Letter to a Son · A Letter for Every Human</strong><small>Nahj al-Balagha · complete Arabic and linked published English source</small></span><span class="chev" aria-hidden="true">›</span></a>'+topics.map(t=>'<button type="button" class="hc-heritage-tile" data-topic="'+t[0]+'"><span><strong>'+E(tr(t[1],t[2]))+'</strong><small>'+rows(t[0]).length+' '+tr('articles','கட்டுரைகள்')+'</small></span><span class="chev" aria-hidden="true">›</span></button>').join('')+'</div>'+
  '<p>'+tr('Medical science uses clinical sources. History is shown only where documented.','மருத்துவ அறிவியலுக்கு மருத்துவ ஆதாரங்கள். வரலாற்றுக்கு ஆவண ஆதாரம் உள்ள இடங்கள் மட்டுமே.')+'</p>';
 }else if(route.level==='topic'){
  if(!chapter.length){navigate('index');return}
  const intro=data[group]?.lead;
  main.innerHTML='<span class="hc-heritage-kicker">'+tr('SUBJECT','தலைப்பு')+'</span><h1>'+E(subject)+'</h1>'+
   (intro?'<p>'+E(tr(intro[0],intro[1]))+'</p>':group==='medicine'?'<p>'+tr('How organs function, how they connect to everyday life, and when symptoms deserve medical assessment.','உறுப்புகள் எப்படிச் செயல்படுகின்றன, அன்றாட வாழ்வில் அவற்றின் பங்கு, எப்போது மருத்துவ ஆலோசனை தேவை என்பதை அறிக.')+'</p>':'<p>'+tr('Read the Qur’anic verse itself; reflections are clearly separate.','மூல குர்ஆன் வசனத்தை வாசித்து, சிந்தனையைத் தனியாகக் காணலாம்.')+'</p>')+
   '<div class="hc-heritage-list">'+chapter.map((c,i)=>'<button type="button" class="hc-heritage-tile" data-article="'+E(c.id)+'"><span><span class="hc-heritage-when">'+E(c.era||('Qur’an '+c.ref))+'</span><strong>'+E(chTitle(c))+'</strong><small>'+E(chShort(c))+'</small></span><span class="chev" aria-hidden="true">›</span></button>').join('')+'</div>';
 }else{
  const selected=chapter.find(c=>c.id===route.item);
  if(!selected){navigate('topic',group);return}
  const idx=chapter.indexOf(selected);
  if(group==='quran'){
   main.innerHTML='<span class="hc-heritage-kicker">QUR’AN · '+E(selected.ref)+'</span><h1>'+E(chTitle(selected))+'</h1>'+
    '<h2>'+tr('What the verse discusses','வசனம் கூறுவது')+'</h2><p>'+E(tr(...selected.detail))+'</p>'+
    '<div class="hc-heritage-note"><strong>'+tr('Personal reflection (not Qur’an translation)','தனிச் சிந்தனை (குர்ஆன் மொழிபெயர்ப்பு அல்ல)')+'</strong><p>'+E(tr(...selected.reflection))+'</p></div>'+
    '<h2>'+tr('Original source','மூல ஆதாரம்')+'</h2><div class="hc-heritage-sources">'+href(selected.source)+'</div>';
  }else{
   main.innerHTML='<span class="hc-heritage-kicker">'+E(selected.era)+' · '+E(selected.place)+'</span><h1>'+E(chTitle(selected))+'</h1>'+
    '<p>'+E(chShort(selected))+'</p><h2>'+(group==='medicine'?tr('How this system works','இந்த மண்டலம் எப்படிச் செயல்படுகிறது'):tr('History and context','வரலாறும் பின்னணியும்'))+'</h2><p>'+E(tr(...selected.details))+'</p>'+
    '<h2>'+(group==='medicine'?tr('Everyday connection','அன்றாடத் தொடர்பு'):tr('Why it matters','ஏன் இது முக்கியம்'))+'</h2><p>'+E(tr(...selected.meaning))+'</p>'+
    '<div class="hc-heritage-note"><strong>'+(group==='medicine'?tr('When to seek care','எப்போது மருத்துவ உதவி தேவை'):tr('Think or apply','சிந்தித்து செயல்படுத்து'))+'</strong><p>'+E(tr(...selected.apply))+'</p></div>'+
    humanBookReflection(group)+
    '<h2>'+tr('Sources · further reading','ஆதாரம் · மேலதிக வாசிப்பு')+'</h2><div class="hc-heritage-sources">'+(selected.refs?.length?selected.refs.map(href).join(''):'<p>'+tr('Family/practical account; no independent century claim.','குடும்ப/நடைமுறை அறிவு; ஆதாரமின்றி நூற்றாண்டு குறிப்பிடப்படவில்லை.')+'</p>')+'</div>';
  }
  attachHumanBookNote(group,selected.id);
  footer.innerHTML='<button type="button" id="hcArticlePrev"'+(idx===0?' disabled':'')+'>'+tr('← Previous','← முந்தையது')+'</button><button type="button" id="hcArticleNext"'+(idx===chapter.length-1?' disabled':'')+'>'+tr('Next →','அடுத்து →')+'</button>';
  footer.querySelector('#hcArticlePrev').addEventListener('click',()=>{if(idx>0)navigate('article',group,chapter[idx-1].id)});
  footer.querySelector('#hcArticleNext').addEventListener('click',()=>{if(idx<chapter.length-1)navigate('article',group,chapter[idx+1].id)});
 }
 main.querySelectorAll('[data-topic]').forEach(b=>b.addEventListener('click',()=>navigate('topic',b.dataset.topic)));
 main.querySelectorAll('[data-article]').forEach(b=>b.addEventListener('click',()=>navigate('article',group,b.dataset.article)));
}
back.addEventListener('click',goBack);
bottomBack.addEventListener('click',goBack);
bottomList.addEventListener('click',()=>{if(route.level!=='index')navigate('index');else window.scrollTo(0,0)});
bottomTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:'auto'}));
all.addEventListener('click',()=>navigate('index'));
languageButton.addEventListener('click',()=>{const y=window.scrollY||0;lang=lang==='ta'?'en':'ta';try{localStorage.setItem(ORIGIN,JSON.stringify({language:lang}))}catch(_){}render();requestAnimationFrame(()=>window.scrollTo(0,Math.min(y,Math.max(0,document.documentElement.scrollHeight-window.innerHeight))))});
window.addEventListener('hc:body-science-ready',()=>{if(route.level==='index'||route.topic==='medicine')render()});
const launcher=document.getElementById('hcDeepHeritageV185');
launcher?.addEventListener('click',()=>open());
const grid=document.querySelector('#library .hub-grid');
if(grid&&!document.getElementById('hcHeritageLibraryEntry')){
 const item=document.createElement('button');item.type='button';item.className='hub-card';item.id='hcHeritageLibraryEntry';
 item.innerHTML='<span class="hub-icon">⌛</span><span><b>Human Knowledge · மனித அறிவு</b><small>Qur’an · Bible · Vedas · Tamil and English</small></span><span class="hub-arrow">›</span>';
 item.addEventListener('click',()=>open());grid.append(item);
}
window.HCHeritageReader={open,back:goBack};
render();
})();