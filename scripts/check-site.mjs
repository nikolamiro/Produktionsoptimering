import { mkdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import config from '../lighthouserc.cjs'

export async function checkSite(baseUrl, options = {}) {
  // Avbryt en sidkontroll om servern inte svarar inom 15 sekunder.
  const timeoutMs = options.timeoutMs ?? 15000
  const base = new URL(baseUrl)

  if (base.protocol !== 'https:' && base.protocol !== 'http:') {
    throw new Error('Use an HTTP(S) site URL without credentials')
  }
  if (base.username || base.password) {
    throw new Error('Use an HTTP(S) site URL without credentials')
  }

  const results = []

  for (const localUrl of config.ci.collect.url) {
    // Använd samma sidvägar som i Lighthouse, men på den publicerade sajten.
    const pagePath = new URL(localUrl).pathname
    const url = new URL(pagePath, base).href
    const startTime = performance.now()

    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(timeoutMs),
      })
      const contentType = response.headers.get('content-type') || ''
      const html = await response.text()
      // HTTP 200 räcker inte: svaret ska också innehålla appens HTML.
      const statusIsOk = response.status === 200
      const isHtml = contentType.includes('text/html')
      const hasRoot = /id=["']root["']/.test(html)
      const ok = statusIsOk && isHtml && hasRoot

      const pageResult = {
        url: url,
        finalUrl: response.url,
        status: response.status,
        contentType: contentType,
        ok: ok,
        durationMs: Math.round(performance.now() - startTime),
      }

      if (!ok) {
        pageResult.error = 'Expected HTTP 200 and the app HTML with a root element'
      }
      results.push(pageResult)
    } catch (error) {
      // Spara felet och fortsätt med nästa sida så att alla sidor kontrolleras.
      results.push({
        url: url,
        ok: false,
        durationMs: Math.round(performance.now() - startTime),
        error: error.message,
      })
    }
  }

  let allPagesOk = true
  for (const page of results) {
    if (!page.ok) {
      allPagesOk = false
    }
  }

  return {
    checkedAt: new Date().toISOString(),
    site: base.origin,
    ok: allPagesOk,
    results: results,
  }
}

async function main() {
  const baseUrl = process.env.MONITOR_URL
  if (!baseUrl) {
    throw new Error('Set MONITOR_URL to the deployed site URL')
  }

  const outputFolder = resolve(process.env.MONITOR_OUTPUT || 'reports/generated/monitoring')
  const result = await checkSite(baseUrl)
  await mkdir(outputFolder, { recursive: true })

  const json = JSON.stringify(result, null, 2) + '\n'
  // JSON används som underlag och Markdown ger en läsbar rapport.
  await writeFile(join(outputFolder, 'availability.json'), json)

  const lines = [
    '## Tillgänglighetskontroll',
    '',
    `Kontrollerad: ${result.checkedAt}`,
    '',
    '| URL | HTTP-status | Svarstid (ms) | Resultat |',
    '| --- | ---: | ---: | --- |',
  ]

  for (const page of result.results) {
    const status = page.status ?? '—'
    let message = 'FEL'
    if (page.ok) {
      message = 'OK'
    }
    lines.push(`| ${page.url} | ${status} | ${page.durationMs} | ${message} |`)
  }

  lines.push('')
  for (const page of result.results) {
    if (!page.ok) {
      lines.push(`- ${page.url}: ${page.error}`)
    }
  }
  lines.push('')

  const markdown = lines.join('\n')
  await writeFile(join(outputFolder, 'availability.md'), markdown)

  if (process.env.GITHUB_STEP_SUMMARY) {
    // Visa rapporten direkt på sammanfattningssidan för Actions-körningen.
    await writeFile(process.env.GITHUB_STEP_SUMMARY, markdown, { flag: 'a' })
  }

  console.log(markdown)
  if (!result.ok) {
    // Felkoden gör att GitHub Actions markerar jobbet som misslyckat.
    process.exitCode = 1
  }
}


// Starta bara kommandot när filen körs direkt, inte när tester importerar den.
if (process.argv[1]) {
  const scriptUrl = pathToFileURL(resolve(process.argv[1])).href
  if (import.meta.url === scriptUrl) {
    main().catch(error => {
      console.error(error.message)
      process.exitCode = 1
    })
  }
}
