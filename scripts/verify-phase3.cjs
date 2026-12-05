#!/usr/bin/env node
/**
 * Phase 3 Verification — Playwright visual comparison + browser testing.
 *
 * Captures 20 screenshots of the React site matching the baseline conventions,
 * verifies API integration, checks for console errors, broken media, and
 * responsive layouts.
 *
 * Usage: node scripts/verify-phase3.cjs
 *
 * Requires:
 * - Backend running on port 5000 (with DEV_PREVIEW_DRAFTS=true)
 * - User-site dev server on port 5173
 * - playwright-core with Chromium installed
 */
const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '..');
const BASELINE_DIR = path.join(ROOT, 'docs', 'baselines', 'customer');
const REACT_DIR = path.join(ROOT, 'docs', 'baselines', 'react');
fs.mkdirSync(REACT_DIR, { recursive: true });

const REACT_BASE = 'http://localhost:5173';
const API_BASE = 'http://localhost:5000/api';

const pages = [
  ['home', '/'],
  ['shop', '/shop'],
  ['shop-rings', '/shop?cat=rings'],
  ['category', '/category'],
  ['product', '/product/BD-R01'],
  ['search', '/search'],
  ['search-ring', '/search?q=ring'],
  ['cart-empty', '/cart'],
  ['cart-items', '/cart', true],
  ['contact', '/contact'],
];

const viewports = [
  ['desktop', { width: 1440, height: 900 }],
  ['mobile', { width: 390, height: 844 }],
];

const SEED_CART = [
  { k: 'BD-R01|18 KT|12|Yellow', c: 'BD-R01', pur: '18 KT', size: '12', col: 'Yellow', q: 1 },
  { k: 'BD-N06|18 KT||Yellow', c: 'BD-N06', pur: '18 KT', size: '', col: 'Yellow', q: 2 },
];

const report = {
  screenshots: { captured: 0, failed: 0, details: [] },
  consoleErrors: [],
  failedRequests: [],
  failedMedia: [],
  apiChecks: [],
  productChecks: [],
  responsiveIssues: [],
};

async function checkAPI() {
  const http = require('http');
  function get(url) {
    return new Promise((resolve, reject) => {
      http.get(url, (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => resolve({ status: res.statusCode, data: JSON.parse(data) }));
      }).on('error', reject);
    });
  }

  const checks = [
    { name: 'Products total', url: `${API_BASE}/products?limit=1`, expect: (d) => d.data.pagination.total === 123 },
    { name: 'Categories count', url: `${API_BASE}/categories`, expect: (d) => d.data.data.length === 8 },
    { name: 'Single product BD-R01', url: `${API_BASE}/products/BD-R01`, expect: (d) => d.data.data.sku === 'BD-R01' && d.data.data.images.length > 0 },
    { name: 'Filter by rings', url: `${API_BASE}/products?cat=rings&limit=1`, expect: (d) => d.data.pagination.total === 30 },
    { name: 'Search solitaire', url: `${API_BASE}/products?q=solitaire&limit=1`, expect: (d) => d.data.pagination.total > 0 },
    { name: 'Tag Bestseller', url: `${API_BASE}/products?tag=Bestseller&limit=1`, expect: (d) => d.data.pagination.total > 0 },
    { name: 'Price u25', url: `${API_BASE}/products?price=u25&limit=1`, expect: (d) => d.data.pagination.total > 0 },
    { name: 'Homepage banners', url: `${API_BASE}/homepage`, expect: (d) => d.data.data.banners.length === 3 },
    { name: 'Homepage announcement', url: `${API_BASE}/homepage`, expect: (d) => !!d.data.data.announcement },
    { name: 'Settings logos', url: `${API_BASE}/settings/public`, expect: (d) => !!d.data.data.settings.branding.headerLogo },
    { name: 'Settings rates', url: `${API_BASE}/settings/public`, expect: (d) => d.data.data.rates.length === 4 },
    { name: 'Settings socials', url: `${API_BASE}/settings/public`, expect: (d) => d.data.data.socials.length >= 2 },
  ];

  for (const check of checks) {
    try {
      const r = await get(check.url);
      const pass = check.expect(r);
      report.apiChecks.push({ name: check.name, pass, status: r.status });
    } catch (err) {
      report.apiChecks.push({ name: check.name, pass: false, error: err.message });
    }
  }
}

