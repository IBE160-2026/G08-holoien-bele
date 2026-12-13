# G08 — Skarmory

Gruppeprosjekt i **IBE160 Programmering med KI** ved Høgskolen i Molde, høsten 2026 (15 studiepoeng).

Repoet inneholder gruppens applikasjon og dokumentasjon av utvikling, testing og kvalitetssikring med KI.

## Spill Readback

[Åpne The North Quay File](https://g08-holoien-bele.vercel.app). Velg **Create account** første gang. Logg inn med samme brukernavn og passord senere og velg **Resume** på profilen for å fortsette. Den publiserte versjonen og lokal Docker Compose har hver sin database.

## Medlemmer

- Daniel Holøien
- Jakob Saleh Bele

## Lokal utvikling og evaluering

Fra en ren utsjekk, start Docker med Linux-containere og kjør:

```sh
docker compose up --build
```

Åpne [Readback på localhost](http://127.0.0.1:3000) når `docker compose ps` viser at
`app` er `healthy`. [Beredskapssjekken](http://127.0.0.1:3000/api/ready) gir
HTTP 200 når det migrerte skjemaet og den pakkede, godkjente saksversjonen stemmer
overens. Ved feil, kjør `docker compose logs db migrate app`. Første bygg laster ned
Docker-bilder og npm-pakker. Lokal kjøring krever bare Docker med Compose v2,
ingen miljøfil eller skynøkler.

`docker compose down` stopper tjenestene og beholder det navngitte datavolumet.
Start igjen med samme kommando fra samme prosjektmappe. For å gjenskape
containerne med eksisterende data, kjør `docker compose up -d --force-recreate`.
Volumet slettes hvis du legger til `--volumes` ved nedstenging.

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
