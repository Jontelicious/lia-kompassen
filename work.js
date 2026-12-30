const contactStages=[
 ['', 'neutral'], ['Ej kontaktad', 'peach'], ['Kontakt planerad', 'yellow'],
 ['Inväntar svar', 'sapphire'], ['Dialog pågår', 'green'], ['Avslutad', 'mauve']
];
const applicationStages=[
 ['Planerad', 'peach'], ['Utkast', 'lavender'], ['Kräver godkännande', 'yellow'],
 ['Godkänd för angiven åtgärd', 'green'], ['Skickad enligt egen notering', 'pink'],
 ['Svar mottaget', 'sapphire'], ['Avslutad', 'mauve']
];
const priorities=[
 ['Undersöka', 'sapphire'], ['Prioriterad', 'lavender'], ['Avvakta', 'yellow'], ['Inte aktuell', 'neutral']
];
const stockholmCalendar=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm'});
const localDay=()=>stockholmCalendar.format(new Date());
const stageLabel=s=>s||'Ej registrerat';
const dateTag=value=>isVerificationDate(value)?`<time class="date" datetime="${value}">${value}</time>`:'';
function calendarDraftDates(date){
 if(!isVerificationDate(date))return '';
 const end=new Date(date+'T00:00:00Z');
 end.setUTCDate(end.getUTCDate()+1);
 const endDate=end.toISOString().split('T')[0];
 if(!isVerificationDate(endDate))return '';
 // An all-day event ends at the start of the next calendar date.
 return date.replaceAll('-','')+'/'+endDate.replaceAll('-','');
}
function calendarDraftUrl(date,title){
 const dates=calendarDraftDates(date);
 if(!dates)return '';
 const url=new URL('https://calendar.google.com/calendar/render');
 url.searchParams.set('action','TEMPLATE');
 url.searchParams.set('text',title);
 url.searchParams.set('dates',dates);
 return url.href;
}
function calendarDraftButton(o,i){
 return calendarDraftDates(o.followUp)?
  `<button data-calendar-draft="${i}" aria-label="Kalenderutkast för ${esc(displayTitle(o.title))}">Kalender</button>`:'';
}
const companyBadge=title=>`<span class="identity" aria-hidden="true">${esc([...title.trim()].slice(0,2).join('').toLocaleUpperCase('sv')||'·')}</span>`;
let company=null, companyList, layout='register', priority='Alla', boardArea='orgs', overviewDay;
function journal(row){
 try{
  const items=JSON.parse(row.journal||'[]');
  if(Array.isArray(items)&&items.every(v=>v&&['date','type','note'].every(k=>typeof v[k]==='string')))return items;
 }catch{}
 return null;
}
function lastContact(entries,today,contactId=''){
 let latest;
 for(const entry of entries??[]){
  if((contactId&&entry.contactId!==contactId)||!entry.type.trim()||entry.type==='Anteckning'||
   !isVerificationDate(entry.date)||entry.date>today)continue;
  if(!latest||entry.date>latest.date)latest=entry;
 }
 return latest;
}
function recentContactLabel(entry){
 return entry?`<small>Senaste kontakt · ${dateTag(entry.date)} · ${esc(entry.type)}</small>`:'';
}
function contactList(row){
 try{
  const items=JSON.parse(row.contacts||'[]');
  const ids=new Set();
  if(Array.isArray(items)&&items.every(v=>v&&typeof v.id==='string'&&v.id&&typeof v.name==='string'&&
   ['role','email','phone','linkedin','source','verified'].every(k=>typeof v[k]==='string')&&
   (v.archived===undefined||typeof v.archived==='boolean')&&!ids.has(v.id)&&ids.add(v.id)))return items;
 }catch{}
 return null;
}
let contactFilter='';
function options(values,value=values[0]){
 if(!values.includes(value))values=[...values,value];
 return values.map(x=>`<option value="${esc(x)}"${x===value?' selected':''}>${esc(stageLabel(x))}</option>`).join('');
}
function stageBadge(stage){
 return badge(stageLabel(stage),contactStages.find(([value])=>value===(stage||''))?.[1]??'neutral');
}
function boardGroups(area){
 const org=area==='orgs', columns=org?contactStages:applicationStages;
 const rows=db[area].map((o,i)=>({o,i,stage:org?o.stage||'':o.status}));
 const groups=columns.map(([stage,tone])=>({label:stageLabel(stage),tone,rows:rows.filter(r=>r.stage===stage)}));
 const other=rows.filter(r=>!columns.some(([stage])=>r.stage===stage));
 if(other.length)groups.push({label:'Övriga',tone:'neutral',rows:other,other:true});
 return groups;
}
function overview(){
 const today=overviewDay=localDay();
 const actions=db.orgs.map((o,i)=>({o,i,date:isVerificationDate(o.followUp)?o.followUp:''}))
  .filter(({o})=>o.status!=='Inte aktuell'&&o.stage!=='Avslutad'&&
   (o.followUp||o.status==='Prioriterad'||(o.stage&&o.stage!=='Ej kontaktad')))
  .sort((a,b)=>a.date.localeCompare(b.date)||a.o.title.localeCompare(b.o.title,'sv'));
 const sections=[
  ['Försenat','red',actions.filter(({date})=>date&&date<today)],
  ['I dag','lavender',actions.filter(({date})=>date===today)],
  ['Kommande','sapphire',actions.filter(({date})=>date>today)],
  ['Att följa upp utan datum','yellow',actions.filter(({date})=>!date)]
 ];
 return head('Översikt',`Din arbetsdag · ${dateTag(today)}`)+`<div class="dashboard">
  <div class="action-list">${sections.map(([label,tone,rows])=>`<section class="panel action-group" data-tone="${tone}">
   <h2 class="panel-heading">${label} ${badge(rows.length)}</h2>
   ${rows.length?rows.map(({o,i,date})=>{
    const recipient=date&&o.followUpPerson&&contactList(o)?.find(c=>c.id===o.followUpPerson);
    return `<article class="action-row">
    <div class="employer">${companyBadge(o.title)}<div>
      <button class="link-title" data-company="${i}">${esc(displayTitle(o.title))}</button><small>${esc(o.city)}</small>
    </div></div>
    <div class="action-next">${esc(o.next||'Välj nästa steg')}
     ${recipient?`<small>${esc(recipient.name)}${recipient.archived?' · arkiverad':''}</small>`:''}
     ${recentContactLabel(lastContact(journal(o),today))}
    </div>
    <div class="action-meta">${stageBadge(o.stage)}${dateTag(date)}</div>
    <div class="record-tools">
     <button data-follow-up="${i}" aria-label="Planera uppföljning för ${esc(displayTitle(o.title))}">Planera</button>
     ${calendarDraftButton(o,i)}
    </div>
   </article>`;
   }).join(''):'<p class="panel-empty">Inga åtgärder.</p>'}
  </section>`).join('')}</div>
  <div class="dashboard-side">
   <section class="panel">
    <h2 class="panel-heading">Kontaktläge <small>${db.orgs.length} arbetsgivare</small></h2>
    <ul class="distribution">${boardGroups('orgs').map(({label,tone,rows})=>`<li data-tone="${tone}">
     <span>${label}</span><b>${rows.length}</b>
     <meter aria-hidden="true" min="0" max="${db.orgs.length||1}" value="${rows.length}"></meter>
    </li>`).join('')}</ul>
    <div class="panel-actions"><button data-board="orgs">Öppna Kanban</button></div>
   </section>
   <section class="panel">
    <h2 class="panel-heading">Kommande ansökningsfrister</h2>
    <div id="deadlines-content" aria-live="polite">${deadlineList(today)}</div>
     <div class="panel-actions"><button data-tab="${watchTab}">Öppna Bevakade LIA-platser</button></div>
   </section>
  </div>
 </div>`;
}
function refreshOverviewDay(){
 if(document.hidden||$('dialog').open)return;
 if(tab===0&&localDay()!==overviewDay)render();
 else if(tab===calendarTab&&localDay()!==calendarViewToday)render();
}
function resolveCompany(){
 if(companyList===db.orgs&&db.orgs.includes(company))return company;
 const matches=company.id?.trim()?o=>o.id===company.id:o=>sameRecord(o,company);
 const found=db.orgs.filter(matches);
 return found.length===1&&companyList.filter(matches).length===1?found[0]:null;
}
function register(){
 if(company){
  company=resolveCompany();
  companyList=db.orgs;
  if(company)return companyView(db.orgs.indexOf(company));
 }
 const {count,html}=registerResults();
 const cities=[...new Set(db.orgs.map(row=>row.city?.trim()).filter(Boolean))]
  .sort((a,b)=>a.localeCompare(b,'sv')).map(city=>'Ort: '+city);
 return head('Arbetsgivare')+
 `<div class="bar register-filters">
  <label for="search">Sök<input id="search" type="search" placeholder="Företag, ort eller teknik" value="${esc(query)}"></label>
  <label for="filter">Ort och arbetssätt<select id="filter">${options(['Alla',...cities,'Distans uttryckligen angiven','På plats','Enstaka distansdagar','Ej verifierat'],filter)}</select></label>
  <label for="priority">Prioritet<select id="priority">${options(['Alla',...priorities.map(([value])=>value)],priority)}</select></label>
  <button data-add="orgs" class="primary">+ Arbetsgivare</button>
 </div>
 <div class="toggle" role="group" aria-label="Registervy"><button data-layout="register" aria-pressed="${layout==='register'}">Lista</button><button data-layout="cards" aria-pressed="${layout==='cards'}">Kort</button><button data-board="orgs">Kanban</button></div>
 <p id="register-count" class="muted result-count" role="status">${count}</p>
 <div id="register-results">${html}</div>`;
}
function registerResults(){
 const needle=query.trim().toLocaleLowerCase('sv');
 const matches=db.orgs.map((o,i)=>({o,i})).filter(({o})=>
  (filter==='Alla'||(filter.startsWith('Ort: ')?o.city?.trim()===filter.slice(5):employerWork(o)===filter))&&
  (priority==='Alla'||o.status===priority)&&Object.values(o).join(' ').toLocaleLowerCase('sv').includes(needle));
 const html=`<div class="directory ${layout}">${matches.map(({o,i})=>`<article class="card">
  <div class="employer">${companyBadge(o.title)}<div>
    <button class="link-title" data-company="${i}">${esc(displayTitle(o.title))}</button><small>${esc(o.city)}</small>
  </div></div>
  <div class="record-status">${stageBadge(o.stage)}${badge(o.status,priorities.find(([value])=>value===o.status)?.[1])}</div>
  <div>${esc(o.next||'Välj nästa steg')}${dateTag(o.followUp)}</div>
  <div class="record-tools">
    <button data-company="${i}" aria-label="Kontaktlogg för ${esc(displayTitle(o.title))}">Kontaktlogg</button>
    <button data-edit="orgs:${i}" aria-label="Redigera ${esc(displayTitle(o.title))}">Redigera</button>
  </div></article>`).join('')||'<p class="empty">Ingen träff. Prova att ändra sökning eller filter.</p>'}</div>`;
 return {html,count:`${matches.length} av ${db.orgs.length} arbetsgivare`};
}
function updateRegisterResults(){
 const {count,html}=registerResults();
 $('#register-count').textContent=count;
 $('#register-results').innerHTML=html;
}
function contactRow(o,i,ci,c,entries,today){
 const primary=!c.archived&&o.primaryContact===c.id, linked=httpsUrl(c.linkedin), source=httpsUrl(c.source);
 return `<article class="contact">
  <h3>${esc(displayTitle(c.name))}${primary?' '+badge('Primär','green'):''}${c.archived?' '+badge('Arkiverad','neutral'):''}</h3>
  ${c.role?`<p>${esc(c.role)}</p>`:''}
  ${c.email?`<p>E-post: ${esc(c.email)}</p>`:''}
  ${c.phone?`<p>Telefon: ${esc(c.phone)}</p>`:''}
  ${linked?`<p><a href="${esc(linked)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></p>`:c.linkedin?`<p>LinkedIn: ${esc(c.linkedin)}</p>`:''}
  ${c.source?`<p>Källa: ${source?`<a href="${esc(source)}" target="_blank" rel="noopener noreferrer">${esc(c.source)}</a>`:esc(c.source)}</p>`:''}
  ${c.verified?`<p><small>Verifierad ${dateTag(c.verified)||esc(c.verified)}</small></p>`:''}
  ${recentContactLabel(lastContact(entries,today,c.id))}
  <div class="record-tools">
   <button data-contact="${i}:${ci}">Redigera</button>
   <button data-archive="${i}:${ci}">${c.archived?'Ångra arkivering':'Arkivera'}</button>
   ${c.archived?'':`<button data-primary="${i}:${ci}" aria-pressed="${primary}">${primary?'Ta bort primär':'Ange primär'}</button>`}
   ${entries?`<button data-contactlog="${esc(c.id)}">Visa logg</button>`:''}
  </div>
 </article>`;
}
function companyView(i){
 const o=db.orgs[i], entries=journal(o), contacts=contactList(o);
 const today=localDay();
 const byId=new Map(contacts?.map(c=>[c.id,c])??[]);
 const rows=contacts?.map((c,ci)=>({c,ci}));
 const active=rows?.filter(({c})=>!c.archived), archived=rows?.filter(({c})=>c.archived);
 if(contactFilter&&!byId.has(contactFilter))contactFilter='';
 const person=byId.get(contactFilter), shown=entries?.filter(x=>!contactFilter||x.contactId===contactFilter);
 const recipient=isVerificationDate(o.followUp)&&byId.get(o.followUpPerson);
 return `<button data-company="-1">‹ Alla arbetsgivare</button><div class="company-heading">${companyBadge(o.title)}<h1 tabindex="-1">${esc(displayTitle(o.title))}</h1></div>
 <div class="record-status">${stageBadge(o.stage)}${badge(o.status,priorities.find(([value])=>value===o.status)?.[1])}</div>
 <div class="bar"><button class="primary" data-log="${i}" ${entries?'':'disabled'}>+ Logga kontakt</button><button data-edit="orgs:${i}">Redigera arbetsgivare</button><button data-plan="${i}">Planera ansökan</button></div>
 <section class="card follow-up-summary" aria-label="Planerad uppföljning">
  <div><h2>Planerad uppföljning</h2>
   <p>${dateTag(o.followUp)||esc(o.followUp||'Inget datum planerat')}${recipient?` · ${esc(recipient.name)}${recipient.archived?' · arkiverad':''}`:''}</p>
   ${o.next?`<p>${esc(o.next)}</p>`:''}
   ${recentContactLabel(lastContact(entries,today))}
  </div>
  <div class="record-tools">
   <button data-follow-up="${i}">Planera uppföljning</button>
   ${calendarDraftButton(o,i)}
  </div>
 </section>
 <div class="companyInfo"><div class="company-stack"><section class="card"><h2>Kontaktlogg${person?` · ${esc(person.name)}`:''}</h2>
 ${person?'<p><button data-contactlog="">Visa alla kontakter</button></p>':''}
 ${entries?shown.sort((a,b)=>b.date.localeCompare(a.date)).map(x=>{const p=x.contactId&&byId.get(x.contactId);
  return `<div class="entry"><small>${esc(x.date)}</small>${p?`<p>${badge(p.name+(p.archived?' · arkiverad':''),'sapphire')}</p>`:''}<h3>${esc(x.type)}</h3><p>${esc(x.note)}</p>${typeof x.outcome==='string'&&x.outcome?`<p><strong>Resultat</strong> · ${esc(x.outcome)}</p>`:''}</div>`}).join('')||`<p>${contactFilter?'Inga kontakter loggade för personen.':'Inga kontakter loggade ännu.'}</p>`
  :'Loggen kunde inte läsas. Exportera en kopia innan du ändrar posten.'}
 </section><section class="card"><h2>Företagsuppgifter</h2><dl>${[['Kontakt',o.contact],['Ort',o.city],['Arbetssätt',employerWork(o)],['Pendling',o.commute],['Teknisk relevans',o.tech],['Handledare',o.mentor],['Underlag',o.detail]].map(([k,v])=>`<dt>${k}</dt><dd>${esc(v||'Ej angivet')}</dd>`).join('')}</dl>
 ${httpsUrl(o.source)?`<a href="${esc(httpsUrl(o.source))}" target="_blank" rel="noopener noreferrer">Öppna källa</a>`:esc(o.source)}</section></div><section class="card"><h2>Kontaktpersoner</h2>
 ${contacts?`<div class="bar"><button class="primary" data-contact="${i}:-1">+ Kontaktperson</button>
  ${o.title.trim()?`<button data-contact-import="${i}">Importera kontaktförslag</button>`:''}</div>
 ${active.length?active.map(({c,ci})=>contactRow(o,i,ci,c,entries,today)).join(''):'<p>Inga aktiva kontaktpersoner.</p>'}
 ${archived.length?`<details><summary>Arkiverade (${archived.length})</summary>${archived.map(({c,ci})=>contactRow(o,i,ci,c,entries,today)).join('')}</details>`:''}`
  :'<p>Kontaktuppgifterna kunde inte läsas. Exportera en kopia innan du ändrar posten.</p>'}
 </section></div>`;
}
function followUpFields(value){
 const dated=isVerificationDate(value);
 return `<label>Följ upp den<input name="followUp" type="date" value="${dated?value:''}"></label>`+
  (value&&!dated?`<label>Tidigare uppföljning: <strong>${esc(value)}</strong>
   <select name="legacyFollowUp"><option value="">Behåll om inget datum anges</option>
   <option value="clear">Ta bort om inget datum anges</option></select></label>`:'');
}
function showCalendarDraft(i){
 const o=db.orgs[i];
 const date=o?.followUp;
 const defaultTitle='LIA-uppföljning';
 const url=calendarDraftUrl(date,defaultTitle);
 if(!url)return;
 editing={k:'calendarDraft',i,row:o};
 $('dialog h2').textContent='Kalenderutkast · '+displayTitle(o.title);
 $('#fields').innerHTML=`<section id="calendar-draft">
  <p>Heldag · ${dateTag(date)}</p>
  ${o.title.trim()?'<label class="calendar-choice"><input type="checkbox" id="calendar-include-employer"> Ta med arbetsgivarens namn</label>':''}
  <p>Google får datum och rubriken <strong id="calendar-draft-title">${defaultTitle}</strong> när du öppnar utkastet.</p>
  <p>Om du öppnar utkastet sparar du det själv i Google Kalender. Senare ändringar gör du där.</p>
  <p id="calendar-draft-error" role="alert"></p>
  <a id="calendar-draft-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Öppna i Google Kalender</a>
 </section>`;
 const include=$('#calendar-include-employer');
 const link=$('#calendar-draft-link');
 const employer=o.title.trim();
 if(include)include.onchange=()=>{
  const suffix=[...employer].slice(0,160).join('');
  const title=include.checked?defaultTitle+' · '+suffix:defaultTitle;
  $('#calendar-draft-title').textContent=title;
  link.href=calendarDraftUrl(date,title);
 };
 link.onclick=event=>{
  if(db.orgs[i]===o&&o.followUp===date&&o.title.trim()===employer)return;
  event.preventDefault();
  $('#calendar-draft-error').textContent='Uppföljningen har ändrats. Stäng dialogen och öppna kalenderutkastet igen.';
 };
 $('dialog').showModal();
}
function showFollowUp(i){
 const o=db.orgs[i];
 const selected=o.followUpPerson||'';
 const contacts=contactList(o)?.filter(c=>!c.archived||c.id===selected)??[];
 const missing=selected&&!contacts.some(c=>c.id===selected);
 $('dialog h2').textContent='Planera uppföljning · '+displayTitle(o.title);
 $('#fields').innerHTML=followUpFields(o.followUp)+
  (contacts.length||missing?`<label>Kontaktperson för uppföljningen<select name="followUpPerson">
   <option value="">Ingen specifik kontakt</option>
   ${contacts.map(c=>`<option value="${esc(c.id)}"${c.id===selected?' selected':''}>${esc(c.name)}${c.archived?' · arkiverad':''}</option>`).join('')}
   ${missing?`<option value="${esc(selected)}" selected>Tidigare kontakt är inte tillgänglig</option>`:''}
  </select></label>`:'')+
  `<label>Nästa steg<textarea name="next">${esc(o.next)}</textarea></label>`;
 editing={k:'followUp',i,row:o,originalFields:new FormData($('form'))};
 $('dialog').showModal();
}
function saveFollowUp(o,fields){
 const date=fields.followUp??o.followUp, person=fields.followUpPerson;
 if(person&&(!isVerificationDate(date)||!contactList(o)?.some(c=>c.id===person&&!c.archived)))return false;
 if(Object.hasOwn(fields,'next'))o.next=fields.next;
 if(Object.hasOwn(fields,'followUp'))o.followUp=fields.followUp;
 if(fields.followUp===''||person==='')delete o.followUpPerson;
 else if(person)o.followUpPerson=person;
 o.updated=new Date().toISOString();
 return true;
}
function showLog(i){
 const o=db.orgs[i];editing={k:'journal',i,row:o};
 const today=localDay(), active=contactList(o)?.filter(c=>!c.archived)??[];
 $('dialog h2').textContent='Logga kontakt · '+displayTitle(o.title);
 $('#fields').innerHTML=`<label>Datum<input name="date" type="date" required max="${today}" value="${today}"></label>
 <label>Kontaktväg<select name="type">${options(['Mejl','Telefon','LinkedIn','Möte','Event','Anteckning'],'Mejl')}</select></label>
 ${active.length?`<label>Kontaktperson<select name="contactId"><option value="">Ingen specifik kontakt</option>${active.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}${c.role?' · '+esc(c.role):''}</option>`).join('')}</select></label>`:''}
 <label>Anteckning<textarea name="note" required maxlength="6000"></textarea></label>
 <label>Resultat (valfritt)<input name="outcome" type="text" maxlength="300"></label>
 <label>Kontaktläge<select name="stage">${options(contactStages.map(([value])=>value),o.stage||'')}</select></label>
 <label>Nästa steg<textarea name="next">${esc(o.next)}</textarea></label>
 ${followUpFields(o.followUp)}`;
 $('dialog').showModal();
}
function addLog(o,f){
 const entries=journal(o);
 if(!entries||!f.note.trim()||!isVerificationDate(f.date)||f.date>localDay())return false;
 const contact=contactList(o)?.find(c=>!c.archived&&c.id===f.contactId);
 const outcome=f.outcome?.trim();
 entries.unshift({date:f.date,type:f.type,note:f.note.trim(),...(contact?{contactId:contact.id}:{}),...(outcome?{outcome}:{})});
 Object.assign(o,{journal:JSON.stringify(entries),stage:f.stage==='Ej registrerat'?'':f.stage,next:f.next,updated:new Date().toISOString()});
 if(Object.hasOwn(f,'followUp'))o.followUp=f.followUp;
 if(f.followUp==='')delete o.followUpPerson;
 return true;
}
function showContact(i,ci){
 const o=db.orgs[i], list=contactList(o);
 if(!list)return;
 const c=ci<0?{}:list[ci]??{};
 editing={k:'contact',i,c:ci,row:o};
 $('dialog h2').textContent=(ci<0?'Ny kontaktperson':'Redigera kontaktperson')+' · '+displayTitle(o.title);
 const legacyVerified=ci>=0&&c.verified&&!isVerificationDate(c.verified);
 $('#fields').innerHTML=[['name','Namn'],['role','Roll / team'],['email','E-post'],['phone','Telefon'],['linkedin','LinkedIn'],['source','Källa']]
  .map(([key,label])=>`<label>${label}<input name="${key}" type="text" value="${esc(c[key]??'')}" ${key==='name'?'required pattern="\\s*\\S[\\s\\S]*"':''}></label>`).join('')+
  `<label>Verifieringsdatum<input name="verified" type="date" value="${legacyVerified?'':c.verified??''}"></label>`+
  (legacyVerified?`<label>Tidigare verifieringsdatum: <strong>${esc(c.verified)}</strong> behålls om inget nytt anges.</label>`:'');
 $('dialog').showModal();
}
function saveContact(o,ci,f){
 const list=contactList(o);
 if(!list||!f.name.trim()||f.verified&&!isVerificationDate(f.verified))return false;
 const c=ci<0?{id:crypto.randomUUID(),archived:false}:list[ci];
 if(!c)return false;
 const kept=ci>=0&&c.verified&&!isVerificationDate(c.verified)&&!f.verified;
 const next={...c,name:f.name.trim(),role:f.role,email:f.email,phone:f.phone,
  linkedin:f.linkedin.trim(),source:f.source,verified:kept?c.verified:f.verified};
 if(ci<0)list.push(next);else list[ci]=next;
 o.contacts=JSON.stringify(list);
 o.updated=new Date().toISOString();
 return true;
}
function archiveContact(i,ci){
 const o={...db.orgs[i]}, list=contactList(o), c=list?.[ci];
 if(!c)return;
 if(!c.archived&&o.primaryContact===c.id)delete o.primaryContact;
 c.archived=!c.archived;
 o.contacts=JSON.stringify(list);
 o.updated=new Date().toISOString();
 saveRecord('orgs',i,o,()=>{
  if(tab!==3)return;
  render();
  if($('dialog').open)return;
  $(`[data-archive="${i}:${ci}"]`)?.focus({preventScroll:true});
 });
}
function primaryContact(i,ci){
 const o={...db.orgs[i]}, c=contactList(o)?.[ci];
 if(!c||c.archived)return;
 if(o.primaryContact===c.id)delete o.primaryContact;
 else o.primaryContact=c.id;
 o.updated=new Date().toISOString();
 saveRecord('orgs',i,o,()=>{
  if(tab!==3)return;
  render();
  if($('dialog').open)return;
  $(`[data-primary="${i}:${ci}"]`)?.focus({preventScroll:true});
 });
}
function board(){
 const org=boardArea==='orgs';
 return head('Kanban','Dra kort mellan kolumner eller välj Flytta till. Klicka på kortet för att redigera. Inget skickas.')+
 `<div class="toggle board-controls"><button data-board="orgs" aria-pressed="${org}">Kontakter</button><button data-board="applications" aria-pressed="${!org}">Ansökningar</button><button class="primary" data-add="${boardArea}">+ ${org?'Arbetsgivare':'Ansökan'}</button></div>
 <div id="move-result" role="status"></div><div class="lanes" role="region" aria-label="${org?'Kanban för kontakter':'Kanban för ansökningar'}" tabindex="0">
  ${boardGroups(boardArea).map(({label,tone,rows,other})=>`<section class="lane" data-tone="${tone}">
   <h2>${label} ${badge(rows.length)}</h2>
   ${rows.length?rows.map(({o,i,stage})=>`<div class="ticket"><button class="tile" draggable="true" data-edit="${boardArea}:${i}">
     <strong>${esc(displayTitle(o.title))}</strong>${o.city?`<small>${esc(o.city)}</small>`:''}
    ${other?`<small>${esc(stageLabel(stage))}</small>`:''}
    <span class="tile-next">${esc(o.next||'Välj nästa steg')}</span>${dateTag(o.followUp)}
   </button>${moveMenu(o,i,stage)}</div>`).join(''):'<p class="lane-empty">Inga kort</p>'}
  </section>`).join('')}
 </div>`;
}
document.addEventListener('click',event=>{
 const b=event.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.tab!==undefined){company=null;companyList=undefined;contactFilter=''}
 if(d.company!==undefined){company=db.orgs[Number(d.company)]??null;companyList=db.orgs;tab=3;contactFilter='';showView()}
 if(d.contactlog!==undefined){contactFilter=d.contactlog;render()}
 if(d.contact!==undefined){const [i,ci]=d.contact.split(':').map(Number);showContact(i,ci)}
 if(d.archive!==undefined){const [i,ci]=d.archive.split(':').map(Number);editWorkspace(()=>{if(b.isConnected)archiveContact(i,ci)})}
 if(d.primary!==undefined){const [i,ci]=d.primary.split(':').map(Number);editWorkspace(()=>{if(b.isConnected)primaryContact(i,ci)})}
 if(d.layout){layout=d.layout;render();$(`[data-layout="${layout}"]`).focus()}
 if(d.board){
  const fromBoard=tab===10;
  boardArea=d.board;tab=10;
  if(fromBoard){render();$(`.board-controls [data-board="${boardArea}"]`).focus()}
  else showView();
 }
 if(d.log!==undefined)showLog(+d.log);
 if(d.followUp!==undefined)showFollowUp(+d.followUp);
 if(d.calendarDraft!==undefined)showCalendarDraft(+d.calendarDraft);
 if(d.plan!==undefined){edit('applications',-1);$('#fields input[name=title]').value=db.orgs[+d.plan].title}
});
document.addEventListener('input',event=>{
 if(event.target.id==='search'){query=event.target.value;updateRegisterResults()}
});
document.addEventListener('change',event=>{
 if(event.target.id==='priority')priority=event.target.value;
 else if(event.target.id==='filter')filter=event.target.value;
 else return;
 updateRegisterResults();
});