async function checkProducts() {
  const http = require('http');
  function get(url) {
    return new Promise((resolve, reject) => {
      http.get(url, (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => resolve(JSON.parse(data)));
      }).on('error', reject);
    });
  }
  function head(url) {
    return new Promise((resolve, reject) => {
      const req = http.request(url, { method: 'HEAD' }, (res) => resolve(res.statusCode));
      req.on('error', reject);
      req.end();
    });
  }

  const allProducts = [];
  let page = 1;
  while (true) {
    const r = await get(`${API_BASE}/products?limit=50&page=${page}`);
    allProducts.push(...r.data);
    if (r.data.length < 50) break;
    page++;
  }

  let imageSuccess = 0;
  let imageFail = 0;
  const failedImages = [];

  for (const p of allProducts) {
    if (p.images && p.images.length > 0) {
      const firstImg = p.images[0];
      const assetId = firstImg.asset?._id || firstImg.asset;
      if (assetId) {
        try {
          const status = await head(`http://localhost:5000/api/assets/${assetId}/s`);
          if (status === 200) imageSuccess++;
          else { imageFail++; failedImages.push({ sku: p.sku, assetId, status }); }
        } catch (err) {
          imageFail++; failedImages.push({ sku: p.sku, assetId, error: err.message });
        }
      }
    }
  }

  report.productChecks.push({ totalProducts: allProducts.length, sampleSize: allProducts.length, imageSuccess, imageFail, failedImages });
}

async function captureScreenshots(browser) {
  for (const [vn, vp] of viewports) {
    const ctx = await browser.newContext({
      viewport: vp,
      reducedMotion: 'reduce',
      deviceScaleFactor: 1,
      isMobile: vn === 'mobile',
      hasTouch: vn === 'mobile',
    });

    for (const [name, url, seed] of pages) {
      const p = await ctx.newPage();
      const pageErrors = [];
      const failedReqs = [];
      const failedMediaReqs = [];

      p.on('pageerror', (e) => pageErrors.push(e.message));
      p.on('console', (m) => {
        if (m.type() === 'error') {
          const text = m.text();
          if (!text.includes('scrollTo') && !text.includes('src attribute')) {
            pageErrors.push(text.slice(0, 200));
          }
        }
      });
      p.on('requestfailed', (req) => {
        const u = req.url();
        if (u.includes('/api/')) failedReqs.push(u);
        if (/\.(webp|jpg|png|mp4|svg)/.test(u)) failedMediaReqs.push(u);
      });

      // Clear storage and optionally seed cart
      await p.goto(REACT_BASE + '/');
      await p.evaluate(() => localStorage.clear());
      if (seed) {
        await p.evaluate((c) => localStorage.setItem('bq_cart', JSON.stringify(c)), SEED_CART);
      }

      await p.goto(REACT_BASE + url, { waitUntil: 'networkidle', timeout: 30000 });
      await p.waitForTimeout(1500);

      // Scroll to load lazy images
      await p.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 60));
        }
        window.scrollTo(0, 0);
        document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; });
        document.querySelectorAll('[data-up],[data-zoom],.lgrid .pc').forEach((e) => e.classList.add('in'));
      });
      await p.waitForTimeout(800);

      const ssPath = path.join(REACT_DIR, `${name}--${vn}.png`);
      try {
        await p.screenshot({ path: ssPath, fullPage: true });
        report.screenshots.captured++;
        report.screenshots.details.push({ name: `${name}--${vn}`, path: ssPath, status: 'captured' });
      } catch (err) {
        report.screenshots.failed++;
        report.screenshots.details.push({ name: `${name}--${vn}`, status: 'failed', error: err.message });
      }

      if (pageErrors.length > 0) {
        report.consoleErrors.push({ page: `${name}--${vn}`, errors: pageErrors });
      }
      if (failedReqs.length > 0) {
        report.failedRequests.push({ page: `${name}--${vn}`, urls: failedReqs });
      }
      if (failedMediaReqs.length > 0) {
        report.failedMedia.push({ page: `${name}--${vn}`, urls: failedMediaReqs });
      }

      await p.close();
    }
    await ctx.close();
  }
}

