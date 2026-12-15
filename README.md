# Fikabaren – produktionsoptimerad frontend

React/Vite-applikation med responsiva bilder, mindre JavaScript, förbättrad
tillgänglighet och automatiska kontroller av produktionens leverans.

## Publicerade versioner

- Baseline: https://fikabaren-baseline-5998.onrender.com — `baseline`, `v0.1.0-baseline`.
- Produktion: https://produktionsoptimering.onrender.com — `main`, `v1.0.0` efter godkänd publicering.
- Repository och PR:er: https://github.com/nikolamiro/Produktionsoptimering

Baseline-koden behålls oförändrad. Slutversionens publicering väntar på godkänd
merge. Rapporternas JSON-filer anger de faktiskt uppmätta revisionerna.

## Kör lokalt

Kräver Node.js 24 (`.nvmrc`) och npm. Chrome behövs för UI-, axe- och Lighthouse-test.

```bash
npm ci
npm run dev
npm run build
npm run preview
```

Bildvarianter och recensionssammanfattningar genereras före dev/build. Vite
skapar minifierade, hashade resurser i `dist/`. Originalbilder och rådata är
byggunderlag och kopieras inte till produktionen. Formulär och beställning är
lokala demonstrationer utan backend som skickar mejl/order.

## Tester och mätningar

Kör `npm run build` före UI-/Lighthouse-test.

```bash
npm run test:monitoring
npm run test:ui
npm run lighthouse
npm run reports
npm run reports:update
```

Lighthouse mäter tre sidor fem gånger och kontrollerar medianer: Performance ≥ 80,
Accessibility ≥ 95, LCP ≤ 2 500 ms, TBT ≤ 200 ms och CLS ≤ 0,1. Uppgiftens relativa
mål utvärderas separat mot publicerad baseline.

```bash
npm run measure -- --url https://produktionsoptimering.onrender.com --label main-production --output reports/generated/main --mode both
node scripts/audit-http.mjs --url https://produktionsoptimering.onrender.com --output reports/generated/http
```

Den fulla mätningen gör fem kalla och fem varma besök per sida. Även TTFB,
överförda byte, requests, JavaScript-storlek, cacheandel och axe redovisas.
Förladdningen använder samma mobilprofil som mätningen. Jämför samma cacheläge,
Chrome-/Lighthouse-versioner och mätinställningar.

## Render och CI/CD

Två Render Static Sites byggs från `baseline` och `main`, med `dist` som
publiceringskatalog och rewrite `/*` till `/index.html`. Konfigurationen finns
i `render.yaml`. För manuellt skapade tjänster måste inställningarna även sparas
i Render Dashboard; filen tillämpas inte automatiskt genom en vanlig Git-push.

HTML använder `Cache-Control: no-cache`, hashade `/assets/*` använder
`public, max-age=31536000, immutable` och `/version.json` använder `no-store`.
Gzip/Brotli och CDN verifieras med faktiska HTTP-huvuden. Beräknade
komprimeringsstorlekar per fil finns i `dist/build-sizes.json`.

GitHub Actions bygger, testar och mäter vid PR/push. Efter godkänd byggkontroll
på main väntar Production monitoring tills Render publicerat exakt samma commit
via `version.json`, och mäter sedan de publicerade sajterna. Samma kontroller
körs dagligen kl. 06:17 UTC och kan startas manuellt.

Repository-variabler under Settings → Secrets and variables → Actions → Variables:

| Namn | Värde |
| --- | --- |
| `BASELINE_URL` | `https://fikabaren-baseline-5998.onrender.com` |
| `SITE_URL` | `https://produktionsoptimering.onrender.com` |

Historik sparas som Actions-artifacts med körnings-id, försök och mättidpunkter:
CI 14 dagar, monitoring 30 dagar. Spara relevanta artifacts före utgångsdatum.
Felnotiser aktiveras i GitHubs personliga Actions-notisinställningar.

## Inlämningsunderlag

- [Optimeringar och PR:er](OPTIMIZATIONS.md)
- [Versioner](CHANGELOG.md)
- [AI-användning och korrigerat förslag](AI_USAGE.md)
- [Mätmetod](reports/README.md)
- [Medianer och gränser](reports/summary.md)
- [Tidsatt demo-manus](reports/DEMO.md)

Den publicerade efterjämförelsen färdigställs efter godkänd driftsättning.
Demo kräver verklig medverkan från samtliga gruppmedlemmar enligt uppgiften.
