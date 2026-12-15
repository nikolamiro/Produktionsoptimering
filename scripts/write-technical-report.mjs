import { readFile, writeFile } from 'node:fs/promises'

const before = JSON.parse(await readFile('reports/deployed/baseline/cold/summary.json', 'utf8'))
let after = null
try { after = JSON.parse(await readFile('reports/deployed/optimized/cold/summary.json', 'utf8')) } catch (error) { if (error.code !== 'ENOENT') throw error }
const rows = before.pages.map(page => {
  const end = after?.pages.find(item => item.path === page.path)
  const pair = (first, last, digits = 0) => first.toFixed(digits) + ' → ' + (last === undefined ? 'saknas' : last.toFixed(digits))
  return `<tr><td>${page.path}</td><td>${pair(page.medians.performance, end?.medians.performance)}</td><td>${pair(page.medians.lcp / 1000, end ? end.medians.lcp / 1000 : undefined, 2)}</td><td>${pair(page.deliveryMedians.transferBytes / 1024, end ? end.deliveryMedians.transferBytes / 1024 : undefined)}</td><td>${pair(page.medians.accessibility, end?.medians.accessibility)}</td><td>${pair(page.axeSerious, end?.axeSerious)}</td></tr>`
}).join('')
let resultText = 'Publicerad eftermätning inväntar godkänd merge och driftsättning. Lokalt är medianen 100 i Performance och 100 i Accessibility på alla tre sidor, med CLS 0. Dessa lokala värden används inte som en procentuell jämförelse med Render.'
if (after) {
  const start = before.pages[0]
  const end = after.pages[0]
  resultText = `Den publicerade startsidans Performance förändras med ${end.medians.performance - start.medians.performance} poäng. LCP minskar ${(100 * (1 - end.medians.lcp / start.medians.lcp)).toFixed(1)} % och överförd datamängd minskar ${(100 * (1 - end.deliveryMedians.transferBytes / start.deliveryMedians.transferBytes)).toFixed(1)} %. Måluppfyllelsen och samtliga mätvärden redovisas i reports/deployed/comparison-cold/.`
}
const html = `<!doctype html><html lang="sv"><meta charset="utf-8"><title>Teknisk rapport – Fikabaren</title>
<style>
@page {size:A4; margin:13mm} *{box-sizing:border-box} body{font:10.2pt/1.3 Arial,sans-serif;color:#202020;margin:0} .page{break-after:page} .page:last-child{break-after:auto} h1{font-size:20pt;margin:0 0 3mm;color:#59351f} h2{font-size:12pt;margin:4mm 0 1.5mm;color:#59351f} p{margin:0 0 2.5mm} table{width:100%;border-collapse:collapse;font-size:8.7pt;margin:2mm 0 3mm} th,td{border-bottom:1px solid #ccc;padding:2mm 1mm;text-align:left} th{background:#f1e7db} .small{font-size:8.5pt} code{font-size:9pt} a{color:#59351f} .meta{color:#555;font-size:9pt;margin-bottom:4mm}
@media screen{body{background:#ddd;padding:8mm}.page{background:white;max-width:210mm;min-height:297mm;padding:13mm;margin:auto auto 8mm}} @media print{.page{padding:0}}
</style>
<section class="page">
<h1>Fikabaren – teknisk rapport</h1><p class="meta">Produktionsoptimerad frontend · 15 december 2026 · Slutversion 1.0.0, publicering ${after ? 'uppmätt' : 'inväntar godkännande'}</p>
<h2>Problem och genomförda åtgärder</h2>
<p>Jag har utgått från den oförändrade React/Vite-baselinen. De viktigaste bristerna var stora bilder, en initial JS-fil på cirka 4,96 MB, blockerande tredjepartsskript och typsnitt, otillgängliga kontroller och en otillräcklig leveranskonfiguration.</p>
<p>Jag har genererat responsiva WebP-bilder med srcset, dimensioner och lazy loading. Hero-bilden prioriteras. Alla 51 genererade varianter är tillsammans cirka 325 KiB jämfört med 28,8 MB originalbilder. Det är en jämförelse av bildfilerna, inte av en enskild sidvisnings överföring.</p>
<p>Moment/Lodash ersattes med Intl och vanliga arrayoperationer. Ikoner importeras separat, recensionsdata sammanfattas vid bygge och tunga sidor delas upp. Minifiering och hashade filnamn aktiverades. Första JS-filen är nu cirka 282 KB och CSS cirka 9 KB. jQuery, tracker, animationsbibliotek och externa typsnitt har tagits bort från leveransen.</p>
<p>Jag har infört semantiska knappar/länkar, formuläretiketter, rubrikstruktur, landmärken, skip-länk, fokusmarkering och bättre kontrast. Erbjudandet renderas direkt och kartan öppnas på begäran. En CLS-regression från lazy loading av små sidmoduler upptäcktes och rättades genom direktimport och reserverad innehållsyta.</p>
<h2>Mätmetod och resultat</h2>
<p>Jag mäter /, /meny och /kontakt fem gånger per sida och cacheläge med samma Lighthouse-mobilprofil, simulerad throttling och Chrome-version. Medianen beräknas separat för varje mätvärde. För återbesök förladdas sidan med samma profil innan fem körningar görs utan cacherensning.</p>
<table><thead><tr><th>Sida</th><th>Performance</th><th>LCP, s</th><th>Överfört, KiB</th><th>A11y</th><th>Axe allv.</th></tr></thead><tbody>${rows}</tbody></table>
<p class="small">Värden visar före → efter för kalla besök. Baseline mätt ${before.measuredFrom.slice(0, 10)}. Rårapporter, enskilda värden, TBT, CLS, TTFB, requests, JS-storlek, cacheandel och varma serier finns i /reports.</p>
<p>${resultText}</p>
<h2>Leverans, CI/CD och monitoring</h2>
<p>Baseline och main har separata Render Static Sites och versions-taggar. HTML omvalideras med no-cache; hashade assets får ett års immutable-cache. Faktisk komprimering och CDN-leverans registreras från HTTP-huvuden. CI installerar med npm ci, bygger och kör tester, axe och Lighthouse. Efter godkänd main-kontroll väntar monitoring på rätt Render-revision innan de publicerade sajterna mäts. Samma kontroller körs dagligen, med daterade artifacts och 30 dagars historik.</p>
</section>
<section class="page">
<h1>Reflektion och verifiering</h1>
<h2>1. Bundling, minifiering och komprimering</h2>
<p>Bundling kopplar ihop moduler och beroenden i filer eller chunks. Minifiering tar bort onödig kodformatering och förkortar kod. Båda sker under produktionsbygget. Gzip/Brotli komprimerar filernas byte för HTTP-överföringen; webbläsaren packar upp dem innan koden används. Vites gzip-siffra är en beräkning, inte ett bevis på att servern faktiskt använder gzip.</p>
<h2>2. Från npm run build till synlig sida</h2>
<p>Först genereras bildvarianter och recensionssammanfattningar. Vite transformerar JSX, optimerar beroenden, minifierar och skapar hashade resurser i dist. Render bygger revisionen och publicerar filerna via CDN. Webbläsaren hämtar HTML, CSS och JS, packar upp eventuellt komprimerade svar och renderar React-appen. Andra sidmoduler och bilder hämtas vid behov.</p>
<h2>3. HTTP-cache, CDN och återbesök</h2>
<p>HTTP-cache låter webbläsaren återanvända tidigare svar enligt Cache-Control. Ett CDN kan leverera kopior nära besökaren. HTML omvalideras så att nya filnamn upptäcks, medan hashade assets kan återanvändas länge. Återbesök kan därför kräva färre överförda byte. Mätt cacheandel avser webbläsarens cache, inte andelen CDN-träffar.</p>
<h2>4. Störst förbättring och bevis</h2>
<p>Bildoptimeringen och den minskade initiala JS-leveransen står för de största verifierade filstorleksminskningarna. Den samlade mätserien visar slutresultatet. Jag kan inte tillskriva en viss åtgärd hela förändringen i Performance utan isolerade experiment. Före/efter ska därför styrkas med samma mätmetod och faktisk publicerad revision, inte bara med uppskattningar från byggloggen.</p>
<h2>5. Minskad datamängd och hållbarhet</h2>
<p>Mindre data och färre onödiga nedladdningar minskar arbetet i nätverk och webbläsare. Effektiv cache gör att samma resurser inte behöver överföras vid varje besök. Jag har mätt byte och cachebeteende; jag har inte räknat om detta till en viss mängd CO₂ utan ett separat energiunderlag.</p>
<h2>Arbetsfördelning, testning och AI-stöd</h2>
<p>Mitt ursprungliga ansvar var CI/CD, monitoring och rapporter. I slutkompletteringen har jag även genomfört och verifierat de övriga optimeringsområdena med AI-stöd. Jag tillskriver inte andra gruppmedlemmar individuella insatser som inte har verifierats. Optimeringarna finns i separata brancher och PR:er med dokumenterad egen/AI-stödd granskning.</p>
<p>Tolv automatiska tester passerar. Chrome-flöden verifierar sök, sortering, varukorg, formulär, mobil layout och tangentbord. Axe rapporterar inga fel på sju lokala sidvyer; tre lokala Lighthouse-serier om fem körningar klarar samtliga gränser. Automatisk granskning ersätter inte full manuell tillgänglighetsgranskning.</p>
<p>Codex/ChatGPT har använts för analys, kod, tester, mätning och dokumentation. Ett förslag som behövde ändras var sidvis lazy loading som gav CLS omkring 0,82. Efter korrigeringen blev lokal CLS 0. Mer information finns i AI_USAGE.md.</p>
<p class="small">Repo: github.com/nikolamiro/Produktionsoptimering<br>Baseline: fikabaren-baseline-5998.onrender.com<br>Produktion: produktionsoptimering.onrender.com<br>Detaljer: OPTIMIZATIONS.md, CHANGELOG.md och reports/README.md. Demo: reports/DEMO.md.</p>
</section></html>`
await writeFile('reports/technical-report.html', html)
console.log('Created printable technical report: reports/technical-report.html')
