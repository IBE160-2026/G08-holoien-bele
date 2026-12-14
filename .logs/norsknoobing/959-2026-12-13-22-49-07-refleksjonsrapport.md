# Arbeidsutkast til refleksjonsrapporten

## 2026-12-13 kl. 22:49 — NorskNoobing

### Oppgave

Importer lærerens rapportmal og skriv et norsk utkast basert på prosjektkildene og på det Daniel og Jakob selv forteller i et veiledet intervju.

### Plan

Behold originalmalen som referanse. Følg de åtte hoveddelene i rapporten. Still åpne spørsmål i små bolker og innhent en personlig refleksjon fra hver deltaker til punkt 7.4.

### Resultat

Kontrollerte at den importerte malen hadde samme SHA-256-kontrollsum som den nedlastede filen. Første utkast i `f5b447e` omtaler spillideen, arbeidsformen, teknologien, spilltestene og to dokumenterte lagringsproblemer. Første spørsmålsrunde gjelder ideen, en vanlig arbeidsøkt og en endring etter utprøving. [Utkast-PR #71](https://github.com/IBE160-2026/G08-holoien-bele/pull/71)

### Åpne punkter

Samle begge deltakernes erfaringer, skrive videre, lese gjennom sammen og levere rapporten som Markdown i WISEflow. [Refleksjonssak #21](https://github.com/IBE160-2026/G08-holoien-bele/issues/21)

## 2026-12-14 kl. 13:12 — NorskNoobing

### Oppgave

Gå gjennom hele malen med utgangspunkt i lærerens presisering om personlige erfaringer. Punkt 2.2 var ett eksempel fra forelesningen.

### Plan

Begynn med spillideen i 2.1 og gå gjennom fellespunktene sammen. Ta vare på individuelle spørsmål underveis. Etter fellesdelen kan Daniel og Jakob svare hver for seg samtidig.

### Resultat

I `2a5fa72` ble arbeidsfordeling og opplevelser med KI gjort til åpne spørsmål i utkastet. Git-historikken gir mulige eksempler til samtalen. Gruppen velger hvilke erfaringer som skal utdypes.

### Åpne punkter

Gjennomføre fellessamtalen og de individuelle refleksjonene. [Sak #21](https://github.com/IBE160-2026/G08-holoien-bele/issues/21)

### Første fellessvar om prosjektideen

Punkt 2.1 bygger nå på gruppas beskrivelse av Jakobs spillidé, det tidlige forslaget om fritekstavhør og avgrensningen etter lærerens tilbakemelding. Tittelen på det alternative CV-prosjektet ble kontrollert på side 1 i lærerens prosjektforslag. Neste fellesspørsmål gjelder arbeidsfordeling og bruk av KI i punkt 2.2.

### Fellessvar om arbeidsmåte og utviklingsfaser

Gruppen beskrev sin vanlige arbeidsmåte. Punkt 2.2 gjengir hvordan Daniel og Jakob diskuterte valgene i BMAD over Discord og skrev promptene sammen. Punkt 2.4 følger deres beskrivelse fra brief og designutprøving til implementering og nye spilltester. Neste tema er hvilke KI-verktøy gruppen faktisk brukte i de ulike fasene.

Gruppen bekreftet at den brukte Codex gjennom hele prosjektet. Dette er ført inn i punkt 2.3.

I punkt 3.1 valgte gruppen to eksempler fra egen utprøving. Vitnebyttet på Vercel viste hvorfor de måtte presisere hvilke handlinger som skulle lagres. I Noras avhør forklarte de hvorfor opptaket brøt alibiet hennes i begge dokumentrekkefølgene. Neste fellespunkt er samarbeidserfaringene i 3.2.

Punkt 3.2 bygger på gruppas forklaring om felles spillvisjon, åpenhet for innspill og bruk av Codex til å veie ulike forslag før de tok en beslutning sammen.

Gruppen presiserte at den ønsket både raskere lagring og færre avbrudd. Punkt 3.1 gjengir begge hensynene. I 3.3 forklarer gruppen hvordan planleggingen ga grunnlag for å la Codex implementere og deretter prøve resultatet selv.

Gruppen fremhevet oppfølgingsspørsmål og forslag i punkt 4.1. Punkt 2.3 forklarer verktøyvalget med eksisterende abonnementer og gruppas vurdering av nytten de fikk for prisen. Gruppen prøvde ingen andre KI-verktøy i prosjektet.

Gruppen utdypet punkt 4.1 med designkonseptene. Å se forslagene gjorde det lettere å beskrive ønsket design. Spørsmålene hjalp også gruppen å oppdage oversette valg og holde oversikt over rekkefølgen på oppgavene.

I punkt 4.2 beskrev gruppen hvordan de valgte blant gode forslag, tok opp egne ideer og ba om avklaring eller endringer når de var skeptiske til planen.

I punkt 4.3 vurderte gruppen hva de selv kunne ha fått til uten KI, hvordan BMAD påvirket planleggingen og hvorfor et tilsvarende sluttprodukt ville krevd flere arbeidstimer.

I punkt 4.4 fremhevet gruppen detaljert planlegging og et tydelig mål som sin viktigste lærdom. De ville brukt BMAD eller et lignende rammeverk i et nytt prosjekt.

I punkt 5.1 beskrev gruppen sitt ansvar for spillet den leverer. Å gjenoppta en lagring etter utlogging er gruppens eksempel på egen kontroll. Den dokumenterte feilen med leste dokumenter viser hva agenttestene bidro med.

Gruppen utdypet 5.1 med egen spillidé, bruk av etablerte biblioteker og hva de selv tenkte om treningsdata og muligheten for å gjenkjenne kopiert kode.

I 5.2 svarte gruppen på malens spørsmål om åpenhet overfor brukerne. De foreslo å kreditere verktøyet på GitHub og beskrive bidragene i README-filen. Skjult KI-bruk kan etter deres syn svekke brukernes tillit.

I 5.3 beskrev gruppen hvordan de fikk øvd på promptformulering og planlegging, og fikk mindre trening i kodeforståelse. De fremhevet spørsmål om løsningsvalg og alternativer, særlig ved valg av teknologi i planleggingsfasen.

I 5.4 beskrev gruppen hvordan KI etter deres syn kan gi utviklere mer tid til idémyldring og planlegging når de bruker mindre tid på å skrive kode selv.

Gruppen utdypet hvorfor kodeforståelse og kjennskap til teknologi er viktig for nyutdannede. Det gjør det lettere å stille presise spørsmål om endringer og beskrive en mulig løsning for KI-en.

I punkt 5.5 beskrev gruppen situasjonen da Codex la inn testdata i Supabase, hvilke tilganger som var sensitive, og hvorfor de ville brukt et eget testmiljø med ekte spillere i produksjon.

I punkt 6.1 beskrev gruppen hvorfor det ville vært vanskelig å finne en framtidig feil manuelt, og hvordan de forventer å kunne bruke Codex til å finne og rette den ut fra det de observerer i spillet.

I punkt 6.2 beskrev gruppen hvordan de vurderte foreslåtte implementasjoner og ga konkrete tilbakemeldinger på grensesnittet etter egen spilltesting. Knappeteksten i dokumentlisten er et eksempel fra PR #54.

I 6.3 forklarte gruppen hvorfor utviklerne bør styre idémyldring, planlegging og brukeropplevelse, mens KI kan foreslå løsninger og hjelpe dem å gjennomføre ideen.

Gruppen bekreftet de tre lærdommene i 7.1: avklare målet før implementering, prøve produktet selv og forstå nok av teknologien til å vurdere KI-ens forslag.

I 7.2 forklarte gruppen at de ville avgrenset prosjektet til avhør uten KI under kjøring fra første dag. Lærerens tilbakemelding og åpne tolkningsspørsmål i planen lå bak valget.

I 7.3 anbefalte gruppen å bruke BMAD eller tilsvarende for å bli enige om spillidé og realistisk omfang før implementering. Fellesintervjuet er gjennomført. Daniel og Jakob får samme spørsmål til 7.4 og kan svare uavhengig av hverandre.

### Individuelle refleksjoner og gjennomlesing

Daniel og Jakob leverte hvert sitt svar på fire spørsmål. Rapporten gjengir begge i jeg-form i punkt 7.4. Daniels eksempel på API-valget er kontrollert mot teknologioversikten og beslutningen om HTTP-endepunkter i Next.js. Jakobs avsnitt bygger på hans beskrivelse av den første gjennomspillingen, arbeidet på delt skjerm og ønsket om mer tid til idéutvikling. Rapporten er datert 14. desember og har omtrent 2 860 ord i hovedteksten. Før levering leser begge gjennom sin egen tekst og fyller inn student-ID eller student-e-post i innleveringskopien. [Utkast-PR #71](https://github.com/IBE160-2026/G08-holoien-bele/pull/71)
