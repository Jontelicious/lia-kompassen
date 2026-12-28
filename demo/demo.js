const demoWorkspace = (() => {
 if (!appPath.endsWith('/demo/')) throw new Error('Demosidan måste ligga under /demo/.');

 const newSample = () => parseStudentBackup(JSON.stringify(buildDemoBackup()));
 const readRaw = () => ({
  records: localStorage.getItem(storageKey('v1')),
  profile: localStorage.getItem(storageKey('profile'))
 });
 const hasStorage = ({records, profile}) => records !== null || profile !== null;

 function existing(raw) {
  try {
   const snapshot = parseStudentBackup(JSON.stringify({
    schema: 1,
    data: raw.records === null ? emptyStudentData() : JSON.parse(raw.records),
    profile: raw.profile === null ? {} : JSON.parse(raw.profile)
   }));
   return {snapshot};
  } catch {
   return {
    snapshot: {data: emptyStudentData(), profile: {}},
    message: 'Demot kunde inte läsa sparade uppgifter. Välj Återställ demo om du vill ersätta dem med exempeldata.'
   };
  }
 }

 function open() {
  let raw;
  try {
   raw = readRaw();
   if (hasStorage(raw)) return existing(raw);
  } catch {
   return {
    snapshot: newSample(),
    message: 'Webbläsarlagringen är otillgänglig. Du kan prova demot och exportera, men dina ändringar sparas inte.'
   };
  }
  const snapshot = newSample();
  if (persistStudentBackup(snapshot, {onlyIfEmpty: true})) return {snapshot};
  try {
   // A newly opened demo tab may have populated the workspace first.
   raw = readRaw();
   if (hasStorage(raw)) return existing(raw);
  } catch { /* The in-memory sample below remains available. */ }
  return {
   snapshot,
   message: 'Exempeluppgifterna kunde inte sparas. Ändringar i det här demot sparas inte.'
  };
 }

 function reset() {
  if (!confirm('Återställ demo? Dina ändringar i demot ersätts med nya fiktiva exempel.')) return;
  if (!persistStudentBackup(newSample())) {
   document.querySelector('#state').textContent = 'Demot kunde inte återställas. Kontrollera webbläsarlagringen.';
   return;
  }
  location.reload();
 }

 return {open, reset};
})();
