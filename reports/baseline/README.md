# Publicerad baseline

Fem kalla Lighthouse-körningar per sida mättes den 15 december 2026 mot
https://fikabaren-baseline-5998.onrender.com. Alla 15 körningar och metadata
finns i `summary.json`. De utökade kalla/varma serierna med nätverksmått och axe
finns i `../deployed/baseline/`.

Render-dashboarden visade publicerad revision
`418acc17c870e196682c6be29c62ef55eef05059`, som motsvarar den oförändrade
grunduppgiften och taggen `v0.1.0-baseline`. En SPA-rewrite rättades före
mätningen så att direktlänkar fungerar. Baseline-koden ändrades inte.

Den tidigare lokala serien från 10 december finns kvar i `../local/baseline/`.
`runs.md` visar fem värden och median per mätvärde. De höga LCP-värdenas orsaker
ska undersökas i rårapporterna; siffrorna i sig bevisar inte en viss flaskhals.
