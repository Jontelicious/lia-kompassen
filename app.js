const sameRecord=(a,b)=>a&&b&&Object.keys(a).length===Object.keys(b).length&&Object.keys(b).every(key=>a[key]===b[key]);
const employerWork=o=>o.work?.trim()||'Ej verifierat';
const demoState=typeof demoWorkspace==='undefined'?null:demoWorkspace.open();
let db=demoState?.snapshot.data??emptyStudentData(), profile=demoState?.snapshot.profile??{};
let storageBlocked=Boolean(demoState?.message);
if(storageBlocked)document.querySelector('#state').textContent=demoState.message;
if(!demoState)try{
 const raw=storageGet('v1');
 if(raw!==null)db=parseStudentBackup(JSON.stringify({schema:1,data:JSON.parse(raw)})).data;
}catch{
 storageBlocked=true;
 document.querySelector('#state').textContent='Lokala poster kunde inte läsas. Återställ från en säkerhetskopia.';
}
function isVerificationDate(value){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value??'')||value.startsWith('0000-'))return false;
 const date=new Date(value+'T00:00:00Z');
 return !Number.isNaN(date.getTime())&&date.toISOString().slice(0,10)===value;
}
const tabs=['Översikt','Fakta & projekt','CV & profil','Arbetsgivare','Formuleringar','Intervjuträning','Ansökningar','Min profil','Kom igång & AI-stöd','Bevakade LIA-platser','Kanban','Kalender'];let tab=0,query='',filter='Alla';const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const displayTitle=title=>title.trim()?title:'Utan rubrik';
const badgeColors=new Map([['Verifierat','green'],['Godkänd','green'],['Behöver kompletteras','peach'],
 ['Dokumenterat med begränsningar','yellow'],['Pågående','sapphire'],['Kräver godkännande','pink'],
 ['Övar','sapphire'],['Övat','green'],['Att öva','peach'],...applicationStages]);
const badge=(s,tone=badgeColors.get(s))=>`<span class="badge"${tone?` data-tone="${tone}"`:''}>${esc(s)}</span>`;
const navTones=['lavender','mauve','green','sapphire','pink','peach','green','yellow','sapphire','yellow','peach','lavender'];
const navIcons=[
 'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
 'M4 5h16v14H4zm4 5h8m-8 4h6',
 'M5 3h14v18H5zm4 5h6m-6 4h6m-6 4h4',
 'M3 21h18M5 21V7l8-4v18m0-14h6v14M8 9v1m0 4v1m8-3v1m0 3v1',
 'M4 4h16v12H9l-5 4zm4 5h8m-8 3h5',
 'M9 10a3 3 0 1 0 6 0V6a3 3 0 1 0-6 0zm-3 0a6 6 0 0 0 12 0m-6 6v5m-3 0h6',
 'M3 7h18v13H3zm5 0V4h8v3M3 12h18m-10 0v2h2v-2',
 'M12 5C9 3 6 3 3 4v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1zm0 0v15',
 'M12 3v2m0 14v2M3 12h2m14 0h2M7 7l1 1m8 8 1 1m0-10-1 1m-8 8-1 1m5-9 1.5 2.5L16 12l-2.5 1.5L12 16l-1.5-2.5L8 12l2.5-1.5z',
 'M5 17h14l-2-3V9a5 5 0 0 0-10 0v5zm5 3a2 2 0 0 0 4 0',
 'M3 4h5v12H3zm7 0h4v8h-4zm6 0h5v16h-5z',
 'M4 5h16v16H4zm0 5h16M8 3v4m8-4v4M8 14h2m4 0h2m-8 3h2'
];
$('nav').innerHTML=[['Arbetsyta',[0,calendarTab,3,10,6,9]],['Förberedelser',[1,2,4,5]],['Referens',[7,8]]]
 .map(([label,items])=>`<div class="nav-group" role="group" aria-label="${label}"><p>${label}</p>
  ${items.map(i=>`<button data-tab="${i}" data-tone="${navTones[i]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${navIcons[i]}"/></svg>${tabs[i]}</button>`).join('')}
 </div>`).join('');
