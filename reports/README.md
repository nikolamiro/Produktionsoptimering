# Mätning och rapporter

## Struktur

- `baseline/`: den publicerade baslinjens kalla serie och medianer.
- `optimized/`: den publicerade optimerade seriens kalla resultat när de finns.
- `deployed/baseline/{cold,warm}/`: jämförbara baseline-serier med nätverksmått.
- `deployed/optimized/{cold,warm}/`: motsvarande efterserier efter driftsättning.
- `local/`: lokala mätningar, separerade från publicerade resultat.
- `verification/`: axe-kontroll och byggstorlekar från lokal verifiering.
- `generated/`: tillfälliga rapporter, ignoreras av Git.

## Metod

Tre sidor mäts: `/`, `/meny` och `/kontakt`, fem gånger per sida och cacheläge.
Medianen räknas separat för varje mätvärde på varje sida. Fem numeriskt
sorterade värden ger det tredje som median. Full precision och alla enskilda
värden sparas i JSON; tabellerna avrundas bara för läsbarhet.

Samma Lighthouse-mobilprofil, simulerad throttling och Chrome-/Lighthouse-versioner
används. Kalla besök återställer lagring/cache. Varma besök förladdas med en
omätt Lighthouse-körning i samma mobilprofil och använder därefter samma Chrome.

TTFB är Lighthouse-auditens server-response-time i ms. Överförda byte och
requests kommer från resource-summary. JavaScript-storlek är summerad
resourceSize, medan JavaScript-transfer är transferSize. Cacheandel är andelen
poster markerade memory/disk-cache av Lighthouse, inte andelen CDN-träffar.
En kall navigation kan återanvända vissa resurser inom samma sidladdning.

Axe körs mot renderad sida i Chrome. Kritiska/allvarliga fel räknas separat.
Automatisk granskning kompletteras av funktionstest och tangentbordskontroll.
Lighthouse är ett labbtest och visar inte fältdata från verkliga besökare.

## Kommandon

```bash
npm run build
npm run lighthouse
npm run reports
npm run reports:update
npm run measure -- --url https://fikabaren-baseline-5998.onrender.com --label baseline-production --output reports/deployed/baseline --mode both
npm run measure -- --url https://produktionsoptimering.onrender.com --label main-production --output reports/deployed/optimized --mode both
npm run goals -- --baseline reports/deployed/baseline/cold/summary.json --optimized reports/deployed/optimized/cold/summary.json --output reports/deployed/comparison-cold
```

`reports:update` validerar sparade medianer och skapar tabeller med alla fem
värden. `goals` jämför samma cacheläge och mätprofil. Första besökets mål är
Performance +20 poäng eller minst 90, LCP −30 %, överföring −30 % och
Accessibility minst 95 på alla sidor. Warm-serien redovisas separat; relativa
förbättringskrav tillämpas inte på en redan uppvärmd baseline.

## Bevis och historik

JSON-/HTML-rårapporter ligger i respektive `raw/` och i Actions-artifacts. De
stora råfilerna checkas inte in, men medianer, alla enskilda värden, datum,
revisioner, axe-resultat och råfilernas SHA-256 gör det. Artifacts har 14 dagars
retention i CI och 30 i monitoring. Hämta inlämningens rårapporter innan de går ut.

Production monitoring mäter efter verifierad deploy samt dagligen med unika
artifacts per körning. Kopiera `measurement/cold/summary.json` och `summary.md`
från samma körnings baseline- och main-artifacts till rätt kataloger. Dokumentera
den publicerade revisionen. Lokala värden jämförs inte procentuellt med Render.