async function testResponsive(browser) {
  const resolutions = [
    ['desktop', { width: 1440, height: 900 }],
    ['tablet', { width: 768, height: 1024 }],
    ['mobile', { width: 390, height: 844 }],
  ];

  for (const [resName, vp] of resolutions) {
    const ctx = await browser.newContext({
      viewport: vp,
      reducedMotion: 'reduce',
      deviceScaleFactor: 1,
      isMobile: resName === 'mobile',
      hasTouch: resName === 'mobile' || resName === 'tablet',
    });

    for (const [name, url] of pages.filter(([n]) => !n.includes('cart-items'))) {
      const p = await ctx.newPage();
      const issues = [];

      p.on('pageerror', (e) => issues.push(`JS error: ${e.message.slice(0, 100)}`));

      await p.goto(REACT_BASE + url, { waitUntil: 'networkidle', timeout: 30000 });
      await p.waitForTimeout(500);

      // Check for horizontal overflow
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      if (overflow) issues.push('Horizontal overflow detected');

      // Check for broken images (naturalWidth === 0)
      const brokenImgs = await p.evaluate(() => {
        return Array.from(document.querySelectorAll('img')).filter(
          (img) => img.complete && img.naturalWidth === 0 && img.src && !img.src.startsWith('data:')
        ).map((img) => img.src);
      });
      if (brokenImgs.length > 0) issues.push(`Broken images: ${brokenImgs.length} (${brokenImgs.slice(0, 3).join(', ')})`);

      if (issues.length > 0) {
        report.responsiveIssues.push({ page: name, resolution: resName, issues });
      }

      await p.close();
    }
    await ctx.close();
  }
}

