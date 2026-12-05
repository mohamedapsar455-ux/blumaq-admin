/**
 * Phase 3 Visual Comparison — capture React site screenshots and compare with baselines.
 *
 * Baselines: docs/baselines/customer/ (20 screenshots, captured from blumaq-store reference)
 * React captures: docs/screenshots/react/ (20 screenshots from localhost:5173)
 *
 * Convention: {page}--{viewport}.png
 *   Desktop: 1440×900, DPR 1
 *   Mobile: 390×844, DPR 1
 *   reducedMotion: 'reduce' (disables GSAP/Lenis for stable screenshots)
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:5173';
const BASELINE_DIR = path.resolve(__dirname, '../docs/baselines/customer');
const OUTPUT_DIR = path.resolve(__dirname, '../docs/screenshots/react');

const PAGES = [
  { name: 'home', path: '/', waitFor: '.hero,.stories' },
  { name: 'shop', path: '/shop', waitFor: '.lgrid,.grid' },
  { name: 'shop-rings', path: '/shop?cat=rings', waitFor: '.lgrid,.grid' },
  { name: 'category', path: '/categories', waitFor: '.catrow,.cat-list' },
  { name: 'product', path: '/product/BD-R01', waitFor: '.pdp,.pinfo' },
  { name: 'search', path: '/search', waitFor: '.search,#sq' },
  { name: 'search-ring', path: '/search?q=ring', waitFor: '.search,#sq' },
  { name: 'cart-empty', path: '/cart', waitFor: '.done,.ck,.cart' },
  { name: 'cart-items', path: '/cart', waitFor: '.ck,.cart', setup: 'addCartItem' },
  { name: 'contact', path: '/contact', waitFor: '.contact,#cf' },
];

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];

async function addCartItem(page) {
  await page.goto(`${BASE_URL}/product/BD-R01`, { waitUntil: 'networkidle', timeout: 15000 });
  await page.waitForTimeout(1500);
  // Click "Add to cart" — try multiple selectors
  for (const sel of ['#addc', 'button:has-text("Add to cart")', '.buy .btn']) {
    const btn = page.locator(sel).first();
    if (await btn.isVisible().catch(() => false)) {
      await btn.click().catch(() => {});
      await page.waitForTimeout(500);
      break;
    }
  }
  await page.goto(`${BASE_URL}/cart`, { waitUntil: 'networkidle', timeout: 15000 });
  await page.waitForTimeout(1000);
}

async function main() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const browser = await chromium.launch({ headless: true });
  const results = [];

  for (const viewport of VIEWPORTS) {
    console.log(`\n--- ${viewport.name} (${viewport.width}×${viewport.height}) ---`);
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
    });

    for (const pg of PAGES) {
      const page = await context.newPage();
      const filename = `${pg.name}--${viewport.name}.png`;
      const outputPath = path.join(OUTPUT_DIR, filename);
      const baselinePath = path.join(BASELINE_DIR, filename);

      try {
        if (pg.setup === 'addCartItem') {
          await addCartItem(page);
        } else {
          await page.goto(`${BASE_URL}${pg.path}`, { waitUntil: 'networkidle', timeout: 15000 });
        }

        // Wait for key elements
        try {
          const selectors = pg.waitFor.split(',');
          await Promise.race(selectors.map(s => page.waitForSelector(s.trim(), { timeout: 5000 }).catch(() => null)));
        } catch {
          // Continue even if selectors don't match
        }

        await page.waitForTimeout(1500);

        await page.screenshot({
          path: outputPath,
          fullPage: true,
        });

        const hasBaseline = fs.existsSync(baselinePath);
        const outputSize = fs.statSync(outputPath).size;
        let baselineSize = 0;
        let comparison = 'NO_BASELINE';

        if (hasBaseline) {
          baselineSize = fs.statSync(baselinePath).size;
          const sizeDiff = Math.abs(outputSize - baselineSize) / Math.max(outputSize, baselineSize) * 100;
          comparison = sizeDiff < 10 ? 'SIMILAR' : sizeDiff < 30 ? 'MODERATE_DIFF' : 'SIGNIFICANT_DIFF';
        }

        results.push({
          file: filename,
          viewport: viewport.name,
          page: pg.name,
          captured: true,
          outputKB: Math.round(outputSize / 1024),
          baselineKB: Math.round(baselineSize / 1024),
          comparison,
        });

        console.log(`  OK  ${filename} (${Math.round(outputSize/1024)}KB) — baseline ${hasBaseline ? Math.round(baselineSize/1024) + 'KB' : 'missing'} — ${comparison}`);
      } catch (err) {
        results.push({
          file: filename,
          viewport: viewport.name,
          page: pg.name,
          captured: false,
          error: err.message.slice(0, 120),
        });
        console.log(`  ERR ${filename} — ${err.message.slice(0, 100)}`);
      }

      await page.close();
    }

    await context.close();
  }

  await browser.close();

  const captured = results.filter(r => r.captured).length;
  const failed = results.filter(r => !r.captured).length;
  console.log(`\n=== SUMMARY ===`);
  console.log(`Captured: ${captured} / ${results.length}`);
  console.log(`Failed: ${failed}`);

  const reportPath = path.join(OUTPUT_DIR, 'comparison-report.json');
  fs.writeFileSync(reportPath, JSON.stringify({ date: new Date().toISOString(), results }, null, 2));
  console.log(`Report: ${reportPath}`);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
