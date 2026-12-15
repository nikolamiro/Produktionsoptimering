import { execFileSync } from 'node:child_process'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { gzipSync, brotliCompressSync } from 'node:zlib'

const pkg = JSON.parse(await readFile('package.json', 'utf8'))
let commit = process.env.RENDER_GIT_COMMIT || process.env.GITHUB_SHA
if (!commit) commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
const files = []
for (const name of await readdir('dist/assets')) {
  if (!/\.(js|css)$/.test(name)) continue
  const data = await readFile('dist/assets/' + name)
  files.push({ name, rawBytes: data.length, gzipBytes: gzipSync(data).length, brotliBytes: brotliCompressSync(data).length })
}
await writeFile('dist/version.json', JSON.stringify({ version: pkg.version, commit, builtAt: new Date().toISOString() }))
await writeFile('dist/build-sizes.json', JSON.stringify({ version: pkg.version, commit, files }, null, 2))
console.log('Build revision:', commit, 'JS/CSS raw/gzip/Brotli sizes saved in build-sizes.json')
