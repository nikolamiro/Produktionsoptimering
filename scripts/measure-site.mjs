import lighthouse from 'lighthouse'
import { launch } from 'chrome-launcher'
import { chromium } from 'playwright-core'
import AxeBuilder from '@axe-core/playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { summarize, renderSummary, median } from './summarize-lighthouse.mjs'

const { values } = parseArgs({ options: {
  url: { type: 'string' }, label: { type: 'string', default: 'measurement' },
  output: { type: 'string', default: 'reports/generated/measurement' },
  mode: { type: 'string', default: 'both' }, runs: { type: 'string', default: '5' },
} })
if (!values.url) throw new Error('Pass --url with the deployed or local production URL')
if (!['cold', 'warm', 'both'].includes(values.mode)) throw new Error('Mode must be cold, warm or both')
const runCount = Number(values.runs)
if (!Number.isInteger(runCount) || runCount < 5) throw new Error('At least five runs are required')
const modes = values.mode === 'both' ? ['cold', 'warm'] : [values.mode]
const base = new URL(values.url)
if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password) throw new Error('Use an HTTP(S) URL without credentials')
let toolingCommit = null
try { toolingCommit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim() } catch {}

async function publishedCommit() {
  try {
    const response = await fetch(new URL('/version.json', base), { cache: 'no-store' })
    const version = await response.json()
    return version.commit || null
  } catch { return null }
}
const sourceCommit = await publishedCommit()

for (const mode of modes) {
  const output = `${values.output}/${mode}`
  await mkdir(output + '/raw', { recursive: true })
  const reports = []
  const details = []
  const axeResults = []
  for (const route of ['/', '/meny', '/kontakt']) {
    const url = new URL(route, base).href
    const response = await fetch(url, { signal: AbortSignal.timeout(20000) })
    if (response.status !== 200) throw new Error(`${url}: HTTP ${response.status}, check the Render rewrite`)
    const chrome = await launch({ chromeFlags: ['--headless=new', '--disable-gpu'] })
    try {
      // Vid varmt cacheläge återanvänds samma Chrome-profil efter en omätt förladdning.
      if (mode === 'warm') {
        const prime = await lighthouse(url, {
          port: chrome.port, output: 'json', logLevel: 'error', formFactor: 'mobile',
          throttlingMethod: 'simulate', disableStorageReset: false, maxWaitForLoad: 45000,
        })
        if (prime.lhr.runtimeError) throw new Error(prime.lhr.runtimeError.message)
      }
      for (let run = 1; run <= runCount; run++) {
        console.log(`${values.label} ${mode} ${route} ${run}/${runCount}`)
        const result = await lighthouse(url, {
          port: chrome.port, output: ['json', 'html'], logLevel: 'error',
          formFactor: 'mobile', throttlingMethod: 'simulate', disableStorageReset: mode === 'warm',
          maxWaitForLoad: 45000,
        })
        const report = result.lhr
        if (report.runtimeError) throw new Error(report.runtimeError.message)
        const name = `lhr-${route.replaceAll('/', '') || 'home'}-${run}`
        const json = JSON.stringify(report)
        await writeFile(`${output}/raw/${name}.json`, json)
        await writeFile(`${output}/raw/${name}.html`, result.report[1])
        reports.push({ filename: name + '.json', sha256: createHash('sha256').update(json).digest('hex'), report })
        const resources = report.audits['resource-summary'].details.items
        const requests = report.audits['network-requests'].details.items
        const total = resources.find(row => row.resourceType === 'total')
        const scripts = requests.filter(row => row.resourceType === 'Script')
        const cached = requests.filter(row => row.cache && row.cache !== 'none')
        details.push({ path: route, run, ttfb: report.audits['server-response-time'].numericValue,
          transferBytes: total.transferSize, requests: total.requestCount,
          javascriptBytes: scripts.reduce((sum, row) => sum + row.resourceSize, 0),
          javascriptTransferBytes: scripts.reduce((sum, row) => sum + row.transferSize, 0),
          cacheShare: requests.length ? cached.length / requests.length : 0,
        })
      }
      const browser = await chromium.connectOverCDP(`http://127.0.0.1:${chrome.port}`)
      const context = await browser.newContext({ viewport: { width: 412, height: 823 }, isMobile: true, deviceScaleFactor: 1.75 })
      const page = await context.newPage()
      await page.goto(url, { waitUntil: 'domcontentloaded' })
      await page.locator('#root').waitFor()
      await page.waitForTimeout(1000)
      const axe = await new AxeBuilder({ page }).analyze()
      axeResults.push({ path: route, violations: axe.violations })
      await context.close()
      await browser.close()
    } finally { await chrome.kill() }
  }
  const data = summarize(reports, { expectedRuns: runCount })
  const dates = reports.map(item => item.report.fetchTime).sort()
  const summary = { schemaVersion: 1, label: `${values.label}-${mode}`, generatedAt: new Date().toISOString(),
    measuredFrom: dates[0], measuredTo: dates.at(-1), sourceCommit, toolingCommit,
    cacheMode: mode, ...data,
  }
  for (const page of summary.pages) {
    const rows = details.filter(row => row.path === page.path)
    page.deliveryMedians = {}
    for (const key of ['ttfb', 'transferBytes', 'requests', 'javascriptBytes', 'javascriptTransferBytes', 'cacheShare']) {
      page.deliveryMedians[key] = median(rows.map(row => row[key]))
    }
    page.deliveryRuns = rows
    page.axeViolations = axeResults.find(row => row.path === page.path).violations.length
    page.axeSerious = axeResults.find(row => row.path === page.path).violations.filter(row => ['critical', 'serious'].includes(row.impact)).length
  }
  let markdown = renderSummary(summary)
  markdown += '\n| Sida | TTFB ms | Överfört byte | Requests | JS byte | JS överfört byte | Cacheandel | Axe-fel | Allvarliga/kritiska |\n| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |\n'
  for (const page of summary.pages) {
    const d = page.deliveryMedians
    markdown += `| ${page.path} | ${d.ttfb.toFixed(2)} | ${d.transferBytes} | ${d.requests} | ${d.javascriptBytes} | ${d.javascriptTransferBytes} | ${(d.cacheShare * 100).toFixed(2)}% | ${page.axeViolations} | ${page.axeSerious} |\n`
  }
  if (sourceCommit && await publishedCommit() !== sourceCommit) throw new Error('Deployment changed during measurement; rerun the series')
  await writeFile(output + '/summary.json', JSON.stringify(summary, null, 2))
  await writeFile(output + '/summary.md', markdown)
  await writeFile(output + '/axe.json', JSON.stringify(axeResults, null, 2))
  console.log(markdown)
}
