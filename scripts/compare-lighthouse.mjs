import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { metrics, formatValue } from './summarize-lighthouse.mjs'

export function compare(baseline, optimized) {

  // Sajterna har olika adresser, men övriga mätinställningar måste vara lika.
  const baselineSettings = Object.assign({}, baseline.environment)
  const optimizedSettings = Object.assign({}, optimized.environment)
  delete baselineSettings.origin
  delete optimizedSettings.origin

  if (JSON.stringify(baselineSettings) !== JSON.stringify(optimizedSettings)) {
    throw new Error('Measurement settings differ; measure both versions in the same environment')
  }
  if (baseline.pages.length !== optimized.pages.length) {
    throw new Error('Route sets differ')
  }

  const rows = []
  for (const before of baseline.pages) {
    // Jämför samma sida före och efter optimeringen.
    const after = optimized.pages.find(page => page.path === before.path)
    if (!after || before.runs.length !== after.runs.length) {
      throw new Error(`Missing route or different run count: ${before.path}`)
    }

    for (const key of Object.keys(metrics)) {
      const metric = metrics[key]
      const beforeValue = before.medians[key]
      const afterValue = after.medians[key]

      if (!Number.isFinite(beforeValue) || !Number.isFinite(afterValue)) {
        throw new Error(`Invalid ${key} for ${before.path}`)
      }

      // En negativ skillnad betyder att värdet har minskat efter optimeringen.
      const difference = afterValue - beforeValue
      let improvementPercent = null

     
      // Undvik division med noll när procentuell förbättring beräknas.
      if (beforeValue !== 0) {
        // Högre poäng är bättre, medan lägre tider och CLS är bättre.
        if (metric.higherIsBetter) {
          improvementPercent = ((afterValue - beforeValue) / beforeValue) * 100
        } else {
          improvementPercent = ((beforeValue - afterValue) / beforeValue) * 100
        }
      }

      rows.push({
        path: before.path,
        key: key,
        metric: metric.title,
        unit: metric.unit,
        baseline: beforeValue,
        optimized: afterValue,
        delta: difference,
        improvementPercent: improvementPercent,
      })
    }
  }
  return rows
}

export function renderComparison(baseline, optimized) {
  // Samma tabell används av jämförelsekommandot och den sparade rapporten.
  const rows = compare(baseline, optimized)

  const lines = [
    '# Före och efter optimering',
    '',
    `Baseline: ${baseline.label}, ${baseline.environment.origin}, mätt ${baseline.measuredFrom}.`,
    '',
    `Efter: ${optimized.label}, ${optimized.environment.origin}, mätt ${optimized.measuredFrom}.`,
    '',
    'Positiv förbättring betyder högre kategoripoäng eller lägre LCP/FCP/CLS/TBT. Δ = efter − före. Noll i baseline ger ingen procentberäkning.',
    '',
    '| Sida | Mätvärde | Före | Efter | Δ | Förbättring (%) |',
    '| --- | --- | ---: | ---: | ---: | ---: |',
  ]

  for (const row of rows) {
    const before = formatValue(row.key, row.baseline)
    const after = formatValue(row.key, row.optimized)
    const difference = formatValue(row.key, row.delta)
    let improvement = '—'
    if (row.improvementPercent !== null) {
      improvement = row.improvementPercent.toFixed(2)
    }
    lines.push(`| ${row.path} | ${row.metric} ${row.unit} | ${before} | ${after} | ${difference} | ${improvement} |`)
  }
  lines.push('')

  return lines.join('\n')
}

async function main() {
  const argumentsResult = parseArgs({
    options: {
      baseline: { type: 'string' },
      optimized: { type: 'string' },
      output: { type: 'string', default: 'reports/generated/comparison.md' },
    },
  })
  const options = argumentsResult.values

  if (!options.baseline || !options.optimized) {
    throw new Error('Pass --baseline and --optimized summary.json paths')
  }

  const baselineFile = await readFile(options.baseline, 'utf8')
  const optimizedFile = await readFile(options.optimized, 'utf8')
  const baseline = JSON.parse(baselineFile)
  const optimized = JSON.parse(optimizedFile)
  const markdown = renderComparison(baseline, optimized)
  await mkdir(dirname(options.output), { recursive: true })
  await writeFile(options.output, markdown)
  console.log(markdown)
}

// Kör bara kommandot direkt; importer ska inte skriva rapportfiler.
if (process.argv[1]) {
  const scriptUrl = pathToFileURL(resolve(process.argv[1])).href
  if (import.meta.url === scriptUrl) {
    main().catch(error => {
      console.error(error.message)
      process.exitCode = 1
    })
  }
}
