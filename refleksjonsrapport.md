# Refleksjonsrapport – Programmering med KI

*Arbeidsutkast. De faglige vurderingene og de individuelle refleksjonene fylles ut etter samtaler med Daniel og Jakob.*

## 1. Gruppeinformasjon

**Gruppe:** G08 – Skarmory
**Gruppemedlemmer:** Daniel Holøien og Jakob Saleh Bele

<!-- Før levering: Fyll inn dato og ønsket student-ID eller student-e-post i innleveringskopien. -->

## 2. Utviklingsprosessen

### 2.1 Oversikt over prosjektet

Vi var først litt innom «AI CV & Job Application Assistant», et av prosjektforslagene fra læreren. Vi fant ganske fort ut at vi hadde mer lyst til å lage noe vi hadde funnet på selv. Jakob foreslo et etterforskningsspill der spilleren kunne avhøre ulike personer. Vi så for oss at spilleren skulle skrive sine egne spørsmål, og at KI skulle svare underveis i rollen som den som ble avhørt. Det hørtes ut som noe KI kunne være god på.

Etter tilbakemeldingen fra læreren kom vi fram til at fritekst og svar generert underveis ble for ambisiøst. Hvordan skulle vi teste et avhør hvis det samme spørsmålet kunne gi et annet svar neste gang? Vi måtte også kunne stole på at hver person holdt seg til det de visste på det tidspunktet i saken. Ett svar som røpet for mye, kunne ødelegge det spilleren selv skulle finne ut. I Readback endte vi derfor med forhåndsskrevne spørsmål og svar. Spilleren velger hvem som skal avhøres, og hvilke dokumenter de vil legge fram. Målet er å kunne bruke det som kommer fram i avhørene og dokumentene, til å bevise hvem som står bak.

### 2.2 Arbeidsmetodikk

<!-- Skriv avsnittet etter første fellessamtale. Be Daniel og Jakob beskrive en økt de begge husker, hvem som gjorde hva, og hvordan de brukte svaret fra KI-en. Arbeidsregisteret kan brukes til å sjekke detaljer: https://github.com/IBE160-2026/G08-holoien-bele/blob/main/.docs/team-work.md -->

### 2.3 Teknologi og verktøy

Vi bygde brukergrensesnittet med React og skrev applikasjonen i TypeScript med Next.js. PostgreSQL lagrer blant annet kontoer og spillprogresjon. Med Docker Compose kan en ny spiller starte applikasjonen og databasen lokalt uten skynøkler. Den publiserte versjonen kjører på Vercel med en separat database i Supabase. Playwright lot oss prøve de samme handlingene i nettleseren på ulike skjermstørrelser. [Oppsett og kjøreinstruksjoner](https://github.com/IBE160-2026/G08-holoien-bele#lokal-utvikling-og-evaluering)

### 2.4 Utviklingsfaser

**Planlegging.** Vi beskrev spillideen i et produktnotat og konkretiserte kravene i en PRD. Et spørsmål var om spilleren skulle velge sak på en egen skjerm. Vi hadde bare én ferdig sak. Vi valgte derfor å la spilleren gå rett til saken og dokumenterte når en valgskjerm ville vært nyttig. [Beslutningen om saksvalg](https://github.com/IBE160-2026/G08-holoien-bele/pull/32)

**Utvikling og utprøving.** Vi delte leveransen i 14 utviklingsoppgaver fordelt på fire epics. Etter at spillet kunne spilles fra start til slutt, fulgte vi opp med seks blinde og seks styrte agentøkter. Alle seks blinde agenter pekte ut Nora. Fem bygde en sak som holdt til domfellelse. Den sjette valgte et dokument som ga en annen person alibi, og manglet Noras innrømmelse. Vi gjennomførte også tre spilltester med personer utenfor gruppen. [Resultater fra spilltestene](https://github.com/IBE160-2026/G08-holoien-bele/blob/main/.docs/implementation-artifacts/agent-playtests-20.md)

<!-- Avsnittene over er eksempler fra prosjekthistorikken. Gruppen velger selv hvilke hendelser som beskriver hver fase. Spør for hver fase hva dere brukte KI til, og hva dere gjorde med et konkret svar. -->

## 3. Utfordringer og løsninger

### 3.1 Tekniske utfordringer

<!-- Mulig hendelse fra loggen: KI-en målte to sekunder per lagring på Vercel og elleve millisekunder lokalt. I samtalen spurte gruppen også hvorfor spilleren måtte vente på lagring ved hvert knappetrykk. Hvis dere velger dette eksemplet, hva opplevde dere at KI-en først forsto av problemet, og hva måtte dere selv forklare? Kilder: https://github.com/IBE160-2026/G08-holoien-bele/pull/54 og https://github.com/IBE160-2026/G08-holoien-bele/pull/57 -->

### 3.2 Samarbeidsutfordringer

<!-- Hvilke deler av samarbeidet krevde mest av dere? -->

### 3.3 KI-spesifikke utfordringer

<!-- Velg en faktisk misforståelse. Hva ba dere om, hva kom tilbake, og hvordan oppdaget dere forskjellen? -->

## 4. Kritisk vurdering av KIs påvirkning

### 4.1 Fordeler med KI-assistanse

### 4.2 Begrensninger og ulemper

### 4.3 Sammenligning med og uten KI

### 4.4 Samlet vurdering

## 5. Etiske implikasjoner

### 5.1 Ansvar og eierskap

### 5.2 Transparens

### 5.3 Påvirkning på læring og kompetanse

### 5.4 Arbeidsmarkedet

### 5.5 Datasikkerhet og personvern

## 6. Teknologiske implikasjoner

### 6.1 Kodekvalitet og vedlikehold

### 6.2 Standarder og beste praksis

### 6.3 Fremtidig utvikling

## 7. Konklusjon og læring

### 7.1 Viktigste lærdommer

### 7.2 Hva ville vi gjort annerledes?

### 7.3 Anbefalinger

### 7.4 Personlig refleksjon (individuelt)

**Daniel Holøien**

<!-- Fylles ut med Daniels egne erfaringer. -->

**Jakob Saleh Bele**

<!-- Fylles ut med Jakobs egne erfaringer. -->

## 8. Vedlegg

- [Prosjektets GitHub-repo](https://github.com/IBE160-2026/G08-holoien-bele)
- [Manuell utprøving av den lokale versjonen](https://github.com/IBE160-2026/G08-holoien-bele/pull/70)

<!-- Oppgi faktisk ordantall før levering. Følg opp erfaringene gruppen har valgt å ta med, i tråd med presiseringen fra siste forelesning. -->
