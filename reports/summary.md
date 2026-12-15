# Resultatläge

## Lokal baslinje

En lokal mätserie från **10 december 2026** finns sparad i
[baseline/summary.md](baseline/summary.md) och [baseline/summary.json](baseline/summary.json).
Den innehåller fem körningar vardera av `/`, `/meny` och `/kontakt` mot Vite preview.
Alla enskilda mätvärden, mättidpunkter, mätprofil och råfilernas SHA-256 finns i JSON.

Medianer:

| Sida | Performance | LCP (ms) | CLS | TBT (ms) |
| --- | ---: | ---: | ---: | ---: |
| `/` | 66 | 62 577,63 | 0,0850 | 289 |
| `/meny` | 73 | 38 059,74 | 0,0000 | 83 |
| `/kontakt` | 75 | 7 821,61 | 0,0002 | 51 |

Alla tre sidor ligger under Performance-gränsen och över LCP-gränsen.
Startsidan överskrider även TBT-gränsen. CLS klarar gränsen på samtliga sidor.
De höga LCP-värdena är uppmätta labbvärden; orsaken behöver undersökas i
Lighthouse-rapporterna innan slutsatser om en specifik flaskhals dras.

Appens nuvarande `src/`, `public/`, HTML-mall och Vite-konfiguration är identiska
med grunduppgiftens revision `418acc1`. Den anges som källrevision för den lokala
baslinjen utifrån denna kontroll; mätningen hade ingen inbyggd registrering av
Git-revision. Den är inte en verifierad mätning av en publicerad Render-revision.

## Publicerad baseline och efter optimering

Render-adresser och en uppmätt optimerad version saknas ännu. Därför finns ingen
verifierad före/efter-jämförelse, och inga förbättringsvärden redovisas.

När sajterna finns: konfigurera `BASELINE_URL` och `SITE_URL` och kör
**Production monitoring**. Workflowet producerar båda mätserierna och en jämförelse
automatiskt. Spara resultaten från samma körning här inför inlämningen enligt
[instruktionerna](README.md), och dokumentera vilka Git-revisioner Render publicerat.
