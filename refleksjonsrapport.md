# Refleksjonsrapport – Programmering med KI

## 1. Gruppeinformasjon

**Gruppe:** G08 – Skarmory

**Gruppemedlemmer:** Daniel Holøien og Jakob Saleh Bele

**Dato:** 14.12.2026

## 2. Utviklingsprosessen

### 2.1 Oversikt over prosjektet

Vi var først litt innom «AI CV & Job Application Assistant», et av prosjektforslagene fra læreren. Vi fant ganske fort ut at vi hadde mer lyst til å lage noe vi hadde funnet på selv. Jakob foreslo et etterforskningsspill der spilleren kunne avhøre ulike personer. Vi så for oss at spilleren skulle skrive sine egne spørsmål, og at KI skulle svare underveis i rollen som den som ble avhørt. Det hørtes ut som noe KI kunne være god på.

Etter tilbakemeldingen fra læreren kom vi fram til at fritekst og svar generert underveis ble for ambisiøst. Hvordan skulle vi teste et avhør hvis det samme spørsmålet kunne gi et annet svar neste gang? Vi måtte også kunne stole på at hver person holdt seg til det de visste på det tidspunktet i saken. Ett svar som røpet for mye, kunne ødelegge det spilleren selv skulle finne ut. I Readback endte vi derfor med forhåndsskrevne spørsmål og svar. Spilleren velger hvem som skal avhøres, og hvilke dokumenter de vil legge fram. Målet er å kunne bruke det som kommer fram i avhørene og dokumentene, til å bevise hvem som står bak.

### 2.2 Arbeidsmetodikk

De fleste oppgavene vi selv jobbet med, handlet om å planlegge spillet. Vi satt i samtale på Discord, delte skjerm og formulerte promptene sammen. Ofte brukte vi den veiledede prosessen i BMAD. Da stilte KI-en oss spørsmål om valg vi måtte ta. Vi diskuterte hva vi ville, og ble enige om hva vi skulle svare før vi gikk videre. Det var slik vi tok beslutningene gjennom prosjektet. Selve implementeringen ba vi KI-en om å gjøre.

### 2.3 Teknologi og verktøy

Vi valgte Codex fordi vi begge allerede hadde abonnement og syntes vi fikk mye igjen for prisen. Under planleggingen fulgte vi ofte BMAD i Codex. Senere brukte vi Codex til å implementere spillet og følge opp endringene vi ønsket etter spilltestene.

