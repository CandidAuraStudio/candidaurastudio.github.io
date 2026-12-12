/* Source contract for the HeartClear Human Knowledge / Letter 31 feature (HC v308).
   Run: node human-practice-prototype/tests/hc-letter31-contract.cjs
*/
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const crypto=require('node:crypto');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const EXPECTED_ARABIC_SHA256='160ee653ee92acfb16e22cb9fa400ac0fec1dd04701a7cc687b5f39eb9d15192';

// 1. Immutable transmitted Arabic text (exact 2,488 words and SHA-256).
const dataFile=read('human-knowledge/ali-letter-31-arabic.js');
const context={window:{}};
vm.runInNewContext(dataFile,context,{timeout:1000});
const letter=context.window.HC_ALI_LETTER31_AR;
assert.equal(crypto.createHash('sha256').update(letter.text).digest('hex'),EXPECTED_ARABIC_SHA256,'Exact complete recovered text must survive; a word count alone cannot detect substitutions');
assert.equal(letter.lang,'ar');
assert.equal(letter.source,'https://github.com/libarabia/nahj-albalagha/blob/main/abdu/ch006.md','Arabic edition link must resolve to upstream main branch');
assert(letter.text.length>12500,'Letter must not be abridged or only an extract');
const arabicWords=(letter.text.match(/\p{Script=Arabic}+/gu)||[]).filter(token=>!/^\p{Decimal_Number}+$/u.test(token));
assert.equal(arabicWords.length,2488,'Preserved Arabic Letter 31 must retain all 2,488 original-edition words; review source before updating this count');
for(const anchor of [
 'من الوالد الفان','ووجدتك بعضي','أحي قلبك','اجعل نفسك ميزانا',
 'ولا تكن عبد غيرك','وإياك ومشاورة النساء','وأكرم عشيرتك','والسلام'
])assert(letter.text.includes(anchor),'Missing original Arabic anchor: '+anchor);
assert(letter.text.endsWith('والسلام'),'End of letter must survive');
assert(!letter.text.includes('هامش'),'Modern Arabic footnotes must not enter the original letter');
assert(!letter.text.includes('صفحة ٥٦'),'Printer page labels must not enter the letter');

