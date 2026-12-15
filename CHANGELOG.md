# Changelog

## [1.0.0] – 2026-12-15

Förberedd slutversion. Publicering sker genom granskad PR till `main`.

- Responsiva WebP-bilder med dimensioner, srcset och lazy loading.
- Minifiering, hashade filnamn, sidvis koddelning och förberäknat recensionsdata.
- Moment, Lodash, animate.css, jQuery, tracker och externa typsnitt borttagna från appens leverans.
- Semantiska kontroller, formuläretiketter, fokusmarkeringar och bättre kontraster.
- Karta laddas på begäran; ingen fördröjd erbjudandebanner eller layoutförskjutning vid sidladdning.
- Separat cachepolicy för HTML och hashade assets, SPA-rewrites och byggrevision.
- CI med byggen, funktionstester, axe och Lighthouse; mätningar efter verifierad Render-deploy.
- Kalla och varma mätserier, nätverksmått, historik, målbedömning och inlämningsunderlag.

## [0.2.0] – 2026-12-15

Tagg: `v0.2.0`. Releasekandidat med optimeringar och utökad monitoring.

- CI- och rapportverktyg utbyggda med publicerade mätningar, cachelägen och axe.
- Version 0.2.0 markerar ett mellanläge; senare tester identifierade en CLS-regression
  som rättades inför slutversionen. Taggen flyttas inte i efterhand.

## [0.1.0-baseline] – ursprungsversion

Tagg: `v0.1.0-baseline`, revision `418acc17c870e196682c6be29c62ef55eef05059`.

- Ursprunglig Fikabaren med avsiktliga brister och avstängd minifiering.
- Behålls oförändrad på `baseline` som separat Render Static Site.
