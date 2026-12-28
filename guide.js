function guideView(){
 const root=demoState?'../':'';
 return head('Kom igång & AI-stöd')+`
  <section class="card guide-section">
   <h2>Förbered din LIA</h2>
   <ol>
    <li>Börja i <b>Min profil</b> och fyll i de skolkrav och perioder du känner till.</li>
    <li>Välj <b>Arbetsgivare → + Arbetsgivare</b> och lägg till en arbetsgivare du vill följa upp. Registrera annonser och sista ansökningsdag i <b>Bevakade LIA-platser</b>.</li>
    <li>Lägg in ansökningsutkast i <b>Ansökningar</b> och länka varje versions CV. Följ status i <b>Kanban</b>.</li>
   </ol>
   <p><a href="${root}kom-igang-ai.txt">Instruktion för AI-stöd med dina underlag</a> · <a href="${root}lia-bevakning-ai.txt">Prompt för annonsbevakning</a></p>
  </section>
  <section class="card guide-section">
   <h2>Google Kalender</h2>
   <p>Spara en uppföljning via ett kalenderutkast eller sätt upp direktsparande i en egen privat installation.</p>
   <p><a href="${root}google-kalender.html">Öppna kalenderguiden</a></p>
  </section>
  <section class="card guide-section">
   <h2>Flytta till en annan enhet</h2>
   <p>Exportera dina poster från <a href="#workspace-settings">Säkerhetskopiering</a>. Importen finns i ${demoState?'<a href="../">studentmallen</a>':'studentmallen'} på den andra enheten. Förvara backupen privat. En import ersätter arbetsytan efter att du granskat sammanfattningen.</p>
   <h3>Valfritt · sätt upp privat synk</h3>
   <p>En egen server med ägaråtkomst och egen databas kan synka dina enheter. Använd instruktionen tillsammans med din valfria kodassistent och testa först med fiktiva poster.</p>
   <p><a href="${root}privat-synk-ai.txt">Öppna prompten för privat synk</a> · <a href="https://github.com/Jontelicious/lia-kompassen#valfritt--synk-mellan-dina-egna-enheter">Läs installationsstegen</a></p>
  </section>`;
}
