/* One browser-local workspace per site path; original root keys stay compatible. */
const appPath = location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
const storagePrefix = appPath === '/' ? 'lia-student' : `lia-student@${appPath}`;
const storageKey = suffix => `${storagePrefix}-${suffix}`;
const profileFields = ['Namn eller alias','Utbildning och klass','LIA-perioder','Ort och pendling','Distansönskemål','Intresseområden','Kända skolkrav','Ansökningsplan'];
const studentListLabels={facts:'Fakta och projekt',materials:'CV och profil',orgs:'Arbetsgivare',phrases:'Formuleringar',practice:'Intervjuträning',applications:'Ansökningar',watches:'Bevakade LIA-platser'};
const requiredStudentLists = ['facts','materials','orgs','phrases','applications','practice'];
const studentLists = [...requiredStudentLists,'watches'];
const emptyStudentData = () => Object.fromEntries(studentLists.map(key => [key, []]));
function parseStudentBackup(text) {
 return validateStudentBackup(JSON.parse(text));
}
function validStudentRow(row){
 return row!==null&&typeof row==='object'&&!Array.isArray(row)&&
  typeof row.title==='string'&&typeof row.status==='string'&&
  Object.values(row).every(value=>typeof value==='string');
}
function validateStudentBackup(x) {
 const data = x?.data;
 const validList = rows => Array.isArray(rows) && rows.every(validStudentRow);
 if (x?.schema !== 1 || !data || typeof data !== 'object' || Array.isArray(data) ||
  Object.keys(data).some(key => !studentLists.includes(key)) ||
  !requiredStudentLists.every(key => Object.hasOwn(data,key) && validList(data[key])) ||
  (Object.hasOwn(data,'watches') && !validList(data.watches))) throw Error('Ogiltiga poster');
 const p = x.profile === undefined ? {} : x.profile;
 if (!p || typeof p !== 'object' || Array.isArray(p) || !Object.entries(p).every(([k,v]) => profileFields.includes(k) && typeof v === 'string')) throw Error('Ogiltig profil');
 return {data: {...emptyStudentData(),...data}, profile: {...p}};
}

// Older clients may keep writing either localStorage format after an upgrade.
// Keep their exact input alongside the new version, outside the localStorage quota.
const workspaceKey=storageKey('workspace');
const changedWorkspace='Arbetsytan har ändrats. Kontrollera andra flikar. Kopiera ditt utkast innan du laddar om sidan.';
const unavailableWorkspace='Kunde inte läsa arbetsytan. Kontrollera webbläsarens lagring.';
const legacyKeys={current:workspaceKey,records:storageKey('v1'),profile:storageKey('profile')};
const saveFailed='Kunde inte spara. Kontrollera webbläsarens lagring.';
let workspaceStore,workspaceBase,workspaceRevision=0,writePending=false;

