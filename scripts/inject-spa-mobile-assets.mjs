#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dirs = [
  path.join(root, 'public/templates/spa'),
  path.join(root, 'src/templates/SPATemplates'),
];

const inject = `
  <link rel="stylesheet" href="spa-mobile-base.css" />
  <script src="spa-mobile-base.js" defer></script>`;

const drawerHeaders = new Set([
  'dinig-restaurant.html',
  'fitness-trainer.html',
  'bakery-shop.html',
  'dental-clinic.html',
  'electrician-contractor.html',
  'hvac-technician.html',
]);

const lightHeaders = new Set(['dental-clinic.html', 'bakery-shop.html']);

for (const dir of dirs) {
  if (!fs.existsSync(dir)) continue;
  for (const name of fs.readdirSync(dir)) {
    if (!name.endsWith('.html')) continue;
  if (name.startsWith('_')) continue;
    const file = path.join(dir, name);
    let html = fs.readFileSync(file, 'utf8');
    if (!html.includes('spa-mobile-base.css')) {
      html = html.replace('</head>', `${inject}\n</head>`);
    }
    if (drawerHeaders.has(name) && html.includes('<header>')) {
      html = html.replace('<header>', '<header data-spa-drawer-nav>');
      if (lightHeaders.has(name)) {
        html = html.replace(
          '<header data-spa-drawer-nav>',
          '<header data-spa-drawer-nav class="spa-header-light">',
        );
      }
    }
    fs.writeFileSync(file, html);
  }
  for (const asset of ['spa-mobile-base.css', 'spa-mobile-base.js']) {
    const src = path.join(root, 'public/templates/spa', asset);
    const dest = path.join(dir, asset);
    if (fs.existsSync(src)) fs.copyFileSync(src, dest);
  }
}

console.log('SPA mobile assets injected into template folders.');