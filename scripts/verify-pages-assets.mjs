#!/usr/bin/env node
/**
 * Post-deploy smoke test — every Vite chunk in dist/assets must return 200 on Pages origin.
 * Catches incomplete Wrangler uploads (blank SPA on /live-projects, /templates, etc.).
 *
 * Usage:
 *   npm run build && npm run verify:pages-assets
 *   npm run verify:pages-assets -- --origin https://8878bf99.altrudigitech-studio.pages.dev
 *
 * Env: PAGES_VERIFY_ORIGIN (default https://altrudigitech.com)
 */

import { execFileSync } from 'child_process'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

function curlText(url) {
  return execFileSync(
    'curl',
    ['-sS', '-L', '--max-time', '45', '-H', 'Cache-Control: no-cache', url],
    { encoding: 'utf8' },
  )
}

/** Chunks referenced by live index.html + main bundle (what browsers actually load). */
function collectChunksFromLiveSite(origin) {
  const html = curlText(`${origin}/`)
  const mainMatch = html.match(/assets\/(index-[A-Za-z0-9_-]+\.js)/)
  if (!mainMatch) {
    throw new Error('Could not find main index-*.js in live index.html')
  }
  const mainJs = mainMatch[1]
  const bundle = curlText(`${origin}/assets/${mainJs}`)
  const imports = new Set([mainJs])
  for (const m of bundle.matchAll(/assets\/([A-Za-z0-9_.-]+\.js)/g)) {
    imports.add(m[1])
  }
  for (const m of bundle.matchAll(/\.\/([A-Za-z0-9_.-]+\.js)/g)) {
    imports.add(m[1])
  }
  for (const m of html.matchAll(/assets\/([A-Za-z0-9_.-]+\.js)/g)) {
    imports.add(m[1])
  }
  const layoutName = [...imports].find((n) => n.startsWith('Layout-'))
  if (layoutName) {
    const layout = curlText(`${origin}/assets/${layoutName}`)
    for (const m of layout.matchAll(/\.\/([A-Za-z0-9_.-]+\.js)/g)) {
      imports.add(m[1])
    }
  }
  return [...imports].sort()
}

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const assetsDir = path.join(rootDir, 'dist', 'assets')

function parseOrigin(argv) {
  const flag = argv.indexOf('--origin')
  if (flag !== -1 && argv[flag + 1]) return argv[flag + 1].replace(/\/$/, '')
  if (process.env.PAGES_VERIFY_ORIGIN) return process.env.PAGES_VERIFY_ORIGIN.replace(/\/$/, '')
  return 'https://altrudigitech.com'
}

function headStatus(url) {
  const out = execFileSync(
    'curl',
    [
      '-sS',
      '-o',
      '/dev/null',
      '-w',
      '%{http_code} %{content_type}',
      '-I',
      '-H',
      'Cache-Control: no-cache',
      '-L',
      '--max-time',
      '25',
      url,
    ],
    { encoding: 'utf8' },
  )
  const [code, ...ctParts] = out.trim().split(/\s+/)
  return { status: Number(code), contentType: ctParts.join(' ') }
}

function getStatus(url) {
  const out = execFileSync(
    'curl',
    [
      '-sS',
      '-o',
      '/dev/null',
      '-w',
      '%{http_code}',
      '-H',
      'Cache-Control: no-cache',
      '-L',
      '--max-time',
      '25',
      url,
    ],
    { encoding: 'utf8' },
  )
  return Number(out.trim())
}

const origin = parseOrigin(process.argv.slice(2))

let fromDist = process.argv.includes('--from-dist')
let jsFiles = []

if (!fromDist) {
  try {
    jsFiles = collectChunksFromLiveSite(origin)
    console.log(`Verifying ${jsFiles.length} JS chunks from live index on ${origin} …`)
  } catch (err) {
    console.error(`Live index parse failed (${err.message}); falling back to dist/assets.`)
    fromDist = true
  }
}

if (fromDist) {
  if (!fs.existsSync(assetsDir)) {
    console.error('Missing dist/assets — run npm run build first.')
    process.exit(2)
  }
  jsFiles = fs
    .readdirSync(assetsDir)
    .filter((name) => name.endsWith('.js'))
    .sort()
  if (jsFiles.length === 0) {
    console.error('No .js files in dist/assets — run npm run build first.')
    process.exit(2)
  }
  console.log(`Verifying ${jsFiles.length} JS chunks from dist on ${origin} …`)
}

let failed = 0

for (const name of jsFiles) {
  const url = `${origin}/assets/${name}`
  try {
    const { status, contentType } = headStatus(url)
    const jsOk = contentType.includes('javascript') || contentType.includes('ecmascript')
    const ok = status === 200 && jsOk
    if (!ok) {
      failed += 1
      console.log(`FAIL ${status} ${name} (${contentType || 'no content-type'})`)
    }
  } catch (err) {
    failed += 1
    console.log(`FAIL ERR ${name} (${err.message})`)
  }
}

const spaRoutes = [
  '/',
  '/live-projects',
  '/templates',
  '/pricing',
  '/contact',
]

for (const route of spaRoutes) {
  const url = `${origin}${route}`
  try {
    const status = getStatus(url)
    const ok = status === 200
    if (!ok) {
      failed += 1
      console.log(`FAIL ${status} route ${route}`)
    }
  } catch (err) {
    failed += 1
    console.log(`FAIL ERR route ${route} (${err.message})`)
  }
}

if (failed === 0) {
  console.log(`OK — all ${jsFiles.length} chunks and ${spaRoutes.length} SPA routes`)
  process.exit(0)
}

console.error(`${failed} check(s) failed — see DEPLOY.md § Incident playbook`)
process.exit(1)