# LIA-kompassen · Studentmall

[![LIA-kompassen – Planera. Organisera. Följ upp. Öppna den interaktiva demon.](assets/social-preview.jpg)](https://jontelicious.github.io/lia-kompassen/demo/)

**[Prova interaktiv demo](https://jontelicious.github.io/lia-kompassen/demo/)** · **[Öppna studentmallen](https://jontelicious.github.io/lia-kompassen/)** · [Så använder jag appen](#så-använder-jag-själv-lia-kompassen) · [Kom igång](#kom-igång) · [Ta hjälp av AI](#ta-hjälp-av-valfri-ai)

Här samlar du arbetsgivare, kontakter och ansökningar när du söker LIA (lärande i arbete). Se vad du behöver följa upp i kalendern, flytta ansökningar på en Kanban-tavla och förbered dig inför intervjuer.

## Så använder jag själv LIA-kompassen

Jag kör en privat kopia i ChatGPT Sites. När jag hittar en intressant arbetsgivare på mobilen kan jag be min AI-assistent att lägga in uppgifterna åt mig. När jag sedan sätter mig vid datorn finns allt kvar i samma arbetsyta.

> Lägg till Exempelbolaget i min LIA-kompass om det inte redan finns med. Lägg in en uppföljning om två veckor och skriv ”Fråga om de tar emot LIA-studenter” som nästa steg. Visa mig förslaget innan du sparar.

Här är fler exempel på vad jag kan be assistenten om.

- **Profil och projekt.** ”Fyll i min utbildning och mina LIA-perioder. Sammanfatta mina projekt under Fakta & projekt utifrån mina anteckningar.”
- **Arbetsgivare.** ”Hitta företag inom mitt område på de orter jag valt. Visa vilka som har en aktuell LIA-annons och vilka jag kan kontakta på eget initiativ.”
- **Kontaktuppgifter.** ”Leta efter en kontaktperson för praktik på företagets webbplats. Visa källan och lägg till de uppgifter jag godkänner. Lämna okända fält tomma.”
- **Annonsbevakning.** ”Om du kan schemalägga sökningar, bevaka nya annonser som passar min ort och LIA-period. Visa bara nya träffar med länkar till originalannonserna.”

Vill du göra likadant? [Så skapar du en privat kopia](#kör-lia-kompassen-i-din-ai-tjänst). Du kan också [använda valfri AI-chatt och själv välja vad du importerar](#fyll-i-flera-uppgifter-samtidigt) i den vanliga studentmallen. Den sparar uppgifterna i webbläsaren.

<details>
<summary>Visa en skärmbild av demon med fiktiva arbetsgivare</summary>

[![LIA-kompassens översikt med fiktiva arbetsgivare, uppföljningar och ansökningsfrister](assets/demo-overview.jpg)](https://jontelicious.github.io/lia-kompassen/demo/)

</details>

## Hur vill du använda LIA-kompassen?

| Jag vill … | Börja här | Vad behöver jag? |
| --- | --- | --- |
| Se hur appen fungerar | [Prova demon med fiktiva uppgifter](https://jontelicious.github.io/lia-kompassen/demo/) | En webbläsare |
| Organisera mitt eget LIA-sökande | [Öppna studentmallen](https://jontelicious.github.io/lia-kompassen/) | En egen webbläsarprofil |
| Få hjälp att fylla i flera uppgifter | [Granska och importera förslag](#fyll-i-flera-uppgifter-samtidigt) | Valfri AI-assistent |
| Använda samma arbetsyta på dator och mobil via AI | [Skapa en privat kopia i din AI-tjänst](#kör-lia-kompassen-i-din-ai-tjänst) | En tjänst med privata webbappar och lagring mellan enheter |
| Köra appen på min dator | [Ladda ned och kör lokalt](#kör-lokalt) | Python 3 |
| Anpassa koden på GitHub | [Skapa en egen kopia](#egen-webbversion) | Ett GitHub-konto |
| Själv sköta drift och synk | [Sätt upp privat synk](#valfritt--synk-mellan-dina-egna-enheter) | Egen server, databas och åtkomstskydd |

**Osäker på var du ska börja?** Öppna demon och flytta ett kort i Kanban. Välj **Återställ demo** för att få tillbaka exemplen. Välj **Öppna tom studentmall** när du vill börja med egna uppgifter. Demon och studentmallen har separata arbetsytor. Du behöver varken konto, installation eller AI för att använda webbversionen.

**Den publika studentmallen sparar dina uppgifter i webbläsaren.** Använd ett vanligt fönster i en egen profil och spara länken som bokmärke. Den som använder samma profil på din dator kan se uppgifterna. [Så fungerar lagring och säkerhetskopiering](#lagring-och-säkerhetskopiering)

## Kom igång

1. Öppna [studentmallen](https://jontelicious.github.io/lia-kompassen/). På mobilen hittar du flikarna under **Meny**.
2. Välj **Min profil**. Fyll i det du vet om LIA-period, ort och intressen. Klicka på **Spara profil**.
3. Välj **Arbetsgivare → + Arbetsgivare**. Skriv ett namn i **Rubrik / organisation** och en kort anteckning i **Beskrivning / period / underlag**. Båda behövs. Ett exempel är *Fråga om de tar emot LIA-studenter i höst*.
4. Välj ett datum i **Följ upp den** och klicka på **Spara i appen**. Titta i **Översikt** och **Kalender** för att se din första uppföljning.
5. Välj **Säkerhetskopiering → Exportera data**. Spara filen privat och upprepa efter viktiga ändringar.

Har du redan en annons? Välj **Bevakade LIA-platser → + Lägg till annons**. Sista ansökningsdag visas i kalendern. Under **Ansökningar → + Planera ansökan** kan du skriva ett utkast och länka till ditt CV och arbetsgivarens karriärsida. Välj **Öppna ansökan** för att läsa hela texten. Appen skickar inga ansökningar eller meddelanden.

[Läs snabbguiden som text](kom-igang-guide.txt) · [Vanliga frågor och felsökning](#vanliga-frågor-och-felsökning)

## Ta hjälp av valfri AI

Har du redan en kursplan, en lista med arbetsgivare eller anteckningar från ett projekt? Låt en AI-assistent sortera informationen så slipper du skriva in allt från början. En vanlig chatt räcker. Du kan också använda en lokal modell. Vill du lägga in flera poster på en gång? Gå direkt till [Fyll i flera uppgifter samtidigt](#fyll-i-flera-uppgifter-samtidigt).

**Dela bara det som behövs.** Använd gärna ett alias och korta, avidentifierade utdrag. Håll privata kontakter, dokumentlänkar med behörigheter, lösenord och säkerhetskopior utanför chatten. Kontrollera alltid datum, meriter och källor själv.

### Få hjälp steg för steg

Kopiera texten nedan till en AI-assistent. Du kan också använda [den utförligare startprompten](kom-igang-ai.txt).

```text
Hjälp mig använda den befintliga LIA-kompassen på svenska.
https://github.com/Jontelicious/lia-kompassen

Fråga vad jag vill göra först. Hjälp mig välja mellan demon,
studentmallen och en lokal kopia. Om jag vill synka dator och
mobil, undersök om min AI-tjänst kan köra en privat kopia.
Ge mig ett steg i taget.

Utgå från min utbildning, LIA-period, ort och intressen.
Återanvänd mina svar och förbered text för appens fält.
Föreslå arbetsgivare att undersöka och nästa steg.
Ange källor när det går och markera vad jag behöver kontrollera.
Be bara om korta, avidentifierade utdrag. Be aldrig om min
säkerhetskopia, privata kontakter, personnummer, lösenord,
hemliga länkar eller konfidentiellt material.
Gissa aldrig. Kontakta ingen och publicera ingenting.
```

### Fyll i flera uppgifter samtidigt

1. Öppna **Kom igång & AI-stöd → Kopiera förslagsprompt**. En prompt är helt enkelt en instruktion du klistrar in i chatten. Om kopieringen inte fungerar väljer du [Läs prompten](forslag-ai.txt) och kopierar texten själv.
2. Klistra in den hos din AI-assistent. Har du redan börjat i en chatt kan du fortsätta där. Läs sammanställningen och be om ett JSON-svar när du är nöjd. JSON är ett textformat som appen kan läsa.
3. Välj **Importera förslag** i samma flik i appen. Klistra in hela svaret eller välj en sparad JSON-fil. Klicka på **Granska förslag**.
4. Kontrollera uppgifterna, markera det du vill lägga till och välj **Spara i appen**. Öppna sedan respektive flik och kontrollera resultatet.

Du kan fylla i tomma profilfält och lägga till högst 30 poster åt gången i **Fakta & projekt**, **CV & profil**, **Arbetsgivare**, **Bevakade LIA-platser**, **Formuleringar** och **Intervjuträning**. Appen hoppar över ifyllda profilfält och möjliga dubbletter med samma rubrik inom en kategori eller samma annonslänk. Vanliga spårningsparametrar som `utm_source` och `gclid` påverkar inte jämförelsen. Om flera nya förslag har samma rubrik inom en kategori eller samma annonslänk väljer du själv vilken variant du vill spara. Förslagen får ingen automatisk verifiering. Kontrollera även snarlika namn.

<details>
<summary>Visa bilder från importen och prova med ett fiktivt exempel</summary>

**1. Kopiera instruktionen eller öppna importen direkt.**

![Avsnittet i Kom igång och AI-stöd med knappar för prompt och förslag](assets/guide-forslag.jpg)

**2. Prova gärna i demon utan en AI-tjänst.** Kopiera hela exemplet till **Importera förslag** och välj **Granska förslag**.

```json
{
  "schema": "lia-suggestions-v1",
  "profile": {"Ort och pendling": "Exempelstad med omnejd"},
  "items": [
    {"type": "facts", "title": "Kursprojekt", "detail": "Jag dokumenterade gruppens tester."},
    {"type": "orgs", "title": "Exempelbolaget", "detail": "Undersök möjligheten till LIA.", "city": "Exempelstad"}
  ]
}
```

**3. Välj vilka förslag som ska sparas.** Bilden visar en tom studentmall. I demon är flera profilfält redan ifyllda och hoppas därför över.

![Granskning med ort och arbetsgivare markerade medan kursprojektet lämnas omarkerat](assets/guide-granska.jpg)

</details>

### Importera kontaktpersoner med AI

1. Välj **Arbetsgivare** och klicka på arbetsgivarens namn.
2. Klicka på **Importera kontaktförslag → Prompt för valfri AI → Kopiera prompt**.
3. Klistra in instruktionen i en AI som kan läsa offentliga källor eller ge den relevanta offentliga länkar och utdrag. Behåll arbetsgivarens namn exakt som det står i appen.
4. Klistra in enbart JSON-svaret i **Kontaktförslag i JSON** hos samma arbetsgivare. Välj **Granska förslag**.
5. Öppna källorna och kontrollera att uppgifterna stämmer. Markera personerna du vill lägga till och välj **Spara i appen**.

Du kan granska upp till 20 personer åt gången. Om AI:n inte hittar någon med en källa kan du prova en annan källa eller avbryta.

<details>
<summary>Visa var du hittar kontaktprompten</summary>

![Kontaktimport för en fiktiv arbetsgivare med utfälld prompt, kopieringsknapp och svarsfält](assets/guide-kontakter.jpg)

</details>

## Kör LIA-kompassen i din AI-tjänst

En AI-tjänst som kan köra privata webbappar och lagra uppgifter åt dig kan sköta driften. För att assistenten också ska kunna lägga in uppgifter direkt från chatten behöver den stöd för att skriva i just din kopia.

1. Öppna [instruktionen för en privat kopia](ai-hosting.txt) och klistra in hela texten i din AI-chatt. [ChatGPT Sites](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites) är ett exempel. Du kan använda en annan tjänst med liknande funktioner.
2. Be assistenten kontrollera om tjänsten kan begränsa åtkomsten till dig, synka uppgifter mellan enheter och låta chatten uppdatera enskilda poster. Fråga var uppgifterna lagras, vem som kan se dem och vad det kostar.
3. Prova med ett fiktivt företag. Lägg till det på datorn, ändra nästa steg på mobilen och kontrollera ändringen på datorn. Öppna länken utloggad och kontrollera att uppgifterna är skyddade.
4. Välj vilka uppgifter assistenten får använda. Granska förslagen innan de sparas. Om chatten saknar åtkomst till appen kan du [importera förslagen själv](#fyll-i-flera-uppgifter-samtidigt).

**När du börjar med egna uppgifter**

En privat kopia har en egen arbetsyta. Uppgifter från studentmallen följer inte med automatiskt. Förvara säkerhetskopior utanför chatten och håll din privata länk för dig själv.

## Lagring och säkerhetskopiering

Studentmallen sparar uppgifter i webbläsarens lokala lagring. Andra besökare får en egen arbetsyta i sin webbläsare. Appen har ingen egen inloggning. Undvik inkognitoläge om du vill behålla det du skriver. Rensad webbplatsdata kan ta bort din arbetsyta.

| Vad vill du göra? | Välj i appen |
| --- | --- |
| Lägga till uppgifter från en AI | **Kom igång & AI-stöd → Importera förslag** |
| Lägga till personer hos en arbetsgivare | **Importera kontaktförslag** på arbetsgivarens sida |
| Spara en kopia av hela arbetsytan | **Säkerhetskopiering → Exportera data** |
| Återställa eller flytta hela arbetsytan | **Säkerhetskopiering → Importera data** i studentmallen |

**Om en annan flik hann spara först** får du en varning. Kopiera din osparade text, ladda om sidan och för in den i den aktuella arbetsytan.

**När du uppdaterar en egen kopia** bör du först exportera en säkerhetskopia och stänga alla gamla flikar. Öppna den nya versionen på samma adress i samma webbläsarprofil. Vid nästa sparning lägger appen profil och poster tillsammans i webbläsarens databas (IndexedDB). Äldre uppgifter ligger kvar i webbläsaren.

**Om appen hittar olika versioner** pausas sparandet. En gammal flik kan ha visat ”sparat” fast ändringen bara finns i den äldre kopian.

1. Kopiera eventuella utkast, stäng gamla flikar och ladda om den nya versionen.
2. Välj **Exportera visade uppgifter** och exportera även alternativen du vill jämföra. Förvara filerna privat.
3. Välj **Behåll visade uppgifter** eller läs vad som ersätts innan du väljer ett äldre alternativ. Om du bara behöver en uppgift kan du behålla det som visas och skriva in den uppgiften från den äldre kopian.

**Om en del av den äldre kopian är skadad** visar appen vad som saknas. Om en post är skadad kan du fortfarande exportera de andra posterna i samma lista. Appen behåller också de profilfält som går att läsa. Kontrollera filen innan du väljer **Fortsätt med läsbara uppgifter**. Du kan också återställa en tidigare säkerhetskopia.

**Om appen visar skrivskyddat läge** kan den bara läsa en äldre kopia. Välj **Exportera visade uppgifter** om knappen finns. Den senaste versionen kan innehålla fler ändringar. Tillåt webbplatsdata och ladda om sidan innan du jämför kopiorna. Rensa inte webbplatsdata för att felsöka.

**När du redigerar Min profil** ligger utkastet kvar om du går till exempelvis Översikt och sedan återvänder. Klicka på **Spara profil** och vänta på bekräftelsen. Om du hinner ändra något medan appen sparar behöver du spara de nya ändringarna också. Utkast försvinner om du laddar om sidan, stänger fliken eller återställer en säkerhetskopia.

**När du vill ta en säkerhetskopia direkt efter en ändring** väntar du tills appen bekräftar att ändringen är sparad. En export under pågående sparning innehåller den senast sparade versionen i fliken. Utkast ingår inte.

**Importera data ersätter profilen och alla poster när du bekräftar.** Exportera först det du vill behålla på målenheten. För över filen privat, öppna den i studentmallen och granska sammanfattningen innan du bekräftar. Det här är en engångsflytt. Senare ändringar synkas inte automatiskt.

Säkerhetskopian innehåller profil, poster och länkar. Dokumenten bakom länkarna ligger kvar hos sin leverantör. Kontrollera deras delningsinställningar. Förvara säkerhetskopior och privata dokument utanför appmappen och GitHub.

## Kör lokalt

<details>
<summary>Visa instruktioner för Windows, macOS och Linux</summary>

[Ladda ned ZIP-filen](https://github.com/Jontelicious/lia-kompassen/archive/refs/heads/main.zip) eller välj **Code → Download ZIP** på GitHub. Packa upp den. Öppna mappen där du ser filen `start.py`. Om du använder Git kan du i stället köra följande.

```sh
git clone https://github.com/Jontelicious/lia-kompassen.git
cd lia-kompassen
```

Kör versionskontrollen först. Om Python saknas, installera [Python 3](https://www.python.org/downloads/) eller använd din Linux-distributions pakethanterare. Öppna sedan terminalen igen.

| System | Öppna terminalen i mappen | Kontrollera | Starta |
| --- | --- | --- | --- |
| Windows | Skriv `powershell` i Utforskarens adressfält och tryck Enter | `py -3 --version` | `py -3 start.py` |
| macOS | Öppna Terminal, skriv `cd ` med ett mellanslag, dra in mappen och tryck Retur | `python3 --version` | `python3 start.py` |
| Linux | Högerklicka i mappen och välj att öppna en terminal, eller använd `cd` | `python3 --version` | `python3 start.py` |

Öppna [studentmallen på din dator](http://127.0.0.1:8765/) eller [den lokala demon](http://127.0.0.1:8765/demo/). Servern lyssnar bara på din dator. Låt terminalen vara öppen medan du använder appen. Stoppa med **Ctrl+C**.

**Nästa gång** kör du startkommandot i samma mapp och öppnar samma adress i samma webbläsarprofil. Uppgifterna ligger i webbläsaren även när du kör lokalt. Två lokala kopior på samma adress, port och sökväg i samma profil delar lagring.

**Uppdatera** genom att först exportera en säkerhetskopia och stoppa servern. Packa upp den nya versionen i en ny mapp och starta därifrån. Behåll den gamla mappen tills du har kontrollerat att uppgifterna syns. Har du ändrat koden själv behöver du jämföra och föra över dina ändringar separat.

**Vill du ha hjälp?** Kopiera detta till valfri AI-assistent.

> Hjälp mig starta LIA-kompassen från https://github.com/Jontelicious/lia-kompassen lokalt. Fråga vilket operativsystem jag använder och om jag redan har hämtat mappen. Visa ett steg i taget. Använd projektets start.py och hjälp mig prova med fiktiva uppgifter. Fråga mig före installationer, kodändringar eller publicering.

</details>

## Egen webbversion

<details>
<summary>Visa stegen för en egen kopia på GitHub Pages</summary>

1. Välj **Use this template → Create a new repository** i [mallen](https://github.com/Jontelicious/lia-kompassen) eller [skapa en kopia direkt](https://github.com/Jontelicious/lia-kompassen/generate). För GitHub Free kan du välja ett publikt repo för Pages och lägga endast tom appkod där.
2. I det nya repot, öppna **Settings → Pages**. Välj **Deploy from a branch**, grenen **main** och mappen **/(root)**. Klicka **Save**.
3. När sidan är publicerad, öppna **Visit site**. En ny adress har egen webbläsarlagring. Flytta eventuella poster med säkerhetskopiering.

GitHub Pages är avsett att göra webbplatsen tillgänglig för besökare. Lagra CV, JSON-backuper och nycklar privat. En egen repo-kopia hämtar inte automatiskt framtida kodändringar från mallen. [GitHubs Pages-guide](https://docs.github.com/en/pages/quickstart)

Den som föredrar Lovable kan använda ett [separat remixprojekt](https://lovable.dev/projects/15b75fd8-8524-452a-8939-c7c54e4327df/remix) och kontrollera dess åtkomst separat.

</details>

## Google Kalender

Öppna **Kom igång & AI-stöd → Öppna kalenderguiden**. Du får se ett utkast med rubrik och datum som du själv sparar i Google Kalender. Senare ändringar gör du där. [Direktsparande](google-kalender-ai.txt) kräver ett separat tillägg i en egen privat installation.

## Bevaka LIA-annonser

Kopiera [instruktionen för annonsbevakning](lia-bevakning-ai.txt) till en AI-assistent och fyll i dina sökvillkor. Återkommande sökningar kräver att tjänsten kan schemalägga dem. Annars kan du göra om sökningen manuellt. Kontrollera alltid originalannonsen och LIA-perioden. Lägg in fynden själv eller använd förslagsprompten. Studentmallen hämtar inga annonser i bakgrunden.

## Valfritt · synk mellan dina egna enheter

För en engångsflytt räcker det att exportera och importera en säkerhetskopia. För löpande synk behöver båda enheterna nå samma skyddade lagring. Du kan [låta en AI-tjänst sköta driften](#kör-lia-kompassen-i-din-ai-tjänst) eller sätta upp en egen lösning enligt stegen nedan. Den publika studentmallen sparar lokalt även om du använder samma AI-konto på båda enheterna.

<details>
<summary>Visa avancerad konfiguration för en egen installation</summary>

1. Skapa ett eget privat repo med den tomma koden och lägg till det i din valfria kodassistent. Välj en värd och en egen databas. Ett exempel är en Worker och en D1-databas hos Cloudflare.
2. Ge assistenten [prompten för privat synk](privat-synk-ai.txt). Den beskriver hur du kan begränsa åtkomsten till dig själv, behålla utkast och undvika att äldre ändringar skriver över nyare.
3. Låt värdens etablerade åtkomstskydd kräva ditt konto för hela din app och alla API-adresser. Kontrollera åtkomst från ett inkognitofönster och från en annan identitet. Följ värdens aktuella instruktioner för serverns verifiering av identitet och sessionsuppgifter. Ha nycklar och databasåtkomst på servern.
4. Testa först med fiktiva poster på två enheter. Ändra samma post samtidigt och kontrollera att servern avvisar en föråldrad skrivning samt att båda versionerna går att återställa. Testa också att exportera och importera före flytt av riktiga uppgifter.

Värdens dokumentation för exemplet [D1 och Workers](https://developers.cloudflare.com/d1/get-started/) · [Ägaråtkomst med Cloudflare Access](https://developers.cloudflare.com/workers/configuration/cloudflare-access/)

</details>

## Vanliga frågor och felsökning

| Fråga | Svar |
| --- | --- |
| Kostar appen något? | Grundversionen är gratis. Valfria AI-tjänster och egen drift kan kosta pengar. |
| Behöver jag GitHub, AI eller programmeringskunskaper? | Nej. Du kan använda studentmallen direkt i webbläsaren. |
| Kan jag använda mobilen? | Ja. Studentmallen börjar med en egen arbetsyta på varje enhet. Du kan [flytta uppgifterna eller ordna synk](#valfritt--synk-mellan-dina-egna-enheter). |
| Var är mina uppgifter? | Kontrollera först att du använder samma enhet, webbläsarprofil och adress, inklusive port och sökväg. Kontrollera också om du öppnat demon. Undvik att rensa webbplatsdata. |
| Varför kan jag inte spara en arbetsgivare? | Fyll i både rubrik och beskrivning. Om det ändå inte går att spara, kopiera texten till en privat anteckning innan du stänger sidan. Säkerhetskopian innehåller bara det som redan har sparats. |
| Varför fungerar inte AI-svaret? | Kontrollera att du använt rätt prompt och rätt import. Be om enbart JSON utan extra text. Förslag och kontaktpersoner har olika format. |
| Varför saknas ett förslag? | Redan ifyllda profilfält och möjliga dubbletter hoppas över. Kontrollera även sökfilter. Du kan redigera en befintlig post direkt. |
| Vad gör jag om port 8765 är upptagen? | Kontrollera om LIA-kompassen redan körs i en annan terminal. Stoppa bara en server du känner igen. |
| Skickas något när jag flyttar ett kort? | Nej. Kontaktläge och ansökningsstatus är dina egna noteringar. |
| Får min egen kopia uppdateringar? | Du kan anpassa appen själv. Uppdateringar av originalet behöver föras över manuellt. |

## För utvecklare

Mallen använder HTML, CSS och JavaScript utan byggsteg. `index.html` är ingången. `storage.js` hanterar lagring och säkerhetskopior. `app.js` samlar vyer och formulär. `work.js`, `watch.js`, `calendar-view.js`, `contact-import.js` och `forslag.js` hanterar respektive arbetsflöde.

Kör `python3 tests/test_suggestions.py -v` från projektmappen med Python, Playwright för Python och Chromium installerade. Testerna använder en tillfällig lokal server och fiktiva uppgifter. Dessa testverktyg behövs bara vid utveckling.

Rapportera gärna fel med webbläsare, steg och förväntat resultat. Använd fiktiva testposter och anonymiserade skärmbilder.

**English summary** — A Swedish browser-based planner for vocational internships (LIA). No account or build step is required. Students can review suggested additions from an optional AI assistant before saving them locally. For sync across devices, use a private copy with shared storage through a supported AI service or your own hosting provider.

[MIT-licens](LICENSE).