// A drag belongs to one rendered board. Discard it after sync or navigation.
let dragCard=null;
const stagesFor=area=>area==='orgs'?contactStages:applicationStages;
function moveTile(index,target){
 const area=boardArea,row=db[area][index],key=area==='orgs'?'stage':'status';
 if(!row||!['orgs','applications'].includes(area)||!stagesFor(area).some(([s])=>s===target)
    ||(row[key]??'')===target)return;
 editWorkspace(()=>{
  if(tab!==10||area!==boardArea||db[area][index]!==row)return;
  const draft={...row,[key]:target,updated:new Date().toISOString()};
  const title=displayTitle(row.title);
  saveRecord(area,index,draft,()=>{
   if(tab!==10||area!==boardArea)return;
   render();
   if($('dialog').open)return;
   const control=$('[data-move="'+index+'"]');
   control?.focus({preventScroll:true});
   control?.scrollIntoView({block:'nearest',inline:'nearest'});
   $('#move-result').textContent=title+' → '+stageLabel(target);
  });
 });
}
function moveMenu(o,i,stage){
 return `<select data-move="${i}" aria-label="Flytta ${esc(displayTitle(o.title))} till">
  <option selected disabled value="">Flytta till…</option>
  ${stagesFor(boardArea).map(([s],n)=>s===stage?'':`<option value="${n}">${esc(stageLabel(s))}</option>`).join('')}
 </select>`;
}
document.addEventListener('change',e=>{
 const menu=e.target.closest('select[data-move]');
 if(!menu?.isConnected||menu.value==='')return;
 const target=stagesFor(boardArea)[+menu.value][0];
 // This menu issues a command. Keep the same choice available for a retry.
 menu.value='';
 moveTile(+menu.dataset.move,target);
});
function stopDrag(){
 dragCard=null;
 document.querySelectorAll('.drop-here,.dragging').forEach(el=>el.classList.remove('drop-here','dragging'));
}
document.addEventListener('dragstart',e=>{
 const tile=e.target.closest('.tile[draggable]');
 if(!tile||tab!==10)return;
 const index=Number(tile.dataset.edit.split(':')[1]);
 dragCard={tile,index,row:db[boardArea][index]};
 e.dataTransfer.effectAllowed='move';
 e.dataTransfer.setData('text/plain','LIA');
 tile.classList.add('dragging');
});
function destination(e){
 const lane=e.target.closest('.lane');
 if(!lane||tab!==10||!dragCard?.tile.isConnected||dragCard.row!==db[boardArea][dragCard.index])return;
 const column=stagesFor(boardArea)[Array.from(lane.parentElement.children).indexOf(lane)];
 if(column&&!lane.contains(dragCard.tile))return {lane,target:column[0]};
}
document.addEventListener('dragover',e=>{
 if(!dragCard)return;
 const dest=destination(e),old=$('.drop-here');
 if(old!==dest?.lane)old?.classList.remove('drop-here');
 if(!dest)return;
 e.preventDefault();
 e.dataTransfer.dropEffect='move';
 dest.lane.classList.add('drop-here');
});
document.addEventListener('dragend',stopDrag);
document.addEventListener('drop',e=>{
 if(!dragCard)return;
 e.preventDefault();
 const dest=destination(e),index=dragCard.index;
 stopDrag();
 if(dest)moveTile(index,dest.target);
});