$('#menu').onclick=e=>{
 const menu=e.currentTarget;
 menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')==='false');
};
$('.settings-link').onclick=()=>$('#menu').setAttribute('aria-expanded','false');
if(demoState)$('#reset-demo').onclick=demoWorkspace.reset;
else $('#import-button').onclick=()=>$('#import').click();
function save(){
 try {
  if(storageBlocked)throw Error('Existing storage needs recovery');
  localStorage.setItem(storageKey('v1'),JSON.stringify(db));
  $('#state').textContent='Sparat i den här webbläsaren';
 } catch {
  $('#state').textContent='Kunde inte spara lokalt. Exportera dina ändringar innan du stänger sidan.';
 }
}
function head(t,d){return `<div class="view-heading"><h1 tabindex="-1">${t}</h1>${d?`<p class="muted">${d}</p>`:''}</div>`}
function httpsUrl(value){
 if(!/^https:\/\/[^/?#\\]/i.test(value??'')||/[\u0000-\u0020\u007f\\]/.test(value))return '';
 try{
  const url=new URL(value);
  return url.protocol==='https:'&&!url.username&&!url.password?url.href:'';
 }catch{return ''}
}
function documentLinks(o,k){
 const links=k==='applications'?[[o.cv,'CV'],[o.careers,'karriärsidan']]:
  k==='materials'?[[o.pdf,'PDF'],[o.docx,'Word']]:[];
 return links.flatMap(([value,label])=>{
  const url=httpsUrl(value);
  return url?[`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Öppna ${label}</a>`]:[];
 });
}
function sourceLink(o){
 const source=httpsUrl(o.source);
 return source?`<a href="${esc(source)}" target="_blank" rel="noopener noreferrer">Öppna källänk ↗</a>`:'';
}
function applicationCard(o,i){
 const firstLine=o.detail?.trim().split(/\r?\n/,1)[0].trim()||'';
 const characters=[...firstLine];
 const summary=characters.length>150?characters.slice(0,149).join('').trimEnd()+'…':firstLine;
 const links=[sourceLink(o),...documentLinks(o,'applications')].filter(Boolean);
 return `<article class="card application-card">
 <div class="application-card-heading"><h3>${esc(displayTitle(o.title))}</h3>${badge(o.status)}</div>
 ${summary?`<p class="application-summary">${esc(summary)}</p>`:''}
 <div class="application-card-actions">
  <button class="primary" data-read-application="${i}">Öppna ansökan</button>
  <button data-edit="applications:${i}">Redigera</button>
  ${links.join('')}
 </div>
 </article>`;
}
function card(o,k,i){
 if(k==='applications')return applicationCard(o,i);
 const documents=documentLinks(o,k);
 const source=httpsUrl(o.source);
 return `<article class="card">${badge(o.status)}<h3>${esc(o.title)}</h3><p class="record-detail">${esc(o.detail)}</p>
 ${o.source?`<small>Källa: ${esc(o.source)}</small>`:''}
 ${o.status==='Verifierat'?`<p><small>${isVerificationDate(o.sourceDate)?'Verifieringsdatum: '+esc(o.sourceDate):'Verifieringsdatum saknas'}</small></p>`:''}
 ${source?`<p><a href="${esc(source)}" target="_blank" rel="noopener noreferrer">Öppna källänk ↗</a></p>`:''}
 ${documents.length?`<p>${documents.join(' · ')}</p>`:''}
 <p><b>Nästa steg</b><br>${esc(o.next)}</p><button data-edit="${k}:${i}">Redigera</button></article>`;
}
function showApplication(i){
 const row=db.applications[i];
 if(!row)return;
 editing={k:'applicationPreview',i,row};
 const source=sourceLink(row);
 const links=[source,...documentLinks(row,'applications')].filter(Boolean);
 $('#dialog-title').textContent=displayTitle(row.title);
 $('#fields').innerHTML=`<section id="application-preview">
 ${badge(row.status)}
 <div class="application-copy">${esc(row.detail||'Ingen ansökningstext tillagd.')}</div>
 ${links.length?`<div class="application-links">${links.join('')}</div>`:''}
  ${row.source&&!source?`<p>Källa: ${esc(row.source)}</p>`:''}
 ${row.next?`<section class="application-next"><h3>Nästa steg</h3><p>${esc(row.next)}</p></section>`:''}
 </section>`;
 $('#fields').scrollTop=0;
 $('dialog').showModal();
 $('#dialog-title').focus({preventScroll:true});
}
function showView(){
 render();
 window.scrollTo(0,0);
 $('#view h1')?.focus({preventScroll:true});
}
function render(){
 if(dragCard)stopDrag();
 document.querySelectorAll('nav [data-tab]').forEach(button=>{
  if(Number(button.dataset.tab)===tab)button.setAttribute('aria-current','page');
  else button.removeAttribute('aria-current');
 });
 const focusedHeading=document.activeElement?.matches('#view h1');
 const calendarFocus=tab===calendarTab&&document.activeElement?.id?.startsWith('calendar-view-')?document.activeElement.id:'';
 let html='';
 if(tab===0){html=overview()}
else if(tab===1){html=factsView()}
else if([2,5].includes(tab)){let k=tab===2?'materials':'practice';html=head(tabs[tab],tab===2?'Håll isär materialets status, faktagranskning och tillåtelse att publicera.':'Öva konkreta svar med egna exempel och tydliga begränsningar.');html+=`<div class="bar"><button class="primary" data-add="${k}">+ Lägg till</button></div><div class="grid">${db[k].map((o,i)=>card(o,k,i)).join('')}</div>`}
else if(tab===3){html=register()}
else if(tab===10){html=board()}
else if(tab===4){html=head('Formuleringar att återanvända','Samla exakt granskad text på svenska eller engelska. Ändrad text behöver godkännas på nytt. Inga texter är förhandsgodkända.');html+=`<button class="primary" data-add="phrases">+ Ny formulering</button><div class="grid">${db.phrases.map((o,i)=>`<article class="card">${badge(o.status)}<h3>${esc(o.title)}</h3><p style="white-space:pre-wrap">${esc(o.detail)}</p><small>${esc(o.source)}</small><p><button data-edit="phrases:${i}">Redigera / godkänn</button> <button data-copy="${i}" ${o.status!=='Godkänd'?'disabled':''}>Kopiera</button></p></article>`).join('')}</div>${db.phrases.length?'':'<div class="empty">Inga godkända formuleringar ännu. Lägg till text, språk och faktaunderlag. Granska innan du markerar den som godkänd.</div>'}`}
else if(tab===watchTab){html=watchView()}
else if(tab===calendarTab){html=calendarView()}
else if(tab===8){html=guideView()}
else if(tab===7){html=profileView()}
else{html=head('Framtida ansökningar','Planera per organisation, roll och period. Statusändringar är egna noteringar och utför aldrig en extern åtgärd.');html+=`<button class="primary" data-add="applications">+ Planera ansökan</button> <button data-board="applications">Kanban</button><div class="grid application-cards">${db.applications.map((o,i)=>card(o,'applications',i)).join('')}</div>${db.applications.length?'':'<div class="empty"><h3>Inga ansökningar planerade ännu</h3><p>Börja med skolkrav och arbetsgivare. Lägg sedan till målorganisation, materialversion, datum och nästa steg.</p></div>'}`}
 $('#view').innerHTML=html;
 $('#view').dataset.tone=navTones[tab];
 if(focusedHeading)$('#view h1')?.focus({preventScroll:true});
 if(calendarFocus)($(`#${calendarFocus}`)||$('#view h1'))?.focus({preventScroll:true});
 document.querySelectorAll('.tablewrap td').forEach(cell=>cell.dataset.label=cell.closest('table').querySelectorAll('th')[cell.cellIndex]?.textContent||'');
}
let editing;
function edit(k,i){
  const o=i<0?{}:db[k][i];
  const workRecord=['orgs','applications'].includes(k);
  $('dialog h2').textContent=i<0?'Ny post':'Redigera · '+(workRecord?displayTitle(o.title):o.title);
 const keys=k==='orgs'?['title','city','contact','stage','followUp','next','detail','work','tech','mentor','commute','source']:
  k==='watches'?['title','employer','city','deadline','source','detail','next']:
  ['title','detail','source',...(['facts','materials'].includes(k)?['sourceDate']:[]),
   ...(k==='materials'?['pdf','docx']:k==='applications'?['cv','careers']:[]),'next'];
  const labels={employer:'Arbetsgivare',deadline:'Sista ansökningsdag',pdf:'Länk till PDF',docx:'Länk till Word',
   cv:'Länk till CV',careers:'Länk till karriärsida',stage:'Kontaktläge',title:'Rubrik / organisation',detail:k==='phrases'?'Exakt formulering (ange språk)':'Beskrivning / period / underlag',source:'Källa eller länk',sourceDate:'Verifieringsdatum',next:'Nästa steg / planerat datum',city:'Ort',work:'Arbetssätt och evidensnivå',tech:'Teknisk relevans och bedömningsgrund',mentor:'Mentorskap och handledning',commute:'Pendling / närvaro / restid',contact:'Kontaktperson, roll och verifieringskälla'};
 const statuses=k==='orgs'?priorities.map(([value])=>value):
  k==='phrases'?['Utkast','Kräver godkännande','Godkänd']:k==='practice'?['Att öva','Övar','Övat']:
  k==='watches'?watchStatuses:k==='applications'?applicationStages.map(([value])=>value):['Behöver kompletteras','Verifierat','Dokumenterat med begränsningar','Pågående','Kräver godkännande'];
  const requireDetail=k!=='watches'&&(i<0||!workRecord);
  const requireTitle=i<0||!workRecord||o.title.trim();
  const titleRules=workRecord?'required pattern="\\s*\\S[\\s\\S]*"':'required';
  const fields=keys.map(key=>key==='followUp'?followUpFields(o.followUp):`<label>${labels[key]}${key==='stage'?
   `<select name="stage">${options(contactStages.map(([value])=>value),o.stage??(i<0?'Ej kontaktad':''))}</select>`:
   ['detail','next','tech'].includes(key)?`<textarea name="${key}" ${key==='detail'&&requireDetail?'required':''}>${esc(o[key])}</textarea>`:
   `<input name="${key}" type="${['sourceDate','deadline'].includes(key)?'date':'text'}" value="${esc(o[key])}" ${key==='title'&&requireTitle?titleRules:''}>`}</label>`);
  if(k==='orgs')fields.splice(4,0,`<label>Prioritet<select name="status">${options(statuses,o.status)}</select></label>`);
  else fields.push(`<label>Status<select name="status">${options(statuses,o.status)}</select></label>`);
  if(k==='facts')fields.splice(1,0,`<label>Kategori<select name="category">${options(['Automatisk',...factGroups.map(([name])=>name)],o.category||'Automatisk')}</select></label>`);
  $('#fields').innerHTML=fields.join('');
  // Browsers can normalize stored text when they populate a control.
  editing={k,i,originalFields:i>=0&&(workRecord||k==='facts')?new FormData($('form')):null,row:i>=0?db[k][i]:undefined};
  $('#fields').scrollTop=0;
  if($('dialog').open)$('#fields input')?.focus({preventScroll:true});
  else $('dialog').showModal();
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.tab!==undefined){
  tab=+b.dataset.tab;
  $('#menu').setAttribute('aria-expanded','false');
  showView();
 }
 if(b.dataset.readApplication!==undefined)showApplication(Number(b.dataset.readApplication));
 if(b.dataset.edit){const [k,i]=b.dataset.edit.split(':');edit(k,+i)}
 if(b.dataset.add)edit(b.dataset.add,-1);
 if(b.dataset.copy!==undefined){try{await navigator.clipboard.writeText(db.phrases[+b.dataset.copy].detail);$('#notice').textContent='Godkänd formulering kopierad.'}catch{$('#notice').textContent='Markera texten och kopiera manuellt.'}}
});
$('#cancel').onclick=()=>$('dialog').close();
$('#close-application').onclick=()=>$('dialog').close();
$('#edit-open-application').onclick=()=>{
 if(editing?.k!=='applicationPreview')return;
 if(db.applications[editing.i]!==editing.row){
  alert('Ansökan har ändrats. Stäng läsrutan och öppna ansökan igen.');return;
 }
 edit('applications',editing.i);
};
function finishEdit(selector){
 save();$('dialog').close();render();
 const target=$(selector);
 const details=target?.closest?.('details');
 if(details)details.open=true;
 (target||$('#view h1'))?.focus();
}
$('form').onsubmit=e=>{
 e.preventDefault();
 const fields=Object.fromEntries(new FormData(e.target));
 for(const field of ['cv','careers','pdf','docx']){
  if(fields[field]&&!httpsUrl(fields[field].trim())){
   alert('Ange en giltig HTTPS-länk utan användarnamn eller lösenord.');return;
  }
  if(fields[field])fields[field]=fields[field].trim();
 }
 if(fields.deadline&&!isVerificationDate(fields.deadline)){
  alert('Ange en giltig sista ansökningsdag.');return;
 }
 if(['calendarDraft','applicationPreview'].includes(editing.k))return;
 if(editing.k==='contactImport'){submitContactImport(fields);return}
  const {k,i}=editing, key=['journal','contact','followUp'].includes(k)?'orgs':k, previous=i<0?null:db[key][i];
  // A backup import can replace records while the dialog is open.
  if(i>=0&&db[key][i]!==editing.row){alert('Posten ändrades eller togs bort. Kontrollera uppgifterna och försök igen.');return}
  if(fields.followUp&&!isVerificationDate(fields.followUp)){
   alert('Ange ett giltigt uppföljningsdatum.');return;
  }
  if(previous&&fields.followUp===''&&!isVerificationDate(previous.followUp)&&fields.legacyFollowUp!=='clear'){
   delete fields.followUp;
  }
  const clearLegacy=fields.legacyFollowUp==='clear'&&fields.followUp==='';
  delete fields.legacyFollowUp;
  if(k==='journal'){
   if(!addLog(previous,fields)){alert('Kontrollera datum och anteckning.');return}
   finishEdit(`[data-log="${i}"]`);return;
  }
  if(k==='contact'){
   if(!saveContact(previous,editing.c,fields)){alert('Kontrollera namn och verifieringsdatum.');return}
   finishEdit(`[data-contact="${i}:-1"]`);return;
  }
  if(editing.originalFields){
   for(const [key,value] of Object.entries(fields)){
    if(key==='followUp'&&clearLegacy)continue;
    if(editing.originalFields.get(key)===value)delete fields[key];
   }
  }
  if(k==='followUp'){
   if(!saveFollowUp(previous,fields)){alert('Välj en aktiv kontaktperson och ett datum för uppföljningen.');return}
   finishEdit(`[data-follow-up="${i}"]`);return;
  }
  const o={...previous,...fields};
  if(k==='orgs'&&fields.followUp==='')delete o.followUpPerson;
  if(k==='facts'&&o.category==='Automatisk')delete o.category;
  if(fields.sourceDate===''&&!previous?.sourceDate)delete o.sourceDate;
if(o.status==='Verifierat'){
 const isNew=previous?.status!=='Verifierat'||o.source!==previous.source||o.sourceDate!==previous.sourceDate||o.title!==previous.title||o.detail!==previous.detail;
 if(isNew&&(!o.source?.trim()||!isVerificationDate(o.sourceDate))){
  alert('Ange både källa och verifieringsdatum för den uppdaterade uppgiften.');return;
 }
 }
 if(k==='phrases'&&previous?.status==='Godkänd'&&previous.detail!==o.detail)o.status='Kräver godkännande';
 o.updated=new Date().toISOString();
 if(i<0)db[k].push(o);
 else db[k][i]=o;
 if(k==='facts'){
  if(factFilter!==-1)factFilter=groupIndex(o);
  factSearch='';
 }
 if(k==='orgs'&&previous&&company===previous)company=o;
 finishEdit(`[data-edit="${k}:${i<0?db[k].length-1:i}"]`);
};
$('#export').onclick=()=>{
 const url=URL.createObjectURL(new Blob([JSON.stringify({schema:1,data:db,profile},null,2)],{type:'application/json'}));
 const link=document.createElement('a');
 link.href=url;
 link.download=demoState?'lia-kompassen-demo-backup.json':'lia-kompassen-backup.json';
 link.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
};
if(!demoState)$('#import').onchange=async e=>{
 try {
  if(!e.target.files[0]) return;
  const snapshot=parseStudentBackup(await e.target.files[0].text());
  const labels={facts:'Fakta och projekt',materials:'CV och profil',orgs:'Arbetsgivare',phrases:'Formuleringar',practice:'Intervjuträning',applications:'Ansökningar',watches:'Bevakade LIA-platser'};
  const counts=Object.entries(labels).map(([k,label])=>label+': '+db[k].length+' → '+snapshot.data[k].length).join('\n');
  const filled=p=>Object.values(p).filter(value=>typeof value==='string'&&value.trim()).length;
  if(!confirm('Återställ backupen? Alla nuvarande poster och profilen ersätts. Exportera först om du vill behålla det du har.\n\nNuvarande → backup\n'+counts+'\nIfyllda profilfält: '+filled(profile)+' → '+filled(snapshot.profile))) return;
  if(!persistStudentBackup(snapshot)){alert('Kunde inte spara importen. Befintliga poster visas fortfarande. Kontrollera lagringen och behåll din säkerhetskopia.');return;}
  db=snapshot.data;profile=snapshot.profile;storageBlocked=false;company=null;$('#state').textContent='Sparat i den här webbläsaren';render();$('#notice').textContent='Säkerhetskopian har importerats.';
 }catch{alert('Ogiltig eller oläsbar säkerhetskopia. Inga data ändrades.');}
 finally{e.target.value='';}
};
if(!demoState)try{profile=JSON.parse(localStorage.getItem(storageKey('profile')))||{}}catch{}
function profileView(){return head('Min profil','Fyll i det du vet. Inga dokument laddas upp här.')+`<section class="card">${profileFields.map(k=>`<label>${esc(k)}<input data-profile="${esc(k)}" value="${esc(profile[k]||'')}" placeholder="Ej angivet / behöver bekräftas"></label>`).join('')}<button id="save-profile" class="primary">Spara profil</button><p id="profile-notice" role="status"></p></section>`}
document.addEventListener('click',e=>{
 if(e.target.id!=='save-profile')return;
 document.querySelectorAll('[data-profile]').forEach(el=>profile[el.dataset.profile]=el.value);
 try{
  if(demoState&&storageBlocked)throw Error('Existing demo storage needs recovery');
  localStorage.setItem(storageKey('profile'),JSON.stringify(profile));
  $('#profile-notice').textContent='Profilen är sparad i den här webbläsaren.';
 }catch{$('#profile-notice').textContent='Kunde inte spara profilen.'}
});
render();

openWatchFromHash();
window.addEventListener('focus',refreshOverviewDay);
document.addEventListener('visibilitychange',refreshOverviewDay);
$('dialog').addEventListener('close',refreshOverviewDay);
setInterval(refreshOverviewDay,60000);
