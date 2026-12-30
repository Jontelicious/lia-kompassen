const demoWorkspace = (() => {
 if (!appPath.endsWith('/demo/')) throw new Error('Demosidan måste ligga under /demo/.');
 const newSample = () => parseStudentBackup(JSON.stringify(buildDemoBackup()));

 function reset() {
  if (!confirm('Återställ demo? Dina ändringar i demot ersätts med nya fiktiva exempel.')) return;
  withWorkspaceLock(()=>persistStudentBackup(newSample(),()=>location.reload()),writeProblem);
 }
 return {newSample, reset};
})();
