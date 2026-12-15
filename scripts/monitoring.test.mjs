import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { once } from 'node:events'
import test from 'node:test'
import { checkSite } from './check-site.mjs'
import { median, summarize, metrics } from './summarize-lighthouse.mjs'
import { compare } from './compare-lighthouse.mjs'
import { validateSummary, getBudgetResult, renderOverview, renderRuns } from './update-report.mjs'

test('median works with odd and even numbers of measurements', () => {
  const values = [10, 2, 100, 4, 6]

  assert.equal(median(values), 6)
  assert.deepEqual(values, [10, 2, 100, 4, 6])
  assert.equal(median([40, 10, 30, 20]), 25)
})

test('median rejects empty lists and invalid measurements', () => {
  assert.throws(() => median([]))
  assert.throws(() => median([null, 1]))
})


function makeReports() {
  // Skapa små exempelrapporter så att beräkningarna kan testas utan Chrome.
  const reports = []
  const paths = ['/', '/meny', '/kontakt']

  for (const path of paths) {
    for (let value = 1; value <= 5; value++) {
      const categories = {}
      const audits = {}

      for (const key of Object.keys(metrics)) {
        const metric = metrics[key]
        if (metric.category) {
          categories[metric.category] = { score: 0.8 }
        } else {
          audits[metric.audit] = { numericValue: value }
        }
      }

      reports.push({
        filename: `${path}-${value}.json`,
        report: {
          finalUrl: `https://baseline.example${path}`,
          fetchTime: '2026-12-10T10:00:00Z',
          lighthouseVersion: '0.test',
          configSettings: {
            formFactor: 'mobile',
            throttlingMethod: 'simulate',
          },
          categories: categories,
          audits: audits,
        },
      })
    }
  }
  return reports
}

test('summary calculates medians and converts scores to 0–100', () => {
  const reports = makeReports()
  const result = summarize(reports)

  assert.equal(result.pages.length, 3)
  assert.equal(result.pages[0].medians.performance, 80)
  assert.equal(result.pages[0].medians.lcp, 3)
})

test('summary rejects missing runs and failed Lighthouse reports', () => {
  const reports = makeReports()
  const incompleteReports = reports.slice(1)
  assert.throws(() => summarize(incompleteReports), /expected 5/)

  reports[0].report.runtimeError = { message: 'Page failed' }
  assert.throws(() => summarize(reports), /Page failed/)
})

test('summary rejects mixed profiles and missing measurements', () => {
  const mixedReports = makeReports()
  mixedReports[0].report.configSettings.formFactor = 'desktop'
  assert.throws(() => summarize(mixedReports), /mix different/)

  const reports = makeReports()
  reports[0].report.audits['largest-contentful-paint'].numericValue = null
  assert.throws(() => summarize(reports), /invalid lcp/)
})

test('comparison treats higher scores and lower times as improvements', () => {
  const baseline = summarize(makeReports())
  const optimized = summarize(makeReports())
  optimized.environment.origin = 'https://optimized.example'
  optimized.pages[0].medians.performance = 90
  optimized.pages[0].medians.lcp = 1.5

  const rows = compare(baseline, optimized)
  const performanceRow = rows.find(row => row.path === '/' && row.key === 'performance')
  const lcpRow = rows.find(row => row.path === '/' && row.key === 'lcp')

  assert.equal(performanceRow.improvementPercent, 12.5)
  assert.equal(lcpRow.improvementPercent, 50)
})

test('comparison handles zero baselines and rejects different profiles', () => {
  const baseline = summarize(makeReports())
  const optimized = summarize(makeReports())
  baseline.pages[0].medians.cls = 0

  const rows = compare(baseline, optimized)
  const clsRow = rows.find(row => row.path === '/' && row.key === 'cls')
  assert.equal(clsRow.improvementPercent, null)

  optimized.environment.formFactor = 'desktop'
  assert.throws(() => compare(baseline, optimized), /settings differ/)
})

