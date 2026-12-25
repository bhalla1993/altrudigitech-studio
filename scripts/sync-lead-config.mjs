#!/usr/bin/env node
/**
 * Writes per-client lead-config.js from committed site key (+ optional env override).
 * Run before client copy / Pages deploy.
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { TURNSTILE_SITE_KEY as COMMITTED_SITE_KEY } from '../config/turnstile-site-key.mjs'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const devVarsPath = path.join(root, '.dev.vars')

const CLIENTS = [
  { slug: 'internal-demo', clientId: 'internal-demo', businessName: 'Internal demo (sandbox)' },
  { slug: 'shivabhalla', clientId: 'shivabhalla', businessName: 'Shiva Bhalla — portfolio showcase' },
  {
    slug: 'indian-grocery-demo',
    clientId: 'internal-demo',
    businessName: 'Indian grocery store (template demo)',
  },
  {
    slug: 'content-creator-demo',
    clientId: 'content-creator-demo',
    businessName: 'Creator media kit (template demo)',
  },
  {
    slug: 'real-estate-agent-profile',
    clientId: 'real-estate-agent-profile',
    businessName: 'Real Estate Agent Profile (template demo)',
  },
  {
    slug: 'pizzeria-demo',
    clientId: 'pizzeria-demo',
    businessName: 'Local Pizzeria (template demo)',
  },
  {
    slug: 'salon-studio-demo',
    clientId: 'salon-studio-demo',
    businessName: 'Salon & nail studio (template demo)',
  },
  {
    slug: 'shanaya',
    clientId: 'shanaya',
    businessName: 'Shanaya — creator links',
  },
  {
    slug: 'financial-consultant-demo',
    clientId: 'internal-demo',
    businessName: 'Canadian financial consultant (template demo)',
  },
  {
    slug: 'home-bakery-demo',
    clientId: 'home-bakery-demo',
    businessName: 'Home bakery pre-order (template demo)',
  },
  {
    slug: 'mobile-mechanic-demo',
    clientId: 'mobile-mechanic-demo',
    businessName: 'Mobile mechanic (template demo)',
  },
  {
    slug: 'local-handyman-demo',
    clientId: 'local-handyman-demo',
    businessName: 'Local handyman (template demo)',
  },
  {
    slug: 'student-backpack-demo',
    clientId: 'student-backpack-demo',
    businessName: 'Student backpack portfolio (premium showcase)',
  },
  {
    slug: 'keepsake-artist-demo',
    clientId: 'keepsake-artist-demo',
    businessName: 'Fine art & keepsake commissions (template demo)',
  },
  {
    slug: 'pracheenart',
    clientId: 'pracheenart',
    businessName: 'Pracheen Art — calligraphy, engraving & watercolour (preview)',
  },
]

function loadDevVars(filePath) {
  if (!fs.existsSync(filePath)) return {}
  const env = {}
  for (const line of fs.readFileSync(filePath, 'utf8').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq === -1) continue
    const key = trimmed.slice(0, eq).trim()
    let val = trimmed.slice(eq + 1).trim()
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1)
    }
    env[key] = val
  }
  return env
}

const env = loadDevVars(devVarsPath)
const siteKey =
  env.TURNSTILE_SITE_KEY || process.env.TURNSTILE_SITE_KEY || COMMITTED_SITE_KEY || ''

for (const { slug, clientId, businessName } of CLIENTS) {
  const assetsDir = path.join(root, 'clients', slug, 'assets', 'lead-form')
  fs.mkdirSync(assetsDir, { recursive: true })

  const configBody = `window.__ALTRU_LEAD_CONFIG__ = {
  apiUrl: "https://altrudigitech.com/api/lead",
  clientId: ${JSON.stringify(clientId)},
  turnstileSiteKey: ${JSON.stringify(siteKey)},
  businessName: ${JSON.stringify(businessName || slug)},
};
`

  fs.writeFileSync(path.join(assetsDir, 'lead-config.js'), configBody, 'utf8')

  const destLead = path.join(assetsDir, 'altru-lead.js')
  const sourceLead = path.join(root, 'clients', '_shared', 'lead-form', 'altru-lead.js')
  fs.copyFileSync(sourceLead, destLead)

  console.log(`sync-lead-config: ${slug} → clients/${slug}/assets/lead-form/`)
}

if (!siteKey) {
  console.warn(
    'sync-lead-config: no Turnstile site key — set config/turnstile-site-key.mjs or TURNSTILE_SITE_KEY in env.',
  )
}