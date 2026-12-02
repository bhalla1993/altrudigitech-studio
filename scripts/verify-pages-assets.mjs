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

if (!fs.existsSync(assetsDir)) {
  console.error('Missing dist/assets — run npm run build first.')
  process.exit(2)
}

const jsFiles = fs
  .readdirSync(assetsDir)
  .filter((name) => name.endsWith('.js'))
  .sort()

if (jsFiles.length === 0) {
  console.error('No .js files in dist/assets — run npm run build first.')
  process.exit(2)
}

console.log(`Verifying ${jsFiles.length} JS chunks on ${origin} …`)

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