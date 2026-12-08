# Oppsettbyggeren v2

Klikkbar prototype av **Oppsettbyggeren** – en veiviser som setter sammen komplette PC-oppsett (gaming, hjemmekontor, skole og studier) for Multicom. Laget av IS-219 gruppe 9 som del av en pitch, og oppdatert etter brukertesten (se «Hva er nytt i v2?» øverst på siden).

> **Merk:** Dette er en studentprototype. Produktnavn og priser er testdata og ikke ekte tilbud. Kassen er ikke med.

**Live versjon:** `https://<brukernavn>.github.io/<repo-navn>/` (vises under *Settings → Pages* etter første publisering)

## Flyten i prototypen

1. **Forside** – velg bruksområde, eller gå rett til oppsettene
2. **Fire spørsmål** – bruk, kvalitet, hva du har fra før, budsjett
3. **Forslag** – tre nivåer («God», «Bedre», «Best») med sammenligningstabell
4. **Ditt oppsett** – bytt ut eller fjern deler; kompatibiliteten sjekkes på nytt og kabelen byttes automatisk
5. **Handlevogn** og **bekreftelse** med «kom i gang»-e-post

## Mappestruktur

```
├── index.html            Markup for alle visningene
├── favicon.svg
├── css/
│   └── styles.css        All styling
├── js/
│   ├── art.js            SVG-illustrasjoner av produktene
│   ├── data.js           Testdata: produkter (P), egenskaper (META) og bruksområder (USES)
│   ├── rules.js          Regler for hva som passer sammen + automatisk kabelvalg
│   └── app.js            Tilstand, visninger, quiz, oppsett, handlevogn
└── .github/workflows/
    └── deploy.yml        Publiserer til GitHub Pages ved push til main
```

Skriptene lastes som vanlige `<script>`-filer i rekkefølgen over, så det trengs ingen byggesteg.

## Kjøre lokalt

Åpne `index.html` direkte i nettleseren, eller start en enkel server i prosjektmappa:

```bash
python3 -m http.server 8000
# åpne http://localhost:8000
```

## Publisere på GitHub Pages

1. Lag et nytt, tomt repo på GitHub (uten README).
2. Push koden:
   ```bash
   git init
   git add .
   git commit -m "Oppsettbyggeren v2"
   git branch -M main
   git remote add origin https://github.com/<brukernavn>/<repo-navn>.git
   git push -u origin main
   ```
3. På GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Gå til **Actions**-fanen og vent til «Deploy til GitHub Pages» er grønn (kjør den på nytt med *Re-run* hvis den feilet før steg 3). Lenken vises i jobben og under *Settings → Pages*.

Etter dette publiseres hver push til `main` automatisk.

## Endre innhold

- **Produkter og priser:** `js/data.js` → objektet `P`
- **Nivåer, spørsmål og tekster per bruksområde:** `js/data.js` → `USES`
- **Kompatibilitetsregler:** `js/rules.js` → `applyRules()` og `checks()`
- **Oppsettrabatt:** `js/app.js` → `DISCOUNT`

Siden har `noindex` slik at den ikke dukker opp i søkemotorer og forveksles med multicom.no.
