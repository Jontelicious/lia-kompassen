function guideView(){
 return head('Kom igång & AI-stöd','Starta mallen lokalt, eller prova i webbläsaren. Du kan använda valfri AI som hjälp.')+`
  <section class="card guide-section">
   <h2>Starta på din dator</h2>
   <ol>
    <li>Öppna <a href="https://github.com/Jontelicious/lia-kompassen">GitHub-mallen</a>. Välj <b>Code → Download ZIP</b> och packa upp filerna, eller klona repot.</li>
    <li>Öppna en terminal i mappen. Kör <code>python3 start.py</code> på Linux eller macOS, eller <code>py -3 start.py</code> i Windows.</li>
    <li>Öppna <a href="http://127.0.0.1:8765/">http://127.0.0.1:8765/</a>. Låt terminalen vara öppen medan du använder appen.</li>
   </ol>
   <details><summary>Be en AI hjälpa dig steg för steg</summary>
    <p>Hjälp mig starta min kopia av LIA-kompassen lokalt. Fråga vilket operativsystem jag har. Utgå från projektets startskript och visa ett steg i taget. Prova med en fiktiv arbetsgivare.</p>
   </details>
   <p><a href="kom-igang-guide.txt">Öppna snabbguiden</a></p>
  </section>
  <section class="card guide-section">
   <h2>Förbered din LIA</h2>
   <ol>
    <li>Börja i <b>Min profil</b> och fyll i de skolkrav och perioder du känner till.</li>
    <li>Lägg till arbetsgivare och uppföljningar. Registrera annonser och sista ansökningsdag i <b>Bevakade LIA-platser</b>.</li>
    <li>Lägg in ansökningsutkast i <b>Ansökningar</b> och länka varje versions CV. Följ status i <b>Kanban</b>.</li>
   </ol>
   <p><a href="kom-igang-ai.txt">Instruktion för AI-stöd med dina underlag</a> · <a href="lia-bevakning-ai.txt">Prompt för annonsbevakning</a></p>
  </section>
  <section class="card guide-section">
   <h2>Google Kalender</h2>
   <p>Spara en uppföljning via ett kalenderutkast eller sätt upp direktsparande i en egen privat installation.</p>
   <p><a href="google-kalender.html">Öppna kalenderguiden</a></p>
  </section>
  <section class="card guide-section">
   <h2>Flytta till en annan enhet</h2>
   <p>Exportera dina poster från <a href="#workspace-settings">Säkerhetskopiering</a> och importera på den andra enheten. Förvara backupen privat. En import ersätter arbetsytan efter att du granskat sammanfattningen.</p>
   <h3>Valfritt · sätt upp privat synk</h3>
   <p>En egen server med ägaråtkomst och egen databas kan synka dina enheter. Använd instruktionen tillsammans med din valfria kodassistent och testa först med fiktiva poster.</p>
   <p><a href="privat-synk-ai.txt">Öppna prompten för privat synk</a> · <a href="https://github.com/Jontelicious/lia-kompassen#valfritt--synk-mellan-dina-egna-enheter">Läs installationsstegen</a></p>
  </section>`;
}
