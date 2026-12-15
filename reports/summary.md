# Mätresultat och medianer

Skapad från sparade summary.json med `npm run reports:update`.
Medianerna kontrolleras mot de enskilda mätvärdena innan rapporten skrivs.

Gränserna läses från lighthouserc.cjs. Alla poäng visas på skalan 0–100.

## Baseline

Källa: http://127.0.0.1:4173. Mätt: 2026-12-10T01:07:24.373Z – 2026-12-10T01:09:48.205Z.

Lighthouse 13.8.0, mobile, simulate.

Uppgiven källrevision: 418acc1.

[Enskilda körningar](baseline/runs.md) · [Mätdata och metadata](baseline/summary.json)

| Sida | Mätvärde | Median | Gräns | Resultat |
| --- | --- | ---: | ---: | --- |
| / | Performance poäng | 66.00 | ≥ 80.00 | Ej godkänd |
| / | Accessibility poäng | 42.00 | — | Ingen gräns |
| / | Best practices poäng | 100.00 | — | Ingen gräns |
| / | SEO poäng | 67.00 | — | Ingen gräns |
| / | FCP ms | 1877.96 | — | Ingen gräns |
| / | LCP ms | 62577.63 | ≤ 2500.00 | Ej godkänd |
| / | CLS | 0.0850 | ≤ 0.1000 | Godkänd |
| / | TBT ms | 289.00 | ≤ 200.00 | Ej godkänd |
| /meny | Performance poäng | 73.00 | ≥ 80.00 | Ej godkänd |
| /meny | Accessibility poäng | 41.00 | — | Ingen gräns |
| /meny | Best practices poäng | 100.00 | — | Ingen gräns |
| /meny | SEO poäng | 67.00 | — | Ingen gräns |
| /meny | FCP ms | 1876.21 | — | Ingen gräns |
| /meny | LCP ms | 38059.74 | ≤ 2500.00 | Ej godkänd |
| /meny | CLS | 0.0000 | ≤ 0.1000 | Godkänd |
| /meny | TBT ms | 83.00 | ≤ 200.00 | Godkänd |
| /kontakt | Performance poäng | 75.00 | ≥ 80.00 | Ej godkänd |
| /kontakt | Accessibility poäng | 37.00 | — | Ingen gräns |
| /kontakt | Best practices poäng | 100.00 | — | Ingen gräns |
| /kontakt | SEO poäng | 75.00 | — | Ingen gräns |
| /kontakt | FCP ms | 1866.76 | — | Ingen gräns |
| /kontakt | LCP ms | 7821.61 | ≤ 2500.00 | Ej godkänd |
| /kontakt | CLS | 0.0002 | ≤ 0.1000 | Godkänd |
| /kontakt | TBT ms | 51.00 | ≤ 200.00 | Godkänd |

## Före och efter

Eftermätning saknas. Inga förbättringsvärden redovisas ännu.
Spara en verklig eftermätning i optimized/summary.json och kör kommandot igen.

Den sparade lokala baslinjens ursprung beskrivs i [baseline/README.md](baseline/README.md).
Metod och instruktioner finns i [README.md](README.md).
