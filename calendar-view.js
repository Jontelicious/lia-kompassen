const calendarTab=11;
const calendarFollowUpTone='sapphire';
const calendarMonthLabel=new Intl.DateTimeFormat('sv-SE',{month:'long',year:'numeric',timeZone:'UTC'});
const calendarDayLabel=new Intl.DateTimeFormat('sv-SE',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
let calendarMonth='',calendarSelectedDay='',calendarViewToday='';

function calendarMonthStart(month){
 return new Date(month+'-01T00:00:00Z');
}
function calendarMonthShift(month,step){
 const date=calendarMonthStart(month);
 date.setUTCMonth(date.getUTCMonth()+step);
 const candidate=date.toISOString().slice(0,7);
 return isVerificationDate(candidate+'-01')?candidate:month;
}
function calendarEvents(month){
 const entries=[];
 db.orgs.forEach((row,index)=>{
  if(row.followUp?.startsWith(month+'-')&&isVerificationDate(row.followUp)){
   entries.push({date:row.followUp,title:displayTitle(row.title),index,tone:calendarFollowUpTone,kind:'Uppföljning'});
  }
 });
 db.watches.forEach((match,index)=>{
  if(match.status!=='Stängd'&&isVerificationDate(match.deadline)&&match.deadline.startsWith(month+'-')){
   entries.push({date:match.deadline,title:watchTitle(match),watchIndex:index,tone:'yellow',kind:'Ansökningsfrist'});
  }
 });
 return entries.sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title,'sv'));
}
function calendarEventRow(entry){
 const title=esc(entry.title);
 const org=entry.index!==undefined;
 const link=org?`<button class="link-title" data-company="${entry.index}">${title}</button>`:
  `<a href="#bevakning-${entry.watchIndex}">${title}</a>`;
 return `<li class="calendar-entry">
  <div class="calendar-entry-main">${dateTag(entry.date)} ${badge(entry.kind,entry.tone)}<div>${link}</div></div>
  ${org?`<div class="record-tools">
   <button data-follow-up="${entry.index}" aria-label="Planera uppföljning för ${title}">Planera</button>
   ${calendarDraftButton(db.orgs[entry.index],entry.index)}
  </div>`:''}
 </li>`;
}
function calendarView(){
 calendarViewToday=localDay();
 if(!calendarMonth)calendarMonth=calendarViewToday.slice(0,7);
 const first=calendarMonthStart(calendarMonth);
 const last=new Date(first);
 last.setUTCMonth(last.getUTCMonth()+1,0);
 const dates=calendarEvents(calendarMonth);
 const byDay=new Map();
 for(const row of dates){
  if(!byDay.has(row.date))byDay.set(row.date,[]);
  byDay.get(row.date).push(row);
 }
 const blank='<div aria-hidden="true"></div>';
 const title=calendarMonthLabel.format(first);
 const selected=calendarSelectedDay?calendarDayLabel.format(new Date(calendarSelectedDay+'T00:00:00Z')):'Hela månaden';
 const listing=calendarSelectedDay?byDay.get(calendarSelectedDay)??[]:dates;
 const days=Array.from({length:last.getUTCDate()},(_,i)=>{
  const date=calendarMonth+'-'+String(i+1).padStart(2,'0');
  const entries=byDay.get(date)??[];
  const label=calendarDayLabel.format(new Date(date+'T00:00:00Z'))+(entries.length?`, ${entries.length} ${entries.length===1?'händelse':'händelser'}`:'');
  const dots=[calendarFollowUpTone,'yellow'].filter(tone=>entries.some(entry=>entry.tone===tone))
   .map(tone=>`<i data-tone="${tone}"></i>`).join('');
  return `<button type="button" class="calendar-day" id="calendar-view-day-${date}" data-calendar-day="${date}"
   aria-label="${esc(label)}" aria-pressed="${date===calendarSelectedDay}"${date===calendarViewToday?' aria-current="date"':''}>
   <span>${i+1}</span><span class="calendar-dots" aria-hidden="true">${dots}</span>
  </button>`;
 }).join('');
 return head('Kalender','Uppföljningar och ansökningsfrister på samma ställe.')+`
  <div class="calendar-layout">
   <section class="panel calendar-panel" aria-labelledby="calendar-month">
    <div class="calendar-toolbar">
     <h2 id="calendar-month">${esc(title)}</h2>
     <div class="record-tools">
      <button id="calendar-view-prev" type="button" data-calendar-step="-1" aria-label="Föregående månad">‹</button>
      <button id="calendar-view-today" type="button" data-calendar-step="0">I dag</button>
      <button id="calendar-view-next" type="button" data-calendar-step="1" aria-label="Nästa månad">›</button>
     </div>
    </div>
    <div class="calendar-grid">
     ${['Mån','Tis','Ons','Tor','Fre','Lör','Sön'].map(day=>`<span aria-hidden="true">${day}</span>`).join('')}
     ${blank.repeat((first.getUTCDay()+6)%7)}${days}
    </div>
    <div class="calendar-legend">${badge('Uppföljning',calendarFollowUpTone)} ${badge('Ansökningsfrist','yellow')}</div>
   </section>
   <section class="panel calendar-panel" aria-labelledby="calendar-agenda">
    <div class="calendar-toolbar">
     <h2 id="calendar-agenda">${esc(selected)}</h2>
     ${calendarSelectedDay?`<button id="calendar-view-all" type="button" data-calendar-day="">Visa hela månaden</button>`:''}
    </div>
    ${listing.length?`<ul class="calendar-agenda">${listing.map(calendarEventRow).join('')}</ul>`:
     '<p class="panel-empty">Inga händelser för perioden.</p>'}
   </section>
  </div>`;
}

document.addEventListener('click',event=>{
 if(tab!==calendarTab)return;
 const button=event.target.closest('button');
 if(!button)return;
 const {calendarDay,calendarStep}=button.dataset;
 const previousDay=calendarSelectedDay;
 if(calendarStep!==undefined){
  const step=Number(calendarStep);
  if(![-1,0,1].includes(step))return;
  calendarMonth=step?calendarMonthShift(calendarMonth,step):localDay().slice(0,7);
  calendarSelectedDay='';
 }else if(calendarDay!==undefined){
  calendarSelectedDay=calendarDay===calendarSelectedDay?'':calendarDay;
 }else return;
 render();
 if(button.id==='calendar-view-all')$(`#calendar-view-day-${previousDay}`)?.focus();
});