test('saved report validation rejects changed medians and missing measurements', () => {
  const summary = summarize(makeReports())
  summary.schemaVersion = 1
  validateSummary(summary)

  summary.pages[0].medians.lcp = 999
  assert.throws(() => validateSummary(summary), /saved median/)
  summary.pages[0].medians.lcp = 3

  summary.pages[0].runs.pop()
  assert.throws(() => validateSummary(summary), /expected 5/)
  assert.throws(() => validateSummary(null), /Expected a Lighthouse summary/)
})

test('budget results include the boundary and distinguish scores from timings', () => {
  assert.equal(getBudgetResult('performance', 80).result, 'Godkänd')
  assert.equal(getBudgetResult('performance', 79).result, 'Ej godkänd')
  assert.equal(getBudgetResult('lcp', 2500).result, 'Godkänd')
  assert.equal(getBudgetResult('lcp', 2501).result, 'Ej godkänd')
  assert.equal(getBudgetResult('cls', 0.1).result, 'Godkänd')
  assert.equal(getBudgetResult('cls', 0.11).result, 'Ej godkänd')
  assert.equal(getBudgetResult('tbt', 200).result, 'Godkänd')
  assert.equal(getBudgetResult('tbt', 201).result, 'Ej godkänd')
  assert.equal(getBudgetResult('seo', 70).result, 'Ingen gräns')
})

test('overview distinguishes missing after measurements from a completed comparison', () => {
  const baseline = summarize(makeReports())
  const withoutAfter = renderOverview(baseline, null)
  assert.ok(withoutAfter.includes('Eftermätning saknas'))
  assert.ok(!withoutAfter.includes('## Efter optimering'))

  const optimized = summarize(makeReports())
  const withAfter = renderOverview(baseline, optimized)
  assert.ok(withAfter.includes('## Efter optimering'))
  assert.ok(withAfter.includes('[jämförelsen](comparison.md)'))
})

test('per-run table includes each measurement before the median', () => {
  const summary = summarize(makeReports())
  const markdown = renderRuns(summary)
  assert.ok(markdown.includes('| / | LCP ms | 1.00 | 2.00 | 3.00 | 4.00 | 5.00 | 3.00 |'))
})

test('site checks detect HTTP errors, incorrect HTML and timeouts', async t => {
  let behavior = 'ok'

  const server = createServer((request, response) => {
    // Låt testservern ge olika svar för att prova hur övervakningen hanterar fel.
    if (behavior === 'timeout') {
      return
    }

    response.setHeader('content-type', 'text/html')
    if (behavior === 'http-error' && request.url === '/meny') {
      response.statusCode = 503
    }

    if (behavior === 'soft-error') {
      response.end('<html>Service unavailable</html>')
    } else {
      response.end('<html><div id="root"></div></html>')
    }
  })

  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => {
    // Stäng även anslutningar som testet med timeout har lämnat öppna.
    server.closeAllConnections()
    server.close()
  })

  const port = server.address().port
  const url = `http://127.0.0.1:${port}`

  const healthySite = await checkSite(url)
  assert.equal(healthySite.ok, true)

  behavior = 'http-error'
  const failedSite = await checkSite(url)
  assert.equal(failedSite.ok, false)
  assert.equal(failedSite.results.length, 3)
  const failedPage = failedSite.results.find(page => page.status === 503)
  assert.equal(failedPage.url, `${url}/meny`)

  behavior = 'soft-error'
  const incorrectHtml = await checkSite(url)
  assert.equal(incorrectHtml.ok, false)

  behavior = 'timeout'
  const timedOutSite = await checkSite(url, { timeoutMs: 20 })
  assert.equal(timedOutSite.ok, false)
  assert.equal(timedOutSite.results.length, 3)
  for (const page of timedOutSite.results) {
    assert.ok(page.error)
  }

  await assert.rejects(checkSite('file:///etc/hosts'), /HTTP/)
})
