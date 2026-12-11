/* HeartClear Kitchen · Akmal's practical two-person recipe guides.
   Adds a small set of detailed, bilingual home recipes to the existing search.
   Keeps the original catalog and recipe methods intact. No network, accounts or media changes. */
(function(){
'use strict';
if(window.HCKitchenAkmalGuidesV298)return;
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
    const preserved=original?.text?'Earlier personal cooking note / முந்தைய சொந்த சமையல் குறிப்பு:\\n'+original.text+'\\n\\n':'';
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
window.HCKitchenAkmalGuidesV298={
 version:'v298',
 standard:{defaultServings:2,cupMl:240,tablespoonMl:15,teaspoonMl:5},
 catalog:()=>guides.map(x=>({en:x.en,ta:x.ta,servings:2,cuisines:x.cuisines.slice()})),
 detail:(name)=>{const recipe=guides.find(x=>x.en.toLowerCase()===String(name||'').toLowerCase());return recipe?formatRecipe(recipe):null}
};
})();
