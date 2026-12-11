/* HeartClear v297: bilingual English and Tamil calendar card for Home.
 * Tamil month boundaries are based on published Tamil-calendar references:
 * 2026–2027 Chennai/Tamil Nadu month starts; 2028 reference table.
 * For later years, nearest available reference is used and visibly marked approximate.
 */
(function(){
  'use strict';
  const MONTHS=[
    {ta:'சித்திரை',en:'Chithirai'},
    {ta:'வைகாசி',en:'Vaikasi'},
    {ta:'ஆனி',en:'Aani'},
    {ta:'ஆடி',en:'Aadi'},
    {ta:'ஆவணி',en:'Aavani'},
    {ta:'புரட்டாசி',en:'Purattasi'},
    {ta:'ஐப்பசி',en:'Aippasi'},
    {ta:'கார்த்திகை',en:'Karthigai'},
    {ta:'மார்கழி',en:'Margazhi'},
    {ta:'தை',en:'Thai'},
    {ta:'மாசி',en:'Maasi'},
    {ta:'பங்குனி',en:'Panguni'}
  ];
  // [Gregorian month, Gregorian day, Tamil month index].
  const YEAR_STARTS={
    2026:[[1,14,9],[2,13,10],[3,15,11],[4,14,0],[5,15,1],[6,15,2],[7,17,3],[8,17,4],[9,17,5],[10,18,6],[11,17,7],[12,16,8]],
    2027:[[1,15,9],[2,13,10],[3,15,11],[4,14,0],[5,15,1],[6,16,2],[7,17,3],[8,18,4],[9,18,5],[10,18,6],[11,17,7],[12,17,8]],
    2028:[[1,15,9],[2,13,10],[3,14,11],[4,14,0],[5,14,1],[6,15,2],[7,16,3],[8,17,4],[9,17,5],[10,17,6],[11,16,7],[12,16,8]]
  };
  const supportedYears=Object.keys(YEAR_STARTS).map(Number);
  function referenceFor(year){
    if(YEAR_STARTS[year])return {rows:YEAR_STARTS[year],exact:true};
    const nearest=supportedYears.reduce((best,candidate)=>
      Math.abs(candidate-year)<Math.abs(best-year)?candidate:best,supportedYears[0]);
    return {rows:YEAR_STARTS[nearest],exact:false};
  }
  function monthEntries(year){
    const rows=referenceFor(year);
    return rows.rows.map(([month,day,index])=>({
      date:new Date(year,month-1,day,12,0,0),
      index,
      exact:rows.exact
    }));
  }
  function ordinal(date){
    return Date.UTC(date.getFullYear(),date.getMonth(),date.getDate());
  }
  function monthFor(date){
    const years=[date.getFullYear()-1,date.getFullYear(),date.getFullYear()+1];
    const entries=years.flatMap(monthEntries).sort((a,b)=>ordinal(a.date)-ordinal(b.date));
    const today=ordinal(date);
    let currentIndex=-1;
    for(let i=0;i<entries.length;i++){
      if(ordinal(entries[i].date)<=today)currentIndex=i;
      else break;
    }
    if(currentIndex<0)currentIndex=0;
    const current=entries[currentIndex];
    const next=entries[currentIndex+1]||entries[entries.length-1];
    const tamilDay=Math.floor((today-ordinal(current.date))/86400000)+1;
    return {current,next,tamilDay,approximate:!current.exact||!next.exact};
  }
  function node(tag,className,text){
    const element=document.createElement(tag);
    if(className)element.className=className;
    if(text!==undefined)element.textContent=text;
    return element;
  }
  function render(){
    const home=document.getElementById('home');
    const card=document.getElementById('hcHomeCalendarMonth');
    const greeting=home?.querySelector('.hc-home-greeting-row');
    if(!home||!card||!greeting)return false;
    if(card.previousElementSibling!==greeting)greeting.after(card);
    const now=new Date();
    const data=monthFor(now);
    const englishMonth=new Intl.DateTimeFormat('en-GB',{month:'long'}).format(now);
    const englishDate=new Intl.DateTimeFormat('en-GB',{
      weekday:'long',day:'numeric',month:'long',year:'numeric'
    }).format(now);
    const nextDate=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long'}).format(data.next.date);
    const currentMonth=MONTHS[data.current.index]||MONTHS[0];
    const nextMonth=MONTHS[data.next.index]||MONTHS[0];
    card.replaceChildren();
    card.hidden=false;
    card.setAttribute('role','group');
    card.setAttribute('aria-label','Today in the English and Tamil calendars');
    const heading=node('div','hc-home-calendar-heading');
    heading.append(node('span','hc-home-calendar-eyebrow','TODAY · இன்று'));
    heading.append(node('span','hc-home-calendar-date',englishDate));
    card.append(heading);
    const grid=node('div','hc-home-calendar-grid');
    const english=node('div','hc-home-calendar-cell');
    english.append(node('span','hc-home-calendar-label','ENGLISH MONTH'));
    english.append(node('strong','hc-home-calendar-value',englishMonth));
    english.append(node('small','hc-home-calendar-detail',String(now.getFullYear())));
    const tamil=node('div','hc-home-calendar-cell');
    tamil.append(node('span','hc-home-calendar-label','தமிழ் மாதம்'));
    tamil.append(node('strong','hc-home-calendar-value',currentMonth.ta));
    tamil.append(node('small','hc-home-calendar-detail',currentMonth.en+' · Day '+data.tamilDay));
    grid.append(english,tamil);
    card.append(grid);
    const next=node('div','hc-home-calendar-next');
    next.append(node('span','hc-home-calendar-label','NEXT TAMIL MONTH · அடுத்த தமிழ் மாதம்'));
    next.append(node('strong','hc-home-calendar-next-name',nextMonth.ta+' · '+nextMonth.en));
    next.append(node('small','hc-home-calendar-detail','Begins '+nextDate));
    card.append(next);
    if(data.approximate){
      card.append(node('p','hc-home-calendar-note','Approximate Tamil month reference for this year. Check a local almanac near month changes.'));
      card.dataset.calendarAccuracy='approximate';
    }else{
      card.dataset.calendarAccuracy='reference';
    }
    card.dataset.englishYear=String(now.getFullYear());
    card.dataset.tamilMonth=currentMonth.en;
    return true;
  }
  window.hcRefreshTamilCalendar=render;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render,{once:true});
  else render();
  window.addEventListener('pageshow',render);
  window.addEventListener('focus',render);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
})();