const factGroups=[
 ['LIA & utbildning',/lia[- ]|utbildning|skolkrav|introduktionskurs|ansökningsplan|kontaktstart/i],
 ['Kurser & intyg',/tryhackme|boot\.dev|kurs|intyg|certifi/i],
 ['Homelab & infrastruktur',/homelab|brandvägg|virtualiser|linux|nätverk/i],
 ['Tekniska projekt',/projekt|verktyg|automation|skript/i],
 ['Yrkeserfarenhet',/yrkeserfarenhet|ansvarsroll|arbetsliv/i],
 ['Övrigt',/.*/]
];
const factStatusTones=new Map([
 ['Verifierat','green'],['Pågående','sapphire'],
 ['Behöver kompletteras','yellow'],['Dokumenterat med begränsningar','yellow'],
 ['Kräver godkännande','yellow']
]);
let factFilter=-1,factSearch='';
function groupIndex(o){
 const chosen=factGroups.findIndex(([name])=>name===o.category);
 return chosen>=0?chosen:factGroups.findIndex(([,pattern])=>pattern.test(o.title));
}
function factResults(){
 const needle=factSearch.trim().toLocaleLowerCase('sv');
 const rows=db.facts.map((o,i)=>({o,i,g:groupIndex(o)})).filter(({o,g})=>
  (factFilter<0||factFilter===g)&&[o.title,o.detail,o.source,o.next,o.status].join(' ').toLocaleLowerCase('sv').includes(needle));
 return factGroups.map(([name],g)=>{
  const items=rows.filter(r=>r.g===g);
  return !items.length?'':`<section class="fact-group"><h2>${name} ${badge(items.length,'neutral')}</h2>
  ${items.map(({o,i})=>`<details><summary><strong>${esc(displayTitle(o.title))}</strong>${badge(o.status,factStatusTones.get(o.status)||'neutral')}</summary>${card(o,'facts',i)}</details>`).join('')}</section>`;
 }).join('')||'<p class="empty">Inga träffar. Prova en annan kategori eller sökning.</p>';
}
function factsView(){
 const counts=factGroups.map(()=>0);
 db.facts.forEach(o=>counts[groupIndex(o)]++);
 return head('Fakta & projekt','Öppna en rad för att se underlag, källa och nästa steg.')+
 `<div class="bar"><input id="fact-search" type="search" aria-label="Sök i fakta och projekt" placeholder="Sök i fakta och projekt…" value="${esc(factSearch)}">
 <button class="primary" data-add="facts">+ Lägg till</button></div>
 <div class="toggle categories">${['Alla',...factGroups.map(([name])=>name)].map((label,n)=>
 `<button data-group="${n-1}" aria-pressed="${factFilter===n-1}">${label} · ${n?counts[n-1]:db.facts.length}</button>`).join('')}</div>
 <div id="fact-results">${factResults()}</div>`;
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-group]');
 if(!button)return;
 factFilter=+button.dataset.group;
 render();
 $('[data-group="'+factFilter+'"]').focus();
});
document.addEventListener('input',e=>{
 if(e.target.id!=='fact-search')return;
 factSearch=e.target.value;
 $('#fact-results').innerHTML=factResults();
});
