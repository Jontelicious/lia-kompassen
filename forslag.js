// Reviewed additions only. The backup format and the contact importer are separate.
const suggestionTypes = new Map([
 ['facts', ['Fakta & projekt', 'Behöver kompletteras']],
 ['materials', ['CV & profil', 'Behöver kompletteras']],
 ['orgs', ['Arbetsgivare', 'Undersöka']],
 ['phrases', ['Formuleringar', 'Utkast']],
 ['practice', ['Intervjuträning', 'Att öva']],
 ['watches', ['Bevakade LIA-platser', 'För granskning']]
]);
const suggestionLimit = 60000;
const suggestionFields = {
 title: ['Rubrik',160], detail: ['Text',4000], source: ['Källa',1024],
 city: ['Ort',160], employer: ['Arbetsgivare',160], deadline: ['Sista ansökningsdag',10]
};
function onlyFields(value, allowed) {
 return value && typeof value==='object' && !Array.isArray(value) &&
  Object.keys(value).every(key=>allowed.includes(key));
}
function suggestionKey(kind,row) {
 if(kind!=='watches')return contactImportKey(row.title);
 const href=httpsUrl(row.source);
 if(!href)return '';
 const url=new URL(href);
 for(const key of [...url.searchParams.keys()]){
  if(/^(utm_.+|gclid|fbclid|msclkid|dclid|mc_cid|mc_eid)$/i.test(key))url.searchParams.delete(key);
 }
 url.searchParams.sort();
 // Section anchors can identify different jobs on the same page.
 if(url.hash.toLowerCase()==="#top")url.hash="";
 return url.href;
}
function parseSuggestions(raw) {
 if(raw.length>suggestionLimit)throw Error('Dela upp svaret i mindre delar på högst 60 000 tecken.');
 let input;
 try{input=JSON.parse(raw.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i,'$1'))}
 catch{throw Error('Kontrollera att du fått hela JSON-svaret. Ta bort eventuell förklaring före och efter.')}
 if(input?.schema!== 'lia-suggestions-v1' || !onlyFields(input,['schema','profile','items']) ||
    !onlyFields(input.profile,profileFields) || !Array.isArray(input.items))
  throw Error('Använd förslagsprompten. Säkerhetskopior och kontaktförslag har egna format.');
 if(input.items.length>30)throw Error('Be om högst 30 poster åt gången.');
 const proposals=[];
 for(const [field,value] of Object.entries(input.profile)){
  if(typeof value!=='string'||value.length>500||/[\r\n]/.test(value))
   throw Error(field+' ska vara en rad med högst 500 tecken.');
  if(value.trim())proposals.push({kind:'profile',field,value:value.trim(),blocked:!!profile[field]?.trim()||!!profileValue(field).trim()});
 }
 const existing=new Map(),groups=new Map();
 input.items.forEach((item,index)=>{
  const prefix='Post '+(index+1)+' · ';
  const kind=item?.type;
  if(!suggestionTypes.has(kind))throw Error(prefix+'Okänd typ. Använd typerna i förslagsprompten.');
  const fields=['title','detail','source'];
  if(['orgs','watches'].includes(kind))fields.push('city');
  if(kind==='watches')fields.push('employer','deadline');
  if(!onlyFields(item,['type',...fields]))throw Error(prefix+'Ta bort extra fält. Tillåtna fält är type, '+fields.join(', ')+'.');
  const row={};
  for(const key of fields){
   const value=Object.hasOwn(item,key)?item[key]:'';
   const [label,max]=suggestionFields[key];
   if(typeof value!=='string'||value.length>max||(key!=='detail'&&/[\r\n]/.test(value)))
    throw Error(prefix+label+' ska vara text med högst '+max+' tecken.');
   row[key]=value.trim();
  }
  if(!row.title||!row.detail)throw Error(prefix+'Fyll i både title och detail.');
  if((row.source||kind==='watches')&&!httpsUrl(row.source))throw Error(prefix+'Ange en giltig HTTPS-länk som källa.');
  if(kind==='watches'&&!row.employer)throw Error(prefix+'Ange arbetsgivare i employer.');
  if(row.deadline&&!isVerificationDate(row.deadline))throw Error(prefix+'Ange datum som ÅÅÅÅ-MM-DD eller lämna deadline tomt.');
  row.status=suggestionTypes.get(kind)[1];
  if(kind==='orgs')row.stage='Ej kontaktad';
  if(!existing.has(kind))existing.set(kind,new Set(db[kind].map(old=>suggestionKey(kind,old))));
  const key=suggestionKey(kind,row);
  const group=kind+'|'+key;
  const blocked=existing.get(kind).has(key);
  proposals.push({kind,row,blocked,group});
  if(!blocked)groups.set(group,(groups.get(group)||0)+1);
 });
 if(!proposals.length)throw Error('Inga förslag hittades. Prova att ge din AI mer underlag.');
 for(const proposal of proposals)proposal.alternative=groups.get(proposal.group)>1;
 return proposals;
}

