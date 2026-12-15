# Genomförda optimeringar

Mätmetod: tre sidor, minst fem körningar per sida, samma Lighthouse-mobilprofil.
Kalla och varma besök redovisas separat. Före/efter för publicerade sajter finns
i `reports/deployed/`; lokala kontroller finns i `reports/local/`. Lokala och
publicerade resultat används inte som en gemensam procentuell jämförelse.

| Problem | Åtgärd och teknisk motivering | Branch / PR | Verifiering och slutsats |
| --- | --- | --- | --- |
| 28,8 MB originalbilder och inga reserverade bildytor | Sharp genererar 51 storleksanpassade WebP-varianter, totalt cirka 325 KiB. `srcset`/`sizes` väljer fil, dimensioner reserverar plats, bilder under första vyn laddas sent och hero prioriteras. | `perf/images`, [PR #2](https://github.com/nikolamiro/Produktionsoptimering/pull/2) | Produktionsbygge och kontroller av trasiga bilder. Siffrorna jämför byggunderlag med alla genererade varianter, inte sidans faktiskt överförda datamängd. |
| Stor initial JS-bundle, hela ikonbiblioteket och 2 500 recensioner i klienten | Namngivna ikonimporter, Intl i stället för Moment, vanliga arrayoperationer i stället för Lodash, recensionssammanfattningar vid bygge, lazy loading av tunga sidor och minifiering. | `perf/javascript`, [PR #3](https://github.com/nikolamiro/Produktionsoptimering/pull/3) | Första JS-filen minskar från cirka 4,96 MB till cirka 282 KB före komprimering. Diagramkoden laddas separat. Funktionstester verifierar sök, sortering och varukorg. |
| Synkront jQuery/tracker, flera typsnittstjänster och fördröjd banner | Ta bort oanvända beroenden, använd systemtypsnitt och rendera erbjudandet direkt. Färre nätverksberoenden och mindre huvudtrådsarbete före första visningen. | `perf/rendering`, [PR #4](https://github.com/nikolamiro/Produktionsoptimering/pull/4) | CSS minskar från cirka 106 KB till cirka 9 KB. Startsidans lokala Performance-median blir 100 och CLS 0 i den samlade slutversionen. |
| Klickbara div-element, saknade namn/etiketter och svaga kontraster | Native knappar/länkar, h1/h2-struktur, landmärken, skip-länk, synlig fokusmarkering, etiketter och validering samt mörkare textfärger. | `fix/accessibility`, [PR #5](https://github.com/nikolamiro/Produktionsoptimering/pull/5) | Sju sidvyer utan axe-fel i lokalt Chrome-test. Alla tre lokalt mätta sidor når Accessibility 100. Automatisk granskning kompletteras med tangentbords- och formulärtest. |
| Samma cachepolicy för HTML och versionsfiler | HTML omvalideras med `no-cache`; hashade `/assets/*` får `public, max-age=31536000, immutable`. `version.json` får `no-store`. Vite genererar nya filnamn när innehåll ändras. | `perf/http-cache`, [PR #6](https://github.com/nikolamiro/Produktionsoptimering/pull/6) | Policyn finns både i Render och i `render.yaml`. HTTP-audit registrerar verkliga huvuden; `build-sizes.json` visar rå/gzip/Brotli-storlek. Faktisk Content-Encoding skiljs från beräknad komprimeringspotential. |
| Sidvis koddelning orsakade CLS omkring 0,82 | Importera de små meny- och kontaktmodulerna direkt, reservera minst en skärmhöjd för innehållet och visa kartan först när användaren väljer det. | `perf/stable-route-rendering`, [PR #8](https://github.com/nikolamiro/Produktionsoptimering/pull/8) | Ny lokal serie med fem körningar per sida: Performance 100, Accessibility 100 och CLS 0 på alla tre sidor. AI-förslaget ändrades efter mätning. |

## Leverans och mätning

[PR #1](https://github.com/nikolamiro/Produktionsoptimering/pull/1) innehåller
rapportstruktur och medianverktyg. [PR #7](https://github.com/nikolamiro/Produktionsoptimering/pull/7)
utökar CI/CD med kontroll av publicerad revision, kall/varm cache, TTFB, överförd
datamängd, requests, JavaScript-storlek, cacheandel och axe. Resultat sparas som
daterade Actions-artifacts även om målbedömningen misslyckas.

Render-sajten för produktion var felaktigt kopplad till `baseline` och saknade
SPA-rewrite. Den är nu kopplad till `main` med rewrite `/*` till `/index.html`.
Baselinen är kvar på sin ursprungliga revision; en rewrite ändrar leveransen,
inte appens kod eller dess prestandaoptimeringar.

## Före/efter och bevis

De lokala slutmedianerna finns i `reports/local/optimized/summary.md` och den
verkliga publicerade baselinen i `reports/deployed/baseline/cold/summary.md`.
Slutlig publicerad eftermätning kräver godkänd merge och deploy av slutversionen.
Tills dess räknas den lokala förbättringen som verifiering av koden, inte som en
färdig jämförelse mellan två publicerade versioner.

Effekten av flera samtidiga åtgärder kan inte fördelas exakt mellan dem utan
ytterligare isolerade experiment. Filstorlekar visar bild-/bundleförändringen;
den samlade Lighthouse-serien visar slutresultatet. Inga separata Performance-
vinster per enskild PR har hittats på.
