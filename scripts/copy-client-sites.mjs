import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const clientsDir = path.join(root, 'clients')
const sitesOut = path.join(root, 'dist', 'sites')
const distDir = path.join(root, 'dist')

/** Client slug → public URL path under /templates/ (marketing demo, same files as /sites/{slug}/) */
const TEMPLATE_DEMO_PATHS = {
  'content-creator-demo': 'templates/creator/content-creator-demo',
  'real-estate-agent-profile': 'templates/services/real-estate-agent-profile',
  'pizzeria-demo': 'templates/business/pizzeria-demo',
  'home-bakery-demo': 'templates/business/home-bakery-demo',
  'mobile-mechanic-demo': 'templates/services/mobile-mechanic-demo',
  'local-handyman-demo': 'templates/services/local-handyman-demo',
  'student-backpack-demo': 'templates/portfolio/student-backpack-demo',
  'keepsake-artist-demo': 'templates/portfolio/keepsake-artist-demo',
  'financial-consultant-demo': 'templates/services/financial-consultant-demo',
  'indian-grocery-demo': 'templates/business/indian-grocery-demo',
  'salon-studio-demo': 'templates/business/salon-studio-demo',
}

if (!fs.existsSync(clientsDir)) {
  console.log('copy-client-sites: no clients/ directory, skipping')
  process.exit(0)
}

if (!fs.existsSync(path.join(root, 'dist'))) {
  console.error('copy-client-sites: dist/ missing — run vite build first')
  process.exit(1)
}

fs.mkdirSync(sitesOut, { recursive: true })

const skipDirNames = new Set(['.github', 'node_modules'])

/** In repo for local dev — omit from dist / Cloudflare until wired in TEMPLATE_DEMO_PATHS */
const deploySkipSlugs = new Set(['small-batch-coffee-demo'])

for (const slug of fs.readdirSync(clientsDir)) {
  if (slug.startsWith('_') || slug.startsWith('.')) continue
  if (skipDirNames.has(slug)) continue
  if (deploySkipSlugs.has(slug)) {
    console.log(`copy-client-sites: skip ${slug} (not published)`)
    continue
  }

  const src = path.join(clientsDir, slug)
  if (!fs.statSync(src).isDirectory()) continue

  const dest = path.join(sitesOut, slug)
  fs.rmSync(dest, { recursive: true, force: true })
  fs.cpSync(src, dest, { recursive: true })

  const sharedLead = path.join(clientsDir, '_shared', 'lead-form', 'altru-lead.js')
  if (fs.existsSync(sharedLead)) {
    const leadDestDir = path.join(dest, 'assets', 'lead-form')
    fs.mkdirSync(leadDestDir, { recursive: true })
    fs.copyFileSync(sharedLead, path.join(leadDestDir, 'altru-lead.js'))
    const cfgSrc = path.join(src, 'assets', 'lead-form', 'lead-config.js')
    if (fs.existsSync(cfgSrc)) {
      fs.copyFileSync(cfgSrc, path.join(leadDestDir, 'lead-config.js'))
    }
  }

  console.log(`copy-client-sites: ${slug} → dist/sites/${slug}/`)

  const templateRel = TEMPLATE_DEMO_PATHS[slug]
  if (templateRel) {
    const templateDest = path.join(distDir, templateRel)
    fs.mkdirSync(path.dirname(templateDest), { recursive: true })
    fs.rmSync(templateDest, { recursive: true, force: true })
    fs.cpSync(dest, templateDest, { recursive: true })
    console.log(`copy-client-sites: ${slug} → dist/${templateRel}/`)
  }
}