function checkSuggestionStorage(){
 const problem=workspaceProblem();
 if(problem)throw Error(problem);
 if(storageBlocked)throw Error(unavailableWorkspace);
}
function suggestionCard(candidate,i){
 const {kind,row,field,value,blocked}=candidate;
 const label=field||suggestionTypes.get(kind)[0];
 const title=field?value:row.title;
 const text=field?'':Object.keys(suggestionFields).filter(k=>k!=='title'&&row[k]).map(k=>
  '<p class="record-detail"><b>'+suggestionFields[k][0]+'</b> '+
  (k==='source'?`<a href="${esc(httpsUrl(row[k]))}" target="_blank" rel="noopener noreferrer">${esc(row[k])}</a>`:esc(row[k]))+'</p>').join('');
 const note=candidate.alternative?'<p>Liknande förslag i samma import. Välj högst en variant.</p>':'';
 const choice=blocked?'<p>'+(field?'Redan ifyllt':'Möjlig dubblett')+' · hoppas över</p>':
  '<label class="contact-import-choice"><input type="checkbox" aria-label="Lägg till '+esc(label)+' · '+esc(title)+'" name="pick'+i+'">Lägg till <span class="muted">'+esc(label)+'</span></label>';
 return '<article class="card"><small>'+esc(label)+'</small><h3>'+esc(title)+'</h3>'+text+note+choice+'</article>';
}
function showSuggestionInput(raw=''){
 editing={k:'suggestions',step:'input'};
 $('#dialog-title').textContent='Importera förslag';
 $('#fields').innerHTML=`
  <p>Klistra in svaret från förslagsprompten eller välj en JSON-fil. Du väljer vad som ska sparas i nästa steg.</p>
  <label>Välj JSON-fil<input type="file" id="suggestion-file" accept=".json,application/json"></label>
  <label>Förslag i JSON<textarea rows="9" name="suggestions" spellcheck="false">${esc(raw)}</textarea></label>
  <p role="alert" id="suggestion-error"></p>
  <button type="button" class="primary" id="review-suggestions">Granska förslag</button>`;
 const input=$('#suggestion-file'),area=$('[name="suggestions"]'),review=$('#review-suggestions');
 const error=$('#suggestion-error');
 input.onchange=async()=>{
  const file=input.files[0];
  if(!file)return;
  area.value='';error.textContent='';
  input.disabled=area.disabled=review.disabled=true;
  try{
   if(file.size>4*suggestionLimit)throw Error();
   area.value=await file.text();
  }catch{error.textContent='Kunde inte läsa filen. Prova en mindre fil eller klistra in texten.'}
  finally{input.disabled=area.disabled=review.disabled=false;input.value=''}
 };
 review.onclick=()=>{
  try{
   checkSuggestionStorage();
   const proposals=parseSuggestions(area.value);
   editing={k:'suggestions',step:'review',proposals,raw:area.value,db,profile};
   const count=new Set(proposals.filter(p=>!p.blocked).map(p=>p.group||p.field)).size;
   $('#fields').innerHTML=`
    <h3 id="suggestion-count" tabindex="-1">Nya förslag · ${count} av ${proposals.length}</h3>
    <p>Kontrollera text, länkar och datum. Bara markerade förslag läggs till. Befintliga uppgifter behålls.</p>
    <div class="contact-import-list">${proposals.map(suggestionCard).join('')}</div>
    <button type="button" id="back-suggestions">Ändra JSON</button>
    <p role="alert" id="suggestion-error"></p>`;
   $('#back-suggestions').onclick=()=>showSuggestionInput(editing.raw);
   $('#fields').scrollTop=0;
   $('#suggestion-count').focus({preventScroll:true});
  }catch(problem){error.textContent=problem.message}
 };
 if(!$('dialog').open)$('dialog').showModal();
 area.focus();
}
// The user may have moved on while the import was saving. Only restore
// focus inside the replaced view, never from a dialog or the navigation.
function refreshAfterImport(){
 const view=$('#view'),active=document.activeElement;
 if(!view.contains(active))return render();
 const selection=active.matches('input[type="search"]')
  ?[active.selectionStart,active.selectionEnd,active.selectionDirection]:null;
 // Imports append rows. The edit key still identifies the same card even
 // when several records have the same title or source link.
 const rowKey=el=>el.closest('details,article')?.querySelector('[data-edit]')?.dataset.edit;
 const row=rowKey(active),expanded=active.closest('details')?.open;
 render();
 const target=active.id?document.getElementById(active.id):
  [...view.getElementsByTagName(active.localName)].find(el=>
   el.className===active.className&&sameRecord(el.dataset,active.dataset)&&
   (!active.href||(el.href===active.href&&el.textContent===active.textContent))&&
   rowKey(el)===row);
 if(!target||!view.contains(target))return view.querySelector('h1')?.focus({preventScroll:true});
 const details=target.closest('details');
 if(details&&expanded)details.open=true;
 target.focus({preventScroll:true});
 if(selection)target.setSelectionRange(...selection);
}
function submitSuggestions(fields){
 if(editing.step!=='review')return;
 let next,count;
 try{
  const chosen=editing.proposals.filter((p,i)=>!p.blocked&&fields['pick'+i]==='on');
  if(!chosen.length)throw Error('Markera minst ett nytt förslag eller välj Avbryt.');
  const groups=new Set();
  for(const proposal of chosen){
   if(!proposal.group)continue;
   if(groups.has(proposal.group))throw Error('Markera bara en variant per rubrik eller annonslänk. Du kan välja vilken du vill behålla.');
   groups.add(proposal.group);
  }
  if(editing.db!==db||editing.profile!==profile)throw Error('Arbetsytan har ändrats. Börja om med en ny granskning.');
  checkSuggestionStorage();
  // Keep existing rows intact for any editor opened while the import is pending.
  next={data:{...db},profile:{...profile}};
  for(const {kind,field,value,row} of chosen){
   if(field)next.profile[field]=value;
   else{
    if(next.data[kind]===db[kind])next.data[kind]=db[kind].slice();
    next.data[kind].push({...row,updated:new Date().toISOString()});
   }
  }
  count=chosen.length;
 }catch(problem){
  const error=$('#suggestion-error');
  error.textContent=problem.message;
  error.scrollIntoView({block:'nearest'});
  return;
 }
 const owner=editing,origin=tab;
 persistStudentBackup(next,()=>{
  db=next.data;acceptProfile(next.profile);
  if(profileDraft.size)profileStatus(unsavedProfile);
  else $('#state').textContent='Sparat i den här webbläsaren';
  if(tab!==origin){
   // acceptProfile already updated the open profile without disturbing its draft.
   if(tab!==7&&!(tab===3&&company))refreshAfterImport();
   return;
  }
  if(editing!==owner||!$('dialog').open)return;
  $('dialog').close();
  const result=$('#suggestion-result')||$('#notice');
  result.textContent='Sparade förslag · '+count+'. Öppna respektive flik för att se dem.';
  result.focus();
 });
}
