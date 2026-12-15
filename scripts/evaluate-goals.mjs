import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'
import { renderComparison } from './compare-lighthouse.mjs'

const { values } = parseArgs({ options: {
  baseline: { type: 'string' }, optimized: { type: 'string' }, output: { type: 'string', default: 'reports/generated/goals' },
} })
if (!values.baseline || !values.optimized) throw new Error('Pass --baseline and --optimized summary.json paths')
const before = JSON.parse(await readFile(values.baseline, 'utf8'))
const after = JSON.parse(await readFile(values.optimized, 'utf8'))
if (before.cacheMode !== after.cacheMode) throw new Error('Compare the same cache mode')
let markdown = renderComparison(before, after)
const initialHome = before.pages.find(page => page.path === '/')
const finalHome = after.pages.find(page => page.path === '/')
const performanceGain = finalHome.medians.performance - initialHome.medians.performance
const lcpReduction = (1 - finalHome.medians.lcp / initialHome.medians.lcp) * 100
const transferReduction = (1 - finalHome.deliveryMedians.transferBytes / initialHome.deliveryMedians.transferBytes) * 100
// Förbättringsmålen gäller första besöket. Återbesök redovisas separat.
const goals = before.cacheMode === 'cold' ? [
  { goal: 'Startsida: Performance +20 poäng eller minst 90', value: `${finalHome.medians.performance} (${performanceGain >= 0 ? '+' : ''}${performanceGain} poäng)`, passed: performanceGain >= 20 || finalHome.medians.performance >= 90 },
  { goal: 'Startsida: LCP minskar minst 30 %', value: lcpReduction.toFixed(2) + '%', passed: lcpReduction >= 30 },
  { goal: 'Startsida: överförd datamängd minskar minst 30 %', value: transferReduction.toFixed(2) + '%', passed: transferReduction >= 30 },
] : []
for (const page of after.pages) {
  goals.push({ goal: `${page.path}: Accessibility minst 95`, value: page.medians.accessibility, passed: page.medians.accessibility >= 95 })
  goals.push({ goal: `${page.path}: inga allvarliga/kritiska axe-fel`, value: page.axeSerious, passed: page.axeSerious === 0 })
}
markdown += '\n## Överföring och cache\n\n| Sida | Mätvärde | Före | Efter |\n| --- | --- | ---: | ---: |\n'
for (const page of before.pages) {
  const optimized = after.pages.find(item => item.path === page.path)
  for (const key of ['ttfb', 'transferBytes', 'requests', 'javascriptBytes', 'javascriptTransferBytes', 'cacheShare']) {
    const start = page.deliveryMedians[key]
    const end = optimized.deliveryMedians[key]
    if (!Number.isFinite(start) || !Number.isFinite(end)) throw new Error(`Missing ${key} on ${page.path}`)
    markdown += `| ${page.path} | ${key} | ${start.toFixed(4)} | ${end.toFixed(4)} |\n`
  }
  markdown += `| ${page.path} | axe-fel | ${page.axeViolations} | ${optimized.axeViolations} |\n`
}
markdown += '\n## Uppgiftens mål\n\n| Mål | Uppmätt | Resultat |\n| --- | --- | --- |\n'
for (const goal of goals) markdown += `| ${goal.goal} | ${goal.value} | ${goal.passed ? 'Godkänd' : 'Ej godkänd'} |\n`
await mkdir(values.output, { recursive: true })
await writeFile(values.output + '/goals.json', JSON.stringify({ cacheMode: before.cacheMode, goals }, null, 2))
await writeFile(values.output + '/comparison.md', markdown)
console.log(markdown)
if (process.env.GITHUB_STEP_SUMMARY) await writeFile(process.env.GITHUB_STEP_SUMMARY, markdown, { flag: 'a' })
if (goals.some(goal => !goal.passed)) process.exitCode = 1
