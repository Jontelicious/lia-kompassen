function demoDate(day, offset) {
 const date = new Date(day + 'T00:00:00Z');
 date.setUTCDate(date.getUTCDate() + offset);
 return date.toISOString().slice(0, 10);
}

function buildDemoBackup(day = localDay()) {
 const date = offset => demoDate(day, offset);
 const example = path => 'https://lia.example.invalid/' + path;
 const backup = {
  schema: 1,
  profile: {
   'Namn eller alias': 'Robin Granvik',
   'Utbildning och klass': 'IT-säkerhetstestare · Exempelklass LIA-01',
   'LIA-perioder': date(70) + ' till ' + date(125),
   'Ort och pendling': 'Uppsala och Stockholm',
   'Distansönskemål': 'På plats eller hybrid med regelbunden handledning',
   'Intresseområden': 'Applikationssäkerhet, nätverksanalys och säker utveckling',
   'Kända skolkrav': 'Handledare, en plan för lärandemål och avstämningar under perioden',
   'Ansökningsplan': 'Välj tre relevanta team, anpassa underlaget och följ upp inom en vecka'
  },
  data: {
   orgs: [
    {
     id: 'demo-skymningskrets', title: 'Skymningskrets Säkerhetsstudio', city: 'Stockholm',
     status: 'Prioriterad', stage: 'Inväntar svar', followUp: date(-2),
     next: 'Följ upp frågan om handledning',
     detail: 'Det fiktiva teamet arbetar med säkerhetsgranskning av interna webbapplikationer.',
     work: 'På plats', tech: 'Applikationssäkerhet och teknisk rapportering',
     mentor: 'Förslag om veckovis avstämning med en testare',
     commute: 'Tåg till Stockholm och tunnelbana', source: example('arbetsgivare/skymningskrets'),
     primaryContact: 'demo-mira', followUpPerson: 'demo-mira',
     contacts: JSON.stringify([
      {id: 'demo-mira', name: 'Mira Kiselvik', role: 'Testledare', email: 'mira@example.invalid',
       phone: '', linkedin: '', source: 'Fiktiv kontaktlista', verified: date(-8)},
      {id: 'demo-lo', name: 'Lo Frostmyr', role: 'Utbildningssamordnare', email: '',
       phone: '', linkedin: '', source: 'Fiktiv kontaktlista', verified: date(-10), archived: true}
     ]),
     journal: JSON.stringify([
      {date: date(-5), type: 'Mejl', contactId: 'demo-mira',
       note: 'Efterfrågade ett kort samtal om praktikens innehåll.',
       outcome: 'Inväntar svar om nästa mötestid.'},
      {date: date(-8), type: 'Anteckning', note: 'Läste teamets fiktiva beskrivning inför första kontakten.'}
     ])
    },
    {
     id: 'demo-tuvemoln', title: 'Tuvemoln Driftateljé', city: 'Uppsala',
     status: 'Prioriterad', stage: 'Dialog pågår', followUp: date(0),
     next: 'Stäm av lärandemålen inför mötet',
     detail: 'Fiktiv driftgrupp med övningsmiljö för loggning och övervakning.',
     work: 'Enstaka distansdagar', tech: 'Incidenttriage och logggranskning',
     mentor: 'Handledare för ett avgränsat övningsprojekt',
     source: example('arbetsgivare/tuvemoln'),
     primaryContact: 'demo-ellis', followUpPerson: 'demo-ellis',
     contacts: JSON.stringify([
      {id: 'demo-ellis', name: 'Ellis Rönnhed', role: 'Driftsamordnare', email: 'ellis@example.invalid',
       phone: '', linkedin: '', source: 'Fiktiv mötesanteckning', verified: date(-4)}
     ]),
     journal: JSON.stringify([
      {date: date(-4), type: 'Samtal', contactId: 'demo-ellis',
       note: 'Gick igenom upplägget för logggranskning och dokumentation.',
       outcome: 'Nästa samtal fokuserar på lärandemålen.'}
     ])
    },
    {
     id: 'demo-grankrets', title: 'Grankrets Nätverkslabb', city: 'Västerås',
     status: 'Undersöka', stage: 'Kontakt planerad', followUp: date(1),
     next: 'Förbered två frågor om nätverkslabbet',
     detail: 'Fiktiv konsultgrupp som tar fram övningar för segmenterade nät.',
     work: 'På plats', tech: 'Nätverkssegmentering och verifiering av brandväggsregler',
     commute: 'Kontrollera restid med tåg', source: example('arbetsgivare/grankrets')
    },
    {
     id: 'demo-vinterprisma', title: 'Vinterprisma Testverkstad', city: 'Stockholm',
     status: 'Prioriterad', stage: 'Kontakt planerad', followUp: date(5),
     next: 'Anpassa CV till testautomatisering',
     detail: 'Fiktivt utvecklingsteam som vill testa sin dokumentationskedja i ett övningsprojekt.',
     work: 'Distans uttryckligen angiven', tech: 'Testautomatisering och utvecklingsflöden',
     source: example('arbetsgivare/vinterprisma')
    },
    {
     id: 'demo-kiselglanta', title: 'Kiselglänta Kodstudio', city: 'Uppsala',
     status: 'Prioriterad', stage: 'Ej kontaktad', followUp: '',
     next: 'Ta fram ett kort första meddelande',
     detail: 'Fiktiv arbetsgivare med fokus på tillgängliga gränssnitt och testbar JavaScript-kod.',
     work: 'På plats', tech: 'Frontendtestning och säker felhantering', source: example('arbetsgivare/kiselglanta')
    },
    {
     id: 'demo-frostsigill', title: 'Frostsigill Teknikbyrå', city: 'Gävle',
     status: 'Undersöka', stage: '', followUp: '',
     next: 'Undersök möjligheten till hybridarbete',
     detail: 'Fiktivt mindre teknikteam med dokumentationsarbete och testmiljöer.',
     work: 'Ej verifierat', source: example('arbetsgivare/frostsigill')
    },
    {
     id: 'demo-kopparvind', title: 'Kopparvind Systemlabb', city: 'Stockholm',
     status: 'Inte aktuell', stage: 'Avslutad', followUp: '',
     next: 'Behåll anteckningen som referens',
     detail: 'Fiktivt avslutat spår eftersom praktikperioderna inte överlappade.',
     journal: JSON.stringify([
      {date: date(-12), type: 'Mejl', note: 'Jämförde tillgängliga perioder.',
       outcome: 'Perioderna överlappar inte i det här exemplet.'}
     ])
    }
   ],
   applications: [
    {title: 'Grankrets · Nätverkssäkerhet', status: 'Planerad',
     detail: 'Utkast till underlag för nätverksinriktad praktik.',
     cv: example('cv/robin-natverk.pdf'), careers: example('karriar/grankrets'),
     next: 'Välj ett exempel på brandväggsvalidering'},
    {title: 'Vinterprisma · Testautomatisering', status: 'Utkast',
     detail: 'Intresseanmälan om LIA inom testautomatisering\n\nHej! Jag studerar till IT-säkerhetstestare och vill lära mig mer om hur ni skriver, kör och följer upp era tester.\n\nI ett eget övningsprojekt dokumenterade jag ett testflöde och gjorde det reproducerbart med fiktiva data. Jag berättar gärna mer vid ett kort samtal.\n\nVänliga hälsningar\nRobin Granvik',
     cv: example('cv/robin-automation.pdf'), careers: example('karriar/vinterprisma'),
     next: 'Läs igenom stycket om projektet före granskning'},
    {title: 'Kiselglänta · Kvalitet i frontend', status: 'Kräver godkännande',
     detail: 'Förbered en kort motivering och be en kurskamrat läsa den.',
     next: 'Granska länkarna och förtydliga lärandemålen'},
    {title: 'Skymningskrets · Applikationssäkerhet', status: 'Skickad enligt egen notering',
     detail: 'Fiktiv uppföljning av ett ansökningsutkast som redan granskats.',
     cv: example('cv/robin-appsec.pdf'), careers: example('karriar/skymningskrets'),
     next: 'Följ upp frågan om handledning'},
    {title: 'Tuvemoln · Säker drift', status: 'Svar mottaget',
     detail: 'Fiktivt svar med förslag om ett kort informationssamtal.',
     next: 'Förbered exempel på logggranskning och triage'}
   ],
   watches: [
    {title: 'LIA inom logggranskning', employer: 'Tuvemoln Driftateljé', city: 'Uppsala',
     status: 'Bevakas', deadline: date(0), source: example('annons/tuvemoln'),
     detail: 'Fiktiv sista ansökningsdag och exempel på hybridupplägg.', next: 'Jämför uppgifterna med skolans lärandemål'},
    {title: 'LIA inom nätverksvalidering', employer: 'Grankrets Nätverkslabb', city: 'Västerås',
     status: 'För granskning', deadline: date(3), source: example('annons/grankrets'),
     detail: 'Fiktiv annons med fokus på dokumenterade tester.', next: 'Kontrollera möjligheten till handledning'},
    {title: 'LIA inom testautomatisering', employer: 'Vinterprisma Testverkstad', city: 'Stockholm',
     status: 'Bevakas', deadline: date(9), source: example('annons/vinterprisma'),
     detail: 'Fiktiv annons med ett avgränsat automatiseringsprojekt.', next: 'Anpassa ansökningsutkastet'},
    {title: 'Tidigare praktikplats', employer: 'Kopparvind Systemlabb', city: 'Stockholm',
     status: 'Stängd', deadline: date(-11), source: example('annons/kopparvind'),
     detail: 'Fiktivt stängt exempel för historik.'}
   ],
   facts: [
    {title: 'Lärandemål för praktikperioden', category: 'LIA & utbildning', status: 'Verifierat',
     detail: 'Öva teknisk granskning, dokumentation och att förklara ett resultat för ett utvecklingsteam.',
     source: 'Fiktiv kursplan', sourceDate: date(-10), next: 'Stäm av vilka mål som ryms i praktikperioden'},
    {title: 'Grunder i säker utveckling', category: 'Kurser & intyg', status: 'Pågående',
     detail: 'Sammanfattning av en fiktiv kursmodul om validering och loggning.', next: 'Skriv en kort reflektion'},
    {title: 'Isolerat nätverkslabb', category: 'Homelab & infrastruktur', status: 'Dokumenterat med begränsningar',
     detail: 'Fiktivt övningsnät med två segment. Testunderlaget visar endast de noder som ingick i labbet.',
     source: 'Syntetisk nätverksanteckning', next: 'Förklara nätets avgränsning i intervjun'},
    {title: 'Verktyg för att strukturera testresultat', category: 'Tekniska projekt', status: 'Verifierat',
     detail: 'Fiktivt projekt som läser en testfil och grupperar observationer för senare granskning.',
     source: example('projekt/testresultat'), sourceDate: date(-6), next: 'Välj ett syntetiskt exempel till portfolion'},
    {title: 'Vana vid att lämna över arbetsuppgifter', category: 'Yrkeserfarenhet', status: 'Behöver kompletteras',
     detail: 'Förbered ett fiktivt exempel på hur ett arbetslag fick en begriplig överlämning.',
     next: 'Beskriv vad som underlättade för nästa person'}
   ],
   materials: [
    {title: 'CV · Nätverkssäkerhet', status: 'Verifierat',
     detail: 'Fiktiv CV-version med nätverkslabb, testanteckningar och dokumentation.',
     pdf: example('cv/robin-natverk.pdf'), docx: example('cv/robin-natverk.docx'),
     source: 'Syntetiskt CV-underlag', sourceDate: date(-3), next: 'Gör en kort genomgång av projektexemplen'},
    {title: 'CV · Testautomatisering', status: 'Pågående',
     detail: 'Fiktiv CV-version som lyfter repeterbara tester och felsökning.',
     pdf: example('cv/robin-automation.pdf'), next: 'Justera beskrivningen av testflödet'},
    {title: 'Kort profilsammanfattning', status: 'Kräver godkännande',
     detail: 'Två meningar om utbildningen och vad praktikanten vill lära sig.',
     next: 'Läs tillsammans med resten av ansökan'}
   ],
   phrases: [
    {title: 'Fråga om handledning', status: 'Godkänd',
     detail: 'Hur brukar ni lägga upp handledning och avstämningar under en LIA-period?',
     source: 'Fiktiv, granskad formulering'},
    {title: 'Följ upp en intresseanmälan', status: 'Utkast',
     detail: 'Hej! Jag vill gärna följa upp min tidigare fråga om praktik och höra om det finns tid för ett kort samtal.',
     source: 'Fiktivt uppföljningsutkast'},
    {title: 'Beskriv ett eget övningsprojekt', status: 'Kräver godkännande',
     detail: 'Jag valde ett avgränsat testfall, dokumenterade resultatet och gjorde stegen möjliga att upprepa.',
     source: 'Fiktiv projektanteckning'}
   ],
   practice: [
    {title: 'Förklara en teknisk observation', status: 'Övar',
     detail: 'Välj ett fynd från ett fiktivt labb. Förklara vad du såg, hur du kontrollerade det och vilken osäkerhet som finns kvar.',
     next: 'Öva svaret högt på 90 sekunder'},
    {title: 'Berätta om en motgång i ett projekt', status: 'Att öva',
     detail: 'Beskriv problemet, ditt första försök och vad du ändrade när resultatet uteblev.',
     next: 'Välj ett konkret exempel från ett övningsprojekt'},
    {title: 'Ställ frågor om praktikens upplägg', status: 'Övat',
     detail: 'Fråga om handledning, introduktion och hur en praktikant får återkoppling.',
     next: 'Anpassa ordningen inför nästa fiktiva samtal'}
   ]
  }
 };
 return backup;
}
