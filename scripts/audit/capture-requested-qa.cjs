#!/usr/bin/env node
/*
 * Capture customer/reference and Admin routes at desktop, tablet, and mobile widths.
 * Records HTTP failures, console/page errors, failed media, and horizontal overflow.
 * Requires the seeded local API plus both Vite apps to be running.
 */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');
const { chromium } = require('@playwright/test');

const ROOT = path.resolve(__dirname, '..', '..');
const REF = path.join(ROOT, 'blumaq-store');
const OUTPUT = path.join(ROOT, 'screenshots', 'requested-qa');
const CUSTOMER_OUTPUT = path.join(OUTPUT, 'customer');
const ADMIN_OUTPUT = path.join(OUTPUT, 'admin');
const CUSTOMER_BASE = 'http://localhost:5173';
const ADMIN_BASE = 'http://localhost:5174';
const API_BASE = 'http://localhost:5000';
const VIEWPORTS = [
  ['1440', { width: 1440, height: 900 }],
  ['768', { width: 768, height: 1024 }],
  ['375', { width: 375, height: 812 }],
];
const CUSTOMER_PAGES = [
  ['home', '/', 'index.html'],
  ['shop', '/shop?cat=rings', 'shop.html?cat=rings'],
  ['category', '/categories', 'category.html?cat=rings'],
  ['product', '/product/BD-R01', 'product.html?code=BD-R01'],
  ['search', '/search?q=ring', 'search.html?q=ring'],
  ['cart', '/cart', 'cart.html'],
  ['contact', '/contact', 'contact.html'],
];
const selectedCustomer = process.argv.find((arg) => arg.startsWith('--page='))?.slice(7);
const selectedAdmin = process.argv.find((arg) => arg.startsWith('--admin-page='))?.slice(13);
const selectedAdminWidth = process.argv.find((arg) => arg.startsWith('--admin-width='))?.slice(14);
const selectedWidth = process.argv.find((arg) => arg.startsWith('--width='))?.slice(8);
const CUSTOMER_RUN = CUSTOMER_PAGES.filter(([name]) => !selectedCustomer || name === selectedCustomer);
const VIEWPORT_RUN = VIEWPORTS.filter(([width]) => !selectedWidth || width === selectedWidth);
const CART_FIXTURE = [
  { c: 'BD-R01', pur: '18 KT', size: '12', col: 'Yellow', diamondQuality: 'GH-SI', q: 1 },
  { c: 'BD-N06', pur: '18 KT', size: '', col: 'Yellow', diamondQuality: 'GH-SI', q: 2 },
];

function adminRoutes() {
  let source = fs.readFileSync(path.join(ROOT, 'Admin-panel', 'src', 'routes', 'catalog.js'), 'utf8');
  const context = {};
  source = source.replace(/import\s*\{([^}]+)\}\s*from\s*['"][^'"]+['"];?/gs, (_all, imports) => {
    imports.split(',').forEach((entry) => {
      const [original, alias] = entry.trim().split(/\s+as\s+/);
      const name = (alias || original).trim();
      if (name) context[name] = name;
    });
    return '';
  });
  source = source.replace(/export\s+(const|function)\s+/g, '$1 ');
  source += '\n;globalThis.__adminRoutes = routes;';
  vm.runInNewContext(source, context, { filename: 'admin-route-catalog.js' });
  return [...new Set(context.__adminRoutes.map((route) => route.path.replace(/:id/g, '507f1f77bcf86cd799439011')))]
    .filter((route) => route.startsWith('/admin'))
    .concat('/admin/change-password')
    .filter((route, index, routes) => routes.indexOf(route) === index)
    .sort((a, b) => a.localeCompare(b));
}

function slug(value) {
  return value.replace(/^\/+|\/+$/g, '').replace(/[^a-zA-Z0-9_-]+/g, '-') || 'home';
}

function saveReport(results) {
  fs.writeFileSync(path.join(OUTPUT, 'report.json'), JSON.stringify(results, null, 2));
}

async function preparePage(browser, viewport, routeKind, cart = false) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    isMobile: viewport.width <= 375,
    hasTouch: viewport.width <= 375,
  });
  if (routeKind === 'customer') {
    await context.addInitScript((seed) => {
      try {
        localStorage.clear();
        if (seed) localStorage.setItem('bq_cart', JSON.stringify(seed));
      } catch { /* file origins may restrict localStorage */ }
    }, cart ? CART_FIXTURE : null);
  }
  return { context, page: await context.newPage() };
}

