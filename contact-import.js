const contactImportSchema='lia-contacts-v1';
const contactImportMaxRows=20;
const contactImportMaxText=24000;
const contactImportLengths={name:160,role:160,email:254,phone:80,linkedin:512,source:1024};
const contactImportKey=value=>value.normalize('NFKC').trim().replace(/\s+/gu,' ').toLocaleLowerCase('sv-SE');

function contactImportUrl(raw){
 const href=httpsUrl(raw);
 if(!href)return null;
 const url=new URL(href);
 return url.username||url.password?null:url;
}

function linkedinProfileKey(raw){
 const url=contactImportUrl(raw);
 if(!url||!/(^|\.)linkedin\.com$/i.test(url.hostname))return '';
 const path=url.pathname.match(/^\/in\/([^/]+)\/?$/i);
 if(!path)return '';
 try{return contactImportKey(decodeURIComponent(path[1]))}catch{return ''}
}

function parseContactImport(raw,employer){
 if(raw.length>contactImportMaxText)throw Error('Texten är för lång. Dela upp förslagen i mindre omgångar.');
 let data;
 try{data=JSON.parse(raw)}catch{throw Error('Klistra in giltig JSON utan kodstaket eller förklarande text.')}
 if(data?.schema!==contactImportSchema||typeof data.employer!=='string'||!Array.isArray(data.contacts))
  throw Error('Formatet stämmer inte. Använd prompten för kontaktförslag.');
 if(!employer.trim()||contactImportKey(data.employer)!==contactImportKey(employer))
  throw Error('Arbetsgivaren i förslaget matchar inte den öppna posten.');
 if(!data.contacts.length)throw Error('Inga kontaktförslag hittades. Prova en annan källa eller arbetsgivare.');
 if(data.contacts.length>contactImportMaxRows)
  throw Error('Klistra in mellan 1 och 20 kontaktförslag.');

 return data.contacts.map((item,index)=>{
  const prefix='Förslag '+(index+1)+' · ';
  if(!item||typeof item!=='object'||Array.isArray(item))throw Error(prefix+'Kontakten ska vara ett JSON-objekt.');
  const fields={};
  for(const [key,limit] of Object.entries(contactImportLengths)){
   const value=Object.hasOwn(item,key)?item[key]:'';
   if(typeof value!=='string'||value.length>limit)
    throw Error(prefix+'Fältet '+key+' ska vara text med högst '+limit+' tecken.');
   fields[key]=value.trim();
  }
  if(!fields.name)throw Error(prefix+'Namn saknas.');
  if(fields.email&&!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/u.test(fields.email))
   throw Error(prefix+'Kontrollera e-postadressen eller lämna fältet tomt.');
  if(fields.linkedin&&!linkedinProfileKey(fields.linkedin))
   throw Error(prefix+'Ange en HTTPS-länk till personens LinkedIn-profil eller lämna fältet tomt.');
  if(!contactImportUrl(fields.source))throw Error(prefix+'Ange en källänk som börjar med https://.');
  return fields;
 });
}

function contactImportCandidates(contacts,proposals){
 const seen=contacts.slice();
 return proposals.map(fields=>{
  const name=contactImportKey(fields.name);
  const email=contactImportKey(fields.email);
  const linkedin=linkedinProfileKey(fields.linkedin);
  const duplicate=seen.find(c=>contactImportKey(c.name)===name||
   email&&contactImportKey(c.email)===email||linkedin&&linkedinProfileKey(c.linkedin)===linkedin);
  if(!duplicate)seen.push(fields);
  return {fields,duplicate};
 });
}

function contactImportPrompt(employer){
 const example={schema:contactImportSchema,employer,contacts:[
  {name:'',role:'',email:'',phone:'',linkedin:'',source:''}
 ]};
 return 'Förbered högst 20 yrkeskontakter för LIA-kompassen och svara bara med JSON i formatet nedan. '+
  'Arbetsgivarnamnet i JSON är en etikett. Behåll det ordagrant. '+
  'Använd bara yrkesuppgifter som har stöd i en offentlig källa. Ange en HTTPS-källänk för varje person. '+
  'Gissa aldrig namn, e-post eller telefonnummer. Lämna osäkra valfria fält tomma och utelämna personer som saknar källa. '+
  'Ta bara med en person en gång. Om inga personer uppfyller kraven, returnera en tom contacts-lista.\n\n'+
  JSON.stringify(example,null,2);
}

