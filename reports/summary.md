# Mätresultat och medianer

Skapad från sparade summary.json med `npm run reports:update`.
Medianerna kontrolleras mot de enskilda mätvärdena innan rapporten skrivs.

Gränserna läses från lighthouserc.cjs. Alla poäng visas på skalan 0–100.

## Baseline

Källa: https://fikabaren-baseline-5998.onrender.com. Mätt: 2026-12-15T09:26:41.763Z – 2026-12-15T09:28:31.153Z.

Lighthouse 13.8.0, mobile, simulate.

Uppgiven källrevision: 418acc17c870e196682c6be29c62ef55eef05059.

[Enskilda körningar](baseline/runs.md) · [Mätdata och metadata](baseline/summary.json)

| Sida | Mätvärde | Median | Gräns | Resultat |
| --- | --- | ---: | ---: | --- |
| / | Performance poäng | 69.00 | ≥ 80.00 | Ej godkänd |
| / | Accessibility poäng | 42.00 | ≥ 95.00 | Ej godkänd |
| / | Best practices poäng | 100.00 | — | Ingen gräns |
| / | SEO poäng | 73.00 | — | Ingen gräns |
| / | FCP ms | 1997.93 | — | Ingen gräns |
| / | LCP ms | 14057.76 | ≤ 2500.00 | Ej godkänd |
| / | CLS | 0.0850 | ≤ 0.1000 | Godkänd |
| / | TBT ms | 169.00 | ≤ 200.00 | Godkänd |
| /meny | Performance poäng | 76.00 | ≥ 80.00 | Ej godkänd |
| /meny | Accessibility poäng | 41.00 | ≥ 95.00 | Ej godkänd |
| /meny | Best practices poäng | 100.00 | — | Ingen gräns |
| /meny | SEO poäng | 73.00 | — | Ingen gräns |
| /meny | FCP ms | 1992.64 | — | Ingen gräns |
| /meny | LCP ms | 6247.50 | ≤ 2500.00 | Ej godkänd |
| /meny | CLS | 0.0000 | ≤ 0.1000 | Godkänd |
| /meny | TBT ms | 13.50 | ≤ 200.00 | Godkänd |
| /kontakt | Performance poäng | 75.00 | ≥ 80.00 | Ej godkänd |
| /kontakt | Accessibility poäng | 37.00 | ≥ 95.00 | Ej godkänd |
| /kontakt | Best practices poäng | 100.00 | — | Ingen gräns |
| /kontakt | SEO poäng | 82.00 | — | Ingen gräns |
| /kontakt | FCP ms | 1992.79 | — | Ingen gräns |
| /kontakt | LCP ms | 6872.91 | ≤ 2500.00 | Ej godkänd |
| /kontakt | CLS | 0.0002 | ≤ 0.1000 | Godkänd |
| /kontakt | TBT ms | 23.00 | ≤ 200.00 | Godkänd |

## Före och efter

Eftermätning saknas. Inga förbättringsvärden redovisas ännu.
Spara en verklig eftermätning i optimized/summary.json och kör kommandot igen.

Baslinjens ursprung beskrivs i [baseline/README.md](baseline/README.md).
Metod och instruktioner finns i [README.md](README.md).