// 2. Complete original in-app English translation.
const enContext={window:{}};
vm.runInNewContext(read('human-knowledge/ali-letter-31-english.js'),enContext,{timeout:1000});
const letterEn=enContext.window.HC_ALI_LETTER31_EN;
assert.ok(letterEn,'English Letter 31 payload must load');
assert.equal(letterEn.lang,'en');
assert.equal(letterEn.sourceArabicSha256,EXPECTED_ARABIC_SHA256,'English translation must reference exact Arabic SHA-256');
assert.ok(Array.isArray(letterEn.paragraphs)&&letterEn.paragraphs.length===28,'English translation must retain all 28 aligned passages');
const enWords=(letterEn.text.match(/\b[\p{L}\p{N}’'-]+\b/gu)||[]);
assert(enWords.length>=4000,'English translation must be complete and unabridged, got '+enWords.length+' words');
for(const anchor of [
 'From the mortal father','found you to be a part of me','Bring your heart to life',
 'make yourself the scale','keys of His treasuries','slave of another',
 'fragrant flower','Honor your kinsfolk','Peace be upon you.'
])assert(letterEn.text.includes(anchor),'Missing English translation anchor: '+anchor);
assert(letterEn.translationNote.includes('HeartClear'),'English translation must be transparently labelled as HeartClear direct translation');

// 3. Complete original clear modern Tamil translation.
const taContext={window:{}};
vm.runInNewContext(read('human-knowledge/ali-letter-31-tamil.js'),taContext,{timeout:1000});
const letterTa=taContext.window.HC_ALI_LETTER31_TA;
assert.ok(letterTa,'Tamil Letter 31 payload must load');
assert.equal(letterTa.lang,'ta');
assert.equal(letterTa.sourceArabicSha256,EXPECTED_ARABIC_SHA256,'Tamil translation must reference exact Arabic SHA-256');
assert.ok(Array.isArray(letterTa.paragraphs)&&letterTa.paragraphs.length===28,'Tamil translation must retain all 28 aligned passages');
const taWords=(letterTa.text.match(/[\u0B80-\u0BFF]+/g)||[]);
assert(taWords.length>=2800,'Tamil translation must be complete and unabridged, got '+taWords.length+' Tamil tokens');
for(const anchor of [
 'மறையக்கூடிய தந்தையிடமிருந்து','நீ என் ஒரு பகுதி','நல்லுரையால் உன் இதயத்திற்கு',
 'தராசாக ஆக்கிக்கொள்','கருவூலங்களின் சாவிகளையே','அடிமையாக மாறிவிடாதே',
 'நறுமண மலர்','உறவினர்களைக் கண்ணியப்படுத்து','உன்மீது சாந்தி உண்டாகட்டும்.'
])assert(letterTa.text.includes(anchor),'Missing Tamil translation anchor: '+anchor);
assert(letterTa.translationNote.includes('HeartClear'),'Tamil translation must be transparently labelled as HeartClear direct translation');

// 4. Reader HTML structure, 4 tabs, global language default, warm palette, and external proof footer.
const html=read('human-knowledge/ali-letter-31.html');
assert(html.includes('ali-letter-31-arabic.js'),'Local Arabic source must be loaded');
assert(html.includes('ali-letter-31-english.js'),'Local English translation must be loaded');
assert(html.includes('ali-letter-31-tamil.js'),'Local Tamil translation must be loaded');
for(const id of ['tabEnglish','tabTamil','tabArabic','tabNotes','sectionEnglish','sectionTamil','sectionArabic','sectionNotes']){
 assert(html.includes('id="'+id+'"'),'Missing reader element: '+id);
}
assert(html.includes('hcAppLanguageV245'),'Reader default tab must follow HeartClear saved global language');
assert(html.includes('hcKnowledgeAli31PrivateNoteV1'),'Private notes storage key must remain unchanged');
assert(html.includes("event.key==='ArrowRight'") && html.includes("event.key==='ArrowLeft'"),'Reader tabs need keyboard navigation');
assert(html.includes('control.tabIndex=active?0:-1'),'Only the selected tab belongs in the normal tab order');
assert(!html.includes('window.scrollTo(0,0)'),'Switching Letter 31 tabs must not forcibly reset scroll');
assert(html.includes('id="sourceFooter"'),'Compact external proof footer must exist');
assert(html.includes('Source &amp; External Reference'),'External reference footer heading required');
assert(html.includes('Sayyid Ali Reza'),'External English attribution required');
assert(html.includes('al-islam.org/nahjul-balagha'),'External English proof link must be preserved');
assert(html.includes('target="_blank" rel="noopener noreferrer"'),'External proof links must open safely in new tab');
assert(html.includes('not a surviving manuscript'),'Historical attribution must remain explicit');
assert(html.includes('HeartClear reflection · Before you read'),'Editorial introduction must be labelled');
assert(html.includes('HeartClear direct English translation'),'Direct English translation must be transparently labelled');
assert(html.includes('HeartClear நேரடி நவீன தமிழ் மொழிபெயர்ப்பு'),'Direct Tamil translation must be transparently labelled');
assert(!html.includes('<audio autoplay'),'No unsolicited audio playback');
assert(html.includes('../icon.svg?v=297'),'Letter 31 reader must use approved gold-gradient infinity-heart icon');
assert(html.includes('#100e0b')&&html.includes('#211b15')&&html.includes('#2a241d')&&html.includes('#514333')&&html.includes('#f5f1e8')&&html.includes('#c8bfaf')&&html.includes('#d8b477'),'Letter 31 reader must use locked HeartClear warm palette tokens');

// 5. Shell, discovery, Library integrity, and HC v308 alignment.
const reader=read('hc-heritage-reader-v189.js');
assert(reader.includes('human-knowledge/ali-letter-31.html'),'Must be directly discoverable inside Human Knowledge');
assert(reader.includes('Knowledge Library'),'Existing heritage reader must be preserved');
const app=read('index.html');
const sw=read('sw.js');
const letterRoute='./human-knowledge/ali-letter-31.html';
const occurrences=app.split('href="'+letterRoute+'"').length-1;
assert.equal(occurrences,2,'Stories & Letters and English Reading Books must route to the same preserved text');
assert(app.includes('Stories &amp; Letters'),'Library story shelf must list the historical letter');
assert(app.includes('HISTORICAL LETTER · NAHJ AL-BALAGHA'),'English Reading Books must label it a historical letter');
assert(app.includes('2 books · 1 historical letter'),'Keep HeartClear-authored Book One and Book Two count truthful');
assert(app.includes("language==='en'"),'Keep Reading Books language shelf intact');
assert(app.includes('BOOK ONE · ENGLISH')&&app.includes('BOOK TWO · ENGLISH')&&app.includes('Your two books'),'Retain original authored-books collection');
assert(!app.includes('Book Three · Imam Ali'),'Do not misrepresent Imam Ali as author of a HeartClear original book');
assert(app.includes('HC v308')&&app.includes('./sw.js?v=308'),'App label and SW registration must agree on v308');
assert(read('hc-home-visible-v268.js').includes('HeartClear · HC v308'),'Runtime Home stamp must agree on v308');
assert(sw.includes("const APP_CACHE='heartclear-v308';"),'SW APP_CACHE must be heartclear-v308');
assert(sw.includes("const MEDIA_CACHE='heartclear-media-v1';"),'SW MEDIA_CACHE must remain heartclear-media-v1');
for(const precacheAsset of ['./human-knowledge/ali-letter-31.html','./human-knowledge/ali-letter-31-arabic.js','./human-knowledge/ali-letter-31-english.js','./human-knowledge/ali-letter-31-tamil.js']){
 assert(sw.includes("'"+precacheAsset+"'"),'sw.js must precache '+precacheAsset);
}
for(const [file,asset,ver] of [['index.html','hc-flow-v220.js','308'],['index.html','hc-home-routine-v155.js','305'],['hc-flow-v220.js','hc-daily-care-v182.js','305'],['hc-home-routine-v155.js','hc-daily-care-v182.js','305'],['hc-daily-care-v182.js','hc-deep-heritage-v185.js','305'],['hc-deep-heritage-v185.js','hc-heritage-reader-v189.js','305']]){
 assert(read(file).includes('./'+asset+'?v='+ver),'Changed loader must use coordinated reader version: '+file);
 assert(sw.includes('./'+asset+'?v='+ver),'Precache must match loader: '+asset);
}
console.log('HeartClear Letter 31 (HC v308): Arabic SHA-256 (2,488 words), English ('+enWords.length+' words), Tamil ('+taWords.length+' Tamil tokens), reader UI, Library and precache checks passed.');