async function collectPage({ browser, viewport, kind, name, url, screenshot }) {
  const { context, page } = await preparePage(browser, viewport, kind, name === 'cart');
  const result = { kind, page: name, url, httpErrors: [], assetResponses: [], requestFailures: [], consoleErrors: [], pageErrors: [], failedMedia: [], overflow: false };
  page.on('response', (response) => {
    if (response.status() >= 400) result.httpErrors.push({ status: response.status(), url: response.url() });
    if (response.url().includes('/api/assets/')) result.assetResponses.push({ status: response.status(), url: response.url(), type: response.headers()['content-type'], length: response.headers()['content-length'] });
  });
  page.on('requestfailed', (request) => {
    result.requestFailures.push({ url: request.url(), error: request.failure()?.errorText || 'unknown' });
  });
  page.on('console', (message) => {
    if (message.type() === 'error') result.consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => result.pageErrors.push(error.message));

  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForLoadState('networkidle', { timeout: 2500 }).catch(() => {});
    await page.waitForTimeout(700);
    await page.evaluate(async () => {
      const eagerImages = (root) => {
        if (root instanceof HTMLImageElement) root.loading = 'eager';
        root.querySelectorAll?.('img').forEach((image) => { image.loading = 'eager'; });
      };
      eagerImages(document);
      const observer = new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach(eagerImages)));
      observer.observe(document.documentElement, { childList: true, subtree: true });
      document.querySelectorAll('[data-up], [data-zoom], .lines').forEach((element) => element.classList.add('in'));
      const step = Math.max(500, Math.floor(window.innerHeight * 0.8));
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 35));
      }
      window.scrollTo(0, 0);
      await Promise.all([...document.images].map((image) => new Promise((resolve) => {
        if (image.complete) { resolve(); return; }
        const timer = setTimeout(resolve, 10000);
        image.addEventListener('load', () => { clearTimeout(timer); resolve(); }, { once: true });
        image.addEventListener('error', () => { clearTimeout(timer); resolve(); }, { once: true });
      })));
      observer.disconnect();
      const videos = [...document.querySelectorAll('video')];
      await Promise.all(videos.map((video) => new Promise((resolve) => {
        if (video.readyState >= 1 || video.error) { resolve(); return; }
        video.preload = 'metadata';
        const timer = setTimeout(resolve, 8000);
        video.addEventListener('loadedmetadata', () => { clearTimeout(timer); resolve(); }, { once: true });
        video.addEventListener('error', () => { clearTimeout(timer); resolve(); }, { once: true });
        video.load();
      })));
    });
    await page.waitForFunction(() => [...document.images].every((image) => image.complete), null, { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(300);
    const media = await page.evaluate(() => ({
      failedImages: [...document.images]
        .filter((image) => !image.complete || image.naturalWidth === 0)
        .map((image) => ({ src: image.currentSrc || image.src, alt: image.alt, complete: image.complete, naturalWidth: image.naturalWidth, loading: image.loading })),
      failedVideos: [...document.querySelectorAll('video')]
        .filter((video) => video.error || ((video.currentSrc || video.src) && video.readyState < 1))
        .map((video) => ({ src: video.currentSrc || video.src, poster: video.poster })),
      imageCount: document.images.length,
      videoCount: document.querySelectorAll('video').length,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      title: document.title,
      currentUrl: location.href,
    }));
    result.failedMedia = [...media.failedImages, ...media.failedVideos];
    result.imageCount = media.imageCount;
    result.videoCount = media.videoCount;
    result.overflow = media.scrollWidth > media.clientWidth + 1;
    result.scrollWidth = media.scrollWidth;
    result.clientWidth = media.clientWidth;
    result.title = media.title;
    result.currentUrl = media.currentUrl;
    await page.screenshot({ path: screenshot, fullPage: true, animations: 'disabled', timeout: 20000 });
  } catch (error) {
    result.captureError = error.message;
  } finally {
    await context.close();
  }
  return result;
}

