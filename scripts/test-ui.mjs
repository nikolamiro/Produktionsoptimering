import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import AxeBuilder from '@axe-core/playwright'

const output = 'reports/generated/ui'
await mkdir(output, { recursive: true })
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4179', '--strictPort'], { windowsHide: true })
let serverOutput = ''
server.stdout.on('data', data => { serverOutput += data })
server.stderr.on('data', data => { serverOutput += data })
let browser

try {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (serverOutput.includes('Local')) break
    if (server.exitCode !== null) throw new Error(serverOutput)
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  browser = await chromium.launch({ channel: 'chrome', headless: true })
  const context = await browser.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  const results = []
  for (const route of ['/', '/meny', '/kontakt', '/om-oss', '/meny/kanelbulle', '/varukorg', '/saknas']) {
    await page.goto('http://127.0.0.1:4179' + route, { waitUntil: 'domcontentloaded' })
    await page.getByRole('heading', { level: 1 }).waitFor()
    const axe = await new AxeBuilder({ page }).analyze()
    results.push({ route, violations: axe.violations })
    console.log(route, 'axe violations:', axe.violations.map(item => `${item.id} (${item.impact})`).join(', ') || 'none')
    assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
    assert.equal(overflow, false, `${route} has horizontal overflow`)
    const broken = await page.locator('img').evaluateAll(images => images.filter(image => image.complete && image.naturalWidth === 0).map(image => image.src))
    assert.deepEqual(broken, [], `Broken images on ${route}`)
  }
  await writeFile(output + '/axe.json', JSON.stringify(results, null, 2))

  await page.goto('http://127.0.0.1:4179/meny')
  await page.getByLabel('Sortera produkter').selectOption('price-desc')
  await page.getByLabel('Sök i menyn').fill('kanelbulle')
  await page.getByRole('button', { name: 'Lägg Kanelbulle i varukorgen', exact: true }).click()
  await page.goto('http://127.0.0.1:4179/varukorg')
  await page.getByRole('button', { name: 'Öka antal Kanelbulle', exact: true }).click()
  await page.getByRole('button', { name: 'Minska antal Kanelbulle', exact: true }).click()
  await page.reload()
  await page.getByRole('button', { name: 'Ta bort Kanelbulle', exact: true }).click()
  assert.ok((await page.locator('main').innerText()).includes('Varukorgen är tom'))

  await page.goto('http://127.0.0.1:4179/kontakt')
  await page.getByLabel('Namn', { exact: true }).fill('Testperson')
  await page.getByLabel('E-post', { exact: true }).fill('test@example.com')
  await page.getByLabel('Meddelande', { exact: true }).fill('Automatiskt funktionstest')
  await page.getByRole('button', { name: 'Skicka', exact: true }).click()
  await page.getByRole('status').waitFor()

  await page.goto('http://127.0.0.1:4179/')
  await page.getByRole('heading', { level: 1 }).waitFor()
  await page.keyboard.press('Tab')
  assert.equal(await page.locator('.skip-link').evaluate(element => element === document.activeElement), true)
  await page.screenshot({ path: output + '/home-mobile.png', fullPage: true })
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.screenshot({ path: output + '/home-desktop.png', fullPage: true })
  assert.deepEqual(errors, [], 'Browser runtime errors')
  const serious = results.flatMap(result => result.violations.filter(item => ['critical', 'serious'].includes(item.impact)))
  assert.deepEqual(serious.map(item => item.id), [], 'Critical or serious axe violations')
  console.log('Passed: routes, search, sort, cart, form, keyboard skip link, responsive layout and axe.')
} finally {
  if (browser) await browser.close()
  server.kill()
}
