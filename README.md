# G08 — Skarmory

Gruppeprosjekt i **IBE160 Programmering med KI** ved Høgskolen i Molde, høsten 2026 (15 studiepoeng).

Repoet inneholder gruppens applikasjon og dokumentasjon av utvikling, testing og kvalitetssikring med KI.

## Medlemmer

- Daniel Holøien
- Jakob Saleh Bele

## Lokal utvikling og evaluering

Docker Compose brukes til lokal utvikling, PR-testing og lærerens evaluering.
Målet er at `docker compose up --build` fra en ren utsjekk starter hele
applikasjonen med lokal PostgreSQL, oppretter skjemaet og gjør saken spillbar
uten skykonto, skynøkler eller separat installasjon av appens kjøremiljø. Oppsett
og trinnvis kjøreveiledning kommer med grunnoppsettet (F01).

Produksjonsversjonen publiseres fra `main` på Vercel med Supabase som driftet
database. Se [kravene til lokal kjøring og publisering](.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/prd.md#cross-cutting-requirements).

## Samarbeid

- [Arbeidsflyt for branches, commits, push og PR-er](CONTRIBUTING.md)
- [Felles arbeidsplan og avhengigheter](.docs/team-work.md)
- [Åpne oppgaver og oppfølgingspunkter i GitHub Issues](https://github.com/IBE160-2026/G08-holoien-bele/issues)
- [Oppsett av GitHub-beskyttelse for main](.docs/github-protection.md)
- [Vercel/Supabase: oppsett og gjenstående publiseringssteg](.docs/hosting-setup.md)

Daniel og Jakob har likt ansvar for hele prosjektet, inkludert planlegging,
implementering, testing og innlevering. Vi tar alle prosjektbeslutninger og
utformer alle KI-prompter sammen på Discord med skjermdeling. Vi gjorde mesteparten
av arbeidet med Daniels abonnement fordi det er dyrere og har høyere bruksgrenser.
Derfor har Jakob færre individuelle øktlogger. Øktloggene viser hvor arbeidet ble
registrert, mens beslutningene og promptene ble utarbeidet i fellesskap.

Vi bruker korte oppgavebranches og sjekker hver endring i en PR før merge. Den
som følger opp en PR, koordinerer arbeidet på vegne av begge.
