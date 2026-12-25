#!/usr/bin/env node
/**
 * Capture marketing card thumbnails from local client demos (hero-framed, no demo ribbon).
 *
 * Prerequisites:
 *   npx playwright install chromium
 *   npm run dev   (in another terminal, default http://localhost:5173)
 *
 * Usage:
 *   node scripts/generate-marketing-thumbnails.mjs
 *   THUMB_BASE=http://127.0.0.1:5173 node scripts/generate-marketing-thumbnails.mjs
 */

import { chromium } from 'playwright'
import path from 'path'
import { fileURLToPath } from 'url'

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const outDir = path.join(rootDir, 'src', 'assets', 'images')
const base = (process.env.THUMB_BASE || 'http://localhost:5173').replace(/\/$/, '')

/** Match card crop aspect (~2.2:1) — same dimensions as pizzeria card art */
const VIEWPORT = { width: 1200, height: 548 }

const hideChrome = `
  .demo-ribbon { display: none !important; }
  body { padding-top: 0 !important; }
  header { position: absolute !important; visibility: hidden !important; height: 0 !important; overflow: hidden !important; }
`

/** Thumbnail-only: inset headline so card crop never clips the first letter */
const bakeryThumbnailFrame = `
  .stage { min-height: 100% !important; place-items: center start !important; }
  .stage-copy {
    padding: 2rem 2rem 2.2rem 3.75rem !important;
    max-width: 680px !important;
    margin-left: 0 !important;
  }
  .stage-copy h1 {
    font-size: 3.25rem !important;
    line-height: 1.08 !important;
    padding-left: 2px !important;
  }
  .stage::after {
    background: linear-gradient(90deg, rgba(42,22,15,0.94) 0%, rgba(42,22,15,0.55) 52%, rgba(42,22,15,0.22) 100%) !important;
  }
`

const hideChromePortfolio = `
  header { position: absolute !important; visibility: hidden !important; height: 0 !important; overflow: hidden !important; }
`

const hideChromeMobileMechanic = `
  .ribbon, .chrome { display: none !important; }
  body { padding: 0 !important; }
`

const hideChromeHandyman = `
  .demo-ribbon, .site-top { display: none !important; }
  body { padding: 0 !important; }
  .hero { min-height: 548px !important; }
  .hero-copy { padding: 1.4rem 1.6rem 1.4rem 2.2rem !important; }
  .hero-copy h1 { font-size: 2.15rem !important; }
`

/** Velvet Chair — card crop shows headline + vanity arch (first slide), no nav/rail/marquee */
const salonStudioThumbnailFrame = `
  .chrome, .sticky-book, .marquee, .hero > .hero-rail { display: none !important; }
  body { padding: 0 !important; margin: 0 !important; overflow: hidden !important; }
  main > section:not(.hero) { display: none !important; }
  .hero {
    padding: 0 !important;
    min-height: 548px !important;
    max-height: 548px !important;
    overflow: hidden !important;
  }
  .hero-grid {
    min-height: 548px !important;
    height: 548px !important;
    align-items: center !important;
    gap: 1.5rem !important;
    padding: 1.25rem var(--pad, 1.15rem) 0 !important;
    transform: scale(0.94);
    transform-origin: top center;
  }
  .hero-copy { padding: 0.25rem 0 0.5rem !important; }
  .hero-copy h1 { font-size: clamp(2.35rem, 4.2vw, 3.15rem) !important; }
  .hero-stage { min-height: 26rem !important; }
  .hero-in, .ht-word, .hero-live, .hero-chip, .arch-side, .bulbs, .arch-trace, .stage-bokeh span {
    opacity: 1 !important;
    animation: none !important;
    transform: none !important;
  }
  .arch-main .slide { opacity: 0 !important; animation: none !important; transform: scale(1) !important; }
  .arch-main .slide.is-on { opacity: 1 !important; }
  .mirror, .arch-side { translate: none !important; }
  .btn-row { display: none !important; }
`

/** Card crop (~2.2:1) — scale hero so headline is never clipped on the left */
const backpackThumbnailFrame = `
  .wrap.hero {
    width: min(1120px, calc(100% - 2rem)) !important;
    padding: 1rem 2rem 1.5rem 3.25rem !important;
    transform: scale(0.84);
    transform-origin: top center;
  }
  .hero h1 { font-size: clamp(2.35rem, 5.5vw, 4.25rem) !important; }
  .scene { transform: scale(0.92); transform-origin: center center; }
  .doodle { display: none !important; }
`

