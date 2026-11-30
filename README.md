# G08 — Skarmory

Gruppeprosjekt i **IBE160 Programmering med KI** ved Høgskolen i Molde, høsten 2026 (15 studiepoeng).

Repoet inneholder gruppens applikasjon og dokumentasjon av utvikling, testing og kvalitetssikring med KI.

## Medlemmer

- Daniel Holøien
- Jakob Saleh Bele

## Lokal utvikling og evaluering

Docker Compose er hovedløpet for lokal utvikling og for lærerens evaluering.
Målet er at `docker compose up --build` fra en ren utsjekk starter hele
applikasjonen med lokal PostgreSQL, oppretter skjemaet og gjør saken spillbar
uten skykonto, skynøkler eller separat installasjon av appens kjøremiljø. Oppsett
og trinnvis kjøreveiledning kommer med grunnoppsettet (F01).

Vercel brukes til publisering og PR-forhåndsvisning med Supabase som driftet
database. Se [kravene til lokal og driftet kjøring](.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/prd.md#cross-cutting-requirements).

## Samarbeid

- [Arbeidsflyt for branches, commits, push og PR-er](CONTRIBUTING.md)
- [Felles oppgaver, eierskap og avhengigheter](.docs/team-work.md)
- [Oppsett av GitHub-beskyttelse for main](.docs/github-protection.md)
- [Vercel/Supabase: oppsett og gjenstående publiseringssteg](.docs/hosting-setup.md)

Alt arbeid gjøres på korte oppgavebranches. Daniel og Jakob eier hele features
med UI, backend og tester. PR-er og relevante sjekker brukes før merge; review
fra den andre er nyttig, men ikke et krav. Felles
planlegging og avgjørelser fra Discord dokumenteres som felles arbeid.
