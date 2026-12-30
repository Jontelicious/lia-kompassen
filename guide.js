function guideView(){
 const root=demoState?'../':'';
 return head('Kom igång & AI-stöd')+`
  <section class="card guide-section">
   <h2>Din första uppföljning</h2>
   ${demoState?'<p>Du är i demon. Prova med påhittade uppgifter. <a href="../">Öppna studentmallen</a> för ditt eget sökande.</p>':
    '<p>Använd din egen webbläsarprofil och undvik inkognitoläge. Uppgifterna sparas i den här webbläsaren. <a href="demo/">Se en ifylld demo</a>.</p>'}
   <ol>
    <li>Öppna <b>Min profil</b>, fyll i det du vet och välj <b>Spara profil</b>.</li>
    <li>Välj <b>Arbetsgivare → + Arbetsgivare</b>. Fyll i <b>Rubrik / organisation</b> och <b>Beskrivning / period / underlag</b>.</li>
    <li>Välj ett datum i <b>Följ upp den</b> och klicka på <b>Spara i appen</b>. Kontrollera datumet i <b>Kalender</b>.</li>
   </ol>
   <p>Spara annonser i <b>Bevakade LIA-platser</b> och utkast i <b>Ansökningar</b>. Följ läget i <b>Kanban</b>. Appen skickar inga ansökningar.</p>
   <a href="${root}kom-igang-guide.txt">Öppna snabbguiden</a>
  </section>
  <section class="card guide-section">
   <h2>Fyll i flera uppgifter med valfri AI</h2>
   <p>AI är frivilligt. Den <a href="${root}kom-igang-ai.txt">korta startguiden för AI</a> hjälper dig att planera. Använd stegen här för att lägga till flera uppgifter samtidigt.</p>
   <ol>
    <li>Kopiera förslagsprompten till din AI-assistent. Använd korta, avidentifierade utdrag. Dela aldrig din säkerhetskopia.</li>
    <li>Granska sammanställningen och be om JSON. Kopiera hela svaret eller ladda ned filen.</li>
    <li>Välj <b>Importera förslag</b> och därefter <b>Granska förslag</b>. Markera det du vill behålla och välj <b>Spara i appen</b>.</li>
   </ol>
   <div class="bar">
    <button id="copy-suggestions">Kopiera förslagsprompt</button>
    <button id="open-suggestions" class="primary">Importera förslag</button>
    <a id="suggestion-link" href="${root}forslag-ai.txt">Läs prompten</a>
   </div>
   <p id="suggestion-result" role="status" tabindex="-1"></p>
   <p class="muted">Du kan fylla i tomma profilfält och lägga till projekt, CV-texter, arbetsgivare, annonser, formuleringar och intervjufrågor. Befintliga uppgifter behålls.</p>
  </section>
  <section class="card guide-section">
   <h2>Hitta kontaktpersoner och annonser</h2>
   <p>Öppna en arbetsgivare och välj <b>Importera kontaktförslag → Prompt för valfri AI → Kopiera prompt</b>. Klistra in prompten hos din AI och för tillbaka JSON-svaret till samma arbetsgivare. Välj <b>Granska förslag</b>, kontrollera källorna, markera personerna och välj <b>Spara i appen</b>.</p>
   <p><a href="${root}lia-bevakning-ai.txt">Prompt för annonsbevakning</a> · Återkommande sökningar kräver stöd hos din AI-tjänst.</p>
  </section>
  <section class="card guide-section">
   <h2>Säkerhetskopiera eller byt enhet</h2>
   <p>Välj <a href="#workspace-settings">Säkerhetskopiering</a> och <b>Exportera data</b>. Förvara filen privat. På nästa enhet väljer du <b>Importera data</b> i ${demoState?'<a href="../">studentmallen</a>':'studentmallen'}.</p>
   <p><b>En återställning ersätter hela profilen och alla poster efter bekräftelse.</b> Exportera först det du vill behålla på den andra enheten.</p>
   <details><summary>Automatisk synk mellan egna enheter</summary>
   <p>Det kräver en egen server med åtkomstskydd och databas. Testa med fiktiva uppgifter först.</p>
   <a href="${root}privat-synk-ai.txt">Prompt för privat synk</a> · <a href="https://github.com/Jontelicious/lia-kompassen#valfritt--synk-mellan-dina-egna-enheter">Läs installationsstegen</a></details>
  </section>
  <section class="card guide-section">
   <h2>Google Kalender</h2>
   <p>Spara en uppföljning via ett kalenderutkast eller sätt upp direktsparande i en egen privat installation.</p>
   <a href="${root}google-kalender.html">Öppna kalenderguiden</a>
  </section>`;
}
document.addEventListener('click',async event=>{
 if(event.target.id==='open-suggestions')showSuggestionInput();
 if(event.target.id!=='copy-suggestions')return;
 const result=$('#suggestion-result');
 try{
  const response=await fetch($('#suggestion-link').href);
  if(!response.ok)throw Error();
  await navigator.clipboard.writeText(await response.text());
  result.textContent='Prompten kopierades. Klistra in den hos din AI-assistent.';
 }catch{result.textContent='Välj Läs prompten och kopiera texten manuellt.'}
});