/** SPA catalog cards — hide studio ribbon; freeze hero animations so Playwright capture is visible */
const spaThumbnailBase = `
  #altrudigitech-footer { display: none !important; }
  #hero, #hero * {
    opacity: 1 !important;
    animation: none !important;
    transform: none !important;
  }
  .hero-scroll { display: none !important; }
`

const studentResumeThumbnailFrame = spaThumbnailBase + `
  #hero { min-height: 100vh !important; padding-top: 5rem !important; }
  .hero-name { font-size: 3.5rem !important; }
  .hero-skill-chips { margin-bottom: 1rem !important; }
`

const creativePortfolioThumbnailFrame = spaThumbnailBase + `
  #hero { min-height: 100vh !important; padding-top: 5.5rem !important; }
  .hero-title { font-size: 4.25rem !important; }
  .hero-shapes { opacity: 0.35 !important; }
`

/** Card crop (~2.2:1) — same desktop hero as live site (type + fanned deck), no scale clip */
const keepsakeThumbnailFrame = `
  .progress, .top, .menu, .menu-btn, .float-cta-shell, .marquee { display: none !important; }
  main > *:not(.hero) { display: none !important; }
  body { padding: 0 !important; margin: 0 !important; overflow: hidden !important; background: var(--ink) !important; }
  body.is-booted .dk,
  body.is-booted .hero-copy > * {
    opacity: 1 !important;
    animation: none !important;
    transition: none !important;
  }
  body.is-booted .dk {
    transform: translate(-50%, -50%) translate(var(--x, 0), var(--y, 0)) rotate(var(--r, 0deg)) translateZ(var(--z, 0px)) !important;
  }
  body.is-booted .hero-copy > * { transform: none !important; }
  .dk-in { animation: none !important; }
  .deck-inner { transform: none !important; }
  .hero {
    min-height: 548px !important;
    height: 548px !important;
    max-height: 548px !important;
    overflow: hidden !important;
    display: grid !important;
    grid-template-columns: 1fr 1.1fr !important;
    align-items: center !important;
    gap: 1.75rem !important;
    padding: 2.35rem 2.25rem 1.5rem 3rem !important;
    transform: none !important;
  }
  .hero-copy { order: 1 !important; }
  .deck { order: 2 !important; --deck-h: 400px !important; height: 400px !important; margin: 0 !important; }
  .dk-1 { --w: 40%; }
  .dk-2 { --w: 42%; --x: -58%; }
  .dk-3 { --w: 42%; --x: 58%; }
  .dk-4 { --w: 50%; }
  .flourish { font-size: 22rem !important; right: 2% !important; top: 2% !important; opacity: 0.5 !important; }
  .hero-name .script { font-size: 4.75rem !important; }
  .hero-name .serif { font-size: 3rem !important; }
  .hero-lede { font-size: 0.88rem !important; max-width: 20rem !important; }
  .hero-cta .btn-ghost, .hero-meta { display: none !important; }
  .dk-label { font-size: 0.58rem !important; padding: 0.4rem 0.55rem !important; }
  .dk-label b { font-size: 0.74rem !important; }
`

const corporatePortfolioThumbnailFrame = spaThumbnailBase + `
  .mobile-menu-btn { display: none !important; }
  .main-content { margin-left: 280px !important; width: calc(100% - 280px) !important; }
  #hero { min-height: 90vh !important; padding: 3rem 0 !important; }
  .hero-inner {
    grid-template-columns: 1fr 0.75fr !important;
    gap: 2rem !important;
    padding: 0 4% !important;
  }
  .hero-name { font-size: 2.65rem !important; }
  .hero-portrait-card { max-height: 420px !important; }
  .hero-portrait-card img { aspect-ratio: 4/5 !important; object-position: top !important; }
`

