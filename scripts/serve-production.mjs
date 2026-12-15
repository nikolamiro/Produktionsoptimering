import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
import { gzipSync, brotliCompressSync } from 'node:zlib'

// Lokal referensserver med samma cachepolicy som den optimerade Render-sajten.
const root = resolve(process.env.DIST_DIR || 'dist')
const port = Number(process.env.PORT || 4180)
const types = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' }
const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost')
    let filename = resolve(root, '.' + decodeURIComponent(url.pathname))
    if (filename !== root && !filename.startsWith(root + sep)) {
      response.writeHead(403).end(); return
    }
    try { if (!(await stat(filename)).isFile()) filename = resolve(root, 'index.html') }
    catch { if (extname(url.pathname)) { response.writeHead(404).end(); return }; filename = resolve(root, 'index.html') }
    let data = await readFile(filename)
    const extension = extname(filename)
    const immutable = url.pathname.startsWith('/assets/')
    response.setHeader('content-type', types[extension] || 'application/octet-stream')
    response.setHeader('cache-control', immutable ? 'public, max-age=31536000, immutable' : 'no-cache')
    response.setHeader('vary', 'Accept-Encoding')
    const accepts = request.headers['accept-encoding'] || ''
    if (['.html', '.js', '.css', '.json'].includes(extension)) {
      if (accepts.includes('br')) { data = brotliCompressSync(data); response.setHeader('content-encoding', 'br') }
      else if (accepts.includes('gzip')) { data = gzipSync(data); response.setHeader('content-encoding', 'gzip') }
    }
    response.setHeader('content-length', data.length)
    response.end(data)
  } catch { response.writeHead(500).end() }
})
server.listen(port, '127.0.0.1', () => console.log(`Production server ready: http://127.0.0.1:${port}`))
