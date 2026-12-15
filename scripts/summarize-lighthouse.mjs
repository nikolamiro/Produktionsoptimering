import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import config from '../lighthouserc.cjs'

// Kopplar rapportens namn till rätt kategori eller mätvärde i Lighthouse-filen.
export const metrics = {
  performance: { title: 'Performance', unit: 'poäng', category: 'performance', higherIsBetter: true },
  accessibility: { title: 'Accessibility', unit: 'poäng', category: 'accessibility', higherIsBetter: true },
  bestPractices: { title: 'Best practices', unit: 'poäng', category: 'best-practices', higherIsBetter: true },
  seo: { title: 'SEO', unit: 'poäng', category: 'seo', higherIsBetter: true },
  fcp: { title: 'FCP', unit: 'ms', audit: 'first-contentful-paint' },
  lcp: { title: 'LCP', unit: 'ms', audit: 'largest-contentful-paint' },
  cls: { title: 'CLS', unit: '', audit: 'cumulative-layout-shift' },
  tbt: { title: 'TBT', unit: 'ms', audit: 'total-blocking-time' },
}

export function median(values) {
  if (values.length === 0) {
    throw new Error('Median requires finite numeric values')
  }
  for (const value of values) {
    if (!Number.isFinite(value)) {
      throw new Error('Median requires finite numeric values')
    }
  }

  // Sortera en kopia så att de ursprungliga mätvärdena behåller sin ordning.
  const sortedValues = values.slice()
  sortedValues.sort((a, b) => a - b)
  const middle = Math.floor(sortedValues.length / 2)

  if (sortedValues.length % 2 === 1) {
    // Vid fem mätningar är det tredje värdet medianen.
    return sortedValues[middle]
  }
  // Vid ett jämnt antal värden används medelvärdet av de två i mitten.
  return (sortedValues[middle - 1] + sortedValues[middle]) / 2
}

export function summarize(reports, options = {}) {
  const expectedRuns = options.expectedRuns ?? config.ci.collect.numberOfRuns
  const pages = []

  for (const url of config.ci.collect.url) {
    // Samla körningarna per sida så att olika sidor inte får en gemensam median.
    pages.push({
      path: new URL(url).pathname,
      runs: [],
      medians: {},
    })
  }

  let environment

  for (const file of reports) {
    const report = file.report
    const filename = file.filename

    if (report.runtimeError) {
      throw new Error(`${filename}: ${report.runtimeError.message}`)
    }

    const url = new URL(report.finalUrl)
    const page = pages.find(page => page.path === url.pathname)
    if (!page) {
      throw new Error(`${filename}: unexpected route ${url.pathname}`)
    }
    if (!report.fetchTime || !Number.isFinite(Date.parse(report.fetchTime))) {
      throw new Error(`${filename}: invalid fetchTime`)
    }
    if (!report.lighthouseVersion || !report.configSettings) {
      throw new Error(`${filename}: missing measurement settings`)
    }

    const settings = {
      origin: url.origin,
      lighthouseVersion: report.lighthouseVersion,
      userAgent: report.environment?.hostUserAgent || report.userAgent,
      formFactor: report.configSettings.formFactor,
      throttlingMethod: report.configSettings.throttlingMethod,
      throttling: report.configSettings.throttling,
      screenEmulation: report.configSettings.screenEmulation,
    }

    // Resultat från olika mätmiljöer ska inte blandas i samma mätserie.
    if (environment && JSON.stringify(settings) !== JSON.stringify(environment)) {
      throw new Error('Reports mix different origins, versions or measurement settings')
    }
    environment = settings

    const values = {}
    for (const key of Object.keys(metrics)) {
      const metric = metrics[key]
      let value

      if (metric.category) {
        value = report.categories?.[metric.category]?.score
      } else {
        value = report.audits?.[metric.audit]?.numericValue
      }

      if (!Number.isFinite(value)) {
        throw new Error(`${filename}: missing or invalid ${key}`)
      }

      
      // Lighthouse ger kategoripoäng mellan 0 och 1. Rapporten visar 0 till 100.
      if (metric.category) {
        value = value * 100
      }
      values[key] = value
    }

    page.runs.push({
      filename: filename,
      sha256: file.sha256,
      url: report.finalUrl,
      measuredAt: report.fetchTime,
      values: values,
    })
  }

  for (const page of pages) {
    if (page.runs.length !== expectedRuns) {
      throw new Error(`${page.path}: expected ${expectedRuns} runs, found ${page.runs.length}`)
    }

    // Beräkna en egen median för varje mätvärde på den här sidan.
    for (const key of Object.keys(metrics)) {
      const measurements = []
      for (const run of page.runs) {
        measurements.push(run.values[key])
      }
      page.medians[key] = median(measurements)
    }
  }

  return {
    environment: environment,
    pages: pages,
  }
}