function readLegacy(){
 return Object.fromEntries(Object.entries(legacyKeys).map(([field,key])=>[field,localStorage.getItem(key)]));
}
function sameLegacy(a,b){
 return Object.keys(legacyKeys).every(k=>a[k]===b[k]);
}
// Only recovery can salvage partial data. Imported backups still need to
// pass the complete schema check before replacing any workspace.
function recoverParts(data,profile){
 const snapshot={data:emptyStudentData(),profile:{}},recordErrors=[];
 if(!data||typeof data!=='object'||Array.isArray(data))recordErrors.push('poster');
 else{
  if(Object.keys(data).some(key=>!studentLists.includes(key)))recordErrors.push('okända listor');
  for(const key of studentLists){
   if(!Object.hasOwn(data,key)&&!requiredStudentLists.includes(key))continue;
   const rows=data[key],label=studentListLabels[key];
   if(!Array.isArray(rows)){recordErrors.push(label);continue}
   snapshot.data[key]=rows.filter(validStudentRow);
   const skipped=rows.length-snapshot.data[key].length;
   if(skipped)recordErrors.push(label+' ('+skipped+(skipped===1?' oläsbar post)':' oläsbara poster)'));
  }
 }
 const errors=[...recordErrors];
 if(!profile||typeof profile!=='object'||Array.isArray(profile))errors.push('profil');
 else{
  for(const key of profileFields){
   if(Object.hasOwn(profile,key)&&typeof profile[key]==='string')snapshot.profile[key]=profile[key];
  }
  if(Object.keys(profile).length!==Object.keys(snapshot.profile).length)errors.push('profilfält');
 }
 return {snapshot,errors,recordErrors};
}
function legacyParts(raw){
 function read(value,fallback){
  if(value===null)return fallback;
  try{return JSON.parse(value)}catch{return null}
 }
 return recoverParts(read(raw.records,emptyStudentData()),read(raw.profile,{}));
}
function combinedParts(text){
 const value=JSON.parse(text);
 if(value?.schema!==1)throw Error('Okänt format');
 return recoverParts(value.data,value.profile===undefined?{}:value.profile);
}
function hasContent({data,profile}){
 return Object.keys(profile).length>0||Object.values(data).some(list=>list.length);
}
function legacyWorkspace(raw){
 const {current,records,profile}=raw;
 if(current!==null){
  try{
   const parts=combinedParts(current);
   // R1 has no record of changes to the earlier separate keys. Offer both.
   return {...parts,previous:{current,records:null,profile:null}};
  }catch{
   const parts=legacyParts(raw);
   return {...parts,errors:['samlad arbetsyta',...parts.errors]};
  }
 }
 if(records===null&&profile===null)return {snapshot:null};
 return legacyParts(raw);
}
function openWorkspaceStore(){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('lia-kompassen-workspaces',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('workspaces');
  request.onerror=()=>reject(request.error);
  request.onblocked=()=>reject(Error(unavailableWorkspace));
  request.onsuccess=()=>{
   const connection=request.result;
   connection.onversionchange=()=>connection.close();
   resolve(connection);
  };
 });
}
async function loadWorkspace(){
 workspaceStore=await openWorkspaceStore();
 const saved=await new Promise((resolve,reject)=>{
  const tx=workspaceStore.transaction('workspaces','readonly');
  const req=tx.objectStore('workspaces').get(workspaceKey);
  tx.oncomplete=()=>resolve(req.result);
  tx.onabort=()=>reject(tx.error);
 });
 workspaceBase=readLegacy();
 if(saved){
  workspaceRevision=saved.revision;
  const snapshot=parseStudentBackup(saved.text);
  return {snapshot,previous:saved.legacy};
 }
 return legacyWorkspace(workspaceBase);
}
function workspaceProblem(){
 try{
  if(!workspaceStore||!workspaceBase)return unavailableWorkspace;
  return sameLegacy(readLegacy(),workspaceBase)?'':changedWorkspace;
 }catch{return unavailableWorkspace}
}

// Only the synchronous edit callback may stage a write. No UI success before
// transaction completion. A failed transaction leaves the last version intact.
let stageWorkspace;
function persistStudentBackup(snapshot,committed){
 if(!stageWorkspace)throw Error('Ingen aktiv skrivtransaktion.');
 stageWorkspace(snapshot,committed);
}
function transactWorkspace(action,onProblem){
 return new Promise((resolve,reject)=>{
  const tx=workspaceStore.transaction('workspaces','readwrite');
  const store=tx.objectStore('workspaces');
  const req=store.get(workspaceKey);
  let pending,problem;
  req.onsuccess=()=>{
   try{
    if((req.result?.revision??0)!==workspaceRevision){problem=changedWorkspace;return}
    problem=workspaceProblem();
    if(problem)return;
    stageWorkspace=(snapshot,committed)=>{
     if(pending)throw Error('Flera skrivningar i samma transaktion.');
     pending=committed;
     const text=JSON.stringify({schema:1,data:snapshot.data,profile:snapshot.profile});
     problem=workspaceProblem();
     if(problem){tx.abort();return}
     store.put({revision:workspaceRevision+1,text,legacy:workspaceBase},workspaceKey);
    };
    action();
   }catch{tx.abort()}
   finally{stageWorkspace=undefined}
  };
  tx.onabort=()=>{
   reject(Error(problem||saveFailed));
  };
  tx.oncomplete=()=>{
   if(problem){onProblem(problem);resolve();return}
   if(pending)workspaceRevision++;
   resolve(pending);
  };
 });
}
async function withWorkspaceLock(action,onProblem){
 if(writePending){onProblem('En sparning pågår. Vänta tills den är klar.');return}
 if(!workspaceStore){onProblem(unavailableWorkspace);return}
 writePending=true;
 let pending;
 try{
  // IndexedDB serializes the read, revision check and write even without Web Locks.
  // Also coordinate with R1 tabs that know only the named Web Lock.
  const run=()=>transactWorkspace(action,onProblem);
  pending=await (navigator.locks?navigator.locks.request(workspaceKey,run):run());
 }catch(error){onProblem(error.message===changedWorkspace?changedWorkspace:saveFailed)}
 finally{writePending=false}
 if(pending){
  pending();
  if(workspaceProblem())onProblem(changedWorkspace);
 }
}
