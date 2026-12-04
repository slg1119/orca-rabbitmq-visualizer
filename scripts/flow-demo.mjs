#!/usr/bin/env node
// Serves the live flow panel (src/flow/index.html) on the fictional e-commerce broker in
// src/flow/fixtures.ts, for screenshots and for working on the panel outside Orca. No dependencies:
// TypeScript is served with Node's own type stripping (Node 22.13+), extensionless imports resolve
// to .ts as Orca resolves them. Binds to 127.0.0.1 only and serves only src/.
//
//   node scripts/flow-demo.mjs        # then open http://127.0.0.1:47680/src/flow/index.html?demo
//   FLOW_DEMO_PORT=47681 node scripts/flow-demo.mjs
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { stripTypeScriptTypes } from 'node:module'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = normalize(join(fileURLToPath(import.meta.url), '..', '..'))
const src = join(root, 'src') + sep
const port = Number(process.env.FLOW_DEMO_PORT || 47680)
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.ts': 'text/javascript; charset=utf-8' }

async function resolve(path) {
  for (const candidate of [path, `${path}.ts`, join(path, 'index.ts')]) {
    try { if ((await stat(candidate)).isFile()) return candidate } catch { /* next */ }
  }
  return null
}

createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://127.0.0.1:${port}`)
  const file = await resolve(normalize(join(root, decodeURIComponent(url.pathname))))
  if (!file || !file.startsWith(src) || !(extname(file) in types)) {
    res.writeHead(404, { 'content-type': 'text/plain' }).end('not found')
    return
  }
  let body = await readFile(file, 'utf8')
  if (file.endsWith('.ts')) body = stripTypeScriptTypes(body, { mode: 'strip' })
  res.writeHead(200, { 'content-type': types[extname(file)], 'cache-control': 'no-store' }).end(body)
}).listen(port, '127.0.0.1', () => {
  console.log(`Live flow demo: http://127.0.0.1:${port}/src/flow/index.html?demo`)
})
