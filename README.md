# LIA-kompassen · Studentmall

[![Illustrerad retroarbetsplats med kompass, kalender och anteckningsbok i lavendeltoner](assets/social-preview.jpg)](https://jontelicious.github.io/lia-kompassen/)

**Planera. Organisera. Följ upp.**

**[Prova interaktiv demo](https://jontelicious.github.io/lia-kompassen/demo/)** · **[Öppna tom studentmall](https://jontelicious.github.io/lia-kompassen/)** · **[Skapa ett eget repo från mallen](https://github.com/Jontelicious/lia-kompassen/generate)** · [Kom igång](#kom-igång)

En svensk arbetsyta för att planera LIA. Följ upp arbetsgivare i kalendern, håll ordning på kontakter och ansökningar i Kanban, samla CV och projekt och förbered intervjuer.

Mallen startar tom. Du kan använda den utan konto, AI-tjänst, API-nyckel eller byggsteg. Uppgifterna sparas i den webbläsare där du använder appen.

**English summary:** A local-first Swedish web application template for vocational internship (LIA) planning, employer contacts, application tracking and follow-ups. No account or build step is required for the public template. Optional private synchronization requires a separate setup.

Omslagsbilden illustrerar en arbetsplats för LIA-planering.

Demot börjar med en ifylld fiktiv arbetsyta. Du kan öppna ansökningar, flytta kort i Kanban och prova uppföljningar i kalendern. Ändringar stannar i demots egen lagring i webbläsaren. Välj **Återställ demo** för att ersätta dem med nya exempel. Byt till den tomma studentmallen när du vill börja med egna uppgifter eller importera en säkerhetskopia. När du kör appen lokalt finns demot på [http://127.0.0.1:8765/demo/](http://127.0.0.1:8765/demo/).

- [Läs snabbguiden](kom-igang-guide.txt)
- [Läs om Google Kalender](#google-kalender)
- [Kör lokalt](#kör-lokalt)
- [Hämta instruktionen till valfri AI](kom-igang-ai.txt)
- [Hämta instruktionen för egen privat synk](privat-synk-ai.txt)

## Kom igång

1. Öppna webbversionen och välj **Min profil**. Fyll i dina perioder, ort och intressen. Använd fiktiva uppgifter när du provar den delade demon.
2. Välj **Arbetsgivare → + Arbetsgivare** för att lägga in en organisation och ett uppföljningsdatum. **Översikt** och **Kalender** visar datumet. Du kan även öppna ett kalenderutkast som du själv sparar i Google Kalender.
3. Lägg till ett ansökningsutkast under **Ansökningar**. Fälten **Länk till CV** och **Länk till karriärsida** ger två separata länkar på ansökningskortet. Välj **Öppna ansökan** för att läsa hela utkastet. Dokumentet ligger kvar där du redan sparar det. Kontrollera vem som kan öppna det.
4. Lägg in annonser under **Bevakade LIA-platser**. En angiven sista ansökningsdag visas i kalendern. Du kan ta hjälp av [bevakningsprompten](lia-bevakning-ai.txt) och föra in granskade fynd själv.
5. Exportera dina uppgifter via **Säkerhetskopiering → Exportera data**. Tänk på att JSON-filen innehåller dina poster och behöver förvaras privat.

Ansöknings- och kontaktstatus är egna noteringar. Ett utkast i appen innebär ingen kontakt med arbetsgivaren.

## Google Kalender

Öppna **Kom igång & AI-stöd → Öppna kalenderguiden** i appen. Guiden visar hur du öppnar och sparar ett utkast i Google Kalender och hur du kan sätta upp direktsparande i en egen privat installation. Ta hjälp av [instruktionen för valfri kodassistent](google-kalender-ai.txt) om du vill bygga tillägget i din egen kopia.

## Kör lokalt

Öppna **Code → Download ZIP** på GitHub och packa upp filerna. Du som använder Git kan klona i stället.

```sh
git clone https://github.com/Jontelicious/lia-kompassen.git
cd lia-kompassen
```

1. Installera [Python 3](https://www.python.org/downloads/) om det saknas.
2. Öppna terminalen i appens mapp och kör **`python3 start.py`** på Linux eller macOS. Kör **`py -3 start.py`** i Windows PowerShell.
3. Öppna [http://127.0.0.1:8765/](http://127.0.0.1:8765/) och håll terminalen öppen medan du använder appen. Stoppa servern med **Ctrl+C**.

Servern lyssnar på din egen dator. Använd samma webbläsarprofil, adress och port nästa gång. För att flytta till en annan enhet, exportera först och importera i den nya kopian. Import ersätter arbetsytan efter att du granskat och bekräftat innehållet.

### Om du vill ha hjälp av en AI

Öppna din valfria AI eller kodassistent och använd instruktionen nedan. En AI utan terminalåtkomst kan visa vad du ska göra.

> Hjälp mig starta min kopia av LIA-kompassen lokalt. Fråga vilket operativsystem jag använder och om jag redan har laddat ned eller klonat mappen. Visa ett steg i taget. Använd det befintliga startskriptet och öppna appen på 127.0.0.1:8765. Hjälp mig prova med en fiktiv arbetsgivare och göra en JSON-backup. Be mig om lov före installation, ändring i koden eller publicering. Jag delar bara den tomma appkoden och fiktiva testdata.

## Egen webbversion

1. Välj **Use this template → Create a new repository** i [mallen](https://github.com/Jontelicious/lia-kompassen). För GitHub Free kan du välja ett publikt repo för Pages och lägga endast tom appkod där.
2. I det nya repot, öppna **Settings → Pages**. Välj **Deploy from a branch**, grenen **main** och mappen **/(root)**. Klicka **Save**.
3. När sidan är publicerad, öppna **Visit site**. En ny adress har egen webbläsarlagring. Flytta eventuella poster med säkerhetskopiering.

GitHub Pages är avsett att göra webbplatsen tillgänglig för besökare. Lagra CV, JSON-backuper och nycklar privat. En egen repo-kopia hämtar inte automatiskt framtida kodändringar från mallen. [GitHubs Pages-guide](https://docs.github.com/en/pages/quickstart)

Den som föredrar Lovable kan använda ett [separat remixprojekt](https://lovable.dev/projects/15b75fd8-8524-452a-8939-c7c54e4327df/remix) och kontrollera dess åtkomst separat.

## Valfritt · synk mellan dina egna enheter

Det enklaste sättet att flytta data är JSON-export och import. Automatisk privat synk kräver en egen server och databas. Den publika studentmallen har lokal lagring som standard.

1. Skapa ett eget privat repo med den tomma koden och lägg till det i din valfria kodassistent. Välj en värd och en egen databas. Ett exempel är en Worker och en D1-databas hos Cloudflare.
2. Ge assistenten [prompten för privat synk](privat-synk-ai.txt). Den beskriver samma princip som en ägarprivat arbetsyta med versionskontrollerade skrivningar, återställbara lokala utkast och bevarad versionshistorik.
3. Låt värdens etablerade åtkomstskydd kräva ditt konto för hela din app och alla API-adresser. Kontrollera åtkomst från ett inkognitofönster och från en annan identitet. Följ värdens aktuella instruktioner för serverns verifiering av identitet och sessionsuppgifter. Ha nycklar och databasåtkomst på servern.
4. Testa först med fiktiva poster på två enheter. Ändra samma post samtidigt och kontrollera att servern avvisar en föråldrad skrivning samt att båda versionerna går att återställa. Testa också att exportera och importera före flytt av riktiga uppgifter.

Värdens dokumentation för exemplet [D1 och Workers](https://developers.cloudflare.com/d1/get-started/) · [Ägaråtkomst med Cloudflare Access](https://developers.cloudflare.com/workers/configuration/cloudflare-access/)

## Lagring, säkerhetskopiering och vidareutveckling

- Håll backupen privat. Den innehåller profil, poster och deras länkar. Dokumenten bakom länkarna ligger kvar hos sin leverantör. Temavalet sparas i webbläsaren.
- Rensad webbläsardata eller byte av profil, adress, port eller enhet kan ge en tom arbetsyta. Exportera före en flytt. Import ersätter innehållet efter en sammanfattning och en bekräftelse.
- Mallen använder statiska HTML-, CSS- och JavaScript-filer. `index.html` är ingången, `storage.js` hanterar lokal lagring och backup, `app.js` samlar vyer och formulär. `work.js`, `watch.js`, `calendar-view.js` och `contact-import.js` hanterar sina respektive arbetsflöden.
- Rapportera fel med webbläsare, steg och förväntat resultat. Använd en fiktiv testpost och anonymiserade skärmbilder.

[MIT-licens](LICENSE).
