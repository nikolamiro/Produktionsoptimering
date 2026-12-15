import { readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import config from '../lighthouserc.cjs'
import { median, metrics, formatValue } from './summarize-lighthouse.mjs'
import { renderComparison } from './compare-lighthouse.mjs'

export function validateSummary(summary) {
  // Kontrollera att underlaget har det format som rapportskriptet skapar.
  if (!summary || summary.schemaVersion !== 1 || !summary.environment || !Array.isArray(summary.pages)) {
    throw new Error('Expected a Lighthouse summary.json created by npm run reports')
  }

  const expectedRuns = config.ci.collect.numberOfRuns
  if (summary.pages.length !== config.ci.collect.url.length) {
    throw new Error('The saved summary has the wrong number of pages')
  }

  for (const url of config.ci.collect.url) {
    const path = new URL(url).pathname
    const page = summary.pages.find(page => page.path === path)
    if (!page || !Array.isArray(page.runs) || page.runs.length !== expectedRuns) {
      throw new Error(`${path}: expected ${expectedRuns} runs in the saved summary`)
    }

    for (const key of Object.keys(metrics)) {
      const values = []
      for (const run of page.runs) {
        values.push(run.values?.[key])
      }
      // Räkna om medianen så att felaktigt ändrade sammanställningar upptäcks.
      const calculatedMedian = median(values)
      if (page.medians?.[key] !== calculatedMedian) {
        throw new Error(`${path}: saved median for ${key} does not match the measurements`)
      }
    }
  }
}

export function getBudgetResult(key, value) {
  const metric = metrics[key]
  let audit = metric.audit
  if (metric.category) {
    audit = `categories:${metric.category}`
  }

  // Läs samma gränser som CI använder så att rapporten ger samma bedömning.
  const assertion = config.ci.assert.assertions[audit]
  if (!assertion) {
    return { limit: '—', result: 'Ingen gräns' }
  }

  const options = assertion[1]
  let limit
  let passed
  if (options.minScore !== undefined) {
    // Även gränsen för kategoripoäng behöver räknas om till skalan 0–100.
    const minimumScore = options.minScore * 100
    limit = `≥ ${formatValue(key, minimumScore)}`
    passed = value >= minimumScore
  } else {
    limit = `≤ ${formatValue(key, options.maxNumericValue)}`
    passed = value <= options.maxNumericValue
  }

  if (passed) {
    return { limit: limit, result: 'Godkänd' }
  }
  return { limit: limit, result: 'Ej godkänd' }
}

export function renderOverview(baseline, optimized) {
  const lines = [
    '# Mätresultat och medianer',
    '',
    'Skapad från sparade summary.json med `npm run reports:update`.',
    'Medianerna kontrolleras mot de enskilda mätvärdena innan rapporten skrivs.',
    '',
    'Gränserna läses från lighthouserc.cjs. Alla poäng visas på skalan 0–100.',
    '',
  ]

  // Ta bara med efterresultat när en verklig eftermätning har lästs in.
  const datasets = [{ title: 'Baseline', folder: 'baseline', summary: baseline }]
  if (optimized) {
    datasets.push({ title: 'Efter optimering', folder: 'optimized', summary: optimized })
  }

  for (const dataset of datasets) {
    const summary = dataset.summary
    lines.push(`## ${dataset.title}`)
    lines.push('')
    lines.push(`Källa: ${summary.environment.origin}. Mätt: ${summary.measuredFrom} – ${summary.measuredTo}.`)
    lines.push('')
    lines.push(`Lighthouse ${summary.environment.lighthouseVersion}, ${summary.environment.formFactor}, ${summary.environment.throttlingMethod}.`)
    lines.push('')
    lines.push(`Uppgiven källrevision: ${summary.sourceCommit || 'ej registrerad – verifiera publicerad revision i Render'}.`)
    lines.push('')
    lines.push(`[Enskilda körningar](${dataset.folder}/runs.md) · [Mätdata och metadata](${dataset.folder}/summary.json)`)
    lines.push('')
    lines.push('| Sida | Mätvärde | Median | Gräns | Resultat |')
    lines.push('| --- | --- | ---: | ---: | --- |')

    for (const page of summary.pages) {
      for (const key of Object.keys(metrics)) {
        const metric = metrics[key]
        const value = page.medians[key]
        const budget = getBudgetResult(key, value)
        const title = `${metric.title} ${metric.unit}`.trim()
        lines.push(`| ${page.path} | ${title} | ${formatValue(key, value)} | ${budget.limit} | ${budget.result} |`)
      }
    }
    lines.push('')
  }

  lines.push('## Före och efter')
  lines.push('')
  if (optimized) {
    lines.push('Båda mätserierna finns. Se [jämförelsen](comparison.md) för förändring per sida och mätvärde.')
    lines.push('Kontrollera att rätt revision var publicerad vid respektive mätning innan resultatet används i inlämningen.')
  } else {
    lines.push('Eftermätning saknas. Inga förbättringsvärden redovisas ännu.')
    lines.push('Spara en verklig eftermätning i optimized/summary.json och kör kommandot igen.')
  }
  lines.push('')
  lines.push('Den sparade lokala baslinjens ursprung beskrivs i [baseline/README.md](baseline/README.md).')
  lines.push('Metod och instruktioner finns i [README.md](README.md).')
  lines.push('')
  return lines.join('\n')
}

export function renderRuns(summary) {
  // Visa alla fem värden bredvid medianen så att beräkningen går att följa.
  const lines = [
    `# Enskilda mätningar: ${summary.label}`,
    '',
    'Värdena kommer från summary.json. Tabeller avrundas; medianen beräknas med full precision.',
    'Mätning 1–5 följer ordningen i underlaget och är inte sorterade efter resultat.',
    '',
    '| Sida | Mätvärde | 1 | 2 | 3 | 4 | 5 | Median |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |',
  ]

  for (const page of summary.pages) {
    for (const key of Object.keys(metrics)) {
      const metric = metrics[key]
      let row = `| ${page.path} | ${metric.title} ${metric.unit} |`
      for (const run of page.runs) {
        row += ` ${formatValue(key, run.values[key])} |`
      }
      row += ` ${formatValue(key, page.medians[key])} |`
      lines.push(row)
    }
  }
  lines.push('')
  return lines.join('\n')
}

async function main() {
  const argumentsResult = parseArgs({
    options: {
      directory: { type: 'string', default: 'reports' },
    },
  })
  const directory = argumentsResult.values.directory
  const baseline = JSON.parse(await readFile(join(directory, 'baseline/summary.json'), 'utf8'))
  validateSummary(baseline)

  let optimized = null
  try {
    const data = await readFile(join(directory, 'optimized/summary.json'), 'utf8')
    optimized = JSON.parse(data)
    validateSummary(optimized)
  } catch (error) {
    // En saknad eftermätning är tillåten. Trasig JSON och andra fel ska stoppas.
    if (error.code !== 'ENOENT') {
      throw error
    }
  }

  // Kontrollera även att mätmiljöerna matchar innan några rapporter skrivs över.
  let comparison = '# Före och efter optimering\n\nEftermätning saknas. Ingen jämförelse har beräknats.\n'
  if (optimized) {
    comparison = renderComparison(baseline, optimized)
  }

  await writeFile(join(directory, 'summary.md'), renderOverview(baseline, optimized))
  await writeFile(join(directory, 'baseline/runs.md'), renderRuns(baseline))
  if (optimized) {
    await writeFile(join(directory, 'optimized/runs.md'), renderRuns(optimized))
  }
  await writeFile(join(directory, 'comparison.md'), comparison)
  console.log(`Updated ${directory}/summary.md, per-run tables and comparison.md`)
}

// Tester kan importera funktionerna utan att de sparade rapporterna skrivs över.
if (process.argv[1]) {
  const scriptUrl = pathToFileURL(resolve(process.argv[1])).href
  if (import.meta.url === scriptUrl) {
    main().catch(error => {
      console.error(error.message)
      process.exitCode = 1
    })
  }
}
