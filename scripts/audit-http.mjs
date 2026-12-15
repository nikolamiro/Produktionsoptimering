import { mkdir, writeFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'
const { values } = parseArgs({ options: { url: { type: 'string' }, output: { type: 'string', default: 'reports/generated/http' } } })
if (!values.url) throw new Error('Pass --url')
const root = await fetch(values.url)
const html = await root.text()
const assets = [...html.matchAll(/(?:src|href)="([^\"]+\.(?:js|css))"/g)].map(match => new URL(match[1], values.url).href)
const rows = []
for (const url of [values.url, ...assets]) {
  for (const encoding of ['gzip', 'br']) {
    const response = await fetch(url, { headers: { 'accept-encoding': encoding } })
    await response.arrayBuffer()
    const headers = {}
    for (const key of ['cache-control', 'content-encoding', 'content-length', 'vary', 'server', 'cf-cache-status', 'age', 'via', 'x-render-origin-server', 'etag']) headers[key] = response.headers.get(key)
    rows.push({ url, requestedEncoding: encoding, status: response.status, headers })
  }
}
await mkdir(values.output, { recursive: true })
await writeFile(values.output + '/headers.json', JSON.stringify({ measuredAt: new Date().toISOString(), rows }, null, 2))
const lines = ['# HTTP, komprimering och CDN', '', '| URL | Begärt | HTTP | Cache-Control | Content-Encoding | Server | CDN-cache |', '| --- | --- | ---: | --- | --- | --- | --- |']
for (const row of rows) lines.push(`| ${row.url} | ${row.requestedEncoding} | ${row.status} | ${row.headers['cache-control']} | ${row.headers['content-encoding'] || 'ingen'} | ${row.headers.server} | ${row.headers['cf-cache-status'] || 'ej exponerad'} |`)
await writeFile(values.output + '/headers.md', lines.join('\n') + '\n')
console.log(lines.join('\n'))
