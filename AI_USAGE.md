# AI-användning

Jag har använt OpenAI Codex/ChatGPT som stöd för kodanalys, implementation av
optimeringar, GitHub Actions, mätverktyg, tester och dokumentation. Verktyget har
också hjälpt till att köra mätningar och förbereda PR:er och Render-inställningar.
AI har alltså bidragit med både förslag och kod, inte bara språkgranskning.

Jag har verifierat arbetet med produktionsbygge, automatiska tester, Chrome,
axe och upprepade Lighthouse-körningar. De faktiska mätfilerna finns i `/reports`.
En AI-formulerad text eller en genomförd kodändring räknas inte i sig som bevis
för att ett prestandamål är uppnått.

Ett förslag som behövde ändras var att ladda alla sekundära sidor med React.lazy.
Det minskade initial JavaScript, men Lighthouse upptäckte CLS omkring 0,82 på
meny- och kontaktsidorna när innehållet ersatte laddningsläget. Jag ändrade till
direktimport av dessa små moduler och reserverad innehållsyta. En ny serie med
fem körningar per sida gav CLS 0 och median 100 i Performance på alla tre lokala sidor.

Ett annat exempel var serverns startmönster `Local:`. Vites färgkoder kunde ligga
mellan ordet och kolon. Mönstret ändrades till `Local` och testades med både
vanlig och färgformaterad utmatning.

API-nycklar, deploy hooks och lösenord ska inte sparas i koden, rapporterna eller
prompter. GitHub Actions använder repository-variabler för publika adresser och
plattformens ordinarie autentisering för behörighetskrävande åtgärder.