const shots = [
  {
    name: 'home-bakery-demo.png',
    url: `${base}/sites/home-bakery-demo/`,
    hide: hideChrome + bakeryThumbnailFrame,
    anchor: '#top',
    id: 'home-bakery-demo',
  },
  {
    name: 'shivabhalla-portfolio-optimized.jpg',
    url: `${base}/sites/shivabhalla/`,
    hide: hideChromePortfolio,
    anchor: '#top',
    type: 'jpeg',
    id: 'shivabhalla',
  },
  {
    name: 'mobile-mechanic-demo.png',
    url: `${base}/sites/mobile-mechanic-demo/`,
    hide: hideChromeMobileMechanic,
    anchor: '#top',
    id: 'mobile-mechanic-demo',
  },
  {
    name: 'local-handyman-demo.png',
    url: `${base}/sites/local-handyman-demo/`,
    hide: hideChromeHandyman,
    anchor: '#top',
    id: 'local-handyman-demo',
  },
  {
    name: 'student-backpack-demo.png',
    url: `${base}/sites/student-backpack-demo/?reel=1`,
    hide: backpackThumbnailFrame,
    anchor: '#top',
    id: 'student-backpack-demo',
    settleMs: 400,
    openBag: true,
  },
  {
    name: 'keepsake-artist-demo.png',
    url: `${base}/sites/keepsake-artist-demo/`,
    hide: hideChrome + keepsakeThumbnailFrame,
    anchor: '#top',
    id: 'keepsake-artist-demo',
    settleMs: 900,
    bootHero: true,
  },
  {
    name: 'student-resume.png',
    url: `${base}/templates/spa/student-resume.html`,
    hide: studentResumeThumbnailFrame,
    anchor: '#hero',
    id: 'student-resume',
    settleMs: 400,
  },
  {
    name: 'creative-portfolio.png',
    url: `${base}/templates/spa/creative-portfolio.html`,
    hide: creativePortfolioThumbnailFrame,
    anchor: '#hero',
    id: 'creative-portfolio',
    settleMs: 400,
  },
  {
    name: 'corporate-portfolio.png',
    url: `${base}/templates/spa/corporate-portfolio.html`,
    hide: corporatePortfolioThumbnailFrame,
    anchor: '#hero',
    id: 'corporate-portfolio',
    settleMs: 500,
  },
  {
    name: 'salon-studio-demo.png',
    url: `${base}/sites/salon-studio-demo/`,
    hide: hideChrome + salonStudioThumbnailFrame,
    anchor: '#top',
    id: 'salon-studio-demo',
    settleMs: 700,
  },
]

const onlyShot = process.env.THUMB_ONLY?.trim()

async function waitForBase(page) {
  try {
    const res = await page.goto(`${base}/`, { waitUntil: 'domcontentloaded', timeout: 8000 })
    return res?.ok()
  } catch {
    return false
  }
}

async function main() {
  const browser = await chromium.launch()
  const page = await browser.newPage()
  await page.setViewportSize(VIEWPORT)

  const up = await waitForBase(page)
  if (!up) {
    console.error(`Cannot reach ${base} — start the app with: npm run dev`)
    await browser.close()
    process.exit(2)
  }

  const queue = onlyShot ? shots.filter((s) => s.id === onlyShot) : shots
  if (onlyShot && queue.length === 0) {
    console.error(`Unknown THUMB_ONLY=${onlyShot} — see shot ids in scripts/generate-marketing-thumbnails.mjs`)
    await browser.close()
    process.exit(2)
  }

  for (const shot of queue) {
    await page.goto(shot.url, { waitUntil: 'networkidle', timeout: 60000 })
    if (shot.hide?.trim()) await page.addStyleTag({ content: shot.hide })
    if (shot.bootHero) {
      await page.evaluate(() => document.body.classList.add('is-booted'))
      await page.waitForTimeout(350)
    }
    if (shot.openBag) {
      await page.click('#open-bag', { force: true }).catch(() => {})
      await page.waitForTimeout(1100)
    }
    await page.evaluate((hash) => {
      const el = document.querySelector(hash) || document.querySelector('main')
      el?.scrollIntoView({ block: 'start' })
      window.scrollTo(0, 0)
    }, shot.anchor)
    await page.waitForTimeout(shot.settleMs ?? 500)

    const outPath = path.join(outDir, shot.name)
    await page.screenshot({
      path: outPath,
      type: shot.type === 'jpeg' ? 'jpeg' : 'png',
      quality: shot.type === 'jpeg' ? 88 : undefined,
      fullPage: false,
      animations: 'disabled',
    })
    console.log(`Wrote ${shot.name}`)
  }

  await browser.close()
  console.log('Done.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})