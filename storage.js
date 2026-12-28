/* One browser-local workspace per site path; original root keys stay compatible. */
const appPath = location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
const storagePrefix = appPath === '/' ? 'lia-student' : `lia-student@${appPath}`;
const storageKey = suffix => `${storagePrefix}-${suffix}`;
const storageGet = suffix => { try { return localStorage.getItem(storageKey(suffix)); } catch { return null; } };
const profileFields = ['Namn eller alias','Utbildning och klass','LIA-perioder','Ort och pendling','Distansönskemål','Intresseområden','Kända skolkrav','Ansökningsplan'];
const requiredStudentLists = ['facts','materials','orgs','phrases','applications','practice'];
const studentLists = [...requiredStudentLists,'watches'];
const emptyStudentData = () => Object.fromEntries(studentLists.map(key => [key, []]));
function parseStudentBackup(text) {
 const x = JSON.parse(text), data = x?.data;
 const validList = rows => Array.isArray(rows) && rows.every(row => row && !Array.isArray(row) &&
  typeof row.title === 'string' && typeof row.status === 'string' && Object.values(row).every(value => typeof value === 'string'));
 if (x?.schema !== 1 || !data || typeof data !== 'object' || Array.isArray(data) ||
  Object.keys(data).some(key => !studentLists.includes(key)) ||
  !requiredStudentLists.every(key => Object.hasOwn(data,key) && validList(data[key])) ||
  (Object.hasOwn(data,'watches') && !validList(data.watches))) throw Error('Ogiltiga poster');
 const p = x.profile === undefined ? {} : x.profile;
 if (!p || typeof p !== 'object' || Array.isArray(p) || !Object.entries(p).every(([k,v]) => profileFields.includes(k) && typeof v === 'string')) throw Error('Ogiltig profil');
 return {data: {...emptyStudentData(),...data}, profile: {...p}};
}
function persistStudentBackup(snapshot, {onlyIfEmpty = false} = {}) {
 let oldData, oldProfile;
 try {
  oldData = localStorage.getItem(storageKey('v1'));
  oldProfile = localStorage.getItem(storageKey('profile'));
  if(onlyIfEmpty && (oldData !== null || oldProfile !== null)) return false;
  localStorage.setItem(storageKey('v1'), JSON.stringify(snapshot.data));
  localStorage.setItem(storageKey('profile'), JSON.stringify(snapshot.profile));
  return true;
 } catch {
  try {
   if (oldData !== undefined) oldData === null ? localStorage.removeItem(storageKey('v1')) : localStorage.setItem(storageKey('v1'), oldData);
   if (oldProfile !== undefined) oldProfile === null ? localStorage.removeItem(storageKey('profile')) : localStorage.setItem(storageKey('profile'), oldProfile);
  } catch { /* Browser storage is unavailable; report failure to the user. */ }
  return false;
 }
}
