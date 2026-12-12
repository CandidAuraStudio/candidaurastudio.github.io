/* HeartClear Kitchen · Akmal's practical two-person recipe library.
   Adds a complete expandable set of detailed, bilingual home recipes to the existing search.
   Keeps the original catalog and recipe methods intact. No network, accounts or media changes. */
(function(){
'use strict';
if(window.HCKitchenAkmalGuidesV300)return;
const previousWorld=window.HCKitchenWorldRecipes;
if(!previousWorld)return;

const guides=[
{
 en:'Chicken Shawarma',
 ta:'சிக்கன் ஷவர்மா',
 aliases:'shawarma shavarma chicken wrap homemade shawarma accra simple budget',
 cuisines:['middleeastern'],
 yieldEn:'2 wraps · serves 2 people',
 yieldTa:'2 ஷவர்மா ரொட்டிகள் · 2 பேருக்கு',
 timeEn:'Preparation 25 minutes + 20 minutes marinating · Cooking 15 minutes',
 timeTa:'தயாரிப்பு 25 நிமிடம் + ஊறவைக்க 20 நிமிடம் · சமைக்க 15 நிமிடம்',
 ingredients:[
  ['Boneless chicken thigh or breast','300 g','எலும்பில்லாத கோழித் தொடை அல்லது நெஞ்சிறைச்சி','300 கிராம்'],
  ['Plain yoghurt','1 tbsp for marinade + ¼ cup for sauce','சாதாரண தயிர்','மரினேஷனுக்கு 1 மேசைக்கரண்டி + சாஸுக்கு ¼ கப்'],
  ['Plain flour (for homemade wraps)','1 cup','மைதா (வீட்டில் ரொட்டி செய்ய)','1 கப்'],
  ['Warm water for wrap dough','⅓ cup, plus up to 1 tbsp if needed','ரொட்டி மாவுக்கான வெதுவெதுப்பான நீர்','⅓ கப்; தேவைப்பட்டால் மேலும் 1 மேசைக்கரண்டி'],
  ['Cooking oil','2 tsp total','சமையல் எண்ணெய்','மொத்தம் 2 தேக்கரண்டி'],
  ['Lemon juice','1 tbsp for chicken + 1 tsp for sauce','எலுமிச்சைச் சாறு','கோழிக்கு 1 மேசைக்கரண்டி + சாஸுக்கு 1 தேக்கரண்டி'],
  ['Garlic','3 cloves','பூண்டு','3 பல்'],
  ['Curry powder','1 tsp','கறித்தூள்','1 தேக்கரண்டி'],
  ['Ground cumin','½ tsp','சீரகத்தூள்','½ தேக்கரண்டி'],
  ['Chilli powder or paprika','½ tsp, adjust to taste','மிளகாய்த்தூள் அல்லது பாப்ரிக்கா','½ தேக்கரண்டி; காரத்திற்கு ஏற்ப'],
  ['Black pepper','¼ tsp','மிளகுத்தூள்','¼ தேக்கரண்டி'],
  ['Salt','¼ tsp for chicken + a pinch for sauce','உப்பு','கோழிக்கு ¼ தேக்கரண்டி + சாஸுக்கு ஒரு சிட்டிகை'],
  ['Cabbage','1 cup, finely shredded','முட்டைக்கோஸ்','1 கப், மெல்லியதாக நறுக்கியது'],
  ['Carrot','½ medium, grated','கரட்','½ நடுத்தர அளவு, துருவியது'],
  ['Cucumber','¼ medium, optional','வெள்ளரிக்காய்','¼ நடுத்தர அளவு, விருப்பம்'],
  ['Small onion','½, thinly sliced','சிறிய வெங்காயம்','½, மெல்லியதாக நறுக்கியது'],
  ['Salt for wrap dough','¼ tsp','ரொட்டி மாவுக்கான உப்பு','¼ தேக்கரண்டி']
 ],
 steps:[
  ['Cut the chicken into thin strips, about 1 cm wide. Mix with 1 tbsp yoghurt, lemon juice, 2 crushed garlic cloves, curry powder, cumin, chilli, pepper and ¼ tsp salt. Cover and refrigerate for 20 minutes. Do not leave raw chicken at room temperature.','கோழியை சுமார் 1 செ.மீ. அகலமுள்ள நீளத் துண்டுகளாக வெட்டவும். 1 மேசைக்கரண்டி தயிர், எலுமிச்சைச் சாறு, நசுக்கிய 2 பூண்டு பற்கள், கறித்தூள், சீரகம், மிளகாய், மிளகு, ¼ தேக்கரண்டி உப்பு சேர்த்துக் கலக்கவும். மூடி குளிர்சாதனப் பெட்டியில் 20 நிமிடம் வைக்கவும். பச்சைக் கோழியை அறை வெப்பத்தில் வைக்க வேண்டாம்.'],
  ['For homemade wraps, mix the flour and ¼ tsp salt. Add 1 tsp oil and the warm water gradually. Knead for 3–4 minutes until soft and smooth, not wet or sticky. Cover and rest for 15 minutes. Ready-made flatbreads can be used instead.','வீட்டில் ரொட்டி செய்ய மைதா, ¼ தேக்கரண்டி உப்பு சேர்க்கவும். 1 தேக்கரண்டி எண்ணெய், வெதுவெதுப்பான நீரைச் சிறிது சிறிதாகச் சேர்க்கவும். மென்மையான, ஒட்டாத மாவாக 3–4 நிமிடம் பிசையவும். மூடி 15 நிமிடம் ஓய்வெடுக்க விடவும். தயாரான ஃப்ளாட்பிரெட்டையும் பயன்படுத்தலாம்.'],
  ['Divide the dough into 2 balls. Roll each into a thin circle about 20 cm wide. Heat a dry pan over medium heat. Cook each wrap for about 40–60 seconds per side, until small light-brown spots appear. Stack under a clean towel so they stay soft.','மாவை 2 உருண்டைகளாகப் பிரிக்கவும். ஒவ்வொன்றையும் சுமார் 20 செ.மீ. அகலமுள்ள மெல்லிய வட்டமாகத் தேய்க்கவும். எண்ணெய் இல்லாத தவாவை மிதமான சூட்டில் சூடாக்கவும். ஒவ்வொரு ரொட்டியையும் பக்கத்திற்கு சுமார் 40–60 விநாடிகள், சிறிய பழுப்பு புள்ளிகள் தோன்றும் வரை சுடவும். மென்மையாக இருக்க சுத்தமான துணியால் மூடி வைக்கவும்.'],
  ['Make the sauce: mix ¼ cup yoghurt with 1 finely crushed garlic clove, 1 tsp lemon juice and a pinch of salt. Keep chilled until serving.','சாஸ் செய்ய: ¼ கப் தயிரில் 1 நசுக்கிய பூண்டு பல், 1 தேக்கரண்டி எலுமிச்சைச் சாறு, ஒரு சிட்டிகை உப்பு சேர்த்துக் கலக்கவும். பரிமாறும் வரை குளிர்சாதனப் பெட்டியில் வைக்கவும்.'],
  ['Heat 1 tsp oil in a frying pan over medium-high heat. Spread the chicken in one layer. Cook for 3–4 minutes, turn and cook for another 4–6 minutes, stirring as needed. The thickest pieces must reach 74°C and have no raw centre.','வாணலியில் 1 தேக்கரண்டி எண்ணெயை மிதமானதை விடச் சற்று அதிகமான சூட்டில் சூடாக்கவும். கோழியை ஒரே அடுக்காகப் பரப்பவும். 3–4 நிமிடம் வதக்கி திருப்பி, மேலும் 4–6 நிமிடம் தேவைக்கேற்ப கிளறிச் சமைக்கவும். தடிமனான துண்டின் உட்பகுதி 74°C அடைய வேண்டும்; பச்சையாக இருக்கக்கூடாது.'],
  ['Put cabbage, carrot, cucumber and onion down the centre of each wrap. Add cooked chicken and yoghurt sauce. Fold the bottom up, fold in both sides and roll firmly. Toast seam-side down for 30–60 seconds if you want a lightly crisp finish.','ஒவ்வொரு ரொட்டியின் நடுவிலும் முட்டைக்கோஸ், கரட், வெள்ளரிக்காய், வெங்காயம் வைக்கவும். வெந்த கோழி, தயிர் சாஸ் சேர்க்கவும். கீழ் பகுதியை மேலே மடித்து, இரு பக்கங்களையும் மடித்து இறுக்கமாகச் சுருட்டவும். சற்று மொறுமொறுப்பாக வேண்டுமெனில் மடிப்பு உள்ள பக்கத்தை கீழே வைத்து 30–60 விநாடிகள் வாட்டவும்.']
 ],
 checks:[
  ['The wrap dough should feel soft and smooth. If it cracks, knead in 1 tsp water; if sticky, dust with a little flour. Chicken is ready only when it reaches 74°C.','ரொட்டி மாவு மென்மையாகவும் வழுவழுப்பாகவும் இருக்க வேண்டும். வெடித்தால் 1 தேக்கரண்டி நீர் சேர்த்து பிசையவும்; ஒட்டினால் சிறிது மைதா தூவவும். கோழி 74°C அடைந்த பிறகே வெந்ததாகக் கருதவும்.']
 ],
 swaps:[
  ['Chicken thigh stays juicier; chicken breast also works but can dry out if overcooked. Use ready-made wraps to save time. If yoghurt is unavailable, omit it from the chicken marinade and use a little extra lemon; the sauce can be skipped.','கோழித் தொடை இறைச்சி சாறுடன் இருக்கும்; நெஞ்சிறைச்சியும் பயன்படுத்தலாம், ஆனால் அதிகம் சமைத்தால் உலரும். நேரம் சேமிக்க தயாரான ரொட்டி பயன்படுத்தலாம். தயிர் இல்லையெனில் மரினேஷனில் அதைத் தவிர்த்து சிறிது கூடுதல் எலுமிச்சைச் சாறு சேர்க்கவும்; சாஸையும் தவிர்க்கலாம்.']
 ],
 safety:[
  ['Use a separate board and knife for raw chicken and salad vegetables. Wash hands and utensils after handling raw chicken. Refrigerate leftovers within 2 hours.','பச்சைக் கோழிக்கும் சாலட் காய்கறிகளுக்கும் தனித்த வெட்டுப்பலகை, கத்தி பயன்படுத்தவும். பச்சைக் கோழியைத் தொட்ட பிறகு கைகளையும் பாத்திரங்களையும் கழுவவும். மீதமுள்ள உணவை 2 மணி நேரத்திற்குள் குளிர்சாதனப் பெட்டியில் வைக்கவும்.']
 ],
 note:[
  ['This is a simple home-style shawarma inspired by Middle Eastern wraps, using everyday ingredients rather than a specialist seasoning mix.','இது மத்திய கிழக்கு ஷவர்மாவை அடிப்படையாகக் கொண்ட எளிய வீட்டுமுறை. சிறப்பு மசாலா கலவைக்கு பதிலாக அன்றாடப் பொருட்கள் பயன்படுத்தப்படுகின்றன.']
 ]
},
{
 en:'Chicken Pizza',
 ta:'சிக்கன் பீட்சா',
 aliases:'pizza pizzas homemade chicken pizza simple pan pizza oven pizza',
 cuisines:['italian'],
 yieldEn:'1 medium pizza, about 20 cm · serves 2 people',
 yieldTa:'சுமார் 20 செ.மீ. நடுத்தர பீட்சா 1 · 2 பேருக்கு',
 timeEn:'Preparation 20 minutes + dough rise 45–60 minutes · Baking 12–15 minutes',
 timeTa:'தயாரிப்பு 20 நிமிடம் + மாவு உப்ப 45–60 நிமிடம் · சுட 12–15 நிமிடம்',
 ingredients:[
  ['Plain flour','1 cup (about 125 g)','மைதா','1 கப் (சுமார் 125 கிராம்)'],
  ['Instant dry yeast','1 tsp','உடனடி உலர் ஈஸ்ட்','1 தேக்கரண்டி'],
  ['Sugar','1 tsp','சீனி','1 தேக்கரண்டி'],
  ['Salt','¼ tsp','உப்பு','¼ தேக்கரண்டி'],
  ['Warm water','⅓ cup, plus 1 tbsp only if needed','வெதுவெதுப்பான நீர்','⅓ கப்; தேவைப்பட்டால் மட்டும் 1 மேசைக்கரண்டி'],
  ['Cooking oil','1 tbsp for dough + 1 tsp for chicken','சமையல் எண்ணெய்','மாவுக்கு 1 மேசைக்கரண்டி + கோழிக்கு 1 தேக்கரண்டி'],
  ['Boneless chicken','120 g, cut small','எலும்பில்லாத கோழி','120 கிராம், சிறிய துண்டுகளாக'],
  ['Garlic','1 clove, crushed','பூண்டு','1 பல், நசுக்கியது'],
  ['Black pepper','¼ tsp','மிளகுத்தூள்','¼ தேக்கரண்டி'],
  ['Tomato paste or thick tomato sauce','2 tbsp','தக்காளி விழுது அல்லது கெட்டியான தக்காளிச் சாஸ்','2 மேசைக்கரண்டி'],
  ['Water to loosen tomato paste','1 tbsp','தக்காளி விழுதை இளக்க நீர்','1 மேசைக்கரண்டி'],
  ['Small onion','½, thinly sliced','சிறிய வெங்காயம்','½, மெல்லியதாக நறுக்கியது'],
  ['Green bell pepper','½, thinly sliced','பச்சைக் குடைமிளகாய்','½, மெல்லியதாக நறுக்கியது'],
  ['Grated cheese (mozzarella or any melting cheese)','½ cup (about 50 g)','துருவிய சீஸ் (மொசரெல்லா அல்லது உருகும் சீஸ்)','½ கப் (சுமார் 50 கிராம்)'],
  ['Dried oregano or mixed herbs','¼ tsp, optional','உலர் ஓரிகானோ அல்லது கலந்த மூலிகைத் தூள்','¼ தேக்கரண்டி, விருப்பம்']
 ],
 steps:[
  ['Mix the flour, yeast, sugar and salt in a bowl. Add 1 tbsp oil and most of the warm water. Mix, then add the remaining water only if the dough feels dry. Knead for 6–8 minutes until smooth and elastic. It should be soft and slightly tacky, not wet.','ஒரு பாத்திரத்தில் மைதா, ஈஸ்ட், சீனி, உப்பு சேர்த்துக் கலக்கவும். 1 மேசைக்கரண்டி எண்ணெய், பெரும்பாலான வெதுவெதுப்பான நீர் சேர்க்கவும். மாவு உலர்ந்திருந்தால் மீதமுள்ள நீரைச் சிறிது சேர்க்கவும். மென்மையாகவும் இழுவையாகவும் 6–8 நிமிடம் பிசையவும். மாவு மென்மையாகச் சற்றே ஒட்டும் பதத்தில் இருக்க வேண்டும்; நீர்த்திருக்கக் கூடாது.'],
  ['Lightly oil the bowl, place the dough inside and cover. Leave in a warm place for 45–60 minutes, or until it has visibly doubled in size. The dough, not the clock, tells you when it is ready.','பாத்திரத்தில் லேசாக எண்ணெய் தடவி மாவை வைக்கவும்; மூடி வெதுவெதுப்பான இடத்தில் 45–60 நிமிடம் வைக்கவும். மாவு கண்கூடாக இரட்டிப்பாக உப்பியதும் தயார். நேரத்தைவிட மாவின் வளர்ச்சியைக் கவனிக்கவும்.'],
  ['Cook the chicken before it goes on the pizza. Heat 1 tsp oil in a pan over medium heat. Add chicken, crushed garlic, pepper and a pinch of salt. Stir-fry for 6–8 minutes, or until the largest piece reaches 74°C. Set aside.','பீட்சா மேல் வைப்பதற்கு முன் கோழியைச் சமைக்க வேண்டும். வாணலியில் 1 தேக்கரண்டி எண்ணெயை மிதமான சூட்டில் சூடாக்கவும். கோழி, நசுக்கிய பூண்டு, மிளகு, ஒரு சிட்டிகை உப்பு சேர்க்கவும். 6–8 நிமிடம் வதக்கவும் அல்லது பெரிய துண்டு 74°C அடையும் வரை சமைக்கவும். தனியாக வைக்கவும்.'],
  ['Preheat the oven to 220°C for at least 15 minutes. Roll or press the dough into a circle about 20 cm wide. Place on a lightly oiled or lined tray; make the edge slightly thicker.','ஓவனை குறைந்தது 15 நிமிடம் 220°C-க்கு முன்கூட்டியே சூடாக்கவும். மாவை சுமார் 20 செ.மீ. வட்டமாகத் தேய்க்கவும் அல்லது கையால் அழுத்திப் பரப்பவும். லேசாக எண்ணெய் தடவிய அல்லது பேக்கிங் தாள் போட்ட தட்டில் வைத்து ஓரத்தைச் சற்றுத் தடிமனாக விடவும்.'],
  ['Mix tomato paste with 1 tbsp water and spread a thin layer over the base, leaving a small border. Add onion, pepper and cooked chicken. Finish with grated cheese and oregano. Do not overload the base; too much topping can leave the middle wet.','தக்காளி விழுதில் 1 மேசைக்கரண்டி நீர் கலந்து, ஓரத்தில் சிறிது இடம் விட்டு மெல்லிய அடுக்காகத் தடவவும். வெங்காயம், குடைமிளகாய், வெந்த கோழி சேர்க்கவும். மேலே துருவிய சீஸ், ஓரிகானோ தூவவும். அதிகப் பொருட்கள் குவிக்க வேண்டாம்; நடுப்பகுதி ஈரமாகிவிடும்.'],
  ['Bake for 12–15 minutes. Check that the crust is golden underneath and the cheese is melted and bubbling. Rest for 2 minutes before slicing. Oven temperatures vary, so add a few minutes if the base is still pale or soft.','12–15 நிமிடம் சுடவும். அடிப்பகுதி பொன்னிறமாகவும் சீஸ் உருகி குமிழியிடும் நிலையிலும் உள்ளதா பார்க்கவும். வெட்டுவதற்கு முன் 2 நிமிடம் வைக்கவும். ஓவனின் சூடு மாறுபடும்; அடிப்பகுதி வெளிறியோ மென்மையாகவோ இருந்தால் மேலும் சில நிமிடம் சுடவும்.']
 ],
 checks:[
  ['The risen dough should look roughly twice its original size. The finished crust should be golden underneath, not pale or doughy in the centre.','உப்பிய மாவு தொடக்க அளவைவிட சுமார் இரட்டிப்பாகத் தோன்ற வேண்டும். சுட்ட பீட்சாவின் அடிப்பகுதி பொன்னிறமாக இருக்க வேண்டும்; நடுவில் பச்சை மாவுப் பதம் இருக்கக்கூடாது.']
 ],
 swaps:[
  ['If mozzarella is expensive, use a small amount of any cheese that melts. If there is no tomato paste, cook 1 chopped tomato in a pan until thick, then cool it before spreading. For a pan pizza, cook the plain base on medium-low for 2–3 minutes, turn it, add toppings, cover and cook on low for 8–10 minutes until the base is done and cheese melts.','மொசரெல்லா விலை அதிகமெனில் உருகக்கூடிய எந்தச் சீஸையும் சிறிதளவு பயன்படுத்தலாம். தக்காளி விழுது இல்லையெனில் 1 நறுக்கிய தக்காளியை வாணலியில் கெட்டியாகும் வரை சமைத்து ஆறவைத்து தடவவும். தவாவில் செய்ய, வெறும் மாவை மிதமான-குறைந்த சூட்டில் 2–3 நிமிடம் சுட்டு திருப்பவும். மேல்பொருட்கள் வைத்து மூடி குறைந்த சூட்டில் 8–10 நிமிடம், அடிப்பகுதி வெந்து சீஸ் உருகும் வரை சமைக்கவும்.']
 ],
 safety:[
  ['Cook chicken fully before topping the pizza; the largest piece should reach 74°C. Use oven gloves and let the hot tray cool in a safe place.','பீட்சா மேல் வைப்பதற்கு முன் கோழியை முழுமையாக வேகவைக்கவும்; பெரிய துண்டு 74°C அடைய வேண்டும். ஓவன் கையுறைகளைப் பயன்படுத்தி சூடான தட்டைப் பாதுகாப்பான இடத்தில் ஆறவிடவும்.']
 ],
 note:[
  ['A simple home-style chicken pizza. It is not intended to represent a specialist regional Italian pizza.','இது எளிய வீட்டுமுறை சிக்கன் பீட்சா; குறிப்பிட்ட பாரம்பரிய இத்தாலிய பீட்சா முறையைப் பிரதிநிதித்துவப்படுத்துவதாகக் கூறப்படவில்லை.']
 ]
},
{
 en:'Pepper Chicken',
 ta:'மிளகுக் கோழி',
 aliases:'black pepper chicken pepper fry dry pepper chicken tamil srilankan chicken',
 cuisines:['tamil','srilankantamil'],
 yieldEn:'Serves 2 people',
 yieldTa:'2 பேருக்கு',
 timeEn:'Preparation 15 minutes · Cooking 20–25 minutes',
 timeTa:'தயாரிப்பு 15 நிமிடம் · சமைக்க 20–25 நிமிடம்',
 ingredients:[
  ['Boneless chicken thigh','300 g, cut into bite-size pieces','எலும்பில்லாத கோழித் தொடை இறைச்சி','300 கிராம், சிறிய துண்டுகளாக'],
  ['Onion','1 medium','வெங்காயம்','1 நடுத்தர அளவு'],
  ['Tomato','1 small','தக்காளி','1 சிறியது'],
  ['Garlic','3 cloves','பூண்டு','3 பல்'],
  ['Fresh ginger','2 cm piece, grated','இஞ்சி','2 செ.மீ. துண்டு, துருவியது'],
  ['Black pepper','1½ tsp, coarsely crushed and divided','மிளகுத்தூள்','1½ தேக்கரண்டி, கொரகொரப்பாக இடித்து இரண்டாகப் பிரிக்கவும்'],
  ['Cumin seeds','½ tsp','சீரகம்','½ தேக்கரண்டி'],
  ['Turmeric','¼ tsp','மஞ்சள் தூள்','¼ தேக்கரண்டி'],
  ['Curry leaves','1 sprig','கறிவேப்பிலை','1 கொத்து'],
  ['Green chilli','1, optional','பச்சை மிளகாய்','1, விருப்பம்'],
  ['Cooking oil','1 tbsp','சமையல் எண்ணெய்','1 மேசைக்கரண்டி'],
  ['Water','2–3 tbsp, only if needed','தண்ணீர்','2–3 மேசைக்கரண்டி; தேவைப்பட்டால் மட்டும்'],
  ['Salt','¼ tsp to start, then taste','உப்பு','முதலில் ¼ தேக்கரண்டி; பின்னர் சுவைக்கேற்ப']
 ],
 steps:[
  ['Pat the chicken dry and cut into even 2–3 cm pieces. Mix with turmeric, half the crushed pepper and a little salt. Keep covered in the refrigerator for 10 minutes while you prepare the vegetables.','கோழியைத் துடைத்து 2–3 செ.மீ. ஒரே அளவுள்ள துண்டுகளாக வெட்டவும். மஞ்சள், இடித்த மிளகில் பாதி, சிறிது உப்பு சேர்த்துக் கலக்கவும். காய்கறி தயாரிக்கும் போது மூடி குளிர்சாதனப் பெட்டியில் 10 நிமிடம் வைக்கவும்.'],
  ['Heat oil in a pan over medium heat. Add cumin seeds for about 20 seconds, just until fragrant. Add curry leaves, sliced onion and green chilli. Cook for 5–7 minutes until the onion softens and begins to turn golden.','வாணலியில் எண்ணெயை மிதமான சூட்டில் சூடாக்கவும். சீரகத்தைச் சேர்த்து சுமார் 20 விநாடிகள் மணம் வரும் வரை தாளிக்கவும். கறிவேப்பிலை, நறுக்கிய வெங்காயம், பச்சை மிளகாய் சேர்க்கவும். வெங்காயம் மென்மையாகி பொன்னிறமாகத் தொடங்கும் வரை 5–7 நிமிடம் வதக்கவும்.'],
  ['Add crushed garlic and ginger; stir for 30–45 seconds. Add the chopped tomato and cook for 3–4 minutes until it softens into a thick masala. If it sticks, add 1 tbsp water.','நசுக்கிய பூண்டு, இஞ்சி சேர்த்து 30–45 விநாடிகள் கிளறவும். நறுக்கிய தக்காளி சேர்த்து 3–4 நிமிடம் மென்மையாகி கெட்டியான மசாலாவாகும் வரை சமைக்கவும். ஒட்டினால் 1 மேசைக்கரண்டி நீர் சேர்க்கவும்.'],
  ['Add the chicken and mix until coated. Cook uncovered for 4 minutes, stirring. Add 1–2 tbsp water only if the pan is dry, cover and cook over medium-low heat for another 6–10 minutes. The thickest piece must reach 74°C.','கோழியைச் சேர்த்து மசாலா முழுவதும் படியுமாறு கலக்கவும். மூடாமல் 4 நிமிடம் இடையிடையே கிளறிச் சமைக்கவும். வாணலி உலர்ந்தால் மட்டும் 1–2 மேசைக்கரண்டி நீர் சேர்த்து மூடி மிதமான-குறைந்த சூட்டில் மேலும் 6–10 நிமிடம் சமைக்கவும். தடிமனான துண்டு 74°C அடைய வேண்டும்.'],
  ['Remove the lid. Add the remaining crushed pepper and cook for 2–4 minutes, turning the chicken so the masala clings to it. Stop when the gravy is reduced and coats the pieces; do not let the spices burn.','மூடியை அகற்றவும். மீதமுள்ள இடித்த மிளகைச் சேர்த்து 2–4 நிமிடம் கோழியைத் திருப்பிக் கிளறவும். மசாலா கெட்டியாகி கோழியில் ஒட்டியதும் நிறுத்தவும்; மசாலா கருக விட வேண்டாம்.']
 ],
 checks:[
  ['The finished pepper chicken should be glossy and nearly dry, with masala clinging to each piece. If it looks watery, simmer uncovered briefly; if it is too dry, add 1 tbsp hot water.','வெந்த மிளகுக் கோழி லேசாகப் பளபளப்பாகவும் கிட்டத்தட்ட நீரில்லாமலும், மசாலா ஒவ்வொரு துண்டிலும் ஒட்டிய நிலையிலும் இருக்க வேண்டும். நீர்த்திருந்தால் மூடாமல் சிறிது நேரம் கொதிக்க விடவும்; மிக உலர்ந்தால் 1 மேசைக்கரண்டி சூடான நீர் சேர்க்கவும்.']
 ],
 swaps:[
  ['Chicken breast can replace thigh, but cut it evenly and check early so it does not dry out. If cumin seeds are unavailable, use ¼ tsp ground cumin instead.','கோழித் தொடைக்கு பதிலாக நெஞ்சிறைச்சி பயன்படுத்தலாம்; ஒரே அளவில் வெட்டி உலராமல் இருக்க விரைவில் வெந்ததைக் சரிபார்க்கவும். சீரகம் முழுதாக இல்லையெனில் ¼ தேக்கரண்டி சீரகத்தூள் பயன்படுத்தலாம்.']
 ],
 safety:[
  ['Keep raw chicken separate from cooked food and salad. Wash hands and utensils after handling it. Cook the thickest piece to 74°C.','பச்சைக் கோழியை வெந்த உணவு மற்றும் சாலட்டிலிருந்து தனியாக வைக்கவும். கைகளையும் பாத்திரங்களையும் கழுவவும். தடிமனான கோழித் துண்டு 74°C அடையும் வரை சமைக்கவும்.']
 ],
 note:[
  ['This is a measured two-person adaptation of the earlier no-milk pepper chicken outline. The earlier note specified half a chicken and 1½ teaspoons of black pepper; the remaining quantities here are practical estimates, not a verbatim record of your original recipe.','இது முன்பு பேசிய பால் சேர்க்காத மிளகுக் கோழி முறையின் இருவருக்கான அளவிட்ட வடிவம். முன் குறிப்பில் அரைக் கோழி, 1½ தேக்கரண்டி மிளகு குறிப்பிடப்பட்டிருந்தது; மற்ற அளவுகள் நடைமுறை மதிப்பீடுகள் மட்டுமே, உங்கள் அசல் செய்முறையின் சொற்சொறான பதிவு அல்ல.']
 ]
},
{
 en:'Paruppu Vadai',
 ta:'பருப்பு வடை',
 aliases:'paruppu vadai masala vadai chana dal fritter dhal vadai kadalai paruppu vadai',
 cuisines:['tamil','srilankantamil'],
 yieldEn:'8 small vadai · serves 2 as a snack',
 yieldTa:'8 சிறிய வடைகள் · 2 பேருக்கான சிற்றுண்டி',
 timeEn:'Soaking 2 hours · Preparation 15 minutes · Frying 10–15 minutes',
 timeTa:'ஊறவைக்க 2 மணி நேரம் · தயாரிப்பு 15 நிமிடம் · பொரிக்க 10–15 நிமிடம்',
 ingredients:[
  ['Chana dal (Bengal gram)','½ cup (about 100 g)','கடலைப் பருப்பு','½ கப் (சுமார் 100 கிராம்)'],
  ['Small onion','1, finely chopped','சிறிய வெங்காயம்','1, பொடியாக நறுக்கியது'],
  ['Green chilli','1, finely chopped','பச்சை மிளகாய்','1, பொடியாக நறுக்கியது'],
  ['Dried red chilli','1','காய்ந்த சிவப்பு மிளகாய்','1'],
  ['Curry leaves','8 leaves, finely chopped','கறிவேப்பிலை','8 இலைகள், பொடியாக நறுக்கியது'],
  ['Fresh coriander','1 tbsp, chopped','கொத்தமல்லித்தழை','1 மேசைக்கரண்டி, நறுக்கியது'],
  ['Fennel seeds','½ tsp','சோம்பு','½ தேக்கரண்டி'],
  ['Salt','¼ tsp, adjust to taste','உப்பு','¼ தேக்கரண்டி; சுவைக்கேற்ப'],
  ['Rice flour (only if mixture is too wet)','1 tbsp','அரிசி மாவு (கலவை மிக ஈரமாக இருந்தால் மட்டும்)','1 மேசைக்கரண்டி'],
  ['Cooking oil for frying','Enough for a safe 3–4 cm depth in a small pan','பொரிக்க எண்ணெய்','சிறிய பாத்திரத்தில் 3–4 செ.மீ. ஆழம் வரும் அளவு']
 ],
 steps:[
  ['Wash the dal until the water is less cloudy. Cover with plenty of cool water and soak for 2 hours. Drain very well, then leave in a sieve for 10 minutes. Wet dal makes the mixture difficult to shape.','பருப்பை நீர் அதிகம் கலங்காத வரை கழுவவும். நிறைய குளிர்ந்த நீரில் மூடி 2 மணி நேரம் ஊறவைக்கவும். நன்றாக வடித்து சல்லடையில் 10 நிமிடம் வைக்கவும். அதிக ஈரமுள்ள பருப்பை வடையாகத் தட்டுவது கடினம்.'],
  ['Reserve 1 tbsp whole soaked dal. Grind the rest with the dried red chilli and fennel using short pulses. Keep the mixture coarse with visible small dal pieces; do not turn it into a smooth paste. Avoid adding water.','ஊறிய முழுப் பருப்பில் 1 மேசைக்கரண்டி தனியாக வைக்கவும். மீதியை காய்ந்த மிளகாய், சோம்புடன் மிக்ஸியில் சிறு இடைவெளிப் பல்ஸ்களாக அரைக்கவும். சிறிய பருப்புத் துண்டுகள் தெரியும் கொரகொரப்பான கலவையாக இருக்க வேண்டும்; மிருதுவான விழுதாக்க வேண்டாம். நீர் சேர்க்க வேண்டாம்.'],
  ['Mix in the reserved whole dal, onion, green chilli, curry leaves, coriander and salt. Squeeze a handful: it should hold together. If it is noticeably wet, add the optional rice flour a little at a time.','தனியாக வைத்த பருப்பு, வெங்காயம், பச்சை மிளகாய், கறிவேப்பிலை, கொத்தமல்லி, உப்பு சேர்த்துக் கலக்கவும். ஒரு கைப்பிடி எடுத்து அழுத்திப் பார்க்கவும்; ஒன்றாகப் பிடிக்க வேண்டும். கலவை மிகவும் ஈரமாக இருந்தால் மட்டும் அரிசி மாவைச் சிறிது சிறிதாகச் சேர்க்கவும்.'],
  ['Divide into 8 portions. Wet your palms lightly, roll each portion and flatten to about 5 cm wide and 8–10 mm thick. Keep the edges uncracked so they do not break in the oil.','8 பகுதிகளாகப் பிரிக்கவும். கைகளில் லேசாக நீர் தடவி உருண்டையாக்கி சுமார் 5 செ.மீ. அகலமும் 8–10 மி.மீ. தடிமனும் உள்ள தட்டையான வடைகளாகத் தட்டவும். எண்ணெயில் உடையாமல் இருக்க ஓரங்களில் வெடிப்பு இல்லாமல் செய்யவும்.'],
  ['With an adult supervising the hot-oil step, heat the oil to about 170°C. Fry only a few vadai at a time for about 4–5 minutes total, turning once, until deep golden and crisp. Keep the heat moderate so the centre cooks before the outside gets too dark.','சூடான எண்ணெயில் பொரிக்கும் படியை பெரியவர் கண்காணிக்க வேண்டும். எண்ணெயை சுமார் 170°C வரை சூடாக்கவும். ஒரே நேரத்தில் சில வடைகள் மட்டும் போட்டு, ஒரு முறை திருப்பி மொத்தம் சுமார் 4–5 நிமிடம் ஆழ்ந்த பொன்னிறமாகவும் மொறுமொறுப்பாகவும் பொரிக்கவும். வெளிப்புறம் கருகுவதற்கு முன் உள்ளே வேக மிதமான சூட்டை வைத்திருக்கவும்.'],
  ['Lift out with a slotted spoon and drain on a rack or paper towel. Break open the first vadai to check that the centre is cooked, not raw or pasty. Adjust the heat or thickness before frying the rest.','துளையுள்ள கரண்டியால் எடுத்து வலைத் தட்டிலோ சமையல் தாளிலோ எண்ணெய் வடிக்க வைக்கவும். முதல் வடையை உடைத்து நடுப்பகுதி பச்சையாகவோ பிசுபிசுப்பாகவோ இல்லாமல் வெந்துள்ளதா பார்க்கவும். மீதியைப் பொரிப்பதற்கு முன் சூடு அல்லது தடிமனைச் சரிசெய்யவும்.']
 ],
 checks:[
  ['A coarse mixture makes a textured vadai. If the mixture is dry and crumbles, mix in 1 tsp water; if wet, add only a little rice flour. Do not add a lot of flour or the vadai becomes heavy.','கொரகொரப்பான கலவை வடைக்கு நல்ல பதம் தரும். கலவை உலர்ந்து உதிர்ந்தால் 1 தேக்கரண்டி நீர் சேர்க்கவும்; ஈரமாக இருந்தால் சிறிதளவு அரிசி மாவு சேர்க்கவும். அதிக மாவு சேர்த்தால் வடை கனமாகிவிடும்.']
 ],
 swaps:[
  ['If fresh coriander is unavailable, leave it out. If you prefer less heat, remove the green chilli seeds or omit the chilli.','புதிய கொத்தமல்லி இல்லையெனில் தவிர்க்கலாம். காரம் குறைவாக வேண்டுமெனில் பச்சை மிளகாயின் விதைகளை நீக்கவும் அல்லது மிளகாயைத் தவிர்க்கவும்.']
 ],
 safety:[
  ['Hot oil can splash. Keep the pan no more than half full, lower vadai gently away from you, never add wet mixture to hot oil, and do not leave the pan unattended.','சூடான எண்ணெய் தெறிக்கலாம். பாத்திரத்தை பாதிக்கு மேல் நிரப்ப வேண்டாம். வடைகளை உங்களிடமிருந்து விலகியபடி மெதுவாக விடவும். ஈரமான கலவையை எண்ணெயில் வீச வேண்டாம்; அடுப்பை கவனிக்காமல் விட வேண்டாம்.']
 ],
 note:[
  ['A home-style Tamil paruppu vadai. Grinding coarsely and draining the dal well are the main texture controls.','தமிழ் வீட்டுமுறை பருப்பு வடை. பருப்பை நன்றாக வடிப்பதும் கொரகொரப்பாக அரைப்பதும் சரியான பதத்திற்கான முக்கிய அம்சங்கள்.']
 ]
}
];

function pair(lines,en,ta){
 lines.push(en,ta);
}
function formatRecipe(r){
 const lines=[];
 pair(lines,r.en,r.ta);
 pair(lines,'Yield: '+r.yieldEn,'அளவு: '+r.yieldTa);
 pair(lines,'Time: '+r.timeEn,'நேரம்: '+r.timeTa);
 pair(lines,'Measures: 1 standard cup = 240 ml; 1 tablespoon = 15 ml; 1 teaspoon = 5 ml.','அளவுகள்: 1 சாதாரண கப் = 240 மி.லி.; 1 மேசைக்கரண்டி = 15 மி.லி.; 1 தேக்கரண்டி = 5 மி.லி.');
 lines.push('INGREDIENTS / தேவையான பொருட்கள்');
 r.ingredients.forEach(x=>pair(lines,'• '+x[0]+': '+x[1],'  '+x[2]+': '+x[3]));
 lines.push('METHOD / செய்முறை');
 r.steps.forEach((x,i)=>pair(lines,(i+1)+'. '+x[0],x[1]));
 lines.push('COOKING CHECK / பதம் மற்றும் வெந்த நிலை');
 r.checks.forEach(x=>pair(lines,x[0],x[1]));
 lines.push('SIMPLE SWAPS / எளிய மாற்றுகள்');
 r.swaps.forEach(x=>pair(lines,x[0],x[1]));
 lines.push('FOOD SAFETY / உணவுப் பாதுகாப்பு');
 r.safety.forEach(x=>pair(lines,x[0],x[1]));
 if(r.note&&r.note.length){
  lines.push('ABOUT THIS VERSION / இந்தச் செய்முறை பற்றி');
  r.note.forEach(x=>pair(lines,x[0],x[1]));
 }
 lines.push('HeartClear Kitchen · Akmal recipe standard: exact quantities for two, practical household measures, clear cooking cues and simple substitutions.');
 lines.push('HeartClear Kitchen · அக்மல் சமையல் முறை: இருவருக்கான துல்லிய அளவுகள், வீட்டுக் கப் மற்றும் கரண்டி அளவுகள், தெளிவான பதச் சோதனைகள், எளிய மாற்றுகள்.');
 return {
  en:r.en,ta:r.ta,text:lines.join('\n'),source:'Akmal detailed home recipe',
  servings:2,measurements:{cupMl:240,tablespoonMl:15,teaspoonMl:5},cuisines:r.cuisines
 };
}

const oldCatalog=typeof previousWorld.catalog==='function'?previousWorld.catalog.bind(previousWorld):()=>[];
const oldDetail=typeof previousWorld.detail==='function'?previousWorld.detail.bind(previousWorld):()=>null;
window.HCKitchenWorldRecipes=Object.assign({},previousWorld,{
 catalog:function(){
  const existing=oldCatalog()||[];
  const known=new Set(existing.map(x=>String(x.en||'').toLowerCase()));
  return existing.concat(guides.filter(x=>!known.has(x.en.toLowerCase())).map(x=>({
   en:x.en,ta:x.ta,aliases:x.aliases,cuisines:x.cuisines,source:'world',servings:2
  })));
 },
 detail:function(name){
  const key=String(name||'').toLowerCase();
  const match=guides.find(x=>x.en.toLowerCase()===key||x.aliases.split(/\s+/).includes(key));
  return match?formatRecipe(match):oldDetail(name);
 }
});

// Replace the one-line generic pancake entry with the detailed two-person guide.

guides.push(
{
 en:'Baby Octopus Curry', ta:'சிறிய ஆக்டோபஸ் குழம்பு',
 aliases:'baby octopus octopus curry seafood curry tamil sri lankan kanavai',
 cuisines:['srilankantamil','tamil'],
 yieldEn:'2 generous portions · serves 2 people', yieldTa:'2 பேருக்கு 2 பரிமாறல்கள்',
 timeEn:'Preparation 15 minutes · Cooking about 30–50 minutes, until tender',
 timeTa:'தயாரிப்பு 15 நிமிடம் · மென்மையாகும் வரை சுமார் 30–50 நிமிடம்',
 ingredients:[
  ['Cleaned baby octopus','350–400 g, drained','சுத்தம் செய்த சிறிய ஆக்டோபஸ்','350–400 கிராம், நீர் வடித்தது'],
  ['Small onion','1, thinly sliced','சிறிய வெங்காயம்','1, மெல்லியதாக நறுக்கியது'],
  ['Tomato','1 small, chopped','தக்காளி','1 சிறியது, நறுக்கியது'],
  ['Garlic','4 cloves, crushed','பூண்டு','4 பல், நசுக்கியது'],
  ['Fresh ginger','2 cm piece, grated','இஞ்சி','2 செ.மீ. துண்டு, துருவியது'],
  ['Green chilli','1, slit lengthwise','பச்சை மிளகாய்','1, நீளவாக்கில் கீறியது'],
  ['Curry leaves','1 sprig','கறிவேப்பிலை','1 கொத்து'],
  ['Sunflower oil','1 tbsp','சூரியகாந்தி எண்ணெய்','1 மேசைக்கரண்டி'],
  ['Mustard seeds','¼ tsp','கடுகு','¼ தேக்கரண்டி'],
  ['Fennel seeds','½ tsp','சோம்பு','½ தேக்கரண்டி'],
  ['Fenugreek seeds','1 small pinch','வெந்தயம்','1 சிறிய சிட்டிகை'],
  ['Turmeric','¼ tsp','மஞ்சள் தூள்','¼ தேக்கரண்டி'],
  ['Chilli powder','¾ tsp, adjust to taste','மிளகாய்த்தூள்','¾ தேக்கரண்டி; காரத்திற்கு ஏற்ப'],
  ['Coriander powder','1 tsp','மல்லித்தூள்','1 தேக்கரண்டி'],
  ['Black pepper','¼ tsp','மிளகுத்தூள்','¼ தேக்கரண்டி'],
  ['Tamarind','1 tsp, soaked in ¼ cup warm water and strained','புளி','1 தேக்கரண்டி; ¼ கப் வெந்நீரில் ஊறவைத்து வடிகட்டியது'],
  ['Coconut milk','⅓ cup (80 ml), optional','தேங்காய்ப்பால்','⅓ கப் (80 மி.லி.), விருப்பம்'],
  ['Water','Up to ½ cup (120 ml), only if the pan becomes dry','நீர்','½ கப் (120 மி.லி.) வரை; கடாய் வறண்டால் மட்டும்'],
  ['Salt','½ tsp to start, then adjust','உப்பு','முதலில் ½ தேக்கரண்டி; பின்னர் தேவைக்கேற்ப']
 ],
 steps:[
  ['Keep the cleaned octopus chilled until preparation. Drain well and pat dry. Leave very small pieces whole; cut unusually large pieces into similar sizes so they cook evenly.','சமைக்கத் தொடங்கும் வரை சுத்தம் செய்த ஆக்டோபஸை குளிர்சாதனப் பெட்டியில் வைக்கவும். நீரை வடித்து துடைக்கவும். சிறிய துண்டுகளை முழுதாக விடவும்; மிகப் பெரிய துண்டுகளை ஒரே அளவாக வெட்டவும்.'],
  ['Heat oil in a heavy pan over medium heat. Add mustard seeds; when they pop, add fennel, fenugreek and curry leaves. Add onion and cook for 4–5 minutes until soft.','கனமான கடாயில் எண்ணெயை மிதமான சூட்டில் சூடாக்கவும். கடுகு வெடித்ததும் சோம்பு, வெந்தயம், கறிவேப்பிலை சேர்க்கவும். வெங்காயம் சேர்த்து 4–5 நிமிடம் மென்மையாகும் வரை வதக்கவும்.'],
  ['Add garlic, ginger and green chilli. Stir for 30 seconds. Add tomato and cook until it softens and begins to break down.','பூண்டு, இஞ்சி, பச்சை மிளகாய் சேர்த்து 30 விநாடிகள் வதக்கவும். தக்காளி சேர்த்து மென்மையாகி மசியும் வரை சமைக்கவும்.'],
  ['Lower the heat. Add turmeric, chilli powder, coriander powder and black pepper. Stir for 20–30 seconds so the spices become fragrant without burning.','தீயைக் குறைக்கவும். மஞ்சள், மிளகாய்த்தூள், மல்லித்தூள், மிளகு சேர்த்து 20–30 விநாடிகள் மணம் வரும் வரை கிளறவும்; மசாலா கருக விட வேண்டாம்.'],
  ['Add octopus and salt. Mix until coated, cover and cook over low heat. Octopus releases liquid as it cooks, so do not pour in all the water at once. Check and stir every 8–10 minutes; add a splash of water only if the pan is sticking.','ஆக்டோபஸ், உப்பு சேர்த்து மசாலா படியக் கலக்கவும். மூடி குறைந்த தீயில் சமைக்கவும். ஆக்டோபஸ் வெந்தபோது நீர் விடும்; எல்லா நீரையும் ஒரே நேரத்தில் ஊற்ற வேண்டாம். 8–10 நிமிடங்களுக்கு ஒருமுறை பார்த்துக் கிளறவும்; அடியில் ஒட்டினால் மட்டும் சிறிது நீர் சேர்க்கவும்.'],
  ['When the thickest pieces are nearly tender, add strained tamarind water and simmer for 5 minutes. Add coconut milk if using and simmer gently for 3–4 minutes; do not boil hard.','தடிமனான துண்டுகள் கிட்டத்தட்ட மென்மையானதும் வடிகட்டிய புளிநீரைச் சேர்த்து 5 நிமிடம் சுண்டவிடவும். தேங்காய்ப்பால் பயன்படுத்தினால் சேர்த்து 3–4 நிமிடம் மெதுவாகச் சூடாக்கவும்; பலமாகக் கொதிக்க விட வேண்டாம்.'],
  ['Taste and adjust salt and chilli. Simmer uncovered for 2–3 minutes if the gravy needs thickening. Rest for 5 minutes before serving with rice.','உப்பு, காரம் சரிபார்த்து மாற்றவும். குழம்பு கெட்டியாக வேண்டுமெனில் மூடியின்றி மேலும் 2–3 நிமிடம் சுண்டவிடவும். சாதத்துடன் பரிமாறுவதற்கு முன் 5 நிமிடம் வைக்கவும்.']
 ],
 checks:[
  ['Do not judge tenderness by colour alone. Press the thickest section with a fork: it should be easy to pierce, not hard or rubbery. If still firm, continue low cooking in 5–10 minute intervals and recheck. The gravy should lightly coat a spoon.','நிறத்தை மட்டும் வைத்து மென்மையை முடிவு செய்ய வேண்டாம். தடிமனான பகுதியை முள்கரண்டியால் குத்திப் பார்க்கவும்: எளிதாகக் குத்தப்பட வேண்டும்; கடினமாகவோ ரப்பர் போலவோ இருக்கக்கூடாது. இன்னும் இறுக்கமாக இருந்தால் குறைந்த தீயில் 5–10 நிமிடம் கூடுதலாகச் சமைத்து மீண்டும் பார்க்கவும். குழம்பு கரண்டியில் லேசாகப் படிய வேண்டும்.']
 ],
 swaps:[
  ['Coconut milk is optional. Leave it out for a sharper tamarind-and-pepper gravy, or add up to ½ cup for a milder finish. If using a larger octopus, allow more cooking time rather than raising the heat.','தேங்காய்ப்பால் விருப்பமானது. புளி, மிளகு சுவை அதிகமாக வேண்டுமெனில் தவிர்க்கவும்; மென்மையான சுவைக்கு ½ கப் வரை சேர்க்கலாம். பெரிய ஆக்டோபஸ் என்றால் தீயை அதிகரிக்காமல் நேரத்தை அதிகரிக்கவும்.']
 ],
 safety:[
  ['Buy seafood from a reliable chilled source. Thaw frozen octopus in the refrigerator, not on the counter. Keep raw seafood separate from ready-to-eat foods, wash hands and utensils after handling, cook until fully done and piping hot, and refrigerate leftovers within 2 hours.','நம்பகமான இடத்தில் குளிரில் பாதுகாக்கப்பட்ட கடலுணவை வாங்கவும். உறைந்த ஆக்டோபஸை மேசையில் அல்ல, குளிர்சாதனப் பெட்டியில் கரைக்கவும். பச்சைக் கடலுணவை சாப்பிடத் தயாரான உணவுகளிலிருந்து தனியாக வைக்கவும். கையாண்ட பிறகு கைகள், பாத்திரங்களை கழுவி, முழுமையாக வெந்து நன்றாகச் சூடாக இருக்கும் வரை சமைக்கவும். மீதியை 2 மணி நேரத்திற்குள் குளிர்சாதனப் பெட்டியில் வைக்கவும்.']
 ],
 note:[
  ['A home-style Tamil-inspired octopus gravy based on the ingredients and cooking sequence discussed in our dinner session. Octopus size changes the cooking time, so tenderness is the final test.','நமது இரவு உணவு உரையாடலில் பேசிய பொருட்கள், சமையல் வரிசையை அடிப்படையாகக் கொண்ட தமிழ் வீட்டுமுறை ஆக்டோபஸ் குழம்பு. ஆக்டோபஸின் அளவுக்கு ஏற்ப நேரம் மாறும்; மென்மையே இறுதி சோதனை.']
 ]
},
{
 en:'Tamil Masala Fish Fry', ta:'தமிழ் மசாலா மீன் பொரியல்',
 aliases:'fish fry meen varuval tamil masala fish shallow fried small fish',
 cuisines:['srilankantamil','tamil'],
 yieldEn:'6 small fish · serves 2 people', yieldTa:'6 சிறிய மீன்கள் · 2 பேருக்கு',
 timeEn:'Preparation 15 minutes + marinating 20–30 minutes · Frying 10–14 minutes, depending on thickness',
 timeTa:'தயாரிப்பு 15 நிமிடம் + ஊறவைத்தல் 20–30 நிமிடம் · மீனின் தடிமனைப் பொறுத்து வறுக்க 10–14 நிமிடம்',
 ingredients:[
  ['Small whole fish','6 cleaned fish, about 300–400 g total','சிறிய முழு மீன்','சுத்தம் செய்த 6 மீன்கள்; மொத்தம் சுமார் 300–400 கிராம்'],
  ['Ginger-garlic paste','1 tbsp','இஞ்சி–பூண்டு விழுது','1 மேசைக்கரண்டி'],
  ['Chilli powder','1 tsp','மிளகாய்த்தூள்','1 தேக்கரண்டி'],
  ['Turmeric','¼ tsp','மஞ்சள் தூள்','¼ தேக்கரண்டி'],
  ['Coriander powder','½ tsp','மல்லித்தூள்','½ தேக்கரண்டி'],
  ['Black pepper','½ tsp, ground','மிளகுத்தூள்','½ தேக்கரண்டி, தூளாக்கியது'],
  ['Fennel powder','½ tsp','சோம்புத்தூள்','½ தேக்கரண்டி'],
  ['Cumin powder','¼ tsp','சீரகத்தூள்','¼ தேக்கரண்டி'],
  ['Lemon juice','1 tbsp','எலுமிச்சைச் சாறு','1 மேசைக்கரண்டி'],
  ['Salt','½ tsp, adjust for fish size','உப்பு','½ தேக்கரண்டி; மீன் அளவுக்கு ஏற்ப'],
  ['Rice flour','1 tbsp','அரிசி மாவு','1 மேசைக்கரண்டி'],
  ['Sunflower oil','3–4 tbsp for shallow frying','சூரியகாந்தி எண்ணெய்','மேலோட்டமாக வறுக்க 3–4 மேசைக்கரண்டி'],
  ['Curry leaves','1 sprig, optional','கறிவேப்பிலை','1 கொத்து, விருப்பம்']
 ],
 steps:[
  ['Pat cleaned fish dry with kitchen paper. Make 2 shallow diagonal cuts on each side if the fish are thick enough; this helps the marinade reach the flesh.','சுத்தம் செய்த மீன்களை சமையல் காகிதத்தால் துடைத்து உலர்த்தவும். மீன் தடிமனாக இருந்தால் இருபுறமும் தலா 2 குறுக்குக் கீறல்கள் இடவும்; மசாலா உள்ளே செல்ல உதவும்.'],
  ['Mix ginger-garlic paste, chilli, turmeric, coriander, pepper, fennel, cumin, lemon juice and salt into a thick paste. Rub over both sides and inside the cuts. Cover and refrigerate for 20–30 minutes.','இஞ்சி–பூண்டு விழுது, மிளகாய், மஞ்சள், மல்லி, மிளகு, சோம்பு, சீரகம், எலுமிச்சை, உப்பு சேர்த்து கெட்டியான விழுதாகக் கலக்கவும். மீனின் இருபுறமும் கீறல்களுக்குள்ளும் தடவவும். மூடி குளிர்சாதனப் பெட்டியில் 20–30 நிமிடம் வைக்கவும்.'],
  ['Just before frying, sprinkle rice flour over the fish and coat lightly. This helps the outside become crisp; do not add water to the marinade.','வறுப்பதற்கு முன் அரிசி மாவைத் தூவி மீனின் மேல் லேசாகப் படியச் செய்யவும். இது வெளிப்புறத்தை மொறுமொறுப்பாக்கும்; மரினேஷனில் நீர் சேர்க்க வேண்டாம்.'],
  ['Heat oil in a wide pan over medium heat. The oil should shimmer gently, not smoke. Add curry leaves carefully if using. Place fish in one layer, leaving space between them.','அகலமான வாணலியில் எண்ணெயை மிதமான சூட்டில் சூடாக்கவும். எண்ணெய் லேசாக அசைய வேண்டும்; புகை வரக்கூடாது. பயன்படுத்தினால் கறிவேப்பிலையை கவனமாகச் சேர்க்கவும். மீன்களை ஒன்றின் மேல் ஒன்று படாமல் ஒரே அடுக்காக வைக்கவும்.'],
  ['Shallow-fry small fish for about 3–5 minutes on the first side, depending on thickness. Turn once carefully and cook the second side until flesh is opaque and flakes easily. Work in batches if the pan is crowded.','மீனின் தடிமனைப் பொறுத்து முதல் பக்கத்தை சுமார் 3–5 நிமிடம் மேலோட்டமாக வறுக்கவும். கவனமாக ஒருமுறை திருப்பி, உட்புறச் சதை ஒளிபுகாத வெண்மையாகி எளிதில் பிரியும் வரை மறுபக்கத்தையும் சமைக்கவும். வாணலி நெரிசலாக இருந்தால் பகுதிகளாக வறுக்கவும்.'],
  ['Lift out onto a rack or paper towel. Rest for 2 minutes and serve with lemon wedges and rice.','மீனை எடுத்து கம்பி வலை அல்லது சமையல் காகிதத்தின் மேல் வைக்கவும். 2 நிமிடம் ஓய்வெடுத்து எலுமிச்சைத் துண்டுகள், சாதத்துடன் பரிமாறவும்.']
 ],
 checks:[
  ['Fish is ready when the thickest part reaches 63°C, or flesh is opaque and separates easily with a fork. If the outside darkens before the centre is cooked, lower the heat and finish gently.','தடிமனான பகுதி 63°C அடைந்தால் அல்லது உட்புறச் சதை ஒளிபுகாத வெண்மையாகி முள்கரண்டியால் எளிதில் பிரிந்தால் மீன் வெந்தது. நடுப்பகுதி வெப்பதற்கு முன் வெளிப்புறம் கருமையானால் தீயைக் குறைத்து மெதுவாகச் சமைக்கவும்.']
 ],
 swaps:[
  ['If rice flour is unavailable, use 1 tbsp cornflour or leave it out; the crust will be less crisp. Adjust chilli to taste. For very thin fish, shorten the cooking time and turn gently.','அரிசி மாவு இல்லையெனில் 1 மேசைக்கரண்டி மக்காச்சோள மாவு பயன்படுத்தலாம் அல்லது தவிர்க்கலாம்; மொறுமொறுப்பு சற்றுக் குறையும். காரத்தை விருப்பத்திற்கேற்ப மாற்றவும். மிக மெல்லிய மீன்களுக்கு நேரத்தைக் குறைத்து மெதுவாகத் திருப்பவும்.']
 ],
 safety:[
  ['Keep fish refrigerated while marinating. Use separate utensils for raw fish and cooked food. Avoid splashing water into hot oil. Cook fish fully; refrigerate leftovers within 2 hours.','மரினேஷன் செய்யும் போதும் மீனை குளிர்சாதனப் பெட்டியில் வைக்கவும். பச்சை மீனுக்கும் வெந்த உணவுக்கும் தனித்த பாத்திரங்கள் பயன்படுத்தவும். சூடான எண்ணெயில் நீர் தெறிக்க விட வேண்டாம். மீனை முழுமையாகச் சமைத்து, மீதியை 2 மணி நேரத்திற்குள் குளிர்சாதனப் பெட்டியில் வைக்கவும்.']
 ],
 note:[
  ['A crisp Tamil-style shallow fry for six small cleaned fish. The heat and timing depend on fish thickness; do not rely on the clock alone.','சுத்தம் செய்த ஆறு சிறிய மீன்களுக்கான தமிழ் மசாலா மேலோட்ட வறுவல். மீனின் தடிமனுக்கு ஏற்ப சூடும் நேரமும் மாறும்; நேரத்தை மட்டும் நம்ப வேண்டாம்.']
 ]
},
{
 en:'Basmati Rice', ta:'பாஸ்மதி சாதம்',
 aliases:'basmati rice plain rice steamed rice long grain rice',
 cuisines:['southasian','indian'],
 yieldEn:'About 2 bowls · serves 2 people', yieldTa:'சுமார் 2 கிண்ணங்கள் · 2 பேருக்கு',
 timeEn:'Preparation 5 minutes + soaking 15 minutes · Cooking 10–12 minutes + covered rest 10 minutes',
 timeTa:'தயாரிப்பு 5 நிமிடம் + ஊறவைத்தல் 15 நிமிடம் · சமைக்க 10–12 நிமிடம் + மூடி ஓய்வெடுக்க 10 நிமிடம்',
 ingredients:[
  ['Basmati rice','1 standard cup (240 ml cup), about 180–190 g','பாஸ்மதி அரிசி','1 சாதாரண கப் (240 மி.லி. கப்), சுமார் 180–190 கிராம்'],
  ['Water','1½ standard cups (360 ml), adjust to packet if different','நீர்','1½ சாதாரண கப் (360 மி.லி.); பாக்கெட் வழிமுறை மாறினால் அதைப் பின்பற்றவும்'],
  ['Salt','¼ tsp','உப்பு','¼ தேக்கரண்டி'],
  ['Butter or neutral oil','1 tsp, optional','வெண்ணெய் அல்லது மணமற்ற எண்ணெய்','1 தேக்கரண்டி, விருப்பம்']
 ],
 steps:[
  ['Measure rice with a 240 ml cup. Rinse 3–4 times, gently moving the grains, until the water is less cloudy. Drain.','240 மி.லி. கப்பால் அரிசியை அளக்கவும். தானியங்களை மெதுவாகக் கலக்கி 3–4 முறை கழுவவும்; நீர் மங்கலாக இருப்பது குறையும் வரை தொடரவும். நீரை வடிக்கவும்.'],
  ['Cover with fresh water and soak for 15 minutes. Drain completely. Soaking helps the grains cook evenly, but follow the packet if it specifically says not to soak.','புதிய நீர் ஊற்றி 15 நிமிடம் ஊறவைக்கவும். பின்னர் முழுமையாக வடிக்கவும். ஊறவைப்பது அரிசி சமமாக வேக உதவும்; பாக்கெட்டில் ஊறவைக்க வேண்டாம் என்று இருந்தால் அதைப் பின்பற்றவும்.'],
  ['Put rice, 1½ cups water, salt and optional butter or oil in a saucepan with a tight-fitting lid. Bring to a gentle boil over medium heat, uncovered.','மூடி நன்றாகப் பொருந்தும் பாத்திரத்தில் அரிசி, 1½ கப் நீர், உப்பு, விருப்பமான வெண்ணெய் அல்லது எண்ணெய் சேர்க்கவும். மிதமான சூட்டில் மூடியின்றி மெதுவாகக் கொதிக்க விடவும்.'],
  ['As soon as it boils, stir once, cover and turn heat to the lowest setting. Cook for 10–12 minutes. Do not keep lifting the lid.','கொதிக்கத் தொடங்கியதும் ஒருமுறை மட்டும் கிளறி, மூடி தீயை மிகக் குறைந்த நிலைக்கு மாற்றவும். 10–12 நிமிடம் சமைக்கவும். அடிக்கடி மூடியைத் திறக்க வேண்டாம்.'],
  ['Turn off the heat and leave covered for 10 minutes. Open the lid and gently fluff with a fork, lifting from the bottom without crushing the grains.','தீயை அணைத்து 10 நிமிடம் மூடியபடியே வைக்கவும். பின்னர் மூடியைத் திறந்து தானியங்களை நசுக்காமல் அடிப்பகுதியிலிருந்து மெதுவாக முள்கரண்டியால் கிளறி உதிரியாக்கவும்.']
 ],
 checks:[
  ['The grains should be tender, separate and not wet at the bottom. If the centre is firm and the pan is dry, sprinkle 1–2 tbsp hot water, cover and cook on very low heat for 2–3 minutes, then rest again.','அரிசித் தானியங்கள் மென்மையாகவும் தனித்தனியாகவும் இருக்க வேண்டும்; அடியில் நீர் தேங்கக்கூடாது. நடுவில் கடினமாகவும் பாத்திரம் வறண்டதாகவும் இருந்தால் 1–2 மேசைக்கரண்டி வெந்நீர் தெளித்து மூடி மிகக் குறைந்த தீயில் 2–3 நிமிடம் சமைத்து மீண்டும் ஓய்வெடுக்க விடவும்.']
 ],
 swaps:[
  ['Different basmati brands and ages absorb water differently. Use the packet ratio if it differs; keep the covered resting step. Butter can be omitted.','பாஸ்மதி அரிசியின் வகை, பழைய/புதிய தன்மைக்கு ஏற்ப நீர் உறிஞ்சும் அளவு மாறும். பாக்கெட்டில் வேறு விகிதம் இருந்தால் அதைப் பின்பற்றவும்; மூடி ஓய்வெடுக்கும் படியைத் தவிர்க்க வேண்டாம். வெண்ணெயை விடலாம்.']
 ],
 safety:[
  ['Serve rice hot. Cool leftovers promptly in a shallow container, refrigerate within 1 hour where possible, and use within 24 hours. Reheat once until steaming hot throughout; do not leave cooked rice at room temperature for long periods.','சாதத்தைச் சூடாகப் பரிமாறவும். மீதியை ஆழமற்ற பாத்திரத்தில் விரைவாக ஆறவைத்து, இயன்றால் 1 மணி நேரத்திற்குள் குளிர்சாதனப் பெட்டியில் வைக்கவும்; 24 மணி நேரத்திற்குள் பயன்படுத்தவும். ஒருமுறை மட்டுமே முழுவதும் ஆவி வரும் அளவு மீண்டும் சூடாக்கவும். வெந்த சாதத்தை நீண்ட நேரம் அறை வெப்பத்தில் வைக்க வேண்டாம்.']
 ],
 note:[
  ['A plain, separate-grain basmati method intended to sit alongside curry, pepper chicken or lentil soup. Rice packet instructions take priority when the variety needs a different water ratio.','குழம்பு, மிளகுக் கோழி அல்லது பருப்பு சூப்புடன் பரிமாற ஏற்ற உதிரியான சாதாரண பாஸ்மதி முறை. அரிசி வகைக்கு வேறு நீர் விகிதம் தேவைப்பட்டால் பாக்கெட் வழிமுறையே முதன்மை.']
 ]
},
{
 en:'Red Lentil Soup', ta:'சிவப்பு பருப்பு சூப்',
 aliases:'red lentil soup masoor dal soup paruppu soup lentil broth',
 cuisines:['tamil','indian','srilankantamil'],
 yieldEn:'About 2 bowls · serves 2 people', yieldTa:'சுமார் 2 கிண்ணங்கள் · 2 பேருக்கு',
 timeEn:'Preparation 8 minutes · Cooking 20–25 minutes',
 timeTa:'தயாரிப்பு 8 நிமிடம் · சமைக்க 20–25 நிமிடம்',
 ingredients:[
  ['Red split lentils (masoor dal)','½ cup (about 100 g), rinsed','சிவப்பு மசூர் பருப்பு','½ கப் (சுமார் 100 கிராம்), கழுவியது'],
  ['Small onion','½, chopped','சிறிய வெங்காயம்','½, நறுக்கியது'],
  ['Tomato','1 medium, chopped','தக்காளி','1 நடுத்தர அளவு, நறுக்கியது'],
  ['Garlic','2 cloves, crushed','பூண்டு','2 பல், நசுக்கியது'],
  ['Water','2½ cups (600 ml), plus extra to adjust','நீர்','2½ கப் (600 மி.லி.); பதத்திற்கு ஏற்ப கூடுதல்'],
  ['Turmeric','¼ tsp','மஞ்சள் தூள்','¼ தேக்கரண்டி'],
  ['Ground cumin','½ tsp','சீரகத்தூள்','½ தேக்கரண்டி'],
  ['Black pepper','¼ tsp','மிளகுத்தூள்','¼ தேக்கரண்டி'],
  ['Salt','½ tsp, adjust to taste','உப்பு','½ தேக்கரண்டி; சுவைக்கேற்ப'],
  ['Lemon juice','1 tsp','எலுமிச்சைச் சாறு','1 தேக்கரண்டி'],
  ['Oil or butter for tempering','1 tsp','தாளிக்க எண்ணெய் அல்லது வெண்ணெய்','1 தேக்கரண்டி'],
  ['Extra garlic for tempering','1 clove, thinly sliced','தாளிக்க கூடுதல் பூண்டு','1 பல், மெல்லியதாக நறுக்கியது'],
  ['Curry leaves','4–5 leaves, optional','கறிவேப்பிலை','4–5 இலைகள், விருப்பம்']
 ],
 steps:[
  ['Rinse lentils in a sieve until the water runs clearer. Pick out any small stones or damaged grains.','பருப்பை சல்லடையில் போட்டு நீர் தெளிவாக வரும் வரை கழுவவும். சிறிய கற்கள் அல்லது சேதமடைந்த தானியங்கள் இருந்தால் அகற்றவும்.'],
  ['Put lentils, onion, tomato, crushed garlic, turmeric and 2½ cups water in a saucepan. Bring to a boil, then lower the heat.','பருப்பு, வெங்காயம், தக்காளி, நசுக்கிய பூண்டு, மஞ்சள், 2½ கப் நீர் ஆகியவற்றை பாத்திரத்தில் சேர்க்கவும். கொதித்ததும் தீயைக் குறைக்கவும்.'],
  ['Simmer partly covered for 18–22 minutes, stirring occasionally, until lentils break down completely. Add a little hot water if the pan becomes too thick before lentils are soft.','பகுதியளவு மூடி 18–22 நிமிடம் இடையிடையே கிளறி, பருப்பு முழுமையாகக் கரையும் வரை சுண்டவைக்கவும். பருப்பு மென்மையாவதற்கு முன் மிகவும் கெட்டியானால் சிறிது வெந்நீர் சேர்க்கவும்.'],
  ['Mash with a spoon for a rustic soup or blend carefully after allowing it to cool slightly. Return to the pan and add cumin, black pepper and salt. Simmer for 2 minutes.','வீட்டுமுறை பதத்திற்கு கரண்டியால் மசிக்கவும்; மிருதுவாக வேண்டுமெனில் சற்றே ஆறவிட்டு கவனமாக மிக்ஸியில் அரைக்கவும். மீண்டும் பாத்திரத்தில் ஊற்றி சீரகம், மிளகு, உப்பு சேர்த்து 2 நிமிடம் சூடாக்கவும்.'],
  ['For tempering, heat 1 tsp oil or butter in a small pan. Add sliced garlic and curry leaves; stir for 20–30 seconds until fragrant, not brown. Pour over the soup.','தாளிக்க சிறிய வாணலியில் 1 தேக்கரண்டி எண்ணெய் அல்லது வெண்ணெய் சூடாக்கவும். நறுக்கிய பூண்டு, கறிவேப்பிலை சேர்த்து பழுப்பு நிறமாகாமல் 20–30 விநாடிகள் மணம் வரும் வரை வதக்கவும். சூப்பின் மேல் ஊற்றவும்.'],
  ['Finish with lemon juice. Taste and adjust salt, pepper and thickness. Serve hot, with rice if desired.','எலுமிச்சைச் சாறு சேர்த்து முடிக்கவும். உப்பு, மிளகு, கெட்டித்தன்மை சரிபார்த்து மாற்றவும். சூடாகப் பரிமாறவும்; விருப்பமெனில் சாதத்துடன் சாப்பிடலாம்.']
 ],
 checks:[
  ['The lentils should be fully soft with no hard grains. The soup should pour from a ladle but lightly coat the back of a spoon. Add hot water a little at a time if it is too thick.','பருப்பு முழுமையாக வெந்து கடினமான தானியங்கள் இருக்கக்கூடாது. கரண்டியிலிருந்து ஊற்றக்கூடியதாகவும் கரண்டியின் பின்புறத்தில் லேசாகப் படியக்கூடியதாகவும் சூப் இருக்க வேண்டும். கெட்டியாக இருந்தால் வெந்நீரைச் சிறிது சிறிதாகச் சேர்க்கவும்.']
 ],
 swaps:[
  ['If red lentils are unavailable, yellow split lentils can be used but may need longer cooking. Use water rather than stock to keep the ingredient list simple.','சிவப்பு பருப்பு கிடைக்காவிட்டால் மஞ்சள் பிளவு பருப்பு பயன்படுத்தலாம்; அதற்கு கூடுதல் நேரம் தேவைப்படலாம். பொருட்களை எளிமையாக வைத்திருக்க ஸ்டாக்கிற்கு பதிலாக நீர் பயன்படுத்தவும்.']
 ],
 safety:[
  ['Cook lentils until completely soft. If blending hot soup, let it cool slightly, do not overfill the blender and keep the lid vented according to the blender instructions. Refrigerate leftovers within 2 hours.','பருப்பு முழுமையாக மென்மையாகும் வரை சமைக்கவும். சூடான சூப்பை அரைக்கும்போது சற்றே ஆறவிட்டு, மிக்ஸியை அதிகமாக நிரப்பாமல், அதன் வழிமுறைக்கேற்ப ஆவி வெளியேறும் வசதியுடன் அரைக்கவும். மீதியை 2 மணி நேரத்திற்குள் குளிர்சாதனப் பெட்டியில் வைக்கவும்.']
 ],
 note:[
  ['A simple red-lentil soup with a small garlic-and-curry-leaf tempering. Keep it thinner than dhal curry so it can be spooned over rice.','பூண்டு, கறிவேப்பிலை தாளிப்புடன் எளிய சிவப்பு பருப்பு சூப். பருப்புக் குழம்பைவிட சற்றுத் தளர்வாக வைத்தால் சாதத்தின் மேல் ஊற்றிச் சாப்பிடலாம்.']
 ]
},
{
 en:'Coconut Sambol', ta:'தேங்காய் சம்பல்',
 aliases:'pol sambol coconut sambol thengai sambal sri lankan tamil side',
 cuisines:['srilankantamil','tamil'],
 yieldEn:'About 1½ cups · serves 2 people as a side', yieldTa:'சுமார் 1½ கப் · 2 பேருக்கு துணை உணவாக',
 timeEn:'Preparation 10 minutes · No cooking', timeTa:'தயாரிப்பு 10 நிமிடம் · சமைக்க வேண்டியதில்லை',
 ingredients:[
  ['Fresh grated coconut','1 cup (about 80–90 g), loosely filled','புதிய துருவிய தேங்காய்','1 கப் (சுமார் 80–90 கிராம்), அழுத்தாமல் நிரப்பியது'],
  ['Red onion','¼ cup, very finely chopped','சிவப்பு வெங்காயம்','¼ கப், மிகப் பொடியாக நறுக்கியது'],
  ['Green chilli','1 small, finely chopped','பச்சை மிளகாய்','1 சிறியது, பொடியாக நறுக்கியது'],
  ['Chilli powder','½ tsp, adjust to taste','மிளகாய்த்தூள்','½ தேக்கரண்டி; காரத்திற்கு ஏற்ப'],
  ['Black pepper','⅛ tsp, optional','மிளகுத்தூள்','⅛ தேக்கரண்டி, விருப்பம்'],
  ['Salt','¼ tsp, then adjust','உப்பு','¼ தேக்கரண்டி; பின்னர் தேவைக்கேற்ப'],
  ['Lime or lemon juice','1 tbsp, add gradually','எலுமிச்சை அல்லது லைம் சாறு','1 மேசைக்கரண்டி; சிறிது சிறிதாகச் சேர்க்கவும்'],
  ['Curry leaves','2–3 leaves, finely chopped, optional','கறிவேப்பிலை','2–3 இலைகள், பொடியாக நறுக்கியது, விருப்பம்']
 ],
 steps:[
  ['Use fresh grated coconut for the best texture. If starting with a whole coconut, remove the shell, wash the flesh and grate it. Pulse in a blender only briefly if grating is difficult; do not add water.','சிறந்த பதத்திற்கு புதிய துருவிய தேங்காயைப் பயன்படுத்தவும். முழுத் தேங்காயிலிருந்து தொடங்கினால் ஓட்டை நீக்கி, சதையை கழுவித் துருவவும். துருவ சிரமமாக இருந்தால் மிக்ஸியில் ஒருசில முறை மட்டும் பல்ஸ் செய்யவும்; நீர் சேர்க்க வேண்டாம்.'],
  ['Finely chop onion and green chilli. Crush them lightly with salt in a mortar and pestle, or press with the back of a spoon to release a little juice.','வெங்காயம், பச்சை மிளகாயைப் பொடியாக நறுக்கவும். உப்புடன் உரலில் லேசாக இடிக்கவும் அல்லது கரண்டியின் பின்புறத்தால் அழுத்தி சிறிது சாறு வெளிவரச் செய்யவும்.'],
  ['Add coconut, chilli powder and optional black pepper. Mix with clean fingers or a spoon, gently rubbing so onion and chilli distribute through the coconut.','தேங்காய், மிளகாய்த்தூள், விருப்பமான மிளகு சேர்க்கவும். சுத்தமான கைகளால் அல்லது கரண்டியால் மெதுவாகப் பிசைந்து வெங்காயம், மிளகாய் தேங்காய் முழுவதும் பரவச் செய்யவும்.'],
  ['Add lime or lemon juice a little at a time. Taste and adjust salt and sourness. Fold through chopped curry leaves if using.','லைம் அல்லது எலுமிச்சைச் சாற்றைச் சிறிது சிறிதாகச் சேர்க்கவும். உப்பு, புளிப்பு சரிபார்த்து மாற்றவும். பயன்படுத்தினால் நறுக்கிய கறிவேப்பிலையைச் சேர்க்கவும்.'],
  ['Serve fresh alongside rice, curry, pepper chicken or papadam. Do not add water or coconut milk; sambol should remain moist and fluffy, not runny.','சாதம், குழம்பு, மிளகுக் கோழி அல்லது அப்பளத்துடன் புதிதாகப் பரிமாறவும். நீரோ தேங்காய்ப்பாலோ சேர்க்க வேண்டாம்; சம்பல் ஈரப்பதமுள்ள உதிரியான பதத்தில் இருக்க வேண்டும், நீர்த்திருக்கக்கூடாது.']
 ],
 checks:[
  ['The coconut should remain visibly grated and fluffy. A little lemon juice and onion moisture is enough. If it becomes wet, add a little more grated coconut; do not thicken it with flour.','தேங்காய் துருவல் தெளிவாகத் தெரிந்து உதிரியாக இருக்க வேண்டும். எலுமிச்சைச் சாறு, வெங்காய ஈரப்பதம் போதுமானது. அதிக ஈரமாகிவிட்டால் மேலும் சிறிது துருவிய தேங்காய் சேர்க்கவும்; மாவு சேர்த்து கெட்டியாக்க வேண்டாம்.']
 ],
 swaps:[
  ['If lime is unavailable, use lemon. If coconut has already been blended with water to extract coconut milk, strain it and use the damp coconut solids only as a last-minute substitute; the flavour and texture will be less rich than freshly grated coconut.','லைம் இல்லையெனில் எலுமிச்சை பயன்படுத்தவும். தேங்காயில் நீர் சேர்த்து பால் எடுத்துவிட்டால், கடைசி மாற்றாக வடிகட்டிய ஈரமான தேங்காய் சதையை மட்டும் பயன்படுத்தலாம்; புதிய துருவிய தேங்காயைவிட சுவையும் பதமும் குறைவாக இருக்கும்.']
 ],
 safety:[
  ['Use clean hands and utensils. Because this is a fresh, uncooked coconut dish, serve soon after mixing. Refrigerate leftovers promptly in a covered container and use within 24 hours; discard if left warm for more than 2 hours.','சுத்தமான கைகள், பாத்திரங்கள் பயன்படுத்தவும். இது சமைக்காத புதிய தேங்காய் உணவு என்பதால் கலந்தவுடன் விரைவில் பரிமாறவும். மீதியை மூடிய பாத்திரத்தில் உடனே குளிர்சாதனப் பெட்டியில் வைத்து 24 மணி நேரத்திற்குள் பயன்படுத்தவும்; 2 மணி நேரத்திற்கும் மேல் வெப்பத்தில் இருந்தால் அகற்றவும்.']
 ],
 note:[
  ['A fresh Sri Lankan-style pol sambol without Maldive fish. The simple version keeps coconut, onion, chilli, salt and citrus at the centre.','மாலத்தீவு மீன் சேர்க்காத புதிய இலங்கைப் பாணி பொல் சம்பல். தேங்காய், வெங்காயம், மிளகாய், உப்பு, எலுமிச்சை ஆகியவற்றை மையமாகக் கொண்ட எளிய முறை.']
 ]
},
{
 en:'Honey Yoghurt Banana Bowl', ta:'தேன் தயிர் வாழைப்பழக் கிண்ணம்',
 aliases:'honey yogurt yoghurt banana bowl easy sweet snack dessert',
 cuisines:['home','dessert'],
 yieldEn:'2 small bowls · serves 2 people', yieldTa:'2 சிறிய கிண்ணங்கள் · 2 பேருக்கு',
 timeEn:'Preparation 8–10 minutes · Optional oat topping 2–3 minutes',
 timeTa:'தயாரிப்பு 8–10 நிமிடம் · ஓட்ஸ் மேல்பகுதிக்கு விருப்பமாக 2–3 நிமிடம்',
 ingredients:[
  ['Plain yoghurt','1 cup (240 ml)','சாதாரண தயிர்','1 கப் (240 மி.லி.)'],
  ['Banana','1 medium, sliced','வாழைப்பழம்','1 நடுத்தர அளவு, துண்டுகளாக்கியது'],
  ['Honey','2 tsp, or to taste','தேன்','2 தேக்கரண்டி அல்லது சுவைக்கேற்ப'],
  ['Rolled oats','2 tbsp, optional','உருட்டிய ஓட்ஸ்','2 மேசைக்கரண்டி, விருப்பம்'],
  ['Cinnamon','1 small pinch, optional','பட்டைத் தூள்','1 சிறிய சிட்டிகை, விருப்பம்'],
  ['Chopped nuts','1 tbsp, optional; check allergy suitability','நறுக்கிய கொட்டைகள்','1 மேசைக்கரண்டி, விருப்பம்; ஒவ்வாமையை கவனிக்கவும்']
 ],
 steps:[
  ['Stir yoghurt with 1 tsp honey until smooth. Divide between two small bowls.','தயிருடன் 1 தேக்கரண்டி தேனைச் சேர்த்து மிருதுவாகக் கலக்கவும். இரண்டு சிறிய கிண்ணங்களில் சமமாகப் பிரிக்கவும்.'],
  ['Slice the banana. For a warm topping, heat a non-stick pan over low heat, add banana and a pinch of cinnamon, and warm for 1–2 minutes until just soft. Do not add extra sugar.','வாழைப்பழத்தைத் துண்டுகளாக்கவும். வெதுவெதுப்பான மேல்பகுதி வேண்டுமெனில் ஒட்டாத வாணலியை குறைந்த சூட்டில் வைத்து வாழைப்பழம், ஒரு சிட்டிகை பட்டை சேர்த்து 1–2 நிமிடம் சற்றே மென்மையாகும் வரை சூடாக்கவும். கூடுதல் சீனி சேர்க்க வேண்டாம்.'],
  ['If using oats, toast them in a dry pan over low heat for 2–3 minutes, stirring until lightly fragrant. Let them cool.','ஓட்ஸ் பயன்படுத்தினால் எண்ணெயில்லாத வாணலியில் குறைந்த சூட்டில் 2–3 நிமிடம் லேசான மணம் வரும் வரை கிளறி வறுக்கவும். ஆறவிடவும்.'],
  ['Spoon banana over yoghurt. Add oats and nuts if using, then drizzle the remaining honey. Serve immediately.','தயிரின் மேல் வாழைப்பழத்தை வைக்கவும். பயன்படுத்தினால் ஓட்ஸ், கொட்டைகள் சேர்த்து மீதமுள்ள தேனை மேலே ஊற்றவும். உடனே பரிமாறவும்.']
 ],
 checks:[
  ['The yoghurt should remain cool and creamy. Add warm banana only just before serving so the yoghurt does not become watery.','தயிர் குளிர்ச்சியாகவும் கிரீமியாகவும் இருக்க வேண்டும். தயிர் நீர்த்துப் போகாமல் இருக்க வெதுவெதுப்பான வாழைப்பழத்தைப் பரிமாறுவதற்கு முன்பே சேர்க்கவும்.']
 ],
 swaps:[
  ['Use seasonal fruit instead of banana. Oats and nuts are optional; leave nuts out for anyone with a nut allergy. Adjust honey to taste or omit it.','வாழைப்பழத்திற்குப் பதிலாக பருவகாலப் பழம் பயன்படுத்தலாம். ஓட்ஸ், கொட்டைகள் விருப்பமானவை; கொட்டை ஒவ்வாமை உள்ளவர்களுக்கு அவற்றைத் தவிர்க்கவும். தேனைச் சுவைக்கேற்ப குறைக்கவோ தவிர்க்கவோலாம்.']
 ],
 safety:[
  ['Keep yoghurt refrigerated until serving. Do not leave the prepared bowl at room temperature for more than 2 hours.','பரிமாறும் வரை தயிரை குளிர்சாதனப் பெட்டியில் வைக்கவும். தயாரித்த கிண்ணத்தை 2 மணி நேரத்திற்கும் மேல் அறை வெப்பத்தில் வைக்க வேண்டாம்.']
 ],
 note:[
  ['A simple sweet snack idea from the cooking conversation, not a claim of a traditional regional dessert.','நமது சமையல் உரையாடலில் வந்த எளிய இனிப்பு சிற்றுண்டி யோசனை; பாரம்பரியப் பிராந்திய இனிப்பு என்று கூறப்படவில்லை.']
 ]
},
{
 en:'Milk Powder Gulab Jamun', ta:'பால் மாவு குலாப் ஜாமுன்',
 aliases:'gulab jamun gulabjamun milk powder dessert indian sweet',
 cuisines:['indian','dessert'],
 yieldEn:'20 mini pieces · serves 2 people as a dessert to share',
 yieldTa:'20 சிறிய துண்டுகள் · 2 பேருக்கு பகிர்ந்து சாப்பிட',
 timeEn:'Preparation 20 minutes · Frying 15–20 minutes · Soaking 60–90 minutes',
 timeTa:'தயாரிப்பு 20 நிமிடம் · வறுக்க 15–20 நிமிடம் · பாகில் ஊற 60–90 நிமிடம்',
 ingredients:[
  ['Whole milk powder','100 g (roughly ¾–1 cup, loosely spooned; brand density varies)','முழுக் கொழுப்பு பால் மாவு','100 கிராம் (அழுத்தாமல் நிரப்பினால் சுமார் ¾–1 கப்; பிராண்டுக்கு ஏற்ப அளவு மாறும்)'],
  ['Plain flour','30 g (about 3 tbsp)','மைதா','30 கிராம் (சுமார் 3 மேசைக்கரண்டி)'],
  ['Baking powder','¼ tsp','பேக்கிங் பவுடர்','¼ தேக்கரண்டி'],
  ['Ghee or melted unsalted butter','1 tbsp','நெய் அல்லது உருக்கிய உப்பில்லாத வெண்ணெய்','1 மேசைக்கரண்டி'],
  ['Fresh milk','3–5 tbsp, added gradually','புதிய பால்','3–5 மேசைக்கரண்டி; சிறிது சிறிதாக'],
  ['Sunflower oil for frying','Enough for the balls to float freely','வறுக்க சூரியகாந்தி எண்ணெய்','உருண்டைகள் சுதந்திரமாக மிதக்கும் அளவு'],
  ['Sugar for syrup','¾ cup (about 150 g)','பாகுக்கான சீனி','¾ கப் (சுமார் 150 கிராம்)'],
  ['Water for syrup','1¼ cups (300 ml)','பாகுக்கான நீர்','1¼ கப் (300 மி.லி.)'],
  ['Green cardamom','3 pods, lightly crushed','ஏலக்காய்','3, லேசாக நசுக்கியது'],
  ['Lemon juice','½ tsp','எலுமிச்சைச் சாறு','½ தேக்கரண்டி']
 ],
 steps:[
  ['Make syrup first. Put sugar, water and crushed cardamom in a saucepan. Simmer gently for 5–7 minutes until sugar dissolves and syrup looks clear; keep it light, not sticky or thread-thick. Add lemon juice and keep warm.','முதலில் பாகு தயாரிக்கவும். பாத்திரத்தில் சீனி, நீர், நசுக்கிய ஏலக்காய் சேர்க்கவும். சீனி கரைந்து பாகு தெளிவாகும் வரை 5–7 நிமிடம் மெதுவாகக் கொதிக்க விடவும்; கெட்டியான நூல் பதம் வரக்கூடாது. எலுமிச்சைச் சாறு சேர்த்து வெதுவெதுப்பாக வைக்கவும்.'],
  ['Mix milk powder, plain flour and baking powder in a bowl. Rub in ghee or melted butter until the mixture looks like fine crumbs.','ஒரு பாத்திரத்தில் பால் மாவு, மைதா, பேக்கிங் பவுடர் சேர்த்துக் கலக்கவும். நெய் அல்லது உருக்கிய வெண்ணெய் சேர்த்து சிறிய துகள்கள் போல ஆகும் வரை விரல்களால் கலக்கவும்.'],
  ['Add milk 1 tbsp at a time, gently bringing the mixture together. Stop as soon as a soft dough forms; it should not be sticky or hard. Rest for 5 minutes. Do not knead firmly.','பாலை 1 மேசைக்கரண்டி வீதம் சேர்த்து மெதுவாக மாவாகக் கொண்டு வரவும். மென்மையான மாவு உருவானதும் நிறுத்தவும்; ஒட்டக்கூடாது, கடினமாகவும் இருக்கக்கூடாது. 5 நிமிடம் ஓய்வெடுக்க விடவும். பலமாகப் பிசைய வேண்டாம்.'],
  ['Divide into exactly 20 equal mini portions. Each piece should be small; roll gently between your palms until smooth. If cracks appear, lightly dampen fingertips; do not add lots of extra flour.','சரியாக 20 சமமான சிறிய பங்குகளாகப் பிரிக்கவும். ஒவ்வொரு துண்டும் சிறியதாக இருக்க வேண்டும்; உள்ளங்கைகளுக்கு இடையில் மெதுவாக உருட்டி வழுவழுப்பாக்கவும். வெடிப்பு தோன்றினால் விரல் நுனிகளை லேசாக ஈரப்படுத்தவும்; அதிக மைதா சேர்க்க வேண்டாம்.'],
  ['Heat oil over low to medium-low heat, aiming for about 130–140°C. Test with one small piece: it should rise slowly with gentle bubbles, not darken immediately. Fry a few at a time, turning gently until evenly deep golden.','எண்ணெயை குறைந்த அல்லது மிதமான-குறைந்த சூட்டில் சுமார் 130–140°C வரை சூடாக்கவும். ஒரு சிறிய துண்டைச் சோதிக்கவும்: மெதுவாக குமிழ்களுடன் மேலே வர வேண்டும்; உடனே கருமையாகக்கூடாது. சில உருண்டைகள் வீதம் போட்டு மெதுவாகத் திருப்பி சமமாக ஆழ்ந்த பொன்னிறமாகும் வரை வறுக்கவும்.'],
  ['Lift out, drain excess oil for about 30 seconds, then place the warm jamuns into warm syrup. Turn gently so all sides are covered.','உருண்டைகளை எடுத்து சுமார் 30 விநாடிகள் அதிக எண்ணெய் வடிந்ததும் வெதுவெதுப்பான பாகில் போடவும். எல்லாப் பக்கங்களிலும் பாகு படிய மெதுவாகத் திருப்பவும்.'],
  ['Leave loosely covered for 60–90 minutes. Serve warm or at room temperature with a little syrup.','தளர்வாக மூடி 60–90 நிமிடம் ஊறவிடவும். சிறிது பாகுடன் வெதுவெதுப்பாகவோ அறை வெப்பத்திலோ பரிமாறவும்.']
 ],
 checks:[
  ['The dough should be soft and smooth, with no deep cracks. Oil that is too hot browns the outside before the centre cooks. A finished jamun should feel spongy after soaking, with no dry powdery centre.','மாவு மென்மையாகவும் வழுவழுப்பாகவும் ஆழமான வெடிப்புகள் இல்லாமலும் இருக்க வேண்டும். எண்ணெய் அதிகமாகச் சூடானால் நடுவில் வேகுவதற்கு முன் வெளிப்புறம் கருகும். பாகில் ஊறியதும் ஜாமுன் பஞ்சுபோல் இருக்க வேண்டும்; நடுவில் உலர்ந்த பால் மாவு இருக்கக்கூடாது.']
 ],
 swaps:[
  ['Skimmed milk powder can work but gives a less rich flavour. If butter is salted, omit extra salt; this recipe normally needs none. Milk powder cup volume varies, so 100 g is more reliable than an exact cup.','கொழுப்பு நீக்கிய பால் மாவும் பயன்படுத்தலாம்; ஆனால் சுவை சற்றுக் குறைவாக இருக்கும். உப்புள்ள வெண்ணெய் பயன்படுத்தினால் கூடுதல் உப்பு தேவையில்லை. பால் மாவின் கப் அளவு பிராண்டுக்கு மாறும்; எனவே 100 கிராம் எடைதான் துல்லியமானது.']
 ],
 safety:[
  ['Keep milk powder and fresh milk within their storage instructions. Keep the frying pan stable and do not leave hot oil unattended. Lower jamuns into oil gently to avoid splashes. Refrigerate leftovers within 2 hours.','பால் மாவு, புதிய பாலை அவற்றின் பாதுகாப்பு வழிமுறைக்கு ஏற்ப வைத்திருக்கவும். வறுக்கும் பாத்திரம் நிலையாக இருக்க வேண்டும்; சூடான எண்ணெயை கவனிக்காமல் விட வேண்டாம். எண்ணெயில் உருண்டைகளை மெதுவாக விடவும். மீதியை 2 மணி நேரத்திற்குள் மூடிய பாத்திரத்தில் குளிர்சாதனப் பெட்டியில் வைக்கவும்.']
 ],
 note:[
  ['A small-batch milk-powder home version discussed in our cooking session. Milk powder brands have different densities; use 100 g where possible and treat the cup equivalent as approximate.','நமது சமையல் உரையாடலில் பேசிய சிறிய அளவிலான பால் மாவு வீட்டு முறை. பால் மாவு பிராண்டுகளின் அடர்த்தி மாறும்; இயன்றால் 100 கிராம் எடையைப் பயன்படுத்தவும்; கப் அளவு தோராயமானது.']
 ]
},
{
 en:'Akkaraipattu-style Payaru Bonda (Home Adaptation)',
 ta:'அக்கரைப்பற்று பாணி பச்சைப் பயறு போண்டா (வீட்டு முறை)',
 aliases:'payaru bonda pachai payaru green gram mung bean bonda fritter akk araipattu',
 cuisines:['srilankantamil','tamil'],
 yieldEn:'10–12 small bondas · serves 2 people', yieldTa:'10–12 சிறிய போண்டாக்கள் · 2 பேருக்கு',
 timeEn:'Preparation 15 minutes + soaking 3 hours · Frying 12–18 minutes',
 timeTa:'தயாரிப்பு 15 நிமிடம் + ஊறவைத்தல் 3 மணி நேரம் · வறுக்க 12–18 நிமிடம்',
 ingredients:[
  ['Whole green gram (mung beans)','¾ cup (about 150 g), dry','முழுப் பச்சைப் பயறு','¾ கப் (சுமார் 150 கிராம்), உலர்ந்தது'],
  ['Small onion','½, finely chopped','சிறிய வெங்காயம்','½, பொடியாக நறுக்கியது'],
  ['Green chilli','1, finely chopped','பச்சை மிளகாய்','1, பொடியாக நறுக்கியது'],
  ['Fresh ginger','1 tsp, finely chopped or grated','இஞ்சி','1 தேக்கரண்டி, பொடியாக நறுக்கியது அல்லது துருவியது'],
  ['Fennel seeds','½ tsp','சோம்பு','½ தேக்கரண்டி'],
  ['Cumin seeds','¼ tsp','சீரகம்','¼ தேக்கரண்டி'],
  ['Curry leaves','1 tbsp, finely chopped','கறிவேப்பிலை','1 மேசைக்கரண்டி, பொடியாக நறுக்கியது'],
  ['Fresh coriander','1 tbsp, chopped, optional','கொத்தமல்லி','1 மேசைக்கரண்டி, நறுக்கியது, விருப்பம்'],
  ['Rice flour','1 tbsp, only if mixture needs help holding shape','அரிசி மாவு','1 மேசைக்கரண்டி; கலவை வடிவம் பிடிக்காவிட்டால் மட்டும்'],
  ['Salt','½ tsp, adjust to taste','உப்பு','½ தேக்கரண்டி; சுவைக்கேற்ப'],
  ['Sunflower oil','Enough for deep frying','சூரியகாந்தி எண்ணெய்','ஆழமாக வறுக்கத் தேவையான அளவு']
 ],
 steps:[
  ['Rinse green gram and soak in plenty of water for 3 hours. Drain very thoroughly and spread on a clean towel for 10 minutes to remove surface water.','பச்சைப் பயற்றை கழுவி நிறைய நீரில் 3 மணி நேரம் ஊறவைக்கவும். நீரை முழுமையாக வடித்து சுத்தமான துணியில் 10 நிமிடம் பரப்பி மேலிருக்கும் ஈரத்தை நீக்கவும்.'],
  ['Set aside 1 tbsp of soaked beans. Pulse the remaining beans in a grinder to a coarse, grainy mixture. Do not make a smooth paste and do not add water.','ஊறிய பயற்றில் 1 மேசைக்கரண்டியைத் தனியாக வைக்கவும். மீதியை மிக்ஸியில் சில முறை மட்டும் அரைத்து கொரகொரப்பான கலவையாக்கவும். மென்மையான விழுதாக்க வேண்டாம்; நீர் சேர்க்க வேண்டாம்.'],
  ['Mix in reserved whole beans, onion, green chilli, ginger, fennel, cumin, curry leaves, coriander and salt. If the mixture will not hold together when pressed, add rice flour 1 tsp at a time.','தனியாக வைத்த முழுப் பயறு, வெங்காயம், பச்சை மிளகாய், இஞ்சி, சோம்பு, சீரகம், கறிவேப்பிலை, கொத்தமல்லி, உப்பு சேர்த்துக் கலக்கவும். அழுத்தும்போது கலவை ஒன்றாகப் பிடிக்காவிட்டால் அரிசி மாவை 1 தேக்கரண்டி வீதம் சேர்க்கவும்.'],
  ['Shape into 10–12 small balls, pressing just enough for them to hold. Keep them similar in size so the centres cook at the same rate.','10–12 சிறிய உருண்டைகளாக வடிவமைக்கவும். உடையாமல் இருக்கத் தேவையான அளவு மட்டும் அழுத்தவும். நடுப்பகுதி சமமாக வேக ஒரே அளவில் செய்யவும்.'],
  ['Heat oil to about 165–170°C over medium heat. Fry in small batches for about 4–6 minutes, turning gently, until deep golden and cooked through. If the outside browns too quickly, lower the heat.','எண்ணெயை மிதமான சூட்டில் சுமார் 165–170°C வரை சூடாக்கவும். சிறிய பகுதிகளாகப் போட்டு 4–6 நிமிடம் மெதுவாகத் திருப்பி ஆழ்ந்த பொன்னிறமாகவும் உட்புறம் வெந்தும் வரும் வரை வறுக்கவும். வெளிப்புறம் மிக விரைவாகப் பழுப்பானால் தீயைக் குறைக்கவும்.'],
  ['Drain on a rack or kitchen paper and serve hot with coconut sambol or tea.','கம்பி வலை அல்லது சமையல் காகிதத்தில் எண்ணெய் வடித்து தேங்காய் சம்பல் அல்லது தேநீருடன் சூடாகப் பரிமாறவும்.']
 ],
 checks:[
  ['The mixture should look coarse, not like smooth idli batter. Break one bonda from the first batch open to check the centre is cooked before frying the rest.','கலவை மென்மையான இட்லி மாவைப் போல அல்லாமல் கொரகொரப்பாக இருக்க வேண்டும். முதல் பகுதியிலிருந்து ஒரு போண்டாவை உடைத்து நடுப்பகுதி வெந்துள்ளதா பார்த்த பிறகே மீதியை வறுக்கவும்.']
 ],
 swaps:[
  ['If whole green gram is unavailable, do not silently substitute another pulse; the texture and soaking time change. Coriander leaves are optional. Avoid adding water after grinding.','முழுப் பச்சைப் பயறு கிடைக்காவிட்டால் வேறு பருப்பை அமைதியாக மாற்றாகப் பயன்படுத்த வேண்டாம்; பதமும் ஊறவைக்கும் நேரமும் மாறும். கொத்தமல்லி விருப்பமானது. அரைத்த பிறகு நீர் சேர்க்க வேண்டாம்.']
 ],
 safety:[
  ['Soak beans in the refrigerator if the room is hot. Drain and handle with clean utensils. Fry under adult supervision; keep water away from hot oil. Cook through, not only until the outside is brown.','சுற்றுப்புறம் சூடாக இருந்தால் பயற்றை குளிர்சாதனப் பெட்டியில் ஊறவைக்கவும். சுத்தமான பாத்திரங்களால் வடித்து கையாளவும். பெரியவர் கண்காணிப்பில் வறுக்கவும்; சூடான எண்ணெயில் நீர் படாமல் கவனிக்கவும். வெளிப்புறம் மட்டும் பழுப்பாகாமல் உட்புறமும் முழுமையாக வேக வேண்டும்.']
 ],
 note:[
  ['This is a practical whole-green-gram home adaptation inspired by the earlier Payaru Bonda discussion. Akkaraipattu family methods can differ; it is not presented as the one definitive local recipe. Replace it with a confirmed family method if one is supplied.','முன்னைய பயறு போண்டா உரையாடலை அடிப்படையாகக் கொண்ட முழுப் பச்சைப் பயறு வீட்டு மாற்று முறை இது. அக்கரைப்பற்று குடும்ப முறைகள் மாறுபடலாம்; இதுவே ஒரே சரியான உள்ளூர் முறை என்று கூறப்படவில்லை. உறுதிப்படுத்தப்பட்ட குடும்ப முறை கிடைத்தால் அதன்படி மாற்றலாம்.']
 ]
}
);


/* Complete owner-maintained household recipe archive imported from the existing
   MANISAM food data (food/index.html). Original Tamil titles, quantities, methods
   and source notes are preserved. English names and method explanations are added. */
const ownerArchiveMeta={"rice":["Red / Parboiled Rice","red rice parboiled rice boiled rice samba rice",["Rinse the rice twice under running water.","Add water suited to this rice variety, cover and cook over medium-low heat until tender. Check the packet or the rice itself; water needs vary.","Turn off the heat and leave covered for 5 minutes. Fluff gently and serve with vegetables, fish or dhal."],"grains"],"dosa":["Dosa","dosa dosai fermented rice lentil crepe",["Heat a flat pan over medium heat and wipe it lightly with oil.","Spread one ladle of batter into a thin circle. Add a little oil around the edge.","Cook until the surface begins to dry and the underside is golden. Turn and cook the other side through."],"grains"],"egg":["Boiled Eggs","boiled egg hard boiled eggs",["Place the eggs in a saucepan and cover with water.","Bring to a boil, then cook for about 9–10 minutes for a firm centre.","Cool in clean cold water, peel and serve."],"egg"],"eggcurry":["Egg Curry","egg curry muttai kulambu",["Boil the eggs until fully set, then cool and peel.","Heat the measured oil and soften the onion and tomato.","Add the spices and water, bring to a simmer, add the eggs and cook gently for 5 minutes."],"egg"],"fish":["Fish Curry","meen kulambu fish kuzhambu tamil fish gravy",["Clean the fish and keep it chilled while preparing the gravy.","Simmer onion, tomato, spices, tamarind and water until the gravy is fragrant.","Add the fish and cook gently for about 10–15 minutes, or until it is fully cooked and flakes easily."],"seafood"],"tamarindfish":["Tamarind Fish Curry","puli meen kulambu tamarind fish gravy",["Dissolve the tamarind in water and strain it.","Simmer onion, tomato and spices with the tamarind water until the raw smell fades.","Add the fish and cook gently until opaque and fully cooked throughout."],"seafood"],"chicken":["Chicken Curry","chicken curry kozhi kulambu tamil chicken gravy",["Soften the onion and tomato in the measured oil.","Add the chicken, spices and water. Stir, cover and cook gently.","Check the thickest chicken piece reaches 74°C and is fully cooked before serving."],"chicken"],"prawns":["Prawn Curry","prawn curry shrimp curry iral kulambu",["Clean and drain the prawns, keeping them chilled until cooking.","Soften the onion and tomato with the spices in a little oil.","Add water and prawns, then cook until the prawns are opaque, firm and fully cooked."],"seafood"],"dhal":["Dhal Curry","dal paruppu curry lentil dhal",["Rinse the dhal and cook it with turmeric and water until completely soft.","Add the onion and the measured seasoning, then simmer briefly.","Add the optional coconut milk near the end and warm gently."],"pulses"],"pittu":["Pittu","puttu rice flour coconut steamed pittu",["Sprinkle the warm water into the rice flour gradually, rubbing it through until the flour forms loose moist crumbs rather than a dough.","Mix in the grated coconut and layer the mixture in the pittu steamer.","Steam for about 8–10 minutes, until the flour is cooked through. Serve with dhal or egg curry."],"grains"],"idiyappam":["String Hoppers (Idiyappam)","string hoppers idiyappam idiappam",["Add hot water gradually to the flour with the salt, mixing to a soft, smooth dough.","Fill the idiyappam press and squeeze the strands onto clean steaming plates.","Steam for about 8–10 minutes, until the strands are cooked through."],"grains"],"chapati":["Chapati","chapathi roti wheat flatbread",["Mix the wheat flour with water and knead to a soft dough. Rest for 10 minutes.","Divide and roll into small thin rounds.","Cook on a dry hot pan, turning until both sides are cooked and lightly spotted."],"grains"],"roti":["Wheat Roti","wheat roti onion roti",["Mix the flour, chopped onion and water into a soft dough.","Divide, flatten or roll into small rounds.","Cook both sides on a hot pan until the centre is cooked through."],"grains"],"kurakkan":["Finger Millet Roti","kurakkan roti ragi roti millet flatbread",["Mix the kurakkan flour and wheat flour.","Add water gradually and knead to a soft dough, then shape into small rounds.","Cook both sides on a hot pan until fully cooked."],"grains"],"appam":["Egg Appam","egg appam appam with egg",["Warm the appam pan over medium heat and wipe with a few drops of oil.","Pour in the batter and swirl the pan so the edges are thin and the centre is thicker. Break the eggs into the centre.","Cover and cook until the centre and eggs are fully set."],"egg"],"mung":["Cooked Green Gram","mung beans boiled mung green gram",["Rinse the green gram. Soaking it first is optional but can shorten cooking time.","Cover with fresh water and simmer until the beans are completely tender; add water if needed.","Drain excess water and serve with onion and the optional coconut."],"pulses"],"cowpea":["Cooked Cowpeas","cowpea black eyed peas karamani",["Rinse the cowpeas and soak them before cooking.","Drain, cover with fresh water and cook until completely tender.","Drain if necessary, then add onion and black pepper and serve."],"pulses"],"chickpea":["Cooked Chickpeas","chickpeas kadalai garbanzo beans",["Soak the chickpeas overnight in plenty of water.","Drain and rinse, cover with fresh water and cook until completely tender.","Add onion and a little seasoning, then serve."],"pulses"],"mungkanji":["Green Gram Porridge","mung bean porridge pachai payaru kanji",["Rinse the green gram and simmer in the measured water until very soft.","Add the ginger and salt and stir until the porridge is evenly mixed.","Serve warm. The original household version is savoury, not sweet."],"pulses"],"eggkothu":["Vegetable Egg Kothu","egg kothu chapati kothu roti kothu",["Cut the previously cooked chapatis into small pieces.","Cook the chopped vegetables in the measured oil, then add the eggs and cook until set.","Add the chapati pieces and a little water. Stir until everything is hot and evenly combined."],"egg"],"biryani":["Home-style Chicken Biryani","chicken biryani biriyani home biryani",["Soften the chicken, onion and biryani spices in the measured oil.","Add the rice, vegetables and the water needed for the rice variety. Mix once.","Cover and cook gently until the rice is tender and the chicken is fully cooked."],"chicken"],"soup":["Vegetable Soup","vegetable soup mixed vegetable soup",["Chop the vegetables and place them in a saucepan with the water and garlic.","Simmer until all vegetables are tender.","Add black pepper, taste and serve hot."],"vegetarian"],"okra":["Okra Stir-fry","okra vendakkai lady finger fry",["Wipe the okra dry before slicing; this helps limit sliminess.","Soften the onion in the measured oil, then add the okra and stir.","Add a little water, cover and cook until tender."],"vegetarian"],"greens":["Leafy Greens Mallum","keerai mallum greens coconut spinach",["Wash the leafy greens thoroughly and chop them.","Add the onion and a little water, cover and cook until the greens soften.","Stir in the grated coconut near the end and serve."],"vegetarian"],"beans":["Green Beans Curry","green beans beans poriyal",["Wash the beans and cut them into similar-sized pieces.","Add the onion, beans and water to the pan, cover and cook until tender.","Finish with the measured oil or seasoning and stir."],"vegetarian"],"brinjal":["Brinjal Curry","eggplant aubergine kathirikai curry",["Cut the brinjal into small, even pieces.","Add tomato, spices and water, then cover and simmer until the brinjal softens.","Finish with the measured oil and serve."],"vegetarian"],"pumpkin":["Pumpkin Curry","pumpkin curry poosanikai",["Cut the pumpkin into even pieces.","Add water and turmeric and simmer until the pumpkin is tender.","Season lightly and finish with the measured oil."],"vegetarian"],"cabbage":["Cabbage Poriyal","cabbage stir fry muttaikose poriyal",["Slice the cabbage thinly.","Add the onion and water, cover and cook until the cabbage softens.","If using mustard tempering, add it at the end and stir."],"vegetarian"],"snakegourd":["Snake Gourd Curry","snake gourd pudalangai curry",["Wash, trim and slice the snake gourd.","Add onion, spices and water, then cover and cook over medium-low heat.","Cook until the pieces are tender and serve."],"vegetarian"],"bittergourd":["Bitter Gourd Curry","bitter gourd pavakkai curry",["Slice the bitter gourd evenly.","Add onion, seasoning and water and cook gently.","Stir until tender; this household method uses a little oil rather than deep-frying."],"vegetarian"],"salad":["Cucumber Salad","cucumber tomato onion salad",["Wash the cucumber, tomato and onion well and chop them.","Add the lemon juice and mix.","Taste before adding any salt; serve fresh."],"vegetarian"],"curd":["Plain Unsweetened Yoghurt","plain yoghurt curd unsweetened thayir",["Spoon the plain yoghurt into two small serving bowls.","Serve without adding sugar or honey."],"vegetarian"],"milkrice":["Coconut Milk Rice","milk rice kiribath coconut rice",["Rinse the rice and cook it in the measured water until fully soft.","Add the coconut milk near the end and stir gently until combined.","Rest briefly, then serve."],"grains"],"ricekanji":["Rice and Green Gram Porridge","rice kanji mung bean porridge rice congee",["Rinse and soak the green gram, then drain.","Cook the rice and green gram together in the measured water until very soft and porridge-like.","Add the leafy greens if using and cook until they soften."],"pulses"],"kadala_sundal":["Chickpea Sundal","kadala sundal chickpea sundal",["Soak the dried chickpeas overnight. Drain and rinse.","Cover with fresh water and cook until completely tender.","Lightly sauté the onion and curry leaves in the measured oil, add the cooked chickpeas and mix. Add grated coconut if using.","Stir in the optional grated coconut and serve."],"snack"],"mung_sundal":["Green Gram Sundal","mung sundal pachai payaru sundal",["Rinse the green gram and soak for a few hours if time allows.","Drain, add fresh water and cook until tender. Drain any excess water.","Lightly sauté onion and curry leaves, add the beans, then finish with lemon juice.","Finish with lemon juice and serve."],"snack"],"cowpea_sundal":["Cowpea Sundal","cowpea sundal karamani sundal",["Rinse and soak the cowpeas.","Drain, add fresh water and cook until completely tender.","Lightly stir-fry the onion and pepper with the measured oil. Add the cowpeas and optional coconut.","Stir in the optional grated coconut and serve."],"snack"],"greens_pol_roti":["Spinach and Coconut Roti","greens coconut roti keerai roti pol roti",["Wash and chop the leafy greens.","Combine the wheat flour, rice flour, greens, onion and coconut. Add water gradually to form a soft dough.","Shape into four small rotis and cook both sides on a warm pan until fully cooked.","Cook both sides on a warm pan until fully cooked, using only a few drops of oil."],"grains"],"savory_kozhukattai":["Savoury Green Gram Kozhukattai","savory kozhukattai green gram dumpling kaara kozhukattai",["Add hot water gradually to the rice flour and mix into a soft dough.","Combine the cooked green gram with onion and curry leaves.","Shape the rice dough around the filling or form small dumplings, then steam for 12–15 minutes until fully cooked.","Steam for 12–15 minutes until fully cooked, then serve."],"snack"]};
const ownerArchiveTamilData={"rice":{"title":"சிவப்பு / அவித்த அரிசி சாதம்","mins":30,"ingredients":["அரிசி – ¾ கப்","தண்ணீர் – அரிசிக்கு ஏற்றபடி சுமார் 2–2½ கப்","உப்பு – வேண்டுமென்றால் மிகக் குறைவு"],"steps":["அரிசியை 2 முறை கழுவுங்க.","தண்ணீர் சேர்த்து மூடி மிதமான தீயில் வேக வையுங்க. அரிசி வகைக்கு ஏற்ப தண்ணீர் மாறலாம்.","வெந்ததும் 5 நிமிடம் மூடி வையுங்க; காய்கறியோடு சேர்த்துப் பரிமாறுங்க."],"note":"சாதம் மட்டும் சாப்பிடாம கீரை, காய்கறி, மீன் அல்லது பருப்பும் வையுங்க."},"dosa":{"title":"தோசை","mins":15,"ingredients":["தோசை மாவு – 1½ கப்","எண்ணெய் – மொத்தம் சுமார் ½–1 டீஸ்பூன்","தண்ணீர் – மாவு கெட்டியாக இருந்தால் சிறிது"],"steps":["தவாவைச் சூடாக்கி மாவை மெல்லியதாகப் பரப்புங்க.","சிறிதளவு எண்ணெய் மட்டும் விடுங்க.","இரு பக்கமும் வேக வச்சு சாம்பாரோடு சாப்பிடுங்க."],"note":""},"egg":{"title":"வேகவைத்த முட்டை","mins":12,"ingredients":["முட்டை – 2","தண்ணீர் – முட்டை மூழ்கும் அளவு"],"steps":["முட்டையைத் தண்ணீரில் போட்டு கொதிக்க வையுங்க.","நன்றாக வெந்த பிறகு சுமார் 9–10 நிமிடத்தில் இறக்கி குளிர வையுங்க.","தோலை நீக்கிப் பரிமாறுங்க."],"note":""},"eggcurry":{"title":"முட்டைக் குழம்பு","mins":20,"ingredients":["முட்டை – 2","வெங்காயம் – 1 சிறியது","தக்காளி – 1","தண்ணீர் – 1 கப்","எண்ணெய் – 1 டீஸ்பூன்","மிளகாய்த் தூள், மஞ்சள் – கொஞ்சம்"],"steps":["முட்டையை முதலில் வேக வையுங்க.","வெங்காயம், தக்காளியை ஒரு டீஸ்பூன் எண்ணெயில் வதக்குங்க.","மசாலா, தண்ணீர் சேர்த்துக் கொதிக்க வைத்து முட்டையைச் சேர்த்து 5 நிமிடம் வையுங்க."],"note":""},"fish":{"title":"மீன் குழம்பு","mins":25,"ingredients":["மீன் – 200–250 கிராம்","வெங்காயம் – 1","தக்காளி – 1","புளி – சிறிய துண்டு","தண்ணீர் – 1–1½ கப்","எண்ணெய் – 1 டீஸ்பூன்","மஞ்சள், மிளகாய்த் தூள் – கொஞ்சம்"],"steps":["மீனைச் சுத்தம் செய்து வையுங்க.","வெங்காயம், தக்காளி, மசாலா, புளி, தண்ணீர் சேர்த்து கொதிக்க வையுங்க.","மீன் சேர்த்து முழுவதும் வெந்துவரை சுமார் 10–15 நிமிடம் வேக வையுங்க."],"note":"மீன் விலை அதிகம்னா முட்டை அல்லது பருப்பை மாற்றிக்கலாம்."},"tamarindfish":{"title":"புளி மீன் குழம்பு","mins":25,"ingredients":["மீன் – 200–250 கிராம்","புளித் தண்ணீர் – 1 கப்","வெங்காயம் – 1","தக்காளி – 1","எண்ணெய் – 1 டீஸ்பூன்","மசாலா – கொஞ்சம்"],"steps":["புளியைத் தண்ணீரில் கரைச்சு வடிகட்டுங்க.","வெங்காயம், தக்காளி, மசாலா சேர்த்து கொதிக்க வையுங்க.","மீன் சேர்த்து நன்றாக வேகும் வரை வையுங்க. அதிக எண்ணெய் தேவையில்லை."],"note":""},"chicken":{"title":"கோழிக் கறி","mins":30,"ingredients":["தோல் நீக்கிய கோழி – 200–250 கிராம்","வெங்காயம் – 1","தக்காளி – 1","தண்ணீர் – ¾ கப்","எண்ணெய் – 1 டீஸ்பூன்","மசாலா – தேவையான அளவு"],"steps":["வெங்காயம், தக்காளியைச் சிறிது எண்ணெயில் வதக்குங்க.","கோழி, மசாலா, தண்ணீர் சேர்த்து மூடி வேக வையுங்க.","கோழி முழுவதும் வெந்திருக்கணும்; எண்ணெயில் பொரிக்கத் தேவையில்லை."],"note":""},"prawns":{"title":"இறால் குழம்பு","mins":20,"ingredients":["இறால் – 200 கிராம்","வெங்காயம் – 1","தக்காளி – 1","தண்ணீர் – ¾ கப்","எண்ணெய் – 1 டீஸ்பூன்","மஞ்சள், மசாலா – கொஞ்சம்"],"steps":["இறாலைச் சுத்தம் செய்யுங்க.","வெங்காயம், தக்காளி, மசாலாவைச் சிறிது எண்ணெயில் வதக்குங்க.","தண்ணீர், இறால் சேர்த்து முழுவதும் வெந்துவரை வேக வையுங்க."],"note":"இறால் கிடைக்கலன்னா மீன் அல்லது முட்டை."},"dhal":{"title":"பருப்புக் கறி","mins":25,"ingredients":["பருப்பு – ½ கப்","தண்ணீர் – 1½–2 கப்","வெங்காயம் – ½","மஞ்சள் – சிட்டிகை","தேங்காய்ப்பால் – வேண்டும்னா 2 டேபிள்ஸ்பூன்","எண்ணெய் – ½–1 டீஸ்பூன்"],"steps":["பருப்பைக் கழுவி மஞ்சள், தண்ணீரோடு வேக வையுங்க.","வெந்ததும் வெங்காயம், குறைந்த அளவு மசாலா சேர்க்குங்க.","விருப்பம்னா சிறிது தேங்காய்ப்பால் சேர்த்து இறக்குங்க."],"note":""},"pittu":{"title":"பிட்டு","mins":20,"ingredients":["அரிசி மாவு – ¾ கப்","தேங்காய்த் துருவல் – 2 டேபிள்ஸ்பூன்","சூடான தண்ணீர் – சுமார் ½ கப், கொஞ்சம் கொஞ்சமாக","உப்பு – சிட்டிகை"],"steps":["மாவில் தண்ணீரைச் சிறிது சிறிதாகத் தெளித்து உதிரியாகக் கலக்குங்க.","தேங்காய் சேர்த்து பிட்டுக் குழலில் போடுங்க.","ஆவியில் சுமார் 8–10 நிமிடம் வேக வையுங்க. பருப்பு அல்லது முட்டைக் குழம்பு சேர்க்குங்க."],"note":""},"idiyappam":{"title":"இடியாப்பம்","mins":25,"ingredients":["இடியாப்ப மாவு – ¾ கப்","சூடான தண்ணீர் – சுமார் ½–¾ கப்","உப்பு – சிட்டிகை","எண்ணெய் – தேவையில்லை"],"steps":["மாவில் சூடான தண்ணீரை மெதுவாகச் சேர்த்துப் பிசையுங்க.","இடியாப்பக் குழலில் வைத்து தட்டில் பிழியுங்க.","ஆவியில் 8–10 நிமிடம் வேக வையுங்க. மீன் அல்லது பருப்புக் குழம்போடு வையுங்க."],"note":""},"chapati":{"title":"சப்பாத்தி","mins":20,"ingredients":["கோதுமை மாவு – ¾ கப்","தண்ணீர் – சுமார் ⅓ கப்","எண்ணெய் – தேவையில்லை"],"steps":["மாவுடன் தண்ணீர் சேர்த்துப் பிசைந்து 10 நிமிடம் வையுங்க.","சிறிய சப்பாத்திகளாக உருட்டுங்க.","எண்ணெய் இல்லாத தவாவில் இரண்டு பக்கமும் வேக வையுங்க."],"note":""},"roti":{"title":"கோதுமை ரொட்டி","mins":20,"ingredients":["கோதுமை மாவு – ¾ கப்","வெங்காயம் – ½","தண்ணீர் – சுமார் ⅓ கப்","எண்ணெய் – தவாவுக்கு ½ டீஸ்பூன்"],"steps":["மாவு, வெங்காயம், தண்ணீர் சேர்த்துப் பிசையுங்க.","தட்டையாக்கி தவாவில் இருபுறமும் வேக வையுங்க.","சிறிது கறி அல்லது காய்கறியோடு பரிமாறுங்க."],"note":""},"kurakkan":{"title":"குரக்கன் ரொட்டி","mins":20,"ingredients":["குரக்கன் மாவு – ½ கப்","கோதுமை மாவு – ¼ கப்","தண்ணீர் – சுமார் ⅓–½ கப்","எண்ணெய் – சில துளி"],"steps":["இரண்டு மாவையும் கலந்து தண்ணீர் சேர்த்துப் பிசையுங்க.","சிறிய ரொட்டியாகத் தட்டுங்க.","தவாவில் இருபுறமும் வேக வையுங்க."],"note":""},"appam":{"title":"முட்டை ஆப்பம்","mins":15,"ingredients":["ஆப்ப மாவு – 1 கப்","முட்டை – 2","எண்ணெய் – சட்டியில் தடவச் சில துளிகள்"],"steps":["ஆப்பச் சட்டியைச் சூடாக்கி சிறிது எண்ணெய் தடவுங்க.","மாவைச் சுழற்றி ஊற்றி நடுவில் முட்டையை உடைச்சு விடுங்க.","மூடி முழுவதும் வெந்ததும் இறக்குங்க."],"note":""},"mung":{"title":"வேகவைத்த பச்சைப்பயறு","mins":45,"ingredients":["பச்சைப்பயறு – ½ கப்","தண்ணீர் – 2–3 கப்","வெங்காயம் – ½","தேங்காய் – விருப்பம்னா 1 டேபிள்ஸ்பூன்"],"steps":["பயறைக் கழுவி ஊற வச்சால் சீக்கிரம் வேகும்.","தண்ணீரில் மென்மையாகும் வரை வேக வையுங்க.","வெங்காயம் சேர்த்து சாப்பிடலாம்; சர்க்கரை, வெல்லம் வேண்டாம்."],"note":""},"cowpea":{"title":"காராமணி / தட்டைப் பயறு","mins":50,"ingredients":["காராமணி – ½ கப்","தண்ணீர் – வேக வைக்க 3 கப்","வெங்காயம் – ½","மிளகுத் தூள் – சிறிது"],"steps":["பயறை ஊறவைத்து கழுவுங்க.","போதிய தண்ணீரில் நன்றாக மென்மையாகும் வரை வேக வையுங்க.","வெங்காயம், மிளகு சேர்த்து பரிமாறுங்க."],"note":""},"chickpea":{"title":"கொண்டைக்கடலை","mins":65,"ingredients":["கொண்டைக்கடலை – ½ கப்","தண்ணீர் – ஊறவைக்கவும் வேக வைக்கவும் தேவையான அளவு","வெங்காயம் – ½","மசாலா – கொஞ்சம்","எண்ணெய் – ½ டீஸ்பூன்"],"steps":["கடலையை முந்தைய இரவு ஊற வையுங்க.","பழைய தண்ணீரை வடித்து புதிய தண்ணீரில் நன்றாக வேக வையுங்க.","வெங்காயம், கொஞ்சம் மசாலா சேர்த்துப் பரிமாறுங்க."],"note":""},"mungkanji":{"title":"பச்சைப்பயறு கஞ்சி","mins":40,"ingredients":["பச்சைப்பயறு – ⅓ கப்","தண்ணீர் – 2½–3 கப்","இஞ்சி – சிறிது","உப்பு – சிட்டிகை"],"steps":["பயறைக் கழுவி தண்ணீரில் மிருதுவாகும் வரை வேக வையுங்க.","சிறிது இஞ்சி, உப்பு சேர்த்து கலக்குங்க.","சர்க்கரை சேர்க்க வேண்டாம்; முட்டை அல்லது பருப்போடு சாப்பிடலாம்."],"note":""},"eggkothu":{"title":"காய்கறி முட்டை கொத்து","mins":20,"ingredients":["முன்பு செய்த சப்பாத்தி – 2","முட்டை – 2","நறுக்கிய காய்கறி – 1½ கப்","தண்ணீர் – 2 டேபிள்ஸ்பூன்","எண்ணெய் – 1 டீஸ்பூன்"],"steps":["சப்பாத்தியைச் சிறிய துண்டாக நறுக்குங்க.","காய்கறியை ஒரு டீஸ்பூன் எண்ணெயில் வேக வச்சு முட்டை சேர்க்குங்க.","சப்பாத்தி, சிறிது தண்ணீர் சேர்த்து நன்றாகக் கிளறுங்க."],"note":""},"biryani":{"title":"வீட்டு கோழி பிரியாணி","mins":40,"ingredients":["அரிசி – ¾ கப்","கோழி – 200 கிராம்","காய்கறி – 1 கப்","வெங்காயம் – 1","தண்ணீர் – அரிசிக்கு ஏற்ற அளவு","எண்ணெய் – 1–2 டீஸ்பூன்","பிரியாணி மசாலா – சிறிது"],"steps":["கோழி, வெங்காயம், மசாலாவைச் சிறிதளவு எண்ணெயில் வதக்குங்க.","அரிசி, காய்கறி, தண்ணீர் சேர்த்து மூடி வேக வையுங்க.","பரிமாறும்போது வெள்ளரிக்காய்/சாலட் அதிகமாக வையுங்க."],"note":"பிரியாணியைப் பெரிய சாதக் குவியலாக இல்லாமல் மிதமான அளவில் சாப்பிடுங்க."},"soup":{"title":"காய்கறி சூப்","mins":25,"ingredients":["காய்கறி – 2 கப்","தண்ணீர் – 3 கப்","பூண்டு – 2 பல்","மிளகு – சிறிது","எண்ணெய் – தேவையில்லை"],"steps":["காய்கறியை நறுக்கி தண்ணீர், பூண்டு சேர்த்து வேக வையுங்க.","வெந்ததும் மிளகு சேர்த்து சூடாகப் பரிமாறுங்க.","சூப் மட்டும் போதாதுன்னா முட்டை/கடலை/சப்பாத்தி சேர்க்குங்க."],"note":""},"okra":{"title":"வெண்டைக்காய்","mins":15,"ingredients":["வெண்டைக்காய் – 2 கப்","வெங்காயம் – ½","தண்ணீர் – ¼ கப்","எண்ணெய் – 1 டீஸ்பூன்"],"steps":["வெண்டைக்காயை நன்றாகத் துடைத்து நறுக்குங்க.","வெங்காயம், சிறிது எண்ணெயில் சேர்த்துக் கிளறுங்க.","சிறிது தண்ணீர் தெளித்து மூடி மென்மையாக வேக வையுங்க."],"note":""},"greens":{"title":"கீரை மல்லும்","mins":12,"ingredients":["கீரை – 2 பெரிய கைப்பிடி","வெங்காயம் – ½","தேங்காய் – 1 டேபிள்ஸ்பூன்","தண்ணீர் – 2–3 டேபிள்ஸ்பூன்","எண்ணெய் – தேவையில்லை"],"steps":["கீரையை நன்றாகக் கழுவி நறுக்குங்க.","சிறிது தண்ணீர், வெங்காயம் சேர்த்து மூடி வேக வையுங்க.","இறுதியில் கொஞ்சம் தேங்காய் சேர்த்து கிளறுங்க."],"note":""},"beans":{"title":"பீன்ஸ் கறி","mins":15,"ingredients":["பீன்ஸ் – 2 கப்","வெங்காயம் – ½","தண்ணீர் – ¼ கப்","எண்ணெய் – 1 டீஸ்பூன்"],"steps":["பீன்ஸைக் கழுவி நறுக்குங்க.","வெங்காயம், பீன்ஸ், தண்ணீர் சேர்த்து மூடி வேக வையுங்க.","முடிவில் சிறிது எண்ணெய்/மசாலா சேர்த்துக் கிளறுங்க."],"note":""},"brinjal":{"title":"கத்தரிக்காய் கறி","mins":18,"ingredients":["கத்தரிக்காய் – 2 கப்","தக்காளி – 1","தண்ணீர் – ⅓ கப்","எண்ணெய் – 1 டீஸ்பூன்"],"steps":["கத்தரிக்காயைச் சிறிய துண்டாக நறுக்குங்க.","தக்காளி, மசாலா, தண்ணீர் சேர்த்து மூடி வேக வையுங்க.","சிறிது எண்ணெய் சேர்த்து இறக்குங்க; ஆழப் பொரிக்க வேண்டாம்."],"note":""},"pumpkin":{"title":"பூசணிக்காய் கறி","mins":15,"ingredients":["பூசணிக்காய் – 2 கப்","தண்ணீர் – ⅓ கப்","மஞ்சள் – சிட்டிகை","எண்ணெய் – ½ டீஸ்பூன்"],"steps":["பூசணியை நறுக்கி தண்ணீர், மஞ்சளுடன் வேக வையுங்க.","மென்மையானதும் சிறிது உப்பு/மசாலா சேர்க்குங்க.","கொஞ்சம் எண்ணெய் சேர்த்து இறக்குங்க."],"note":""},"cabbage":{"title":"முட்டைக்கோஸ் பொரியல்","mins":15,"ingredients":["முட்டைக்கோஸ் – 2 கப்","வெங்காயம் – ½","தண்ணீர் – ¼ கப்","எண்ணெய் – 1 டீஸ்பூன்"],"steps":["முட்டைக்கோஸை நறுக்குங்க.","தண்ணீர், வெங்காயம் சேர்த்து மூடி வேக வையுங்க.","இறுதியில் சிறிது எண்ணெயில் கடுகு தாளிக்கலாம்."],"note":""},"snakegourd":{"title":"புடலங்காய் கறி","mins":15,"ingredients":["புடலங்காய் – 2 கப்","வெங்காயம் – ½","தண்ணீர் – ¼ கப்","எண்ணெய் – ½–1 டீஸ்பூன்"],"steps":["புடலங்காயைச் சுத்தம் செய்து நறுக்குங்க.","வெங்காயம், மசாலா, தண்ணீர் சேர்த்து மூடி வேக வையுங்க.","வெந்ததும் இறக்குங்க."],"note":""},"bittergourd":{"title":"பாகற்காய் கறி","mins":20,"ingredients":["பாகற்காய் – 2 கப்","வெங்காயம் – ½","தண்ணீர் – ⅓ கப்","எண்ணெய் – 1 டீஸ்பூன்"],"steps":["பாகற்காயை நறுக்குங்க.","வெங்காயம், மசாலா, தண்ணீர் சேர்த்து மெதுவாக வேக வையுங்க.","அதிக எண்ணெயில் பொரிக்காமல் வதக்கிப் பரிமாறுங்க."],"note":""},"salad":{"title":"வெள்ளரிக்காய் சாலட்","mins":8,"ingredients":["வெள்ளரிக்காய் – 1","தக்காளி – 1","வெங்காயம் – ½","எலுமிச்சைச் சாறு – சிறிது","எண்ணெய் – தேவையில்லை"],"steps":["எல்லாவற்றையும் நன்றாகக் கழுவி நறுக்குங்க.","எலுமிச்சைச் சாறு சேர்த்து கலக்குங்க.","உப்பு தேவையென்றால் மிகக் குறைவாகச் சேர்க்குங்க."],"note":""},"curd":{"title":"சர்க்கரை இல்லாத தயிர்","mins":2,"ingredients":["சர்க்கரை இல்லாத தயிர் – தலா 2–3 டேபிள்ஸ்பூன்"],"steps":["தயிரைச் சிறிய அளவில் எடுத்துப் பரிமாறுங்க.","சர்க்கரை, தேன் சேர்க்க வேண்டாம்."],"note":""},"milkrice":{"title":"சிறிய அளவு பால் சாதம்","mins":30,"ingredients":["அரிசி – ½ கப்","தண்ணீர் – 1½ கப்","தேங்காய்ப்பால் – ¼ கப்","உப்பு – சிறிது"],"steps":["அரிசியைத் தண்ணீரில் முழுமையாக வேக வையுங்க.","கடைசியில் சிறிது தேங்காய்ப்பால் சேர்த்துக் கிளறுங்க.","சிறிய துண்டு மட்டும் எடுத்துப் பருப்பு, முட்டையோடு சாப்பிடுங்க."],"note":"பால் சாதத்தில் அரிசியும் தேங்காய்ப்பாலும் இருக்கும்; சிறிய அளவில் வையுங்க."},"ricekanji":{"title":"சாதக் கஞ்சி (பச்சைப்பயறோடு)","mins":35,"ingredients":["சிவப்பு / அவித்த அரிசி - ½ கப்","பச்சைப்பயறு - ¼ கப்","தண்ணீர் - 3-4 கப்","கீரை - ஒரு கைப்பிடி"],"steps":["பச்சைப்பயறை ஊறவைத்து கழுவுங்க.","அரிசியும் பயறும் சேர்த்து தண்ணீரில் நன்றாக வேக வையுங்க.","விருப்பம்னா கீரை சேருங்க. சர்க்கரை அல்லது வெல்லம் சேர்க்க வேண்டாம்."],"note":"சர்க்கரை இருப்பவருக்கு கஞ்சியின் அளவும் முக்கியம். பருப்பு/பயறோடு சாப்பிடுங்க."},"kadala_sundal":{"title":"கொண்டைக்கடலை சுண்டல்","mins":55,"ingredients":["கொண்டைக்கடலை – ½ கப் (உலர்ந்தது)","தண்ணீர் – ஊற வைக்கவும் வேக வைக்கவும் சுமார் 3 கப்","வெங்காயம் – ½","கறிவேப்பிலை – ஒரு சிறிய கொத்து","தேங்காய்த் துருவல் – 1 டேபிள்ஸ்பூன் (விருப்பம்)","எண்ணெய் – ½ டீஸ்பூன்"],"steps":["கடலையை முந்தைய இரவு ஊற வையுங்க. பழைய தண்ணீரை வடிச்சு கழுவுங்க.","புதிய தண்ணீர் விட்டு நல்லா மென்மையாகும் வரை வேக வையுங்க.","வெங்காயம், கறிவேப்பிலை, கொஞ்சம் எண்ணெய் சேர்த்து லேசா வதக்கி வேக வைத்த கடலையைக் கலக்குங்க.","விருப்பம்னா கொஞ்சம் தேங்காய் சேர்த்து பரிமாறுங்க."],"note":"சின்ன கிண்ணம் போதும். கடலை சாப்பிட்டால் இதே நேரத்தில் பெரிய அளவு மாவுச் சாப்பாடு வேண்டாம்."},"mung_sundal":{"title":"பச்சைப்பயறு சுண்டல்","mins":35,"ingredients":["பச்சைப்பயறு – ½ கப்","தண்ணீர் – 2½ கப் (தேவைக்கேற்ப)","வெங்காயம் – ½","கறிவேப்பிலை – சில இலைகள்","எலுமிச்சைச் சாறு – 1 டீஸ்பூன்","எண்ணெய் – ½ டீஸ்பூன்"],"steps":["பயறை கழுவி, முடிந்தால் சில மணி நேரம் ஊற வையுங்க.","புதிய தண்ணீரில் நன்றாக வேக வச்சு மீதித் தண்ணீரை வடிங்க.","வெங்காயம், கறிவேப்பிலை லேசாக வதக்கிப் பயறோடு சேர்க்குங்க.","கடைசியில் எலுமிச்சைச் சாறு பிழிஞ்சு சாப்பிடுங்க."],"note":"வெல்லம், சர்க்கரை சேர்க்காமல் செய்யலாம்."},"cowpea_sundal":{"title":"காராமணி சுண்டல்","mins":50,"ingredients":["காராமணி – ½ கப்","தண்ணீர் – 3 கப்","சின்ன வெங்காயம் – 3 அல்லது பெரிய வெங்காயம் ½","தேங்காய் – 1 டேபிள்ஸ்பூன்","எண்ணெய் – ½ டீஸ்பூன்","மிளகுத் தூள் – கொஞ்சம்"],"steps":["காராமணியை ஊற வைத்து நன்றாக கழுவுங்க.","புதிய தண்ணீரில் முழுவதும் மென்மையாகும் வரை வேக வையுங்க.","வெங்காயம், மிளகு, கொஞ்சம் எண்ணெய் சேர்த்து லேசாகக் கிளறுங்க.","விருப்பம்னா தேங்காய் சேருங்க."],"note":"அதிக எண்ணெயோ அதிக உப்போ தேவையில்லை."},"greens_pol_roti":{"title":"கீரை தேங்காய் ரொட்டி","mins":25,"ingredients":["கோதுமை மாவு – ½ கப்","அரிசி மாவு – ¼ கப்","நறுக்கிய கீரை – 1 கைப்பிடி","தேங்காய்த் துருவல் – 2 டேபிள்ஸ்பூன்","வெங்காயம் – ½","தண்ணீர் – சுமார் ⅓ கப், கொஞ்சம் கொஞ்சமாக","எண்ணெய் – தவாவுக்குச் சில துளி"],"steps":["கீரையை நன்றாக கழுவி நறுக்குங்க.","இரண்டு மாவு, கீரை, வெங்காயம், தேங்காய் சேர்த்து தண்ணீர் கொஞ்சம் கொஞ்சமாக விட்டுப் பிசையுங்க.","4 சிறிய ரொட்டியாகத் தட்டுங்க.","சூடான தவாவில் மிகச் சிறிய எண்ணெயுடன் இருபுறமும் முழுவதும் வேக வையுங்க."],"note":"ரொட்டியையும் மாவுச் சாப்பாடாகக் கணக்கில் எடுத்துக்கோங்க; பருப்பு கறியுடன் சாப்பிடலாம்."},"savory_kozhukattai":{"title":"காரப் பயறு கொழுக்கட்டை","mins":35,"ingredients":["அரிசி மாவு – ½ கப்","வேக வைத்த பச்சைப்பயறு – ¼ கப்","சூடான தண்ணீர் – சுமார் ⅓–½ கப்","வெங்காயம் – ¼","கறிவேப்பிலை – சில இலைகள்","தேங்காய் – 1 டேபிள்ஸ்பூன் (விருப்பம்)","எண்ணெய் – ஆவித் தட்டில் சில துளி"],"steps":["அரிசி மாவுக்கு சூடான தண்ணீர் கொஞ்சம் கொஞ்சமாக சேர்த்து மென்மையான மாவாகப் பிசையுங்க.","வேக வைத்த பயறு, வெங்காயம், கறிவேப்பிலை கலந்து சிறிய உருண்டைகளாக்குங்க.","மாவைச் சிறு தட்டுகளாகத் தட்டி பயறு நடுவில் வைத்து மூடுங்க.","ஆவியில் சுமார் 12–15 நிமிடம் முழுவதும் வேக வையுங்க. இனிப்பு சேர்க்க வேண்டாம்."],"note":"இது அரிசி மாவுச் சாப்பாடு; சின்ன அளவு வையுங்க. வழக்கமான இனிப்பு கொழுக்கட்டைக்குப் பதிலான வீட்டுச் செய்முறை."}};
const ownerArchiveIngredientMap={"அரிசி":"Rice","அரிசி மாவு":"Rice flour","ஆப்ப மாவு":"Appam batter","இஞ்சி":"Ginger","இடியாப்ப மாவு":"String-hopper flour","இறால்":"Prawns","உப்பு":"Salt","எண்ணெய்":"Cooking oil","எலுமிச்சைச் சாறு":"Lemon juice","கத்தரிக்காய்":"Brinjal","கறிவேப்பிலை":"Curry leaves","காய்கறி":"Mixed vegetables","காராமணி":"Cowpeas","கீரை":"Leafy greens","குரக்கன் மாவு":"Finger millet flour","கொண்டைக்கடலை":"Chickpeas","கோதுமை மாவு":"Wheat flour","கோழி":"Chicken","சர்க்கரை இல்லாத தயிர்":"Plain unsweetened yoghurt","சின்ன வெங்காயம்":"Shallot","சிவப்பு / அவித்த அரிசி":"Red / parboiled rice","சூடான தண்ணீர்":"Hot water","தக்காளி":"Tomato","தண்ணீர்":"Water","தேங்காய்":"Coconut","தேங்காய்த் துருவல்":"Grated coconut","தேங்காய்ப்பால்":"Coconut milk","தோசை மாவு":"Dosa batter","தோல் நீக்கிய கோழி":"Skinless chicken","நறுக்கிய காய்கறி":"Chopped vegetables","நறுக்கிய கீரை":"Chopped leafy greens","பச்சைப்பயறு":"Green gram (mung beans)","பருப்பு":"Dhal / lentils","பாகற்காய்":"Bitter gourd","பிரியாணி மசாலா":"Biryani spice mix","பீன்ஸ்":"Green beans","புடலங்காய்":"Snake gourd","புளி":"Tamarind","புளித் தண்ணீர்":"Tamarind water","பூசணிக்காய்":"Pumpkin","பூண்டு":"Garlic","மசாலா":"Curry spices","மஞ்சள்":"Turmeric","மஞ்சள், மசாலா":"Turmeric and curry spices","மஞ்சள், மிளகாய்த் தூள்":"Turmeric and chilli powder","மிளகாய்த் தூள், மஞ்சள்":"Chilli powder and turmeric","மிளகு":"Black pepper","மிளகுத் தூள்":"Ground black pepper","மீன்":"Fish","முட்டை":"Eggs","முட்டைக்கோஸ்":"Cabbage","முன்பு செய்த சப்பாத்தி":"Previously cooked chapatis","வெங்காயம்":"Onion","வெண்டைக்காய்":"Okra","வெள்ளரிக்காய்":"Cucumber","வேக வைத்த பச்சைப்பயறு":"Cooked green gram"};
const ownerArchiveAmountMap={
 "1 கப்":"1 cup",
 "1 கைப்பிடி":"1 handful",
 "1 சிறியது":"1 small",
 "1 டீஸ்பூன்":"1 tsp",
 "1 டேபிள்ஸ்பூன்":"1 tbsp",
 "1 டேபிள்ஸ்பூன் (விருப்பம்)":"1 tbsp (optional)",
 "1 – 1½ கப்":"1–1½ cups",
 "1 – 2 டீஸ்பூன்":"1–2 tsp",
 "1½ கப்":"1½ cups",
 "1½ – 2 கப்":"1½–2 cups",
 "2 கப்":"2 cups",
 "2 டேபிள்ஸ்பூன்":"2 tbsp",
 "2 பல்":"2 cloves",
 "2 பெரிய கைப்பிடி":"2 large handfuls",
 "2 – 3 கப்":"2–3 cups",
 "2 – 3 டேபிள்ஸ்பூன்":"2–3 tbsp",
 "200 கிராம்":"200 g",
 "200 – 250 கிராம்":"200–250 g",
 "2½ கப் (தேவைக்கேற்ப)":"2½ cups (as needed)",
 "2½ – 3 கப்":"2½–3 cups",
 "3 அல்லது பெரிய வெங்காயம் ½":"3, or ½ large onion",
 "3 கப்":"3 cups",
 "3 – 4 கப்":"3–4 cups",
 "¼ கப்":"¼ cup",
 "½ கப்":"½ cup",
 "½ கப் (உலர்ந்தது)":"½ cup (dried)",
 "½ டீஸ்பூன்":"½ tsp",
 "½ – 1 டீஸ்பூன்":"½–1 tsp",
 "¾ கப்":"¾ cup",
 "அரிசிக்கு ஏற்ற அளவு":"As needed for the rice variety",
 "அரிசிக்கு ஏற்றபடி சுமார் 2 – 2½ கப்":"About 2–2½ cups, suited to the rice variety",
 "ஆவித் தட்டில் சில துளி":"A few drops for greasing the steaming plate",
 "ஊற வைக்கவும் வேக வைக்கவும் சுமார் 3 கப்":"About 3 cups, for soaking and cooking",
 "ஊறவைக்கவும் வேக வைக்கவும் தேவையான அளவு":"As needed for soaking and cooking",
 "ஒரு கைப்பிடி":"1 handful",
 "ஒரு சிறிய கொத்து":"1 small sprig",
 "கொஞ்சம்":"A little",
 "சட்டியில் தடவச் சில துளிகள்":"A few drops for wiping the pan",
 "சிட்டிகை":"1 pinch",
 "சிறிது":"A little",
 "சிறிய துண்டு":"1 small piece",
 "சில இலைகள்":"A few leaves",
 "சில துளி":"A few drops",
 "சுமார் ½ கப், கொஞ்சம் கொஞ்சமாக":"About ½ cup, added gradually",
 "சுமார் ½ – ¾ கப்":"About ½–¾ cup",
 "சுமார் ⅓ கப்":"About ⅓ cup",
 "சுமார் ⅓ கப், கொஞ்சம் கொஞ்சமாக":"About ⅓ cup, added gradually",
 "சுமார் ⅓ – ½ கப்":"About ⅓–½ cup",
 "தலா 2 – 3 டேபிள்ஸ்பூன்":"2–3 tbsp per person",
 "தவாவுக்கு ½ டீஸ்பூன்":"½ tsp for the pan",
 "தவாவுக்குச் சில துளி":"A few drops for the pan",
 "தேவையான அளவு":"As needed",
 "தேவையில்லை":"None needed",
 "மாவு கெட்டியாக இருந்தால் சிறிது":"A little, if the batter is thick",
 "முட்டை மூழ்கும் அளவு":"Enough to cover the eggs",
 "மொத்தம் சுமார் ½ – 1 டீஸ்பூன்":"About ½–1 tsp total",
 "விருப்பம்னா 1 டேபிள்ஸ்பூன்":"1 tbsp (optional)",
 "வேக வைக்க 3 கப்":"3 cups for cooking",
 "வேண்டுமென்றால் மிகக் குறைவு":"Very little, if desired",
 "வேண்டும்னா 2 டேபிள்ஸ்பூன்":"2 tbsp (optional)",
 "⅓ கப்":"⅓ cup"
};
const ownerArchiveCuisines={
 grains:['srilankantamil','tamil'],egg:['srilankantamil','tamil'],seafood:['srilankantamil','tamil'],
 chicken:['srilankantamil','tamil'],pulses:['srilankantamil','tamil'],vegetarian:['srilankantamil','tamil'],snack:['srilankantamil','tamil']
};
const coreGuideCount=guides.length;
const ownerArchiveGuides=Object.entries(ownerArchiveTamilData).map(([key,raw])=>{
 const meta=ownerArchiveMeta[key];
 if(!meta)throw new Error('Missing English translation for owner recipe '+key);
 if(meta[2].length!==raw.steps.length)throw new Error('Step translation count mismatch for owner recipe '+key);
 const ingredients=raw.ingredients.map(line=>{
  const split=line.split(/\s*[–-]\s*/);
  const ta=(split.shift()||'').trim(),amount=split.join(' – ').trim();
  const enAmount=Object.prototype.hasOwnProperty.call(ownerArchiveAmountMap,amount)?ownerArchiveAmountMap[amount]:amount;
  if(/[\u0B80-\u0BFF]/.test(enAmount))throw new Error('Missing English quantity translation for '+key+': '+amount);
  return [ownerArchiveIngredientMap[ta]||ta,enAmount,ta,amount];
 });
 const cuisine=meta[3];
 const kind=meta[3];
 const protein=/^(fish|tamarindfish|chicken|prawns|egg|eggcurry|appam|eggkothu|biryani)$/.test(key);
 const pulse=/^(mung|cowpea|chickpea|dhal|mungkanji|ricekanji|kadala_sundal|mung_sundal|cowpea_sundal|savory_kozhukattai)$/.test(key);
 const steps=raw.steps.map((ta,i)=>[meta[2][i],ta]);
 let checkEn='The food should be cooked through. Check the thickest or firmest part rather than relying on the clock alone.';
 let checkTa='உணவு முழுமையாக வெந்திருக்க வேண்டும். நேரத்தை மட்டும் நம்பாமல் தடிமனான அல்லது உறுதியான பகுதியைப் பார்த்துச் சரிபார்க்கவும்.';
 if(protein){
  checkEn=/chicken|biryani/i.test(meta[0])?'Chicken must reach 74°C in the thickest piece.':'Eggs should be fully set; fish should be opaque and flake easily; prawns should be opaque and firm.';
  checkTa=/chicken|biryani/i.test(meta[0])?'கோழியின் தடிமனான பகுதி 74°C அடைய வேண்டும்.':'முட்டை முழுமையாக உறைய வேண்டும்; மீன் ஒளிபுகாததாகி எளிதில் பிரிய வேண்டும்; இறால் ஒளிபுகாததாகவும் உறுதியானதாகவும் இருக்க வேண்டும்.';
 }else if(pulse){
  checkEn='The pulses should be completely tender, with no hard centre. Add hot water a little at a time if they need longer cooking.';
  checkTa='பயறு அல்லது பருப்பு முழுமையாக மென்மையாக இருக்க வேண்டும்; நடுவில் கடினமாக இருக்கக்கூடாது. மேலும் வேக வேண்டுமெனில் வெந்நீரைச் சிறிது சிறிதாகச் சேர்க்கவும்.';
 }else if(/dosa|appam|roti|chapati|pittu|idiyappam|kozhukattai/i.test(meta[0])){
  checkEn='The batter or dough should match the cue in the method: spreadable for dosa, soft and shapeable for dough, and fully cooked after steaming or pan-cooking.';
  checkTa='மாவு செய்முறையில் கூறிய பதத்தில் இருக்க வேண்டும்: தோசைக்கு பரவக்கூடியதாகவும், ரொட்டி மாவுக்கு மென்மையாக வடிவமைக்கக்கூடியதாகவும், ஆவியிலோ தவாவிலோ முழுமையாக வெந்ததாகவும் இருக்க வேண்டும்.';
 }else if(/rice|porridge|biryani/i.test(meta[0])){
  checkEn='The grains should be tender all the way through. Rest covered briefly where stated, and adjust water to the rice variety.';
  checkTa='அரிசித் தானியங்கள் முழுவதும் மென்மையாக வெந்திருக்க வேண்டும். கூறிய இடத்தில் சிறிது நேரம் மூடி ஓய்வெடுக்கவும்; அரிசி வகைக்கு ஏற்ப நீரை மாற்றவும்.';
 }else if(kind==='vegetarian'){
  checkEn='The vegetables should be tender but still hold their shape. Add only the water stated and let excess moisture cook away.';
  checkTa='காய்கறிகள் மென்மையாக வெந்தாலும் வடிவம் தக்கவைத்திருக்க வேண்டும். கூறிய அளவு நீரை மட்டும் சேர்த்து, அதிக ஈரப்பதம் இருந்தால் சுண்டவிடவும்.';
 }
 const swapEn='The original ingredient list is retained. Optional ingredients can be left out; if replacing the main grain, pulse or protein, expect the water and cooking time to change.';
 const swapTa='அசல் பொருட்களின் பட்டியல் அப்படியே வைக்கப்பட்டுள்ளது. விருப்பப் பொருட்களைத் தவிர்க்கலாம்; முக்கிய அரிசி, பயறு அல்லது புரதப் பொருளை மாற்றினால் நீர் அளவும் சமைக்கும் நேரமும் மாறலாம்.';
 const safetyEn=protein?'Keep raw animal foods separate from ready-to-eat ingredients. Cook fully, use clean utensils and refrigerate leftovers within 2 hours.':'Wash produce and use clean utensils. Serve hot and refrigerate leftovers within 2 hours.';
 const safetyTa=protein?'பச்சை இறைச்சி, மீன், முட்டையைச் சாப்பிடத் தயாரான பொருட்களிலிருந்து தனியாக வைக்கவும். முழுமையாகச் சமைத்து, சுத்தமான பாத்திரங்கள் பயன்படுத்தி, மீதியை 2 மணி நேரத்திற்குள் குளிர்சாதனப் பெட்டியில் வைக்கவும்.':'காய்கறிகளை நன்றாகக் கழுவி சுத்தமான பாத்திரங்கள் பயன்படுத்தவும். சூடாகப் பரிமாறி, மீதியை 2 மணி நேரத்திற்குள் குளிர்சாதனப் பெட்டியில் வைக்கவும்.';
 return {
  en:meta[0],ta:raw.title,aliases:meta[1],cuisines:ownerArchiveCuisines[kind]||['srilankantamil','tamil'],
  yieldEn:'Serves 2 people · original household quantities retained',
  yieldTa:'2 பேருக்கு · அசல் வீட்டுச் சமையல் அளவுகள் தக்கவைக்கப்பட்டுள்ளன',
  timeEn:'About '+raw.mins+' minutes total; soaking or resting may be additional where needed',
  timeTa:'மொத்தம் சுமார் '+raw.mins+' நிமிடம்; தேவையான ஊறவைத்தல் அல்லது ஓய்வு நேரம் கூடுதலாக இருக்கலாம்',
  ingredients,steps,checks:[[checkEn,checkTa]],swaps:[[swapEn,swapTa]],safety:[[safetyEn,safetyTa]],
  note:[['Expanded from the existing owner-maintained household recipe entry. The original Tamil title, ingredient quantities and cooking sequence are retained; English explanations and cooking checks are added.','ஏற்கனவே உள்ள உரிமையாளரின் வீட்டுச் சமையல் பதிவிலிருந்து விரிவாக்கப்பட்டது. அசல் தமிழ் பெயர், பொருட்களின் அளவுகள், சமைக்கும் வரிசை தக்கவைக்கப்பட்டுள்ளன; ஆங்கில விளக்கங்களும் பதச் சோதனைகளும் சேர்க்கப்பட்டுள்ளன.']]
 };
});
guides.push(...ownerArchiveGuides);

const pancake={
 en:'Pancakes',ta:'பேன்கேக்',yieldEn:'6 small pancakes · serves 2 people',yieldTa:'6 சிறிய பேன்கேக்குகள் · 2 பேருக்கு',
 timeEn:'Preparation 10 minutes · Cooking 10–12 minutes',timeTa:'தயாரிப்பு 10 நிமிடம் · சமைக்க 10–12 நிமிடம்',
 ingredients:[
  ['Plain flour','1 cup (about 125 g)','மைதா','1 கப் (சுமார் 125 கிராம்)'],
  ['Baking powder','2 tsp','பேக்கிங் பவுடர்','2 தேக்கரண்டி'],
  ['Sugar','1 tbsp','சீனி','1 மேசைக்கரண்டி'],
  ['Salt','1 small pinch','உப்பு','ஒரு சிறிய சிட்டிகை'],
  ['Egg','1','முட்டை','1'],
  ['Fresh milk','¾ cup (180 ml), plus 1–2 tbsp only if needed','பால்','¾ கப் (180 மி.லி.); தேவைப்பட்டால் மட்டும் 1–2 மேசைக்கரண்டி'],
  ['Melted butter','2 tbsp for batter','உருக்கிய வெண்ணெய்','2 மேசைக்கரண்டி'],
  ['Butter or cooking oil for the pan','A little','தவாவுக்கான வெண்ணெய் அல்லது சமையல் எண்ணெய்','சிறிதளவு'],
  ['Vanilla essence','½ tsp, optional','வனிலா எசன்ஸ்','½ தேக்கரண்டி, விருப்பம்']
 ],
 steps:[
  ['Mix flour, baking powder, sugar and salt in one bowl. In another bowl whisk the egg, milk, melted butter and vanilla if using until combined.','ஒரு பாத்திரத்தில் மைதா, பேக்கிங் பவுடர், சீனி, உப்பு சேர்த்துக் கலக்கவும். மற்றொரு பாத்திரத்தில் முட்டை, பால், உருக்கிய வெண்ணெய் சேர்த்து கலக்கவும்.'],
  ['Pour the wet mixture into the dry ingredients. Fold gently just until no dry flour remains. A few small lumps are fine; do not beat the batter smooth. Rest for 5 minutes.','திரவக் கலவையை மாவில் ஊற்றவும். உலர் மைதா தெரியாமல் சேரும் வரை மெதுவாகக் கலக்கவும். சில சிறிய கட்டிகள் இருந்தாலும் பரவாயில்லை; மிகையாக அடிக்க வேண்டாம். 5 நிமிடம் ஓய்வெடுக்க விடவும்.'],
  ['Check the batter: it should fall from a spoon in a slow, thick ribbon and spread gently in the pan. If it stands like cake frosting, add milk 1 tbsp at a time. Do not add water.','மாவைச் சரிபார்க்கவும்: கரண்டியிலிருந்து மெதுவான தடிமனான ஓடையாக விழுந்து தவாவில் மெதுவாகப் பரவ வேண்டும். கேக் கிரீம் போல நகராமல் இருந்தால், பாலை 1 மேசைக்கரண்டி வீதம் சேர்க்கவும். நீர் சேர்க்க வேண்டாம்.'],
  ['Warm a non-stick pan over medium-low heat and wipe with a little butter. Pour about ¼ cup batter for each pancake. Cook 2–3 minutes, until bubbles appear on top and the edges begin to look set.','ஒட்டாத தவாவை மிதமான-குறைந்த சூட்டில் சூடாக்கி சிறிது வெண்ணெய் தடவவும். ஒவ்வொரு பேன்கேக்கிற்கும் சுமார் ¼ கப் மாவு ஊற்றவும். மேல் பகுதியில் குமிழ்கள் தோன்றி ஓரங்கள் செட்டாகும் வரை 2–3 நிமிடம் சமைக்கவும்.'],
  ['Flip once and cook the second side for 1–2 minutes until golden and cooked through. Do not press the pancake with the spatula.','ஒரு முறை மட்டும் திருப்பி மறுபக்கத்தை 1–2 நிமிடம் பொன்னிறமாகவும் முழுமையாகவும் வேகவைக்கவும். ஸ்பேச்சுலாவால் அழுத்த வேண்டாம்.']
 ],
 checks:[
  ['The batter is thicker than dosa batter but still pourable. If pancakes brown before bubbles form, lower the heat. If they spread very thinly, add 1 tsp flour and fold gently.','தோசை மாவைவிட பேன்கேக் மாவு தடிமனாக இருக்கும்; ஆனால் ஊற்றக்கூடியதாக இருக்க வேண்டும். குமிழ்கள் வருவதற்கு முன்பே கருகினால் சூட்டை குறைக்கவும். மிக மெல்லியதாகப் பரவினால் 1 தேக்கரண்டி மைதா சேர்த்து மெதுவாகக் கலக்கவும்.']
 ],
 swaps:[
  ['No yoghurt is needed. If you do not have butter, use 1½ tbsp neutral cooking oil. Serve with banana, fruit, a little honey or plain yoghurt if available.','தயிர் தேவையில்லை. வெண்ணெய் இல்லையெனில் 1½ மேசைக்கரண்டி மணமற்ற சமையல் எண்ணெய் பயன்படுத்தலாம். வாழைப்பழம், பழங்கள், சிறிது தேன் அல்லது தயிருடன் பரிமாறலாம்.']
 ],
 safety:[
  ['Cook until the centre is set and the egg is fully cooked. Refrigerate leftover batter promptly and use within 24 hours.','நடுப்பகுதி செட்டாகி முட்டை முழுமையாக வெந்ததும் எடுக்கவும். மீதமுள்ள மாவை உடனே குளிர்சாதனப் பெட்டியில் வைத்து 24 மணி நேரத்திற்குள் பயன்படுத்தவும்.']
 ],
 note:[['A soft, simple breakfast pancake. The batter should be thicker than dosa batter but should flow slowly from the spoon.','மென்மையான எளிய காலை உணவு பேன்கேக். மாவு தோசை மாவைவிடத் தடிமனாக இருந்தாலும் கரண்டியிலிருந்து மெதுவாக வழிய வேண்டும்.']]
};
if(window.HCKitchenSearchGuide&&typeof window.HCKitchenSearchGuide.detail==='function'){
 const oldSearchGuideDetail=window.HCKitchenSearchGuide.detail.bind(window.HCKitchenSearchGuide);
 window.HCKitchenSearchGuide=Object.assign({},window.HCKitchenSearchGuide,{
  detail:function(name,ta){
   if(String(name||'').trim().toLowerCase()==='pepper chicken'){
    const original=oldSearchGuideDetail(name,ta);
    const detailed=formatRecipe(guides.find(x=>x.en==='Pepper Chicken'));
    const preserved=original?.text?`Earlier personal cooking note / முந்தைய சொந்த சமையல் குறிப்பு:
${original.text}

`:'';
    return {en:'Pepper Chicken',ta:'மிளகுக் கோழி',text:preserved+detailed.text,source:'Earlier personal note plus measured two-person adaptation'};
   }
   return oldSearchGuideDetail(name,ta);
  }
 });
}

if(window.HCKitchenUniversal&&typeof window.HCKitchenUniversal.detail==='function'){
 const oldUniversalDetail=window.HCKitchenUniversal.detail.bind(window.HCKitchenUniversal);
 window.HCKitchenUniversal.detail=function(name){
  if(String(name||'').toLowerCase()==='pancakes')return formatRecipe(pancake);
  return oldUniversalDetail(name);
 };
}
window.HCKitchenAkmalGuidesV300={
 version:'v304',
 standard:{defaultServings:2,cupMl:240,tablespoonMl:15,teaspoonMl:5},
 coreCount:coreGuideCount,
 archiveCount:ownerArchiveGuides.length,
 worldCount:guides.length,
 universalCount:1,
 totalUniqueCount:guides.length+1,
 catalog:()=>guides.map(x=>({en:x.en,ta:x.ta,servings:2,cuisines:x.cuisines.slice()})),
 detail:(name)=>{const recipe=guides.find(x=>x.en.toLowerCase()===String(name||'').toLowerCase());return recipe?formatRecipe(recipe):null}
};
})();