Vi bygde brukergrensesnittet med React og skrev applikasjonen i TypeScript med Next.js. PostgreSQL lagrer blant annet kontoer og spillprogresjon. Med Docker Compose kan en ny spiller starte applikasjonen og databasen lokalt uten skynøkler. Den publiserte versjonen kjører på Vercel med en separat database i Supabase. Playwright lot oss prøve de samme handlingene i nettleseren på ulike skjermstørrelser. [Oppsett og kjøreinstruksjoner](https://github.com/IBE160-2026/G08-holoien-bele#lokal-utvikling-og-evaluering)

### 2.4 Utviklingsfaser

**Planlegging.** Vi gikk først gjennom prosjektbeskrivelsen (briefen), deretter kravdokumentet (PRD-en) og til slutt hvordan spillet skulle se ut og fungere for spilleren. Allerede mens vi jobbet med grensesnittet, fikk vi KI-en til å lage spilltester. Vi prøvde ut designet og sendte tilbake punkter vi ville endre. Da vi var ferdige med planleggingen, ba vi KI-en bruke dokumentene til å dele opp prosjektet i fire større deler (*epics*) med til sammen 14 utviklingsoppgaver (*stories*).

**Utvikling og utprøving.** Med oppgavene på plass brukte vi goal-kommandoen til å be KI-en bygge spillet. Da vi kunne spille det selv, fikk vi en ny runde med utprøving. Vi spilte, skrev ned det vi ville endre, og prøvde på nytt etter at KI-en hadde gjort endringene. Slik jobbet vi oss fram til et spill vi var fornøyde med, og som lignet det vi hadde sett for oss. Vi fikk også spillet prøvd i seks blinde og seks styrte agentøkter, og av tre personer utenfor gruppen. [Resultater fra spilltestene](https://github.com/IBE160-2026/G08-holoien-bele/blob/main/.docs/implementation-artifacts/agent-playtests-20.md)

## 3. Utfordringer og løsninger

### 3.1 Tekniske utfordringer

Vi merket problemet med lagringen først da vi spilte på Vercel. Vi kunne sitte midt i et avhør, bytte vitne og måtte vente nesten to sekunder før vi fikk gjøre noe mer. Vi ville at hver lagring skulle gå raskere. Samtidig hadde vi jo ikke brukt en tur bare ved å bytte vitne. Derfor ba vi også om at spillet først skulle lagre når vi gjorde noe som kostet en tur. Begge endringene gjorde spillet bedre å spille. Vi kunne bytte vitne med en gang, og etter handlingene som faktisk skulle lagres, ble pausen kortere. [Raskere lagring](https://github.com/IBE160-2026/G08-holoien-bele/pull/54) · [Endringen i når spillet lagrer](https://github.com/IBE160-2026/G08-holoien-bele/pull/57)

I avhøret med Nora oppdaget vi at vi kunne legge fram betalingsrapporten og deretter «Landing and intercom record» uten å få en tilståelse. Da måtte vi vise henne betalingsrapporten en gang til, selv om hun allerede hadde sett den. For oss var det opptaket som brøt alibiet hennes. Det viste at hun hadde kommet tilbake, uansett når vi hadde vist henne betalingsrapporten. Derfor ba vi Codex endre regelen slik at Nora tilsto når hun hadde sett begge dokumentene, uansett hvilket vi la fram først. [Endringen i Noras avhør](https://github.com/IBE160-2026/G08-holoien-bele/issues/58)

### 3.2 Samarbeidsutfordringer

Vi var enige om hva slags spill vi ville ende opp med, og det var ingen valg vi var sterkt uenige om. Vi kunne likevel ha ulike tanker om hvordan en del av spillet burde fungere. Begge var åpne for innspill. Når vi så flere muligheter, kunne vi bruke Codex til å drøfte hva som talte for og imot dem. Da hadde vi et felles utgangspunkt for å velge: Hvilken løsning passet best til spillet vi ville lage?

### 3.3 KI-spesifikke utfordringer

Vi hadde tatt de fleste beslutningene i planleggingsfasen. Slik læreren hadde anbefalt, stolte vi på at Codex kunne bruke planen til å implementere det vi hadde beskrevet. For oss fungerte det greit å prøve spillet først og presisere etterpå. Da vi selv satt og ventet midt i et avhør, var det lett å forklare både hvilken pause vi ville bli kvitt, og når det ga mening at spillet lagret.

## 4. Kritisk vurdering av KIs påvirkning

### 4.1 Fordeler med KI-assistanse

Da vi ba Codex lage designkonsepter for nettsiden, fikk vi se flere forslag. Codex spurte hvilket som passet best, eller om vi så for oss noe annet. Vi hadde allerede en idé om hvordan vi ville at spillet skulle se ut, men det var først da vi så forslagene ved siden av hverandre at vi klarte å sette bedre ord på den.

Vi satte også pris på spørsmålene underveis i planleggingen. Noen gjorde oss oppmerksomme på valg vi hadde oversett. Andre hjalp oss å holde oversikt over hva vi fortsatt skulle gjøre, og i hvilken rekkefølge. Vi tror andre verktøy, som Claude, kunne hjulpet oss på samme måte. Det har vi ikke prøvd selv.

### 4.2 Begrensninger og ulemper

Codex kom ofte med flere forslag vi syntes var gode. Da valgte vi gjerne det vi mente passet best til spillet. Noen ganger hadde vi selv en annen idé, og da tok vi den opp. Andre ganger var det noe i planen vi stusset på. Da ba vi Codex forklare forslaget nærmere eller endre planen før vi gikk videre.

### 4.3 Sammenligning med og uten KI

Uten KI tror vi at vi kunne kommet et godt stykke med Readback. Vi ville brukt mer tid på å finne informasjon på egen hånd, og enda mer på å lære oss programmeringen og teknologiene vi trengte for å bygge spillet. Vi er også usikre på om planen vår hadde blitt like gjennomarbeidet. BMAD guidet oss fra start til slutt og hjalp oss å se hvilke valg vi måtte ta underveis.

Det kan hende vi hadde rukket å lage det samme spillet innen fristen. Da tror vi begge måtte ha lagt ned mange flere arbeidstimer enn vi gjorde. For oss var KI derfor avgjørende både for hvordan vi planla prosjektet, og for hvor mye vi rakk å bygge på den tiden vi brukte.

### 4.4 Samlet vurdering

For oss var planleggingen den viktigste delen av prosjektet. Det var da vi bestemte hva vi faktisk ville at Codex skulle lage. Målet måtte være tydelig, og vi måtte beskrive de valgene som hadde betydning for spillet. Hvis vi lot et slikt valg stå åpent, overlot vi til Codex å tolke hva vi mente. Spørsmålene i BMAD hjalp oss å formulere et mål vi begge var enige om. Derfor ville vi brukt BMAD eller et lignende rammeverk fra starten av i et nytt utviklingsprosjekt.

## 5. Etiske implikasjoner

### 5.1 Ansvar og eierskap

Hvis en spiller hadde mistet framgangen sin, hadde det vært vårt ansvar. Codex skrev koden, men det er vi som leverer spillet. For å kunne stole på lagringen måtte vi kunne prøve den som spillere. Vi kunne for eksempel spille noen turer, logge ut og sjekke om vi fikk fortsette akkurat der vi slapp da vi logget inn igjen.

KI-agenter kjørte også tekniske tester og spilte gjennom saken. Det ga oss flere anledninger til å oppdage feil. Én av agentene fant for eksempel at et dokument den hadde lest, dukket opp som nytt igjen etter anklagen. Slike tester gjorde oss tryggere på spillet vi leverte. [Resultater fra spilltestene](https://github.com/IBE160-2026/G08-holoien-bele/blob/main/.docs/implementation-artifacts/agent-playtests-20.md)

Spillideen var vår egen, og vi ga aldri Codex et eksisterende spill som forbilde. Vi utviklet saken og spillinnholdet til Readback sammen med Codex. Til deler av applikasjonen brukte vi biblioteker andre har skrevet. For oss var det naturlig å bygge på verktøy som allerede er testet og i bruk av mange.

Vi tenkte lite på opphavsretten til koden som kan ha inngått i treningen av Codex. Vi så det ikke som vår oppgave i prosjektet å undersøke modellens treningsgrunnlag. Vi syntes også det ville vært vanskelig å påvise at generert kode var kopiert, med mindre vi kunne sammenligne et større kodestykke med en konkret kilde.

### 5.2 Transparens

Vi mener at utviklere bør være åpne om hvordan de har brukt KI. I et offentlig prosjekt kan man for eksempel kreditere KI-verktøyet som bidragsyter på GitHub. I README-filen er det plass til å forklare hva verktøyet faktisk gjorde. For Readback kunne en slik beskrivelse fortalt at vi tok beslutningene om spillet sammen, og at vi brukte Codex til blant annet planlegging, implementering og testing. Hvis brukerne først senere oppdager at KI hadde en stor rolle, kan de føle seg lurt, særlig hvis de får inntrykk av at utviklerne bevisst holdt det skjult.

### 5.3 Påvirkning på læring og kompetanse

Vi fikk mye trening i å planlegge og formulere prompter. Vi måtte finne ut hva vi ville lage og beskrive det presist nok til at Codex kunne bygge det. Vi fikk mindre trening i å lese og forstå selve koden. Etter hvert ble vi bedre kjent med prosjektet. Her mener vi det er viktig å stoppe opp og spørre hvorfor en oppgave er løst akkurat slik, og hvilke andre løsninger som kunne fungert.

Når det gjelder teknologi og verktøy, ville vi helst tatt den diskusjonen allerede i planleggingsfasen. Hvis Codex foreslår et verktøy, kan vi be den forklare hva som gjør det egnet for spillet vårt, og hvilke alternativer vi har. Da får vi selv øvd på å vurdere valget før vi ber Codex gå videre med implementeringen.

### 5.4 Arbeidsmarkedet

Ut fra erfaringen vår med Readback tror vi utviklere som bruker KI, vil bruke mindre av arbeidsdagen på å skrive kode selv. Det kan gi teamet mer tid til å diskutere ideer og planlegge hva de vil bygge.

Vi tror en nyutdannet utvikler fortsatt trenger en grunnleggende forståelse av kode. Når vi skjønner litt av hvordan en funksjon er bygd opp, er det lettere å stille presise spørsmål om det vi vil endre. Det hjelper også å vite i grove trekk hva ulike teknologier kan brukes til. Da kan vi forklare KI-en hva vi vil oppnå, og gi den en pekepinn om hvordan vi ser for oss å løse oppgaven.

### 5.5 Datasikkerhet og personvern

Da vi lot Codex legge inn testdata i Supabase, hadde ingen spillere registrert seg ennå. Databasen inneholdt derfor ingen opplysninger om faktiske spillere på det tidspunktet. Det sensitive i oppsettet vårt var tilgangsnøklene til Vercel og Supabase.

Med ekte spillere ville vi gitt Codex et eget testmiljø med testdata. Da kunne vi fortsatt ha prøvd endringer i spillet uten å gi verktøyet tilgang til spillernes kontoer og lagrede framgang i produksjonsdatabasen.

## 6. Teknologiske implikasjoner

### 6.1 Kodekvalitet og vedlikehold

Hvis vi åpnet Readback igjen om et halvt år og fant en feil, ville det vært vanskelig å rette den på egen hånd. Vi kjenner spillet godt nok til å beskrive hva som skjer og hva vi forventet, men vi ville vært usikre på hvor i koden vi skulle begynne å lete. Med Codex kunne vi tatt utgangspunkt i det vi så som spillere. Vi tror Codex da raskt ville funnet den delen av koden som forklarer feilen, og hjulpet oss å rette den. Det er særlig den veien fra «dette skjer i spillet» til «her ligger feilen» som gjør at vi tror denne arbeidsmåten vil gjøre vedlikeholdet lettere for oss.

### 6.2 Standarder og beste praksis

Når Codex foreslo hvordan en funksjon skulle bygges, vurderte vi om løsningen passet til det vi ville oppnå. Hvis vi var i tvil, ba vi om en forklaring eller et annet forslag. For grensesnittet fikk vi de mest konkrete innspillene våre da vi spilte selv. I dokumentlisten så vi for eksempel at teksten på en «Open»-knapp ble delt over to linjer. Da kunne vi forklare nøyaktig hva vi ønsket: Hele ordet skulle få plass på knappen, og lange dokumenttitler kunne brytes mellom ordene. [Endringen i dokumentlisten](https://github.com/IBE160-2026/G08-holoien-bele/pull/54)

### 6.3 Fremtidig utvikling

Selv om KI blir bedre til å skrive kode, mener vi at utviklerne bør lede idémyldringen og planleggingen. Det er de som må bestemme hva de vil bygge, og hvordan det skal fungere for brukeren. KI kan foreslå løsninger og hjelpe til med å gjennomføre ideen. I Readback var det vi som visste hvordan vi ville at et avhør skulle oppleves. Først da vi selv satt i spillerens rolle, kunne vi avgjøre om det Codex hadde bygd, fungerte slik vi hadde sett for oss.

## 7. Konklusjon og læring

### 7.1 Viktigste lærdommer

1. **Avklare målet før vi ber KI bygge.** Spørsmålene i BMAD fikk oss til å ta stilling til valg vi hadde oversett. Da kunne vi beskrive hva vi ønsket før Codex begynte å implementere.
2. **Prøve produktet selv.** Da vi byttet vitne midt i et avhør, kjente vi hvor mye en kort pause kunne forstyrre spillet. Det var den opplevelsen som fikk oss til å spørre hvorfor spillet lagret akkurat da.
3. **Forstå nok av teknologien til å stille gode spørsmål.** Litt innsikt i hvordan en funksjon er bygd opp, gjør det lettere å forklare hva vi vil endre, spørre hvorfor Codex foreslår en bestemt løsning og vurdere et alternativ.

### 7.2 Hva ville vi gjort annerledes?

Hvis vi startet på nytt, ville vi fra første dag planlagt for forhåndsskrevne avhør. I starten holdt vi muligheten åpen for at en språkmodell kunne svare spilleren underveis, for eksempel via OpenRouter. Etter tilbakemeldingen fra læreren så vi hvor mye av planen modellen måtte tolke selv. Vi kunne beskrive hva et vitne visste, men det var vanskelig å forutse hva vitnet ville røpe hvis spilleren stilte spørsmålet på en annen måte. Hadde vi tatt det valget tidligere, kunne vi brukt planleggingstiden på selve avhørene og på hvilke bevis spilleren trengte for å komme videre.

### 7.3 Anbefalinger

Vi ville anbefalt neste gruppe å bruke BMAD eller et lignende rammeverk før de ber KI begynne å kode. Sett dere ned sammen og bli enige om hva spilleren skal kunne gjøre, og hva dere realistisk rekker å lage. Da kan dere beskrive de viktigste valgene i planen, så KI-en slipper å gjette på hva dere mente når den skal bygge spillet.

### 7.4 Personlig refleksjon (individuelt)

**Daniel Holøien**

Da vi startet, ante jeg ikke hvor vi skulle begynne, eller hvordan vi skulle komme oss fra en spillidé til noe som faktisk kunne spilles. Forelesningene ga meg oversikt over stegene, og med den veiledede prosessen i BMAD fikk jeg prøve dem på vårt eget prosjekt. Det er særlig den måten å planlegge på jeg vil ta med meg videre. Neste gang vil jeg også bruke BMAD eller et lignende rammeverk til å få fram valgene jeg må ta før jeg ber KI-en om å bygge noe.

Fra før er jeg vant til at KI-en ofte gir meg rett så fort jeg stiller et kritisk spørsmål. Noen ganger har jeg selv kunnet foreslå en bedre måte å løse oppgaven på. Denne gangen opplevde jeg flere ganger at Codex holdt fast ved forslaget sitt og kunne forklare hvorfor. Jeg husker særlig diskusjonen om API-et. I arkitekturmaterialet hadde vi sett et oppsett med Python og FastAPI. Codex foreslo å la Next.js håndtere HTTP-kallene direkte, slik at vi slapp å sette opp en egen Python-tjeneste. Da jeg utfordret det valget, fikk jeg en begrunnelse jeg syntes var god. Det gjorde diskusjonen mer nyttig for meg enn om Codex bare hadde sagt seg enig med meg.

Det jeg savnet mest, var å jobbe parallelt med en annen utvikler. Vi brukte egne greiner og pull requests, og hadde regler for hvordan endringer skulle flettes inn. Likevel satt vi som oftest med den samme endringen på én skjerm over Discord. Jeg skulle gjerne ha prøvd å utvikle hver vår del samtidig og løse en flettekonflikt når endringene møttes. Det er en situasjon jeg har lyst til å ha erfaring med før jeg møter den i en jobb.

**Jakob Saleh Bele**

Jeg husker best første gang vi leste gjennom historien. Ideen til spillet var min, og nå ville vi se om fortellingen faktisk hang på greip når vi spilte den. Under gjennomspillingen oppdaget vi noen åpenbare feil. Likevel satt jeg igjen med mer tro på ideen enn før. Det å få prøve den som spiller gjorde meg sikrere på at den hadde potensial.

Det var uvant for meg å jobbe sammen med noen i GitHub. I starten strakk ikke abonnementet mitt til for det vi ville gjøre, så vi gikk over til å jobbe fra Daniels konto med skjermdeling. Da gikk arbeidet raskere. Samtidig hadde jeg håpet å få jobbe mer parallelt og bruke mer tid på å forstå koden selv. Nå har jeg en bedre idé om hvordan vi kunne delt opp arbeidet i et større prosjekt, slik at vi faktisk kunne jobbet med hver vår del.

I neste prosjekt vil jeg gi meg selv mer tid til å utforske ideen før jeg sier meg fornøyd og går videre til koding. Hadde jeg hatt bedre tid med Readback, ville jeg brukt mer av den på å utdype selve spillideen.

## 8. Vedlegg

- [Prosjektets GitHub-repo](https://github.com/IBE160-2026/G08-holoien-bele)
- [Manuell utprøving av den lokale versjonen](https://github.com/IBE160-2026/G08-holoien-bele/pull/70)

**Ordantall:** Ca. 2 860 ord i hovedteksten.