export function formatValue(key, value) {
  // CLS behöver fler decimaler eftersom värdet ofta ligger nära noll.
  if (key === 'cls') {
    return value.toFixed(4)
  }
  return value.toFixed(2)
}

export function renderSummary(summary) {
  const lines = [
    `## Lighthouse: ${summary.label}`,
    '',
    `Mätt: ${summary.measuredFrom} – ${summary.measuredTo}`,
    '',
    `Källrevision: ${summary.sourceCommit || 'ej angiven'}. Verktygsrevision: ${summary.toolingCommit || 'ej angiven'}.`,
    '',
    `Källa: ${summary.environment.origin}. Lighthouse ${summary.environment.lighthouseVersion}, ${summary.environment.formFactor}, ${summary.environment.throttlingMethod}.`,
    '',
    'Median per mätvärde och sida. Kategoripoäng visas på skalan 0–100.',
    '',
  ]

  let heading = '| Sida | Körningar |'
  let separator = '| --- | ---: |'

  for (const key of Object.keys(metrics)) {
    const metric = metrics[key]
    let title = metric.title
    if (metric.unit) {
      title += ` (${metric.unit})`
    }
    heading += ` ${title} |`
    separator += ' ---: |'
  }
  lines.push(heading)
  lines.push(separator)

  for (const page of summary.pages) {
    let row = `| ${page.path} | ${page.runs.length} |`
    for (const key of Object.keys(metrics)) {
      row += ` ${formatValue(key, page.medians[key])} |`
    }
    lines.push(row)
  }

  lines.push('')
  lines.push('Full precision, enskilda mätvärden och SHA-256 för råfilerna finns i summary.json.')
  lines.push('')
  return lines.join('\n')
}

async function main() {
  const argumentsResult = parseArgs({
    options: {
      input: { type: 'string', default: '.lighthouseci' },
      output: { type: 'string', default: 'reports/generated/local' },
      label: { type: 'string', default: 'local' },
      'source-commit': { type: 'string' },
    },
  })
  const options = argumentsResult.values

  const filenames = await readdir(options.input)
  filenames.sort()
  const reports = []

  for (const filename of filenames) {
    // Hoppa över HTML-filer och andra JSON-filer som inte är rårapporter.
    if (!/^lhr-.*\.json$/.test(filename)) {
      continue
    }

    const data = await readFile(join(options.input, filename))
    // Kontrollsumman kan senare användas för att identifiera originalfilen.
    const hash = createHash('sha256').update(data).digest('hex')
    reports.push({
      filename: filename,
      sha256: hash,
      report: JSON.parse(data),
    })
  }

  const result = summarize(reports)
  const dates = []
  for (const page of result.pages) {
    for (const run of page.runs) {
      dates.push(run.measuredAt)
    }
  }
  dates.sort()

  let toolingCommit = null
  try {
    toolingCommit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
  } catch {
    // Nedladdade rapporter kan sammanställas även utanför ett Git-repo.
    toolingCommit = null
  }

  let workflowRun = null
  if (process.env.GITHUB_RUN_ID) {
    workflowRun = `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
  }

  const summary = {
    schemaVersion: 1,
    label: options.label,
    generatedAt: new Date().toISOString(),
    sourceCommit: options['source-commit'] || null,
    toolingCommit: toolingCommit,
    workflowRun: workflowRun,
    measuredFrom: dates[0],
    measuredTo: dates[dates.length - 1],
    environment: result.environment,
    pages: result.pages,
  }

  await mkdir(options.output, { recursive: true })
  const markdown = renderSummary(summary)
  const json = JSON.stringify(summary, null, 2) + '\n'
  await writeFile(join(options.output, 'summary.json'), json)
  await writeFile(join(options.output, 'summary.md'), markdown)

  if (process.env.GITHUB_STEP_SUMMARY) {
    await writeFile(process.env.GITHUB_STEP_SUMMARY, markdown, { flag: 'a' })
  }
  console.log(markdown)
}

// Importer ska kunna använda funktionerna utan att starta rapportkommandot.
if (process.argv[1]) {
  const scriptUrl = pathToFileURL(resolve(process.argv[1])).href
  if (import.meta.url === scriptUrl) {
    main().catch(error => {
      console.error(error.message)
      process.exitCode = 1
    })
  }
}