function renderContactImportPaste(){
 editing.step='paste';
 $('#fields').innerHTML=`
  <p>Kontrollera källorna och välj vilka personer som ska läggas till.</p>
  <details class="contact-import-prompt">
   <summary>Prompt för valfri AI</summary>
   <label>Prompt<textarea id="contact-import-prompt" rows="9" readonly>${esc(contactImportPrompt(editing.title))}</textarea></label>
   <button type="button" data-contact-import-copy>Kopiera prompt</button>
   <small id="contact-import-copy-result" role="status"></small>
  </details>
  <label>Kontaktförslag i JSON<textarea id="contact-import-json" name="contactImportJson" rows="8"
   maxlength="${contactImportMaxText}" spellcheck="false">${esc(editing.raw)}</textarea></label>
  <p id="contact-import-error" role="alert"></p>
  <button type="button" class="primary" data-contact-import-preview>Granska förslag</button>`;
 $('#contact-import-json').focus();
}

function showContactImport(index){
 const row=db.orgs[index];
 if(!row?.title.trim()||!contactList(row))return;
 editing={k:'contactImport',i:index,row,title:row.title,originalContacts:row.contacts,raw:''};
 $('dialog h2').textContent='Importera kontaktförslag · '+row.title;
 renderContactImportPaste();
 $('dialog').showModal();
}

function renderContactImportReview(candidates){
 const available=candidates.filter(c=>!c.duplicate).length;
 $('#fields').innerHTML=`
  <h3 id="contact-import-review-title" tabindex="-1">Nya förslag · ${available} av ${candidates.length}</h3>
  <p>Öppna källorna och markera de kontakter du vill spara. Verifieringsdatum lämnas tomt.</p>
  <div class="contact-import-list">${candidates.map(({fields,duplicate},index)=>`
   <article class="card">
    <h3>${esc(fields.name)}</h3>
    ${fields.role?`<p>${esc(fields.role)}</p>`:''}
    ${fields.email?`<p>${esc(fields.email)}</p>`:''}
    ${fields.phone?`<p>${esc(fields.phone)}</p>`:''}
    ${fields.linkedin?`<p><a href="${esc(fields.linkedin)}" target="_blank" rel="noopener noreferrer">Öppna LinkedIn-profil</a></p>`:''}
    <p><a href="${esc(fields.source)}" target="_blank" rel="noopener noreferrer">${esc(fields.source)}</a></p>
    ${duplicate?`<p>Möjlig dubblett av ${esc(duplicate.name)}${duplicate.archived?' · arkiverad':''}</p>`:
     `<label class="contact-import-choice"><input type="checkbox" name="contactImportPick${index}" value="yes">
      Lägg till ${esc(fields.name)}</label>`}
   </article>`).join('')}</div>
  <p id="contact-import-error" role="alert"></p>
  <button type="button" data-contact-import-back>Ändra JSON</button>`;
 $('#contact-import-review-title').focus();
}

function submitContactImport(fields){
 const {i,row,title,originalContacts}=editing;
 const error=$('#contact-import-error');
 if(db.orgs[i]!==row||row.title!==title||row.contacts!==originalContacts){
  error.textContent='Arbetsgivaren eller kontaktlistan har ändrats. Stäng dialogen och öppna importen igen.';
  return;
 }
 const current=contactList(row);
 if(!current){
  error.textContent='Kontaktlistan kunde inte läsas.';
  return;
 }
 if(editing.step==='paste'){
  editing.raw=fields.contactImportJson??'';
  try{
   editing.candidates=contactImportCandidates(current,parseContactImport(editing.raw,title));
  }catch(problem){
   error.textContent=problem.message;
   return;
  }
  editing.step='review';
  renderContactImportReview(editing.candidates);
  return;
 }
 const selected=editing.candidates.filter((candidate,index)=>!candidate.duplicate&&fields['contactImportPick'+index]==='yes');
 if(!selected.length){
  error.textContent='Markera minst en ny kontakt att spara.';
  return;
 }
 const additions=selected.map(({fields})=>({...fields,id:crypto.randomUUID(),verified:'',archived:false}));
 const draft={...row,contacts:JSON.stringify([...current,...additions]),updated:new Date().toISOString()};
 finishEdit('orgs',i,draft,`[data-contact-import="${i}"]`,()=>{
  $('#notice').textContent=additions.length===1?'1 kontakt sparad.':additions.length+' kontakter sparade.';
 });
}

document.addEventListener('click',async event=>{
 const button=event.target.closest('button');
 if(!button)return;
 if(button.dataset.contactImport!==undefined)showContactImport(Number(button.dataset.contactImport));
 if(button.dataset.contactImportPreview!==undefined)submitContactImport({contactImportJson:$('#contact-import-json').value});
 if(button.dataset.contactImportBack!==undefined)renderContactImportPaste();
 if(button.dataset.contactImportCopy!==undefined){
  const prompt=$('#contact-import-prompt');
  const result=$('#contact-import-copy-result');
  try{
   await navigator.clipboard.writeText(prompt.value);
   result.textContent='Prompten kopierades.';
  }catch{
   prompt.focus();
   prompt.select();
   result.textContent='Kopiera den markerade texten.';
  }
 }
});