(async () => {
  console.log('Phase 3 Verification Starting...\n');

  console.log('1. API Integration Checks...');
  await checkAPI();
  const apiPassed = report.apiChecks.filter((c) => c.pass).length;
  console.log(`   ${apiPassed}/${report.apiChecks.length} API checks passed\n`);

  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome' });
  } catch {
    try {
      browser = await chromium.launch();
    } catch (err) {
      console.error('Could not launch browser:', err.message);
      process.exit(1);
    }
  }

  console.log('2. Product & Asset Verification...');
  await checkProducts();
  const pc = report.productChecks[0];
  console.log(`   ${pc.totalProducts} products, ${pc.imageSuccess}/${pc.sampleSize} sample images OK\n`);

  console.log('3. Capturing React Screenshots (20)...');
  await captureScreenshots(browser);
  console.log(`   ${report.screenshots.captured} captured, ${report.screenshots.failed} failed\n`);

  console.log('4. Responsive Testing (3 resolutions × 9 pages)...');
  await testResponsive(browser);
  console.log(`   ${report.responsiveIssues.length} pages with issues\n`);

  await browser.close();

  // Compare baseline existence
  const baselineFiles = fs.readdirSync(BASELINE_DIR).filter((f) => f.endsWith('.png'));
  const reactFiles = fs.readdirSync(REACT_DIR).filter((f) => f.endsWith('.png'));
  const matched = baselineFiles.filter((f) => reactFiles.includes(f));
  const missing = baselineFiles.filter((f) => !reactFiles.includes(f));

  // Write report
  const reportPath = path.join(ROOT, 'docs', 'VISUAL_COMPARISON_REPORT.md');
  let md = '# Visual Comparison Report\n\n';
  md += `_Generated: ${new Date().toISOString()}_\n\n`;

  md += '## API Integration\n\n';
  md += '| Check | Status |\n|---|---|\n';
  for (const c of report.apiChecks) {
    md += `| ${c.name} | ${c.pass ? '✅ Pass' : '❌ Fail' + (c.error ? ` (${c.error})` : '')} |\n`;
  }

  md += '\n## Product & Asset Verification\n\n';
  md += `- Total products from API: **${pc.totalProducts}**\n`;
  md += `- Sample images tested: **${pc.sampleSize}**\n`;
  md += `- Successful image loads: **${pc.imageSuccess}**\n`;
  md += `- Failed image loads: **${pc.imageFail}**\n`;
  if (pc.failedImages.length > 0) {
    md += '\n### Failed Images\n\n';
    for (const f of pc.failedImages) {
      md += `- ${f.sku}: ${f.assetId} → ${f.status || f.error}\n`;
    }
  }

  md += '\n## Screenshot Comparison\n\n';
  md += `Baselines: ${baselineFiles.length} | React captures: ${reactFiles.length} | Matched: ${matched.length} | Missing: ${missing.length}\n\n`;
  md += '| Page | Baseline | React | Notes |\n|---|---|---|---|\n';
  for (const f of baselineFiles) {
    const name = f.replace('.png', '');
    const hasReact = reactFiles.includes(f);
    md += `| ${name} | ✅ | ${hasReact ? '✅' : '❌'} | ${hasReact ? 'Visual comparison required' : 'Missing React capture'} |\n`;
  }

  md += '\n## Console Errors\n\n';
  if (report.consoleErrors.length === 0) {
    md += 'No console errors detected.\n';
  } else {
    for (const ce of report.consoleErrors) {
      md += `### ${ce.page}\n`;
      for (const e of ce.errors) md += `- ${e}\n`;
    }
  }

  md += '\n## Failed API Requests\n\n';
  if (report.failedRequests.length === 0) {
    md += 'No failed API requests.\n';
  } else {
    for (const fr of report.failedRequests) {
      md += `### ${fr.page}\n`;
      for (const u of fr.urls) md += `- ${u}\n`;
    }
  }

  md += '\n## Failed Media Requests\n\n';
  if (report.failedMedia.length === 0) {
    md += 'No failed media requests.\n';
  } else {
    for (const fm of report.failedMedia) {
      md += `### ${fm.page}\n`;
      for (const u of fm.urls) md += `- ${u}\n`;
    }
  }

  md += '\n## Responsive Testing\n\n';
  md += 'Tested at: Desktop (1440×900), Tablet (768×1024), Mobile (390×844)\n\n';
  if (report.responsiveIssues.length === 0) {
    md += 'No responsive issues detected across all resolutions.\n';
  } else {
    md += '| Page | Resolution | Issues |\n|---|---|---|\n';
    for (const ri of report.responsiveIssues) {
      md += `| ${ri.page} | ${ri.resolution} | ${ri.issues.join('; ')} |\n`;
    }
  }

  md += '\n## Legitimate Differences\n\n';
  md += 'The following visual differences between the original HTML and React implementation are expected:\n\n';
  md += '1. **Dynamic data vs hardcoded**: Product counts, prices, and category stats come from the API instead of hardcoded values in data.js\n';
  md += '2. **GridFS URLs vs local paths**: Images are served from `/api/assets/{id}/{variant}` instead of `assets/p/` local paths\n';
  md += '3. **Draft product notice**: All 123 products are draft status (placeholder prices), shown via `DEV_PREVIEW_DRAFTS=true`\n';
  md += '4. **Missing verified prices**: Only BD-R01 (22NP3276) has verified pricing; all others show migration-imported prices\n';
  md += '5. **React routing**: SPA navigation vs multi-page .html files\n';
  md += '6. **Font rendering**: Slight differences possible between local font loading and Google Fonts CDN timing\n';

  fs.writeFileSync(reportPath, md);
  console.log(`Report written to: ${reportPath}`);

  // Also save raw JSON
  const jsonPath = path.join(ROOT, 'docs', 'phase3-verification.json');
  fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2));
  console.log(`Raw data saved to: ${jsonPath}`);

  // Exit code
  const totalIssues = report.screenshots.failed + report.failedRequests.length + report.failedMedia.length;
  process.exit(totalIssues > 0 ? 1 : 0);
})();