async function main() {
  fs.mkdirSync(CUSTOMER_OUTPUT, { recursive: true });
  fs.mkdirSync(ADMIN_OUTPUT, { recursive: true });
  const sampleProducts = await fetch(`${API_BASE}/api/products?limit=1`).then((response) => response.json()).catch(() => ({}));
  const sampleProductId = sampleProducts.data?.[0]?._id || '507f1f77bcf86cd799439011';
  const routes = adminRoutes().map((route) => route.replace(/507f1f77bcf86cd799439011/g, sampleProductId));
  const browser = await chromium.launch({ channel: 'chrome' });
  const adminOnly = process.argv.includes('--admin-only');
  const previous = fs.existsSync(path.join(OUTPUT, 'report.json'))
    ? JSON.parse(fs.readFileSync(path.join(OUTPUT, 'report.json'), 'utf8'))
    : null;
  const selectedAdminName = selectedAdmin ? slug(selectedAdmin.replace(/^\/admin\/?/, '') || 'dashboard') : null;
  const customerSelection = Boolean(selectedCustomer || selectedWidth);
  const results = {
    generatedAt: new Date().toISOString(),
    customer: adminOnly
      ? previous?.customer || []
      : customerSelection
      ? previous?.customer?.filter((page) => {
        const pageMatches = !selectedCustomer || page.page.startsWith(`${selectedCustomer}-`)
          || page.page.startsWith(`${selectedCustomer}-reference-`);
        const widthMatches = !selectedWidth || page.page.endsWith(`-${selectedWidth}`);
        return !(pageMatches && widthMatches);
      }) || []
      : [],
    admin: adminOnly
      ? previous?.admin?.filter((page) => {
        const pageMatches = !selectedAdminName || page.page.startsWith(`${selectedAdminName}-`);
        const widthMatches = !selectedAdminWidth || page.page.endsWith(`-${selectedAdminWidth}`);
        return !(pageMatches && widthMatches);
      }) || []
      : previous?.admin || [],
    adminRoutes: routes,
  };
  const refBase = pathToFileURL(REF + path.sep).href;

  if (!adminOnly) for (const [width, viewport] of VIEWPORT_RUN) {
    for (const [name, appPath, refPath] of CUSTOMER_RUN) {
      const referenceUrl = new URL(refPath, refBase).href;
      const reference = await collectPage({
        browser, viewport, kind: 'reference', name: `${name}-reference-${width}`,
        url: referenceUrl, screenshot: path.join(CUSTOMER_OUTPUT, `${name}-reference-${width}.png`),
      });
      results.customer.push(reference);
      const app = await collectPage({
        browser, viewport, kind: 'react', name: `${name}-${width}`,
        url: new URL(appPath, CUSTOMER_BASE).href, screenshot: path.join(CUSTOMER_OUTPUT, `${name}-${width}.png`),
      });
      results.customer.push(app);
      saveReport(results);
      console.log(`customer ${width}px ${name}: ref ${reference.failedMedia.length} failed media; app ${app.httpErrors.length} HTTP errors, ${app.failedMedia.length} failed media, ${app.consoleErrors.length + app.pageErrors.length} console/page errors`);
    }
  }

  if (process.argv.includes('--customer-only')) {
    await browser.close();
    saveReport(results);
    console.log(`Customer captures complete: ${results.customer.length}`);
    return;
  }

  const adminRun = routes.filter((route) => !selectedAdmin || route === selectedAdmin);
  const adminViewports = VIEWPORTS.filter(([width]) => !selectedAdminWidth || width === selectedAdminWidth);
  for (const [width, viewport] of adminViewports) {
    for (const route of adminRun) {
      const name = slug(route.replace(/^\/admin\/?/, '') || 'dashboard');
      const result = await collectPage({
        browser, viewport, kind: 'admin', name: `${name}-${width}`,
        url: new URL(route, ADMIN_BASE).href,
        screenshot: path.join(ADMIN_OUTPUT, `${name}-${width}.png`),
      });
      results.admin.push(result);
      saveReport(results);
      if (result.httpErrors.length || result.requestFailures.length || result.failedMedia.length || result.consoleErrors.length || result.pageErrors.length || result.overflow) {
        console.log(`admin ${width}px ${route}: HTTP=${result.httpErrors.length} media=${result.failedMedia.length} console=${result.consoleErrors.length + result.pageErrors.length} overflow=${result.overflow}`);
      }
    }
    console.log(`admin ${width}px routes captured: ${routes.length}`);
  }

  await browser.close();
  saveReport(results);
  const summary = {
    screenshots: results.customer.length + results.admin.length,
    customerPages: results.customer.length,
    adminPages: results.admin.length,
    customerHttpErrors: results.customer.reduce((n, page) => n + page.httpErrors.length, 0),
    adminHttpErrors: results.admin.reduce((n, page) => n + page.httpErrors.length, 0),
    failedMedia: [...results.customer, ...results.admin].reduce((n, page) => n + page.failedMedia.length, 0),
    consoleAndPageErrors: [...results.customer, ...results.admin].reduce((n, page) => n + page.consoleErrors.length + page.pageErrors.length, 0),
    horizontalOverflow: [...results.customer, ...results.admin].filter((page) => page.overflow).length,
  };
  console.log(JSON.stringify(summary, null, 2));
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
