---
name: sesjonslogg
description: Dokumenterer økter som endrer prosjektets tilstand i daterte `.logs/`-filer og kobler åpne prosjektpunkter til GitHub Issues.
---

# Sesjonslogg

Skriv en logg før sluttoppsummeringen for økter som endret tilstand, også ved commit, push, publisering eller konfigurasjonsendringer. Små, rent lesende svar trenger ingen logg. Ved fortsettelse, les relevant tidligere logg og tilknyttede GitHub-saker først.

## Finn riktig loggfil

- Finn repoets rot med `git rev-parse --show-toplevel` og bruk `.logs/<bruker-slug>/` i den aktive arbeidskopien. Slug er kebab-case fra `git config user.name`; bruk lokaldelen av Git-e-posten hvis navn mangler.
- Fortsett i samme fil ved videre arbeid på samme tema. Oppdater dagens seksjon hvis økten allerede er logget. Hvis en annen person har logget arbeidet, skriv i egen mappe og lenk til den tidligere loggen.
- Begynn nytt arbeid i `NNN-yyyy-mm-dd-HH-MM-SS-<tittel>.md`. Start på `999` i en tom mappe, ellers bruk laveste eksisterende tresifrede nummer minus én. Bruk lokal dato og faktisk klokkeslett ved logging. Merk historiske rekonstruksjoner som retrospektive.

## Format

Skriv på brukerens språk. Bruk `# Tittel` én gang per fil og `## yyyy-mm-dd kl. hh:mm — <git-bruker>` for hver dato. Bruk disse underoverskriftene:

- **Oppgave** beskriver brukerens mål.
- **Plan** oppsummerer framgangsmåten og lenker til eventuelle planer.
- **Resultat** oppgir hva som ble endret, relevante commits, verifisering og begrensninger. Ved felles arbeid på Discord dokumenteres begge deltakere, beslutninger, prompter og kjente bidrag. Bruk bekreftet Git-forfatterskap og kjente tidspunkter.
- **Åpne punkter** lenker til relevante GitHub-saker. Skriv «Ingen.» når ingenting gjenstår.

## Spor åpne punkter i GitHub Issues

Bruk [GitHub Issues](https://github.com/IBE160-2026/G08-holoien-bele/issues) for bugs, oppgaver, blokkeringer, manglende verifisering og beslutninger som krever oppfølging. Søk etter en eksisterende sak først. Ved autorisert opprettelse eller oppdatering, dokumenter neste handling og lenk til relevant arbeid. Knytt loggen til saken og lukk saken når resultatet er verifisert. Før rutinemessig commit-, push- og PR-status i øktloggen.

## Commit øktloggen separat

Etter at loggen er skrevet, stage og commit bare øktloggen, med eksplisitt filsti:

```sh
git add -- ".logs/<bruker-slug>/<fil>.md"
git commit -m "Logg: <tittel>" -- ".logs/<bruker-slug>/<fil>.md"
```

Kontroller hvilke filer som faktisk ble committet. Hold endringer i kode og policy i egne commits. Bruk den stående autorisasjonen i prosjektets `AGENTS.md` til å pushe loggcommiten på oppgavebranchen. Følg prosjektets regler for eventuelle PR-er.
