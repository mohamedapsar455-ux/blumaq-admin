const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('../Backend/node_modules/sharp');

const root = path.resolve(__dirname, '..');
const defaultOutput = process.argv.includes('--atlas-preview') ? 'docs/visual-comparison/atlas-preview'
  : process.argv.includes('--isolated') ? 'docs/visual-comparison/isolated' : 'docs/visual-comparison';
const output = path.resolve(root, process.env.PHASE3_VISUAL_OUTPUT || defaultOutput);
const baselines = path.join(root, 'docs/baselines/customer');
const baseUrl = 'http://localhost:5173';
const threshold = 24;
const pages = [
  ['home', '/'], ['shop', '/shop'], ['shop-rings', '/shop?cat=rings'],
  ['category', '/categories'], ['product', '/product/BD-R01'],
  ['search', '/search'], ['search-ring', '/search?q=ring'],
  ['cart-empty', '/cart'], ['cart-items', '/cart'], ['contact', '/contact'],
];
const viewports = [
  ['desktop', { width: 1440, height: 900 }],
  ['mobile', { width: 390, height: 844 }],
  ...(process.argv.includes('--tablet') ? [['tablet', { width: 768, height: 1024 }]] : []),
];
const cart = [
  { k: 'BD-R01|18 KT|12|Yellow', c: 'BD-R01', pur: '18 KT', size: '12', col: 'Yellow', q: 1 },
  { k: 'BD-N06|18 KT||Yellow', c: 'BD-N06', pur: '18 KT', size: '', col: 'Yellow', q: 2 },
];

async function decode(file) {
  return sharp(file).flatten({ background: '#fff' }).toColourspace('srgb')
    .removeAlpha().raw().toBuffer({ resolveWithObject: true });
}

async function compare(file) {
  const before = await decode(path.join(baselines, file));
  const after = await decode(path.join(output, 'react', file));
  const width = Math.max(before.info.width, after.info.width);
  const height = Math.max(before.info.height, after.info.height);
  const diff = Buffer.alloc(width * height * 3);
  let mismatches = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const oldExists = x < before.info.width && y < before.info.height;
      const newExists = x < after.info.width && y < after.info.height;
      const oldPixel = (y * before.info.width + x) * 3;
      const newPixel = (y * after.info.width + x) * 3;
      const out = (y * width + x) * 3;
      const changed = oldExists !== newExists || (oldExists && (
        Math.abs(before.data[oldPixel] - after.data[newPixel]) > threshold ||
        Math.abs(before.data[oldPixel + 1] - after.data[newPixel + 1]) > threshold ||
        Math.abs(before.data[oldPixel + 2] - after.data[newPixel + 2]) > threshold
      ));
      if (changed) {
        mismatches++;
        diff[out] = 255;
        diff[out + 2] = 112;
      } else {
        const grey = oldExists ? Math.round(210 + before.data[oldPixel] / 6) : 255;
        diff.fill(grey, out, out + 3);
      }
    }
  }
  const background = '#eee';
  await Promise.all([
    sharp(diff, { raw: { width, height, channels: 3 } }).png()
      .toFile(path.join(output, 'diffs', file)),
    sharp({ create: { width: before.info.width + after.info.width, height, channels: 3, background } })
      .composite([
        { input: path.join(baselines, file), left: 0, top: 0 },
        { input: path.join(output, 'react', file), left: before.info.width, top: 0 },
      ]).png().toFile(path.join(output, 'side-by-side', file)),
  ]);
  return {
    original: [before.info.width, before.info.height],
    react: [after.info.width, after.info.height],
    mismatchPercent: Number((100 * mismatches / (width * height)).toFixed(2)),
  };
}

async function capture(browser, viewportName, viewport, name, route) {
  const mobile = viewportName === 'mobile';
  const context = await browser.newContext({
    viewport, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, reducedMotion: 'reduce',
  });
  if (process.env.PHASE3_FIXTURE_API_PORT) {
    await context.route('http://localhost:5000/api/**', (route) => {
      const url = new URL(route.request().url());
      url.hostname = '127.0.0.1';
      url.port = process.env.PHASE3_FIXTURE_API_PORT;
      return route.continue({ url: url.href });
    });
  }
  const page = await context.newPage();
  const file = `${name}--${viewportName}.png`;
  const consoleErrors = [];
  const failedRequests = [];
  page.on('pageerror', (error) => consoleErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400) failedRequests.push({
      url: response.url(), status: response.status(), type: response.request().resourceType(),
    });
  });
  let closing = false;
  page.on('requestfailed', (request) => failedRequests.push({
    url: request.url(), type: request.resourceType(), error: request.failure()?.errorText,
    phase: closing ? 'context-close' : 'capture',
  }));
  try {
    if (name === 'cart-items') {
      await page.addInitScript((items) => localStorage.setItem('bq_cart', JSON.stringify(items)), cart);
    }
    await page.goto(baseUrl + route, { waitUntil: 'domcontentloaded' });
    const content = {
      home: '#recos .pc', shop: '.lgrid .pc', 'shop-rings': '.lgrid .pc',
      category: '.catrow', product: '.gthumbs img', search: '#sidle .chip',
      'search-ring': 'main .grid .pc', 'cart-empty': 'main .done', 'cart-items': 'main img',
      contact: 'main form',
    };
    await page.locator(content[name]).first().waitFor({ state: 'attached', timeout: 15000 });
    if (name === 'home') {
      await Promise.all(['#trend .pc', '#gifts .pc', '.reels .reel'].map((selector) =>
        page.locator(selector).first().waitFor({ state: 'attached', timeout: 15000 })));
    }
    if (['product', 'search', 'search-ring'].includes(name)) {
      await page.locator('main .rail .pc').first().waitFor({ state: 'attached', timeout: 15000 });
    }
    let mapFrameReady;
    if (name === 'contact') {
      const embed = page.locator('iframe[title="Blumaq Diamonds on Google Maps"]');
      await embed.evaluate((frame) => { frame.loading = 'eager'; frame.scrollIntoView(); });
      const frame = await (await embed.elementHandle()).contentFrame();
      try {
        await frame.waitForURL(/maps\.google\.com|www\.google\.com\/maps/, { timeout: 12000, waitUntil: 'load' });
        await frame.waitForLoadState('networkidle', { timeout: 7000 });
        mapFrameReady = true;
      } catch {
        mapFrameReady = false;
      }
    }
    const layout = await page.evaluate(async () => {
      await document.fonts.ready;
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 60));
      }
      window.scrollTo(0, 0);
      document.querySelectorAll('[data-up],[data-zoom],.lines').forEach((el) => el.classList.add('in'));
      const screenshotsImages = [...document.images].filter((img) => {
        const bounds = img.getBoundingClientRect();
        return img.checkVisibility({ visibilityProperty: true, opacityProperty: true }) &&
          bounds.right > 0 && bounds.left < document.documentElement.clientWidth &&
          (img.currentSrc || img.getAttribute('src'));
      });
      screenshotsImages.forEach((img) => { img.loading = 'eager'; });
      const deadline = new Promise((resolve) => setTimeout(() => resolve(false), 30000));
      const decoded = Promise.allSettled(screenshotsImages.map((img) => img.decode()))
        .then((results) => results.every(({ status }) => status === 'fulfilled'));
      const allImagesDecoded = await Promise.race([decoded, deadline]);
      return {
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        allImagesDecoded,
        brokenImages: screenshotsImages.filter((img) => !img.naturalWidth)
          .map((img) => img.currentSrc || img.alt),
      };
    });
    await page.screenshot({ path: path.join(output, 'react', file), fullPage: true, animations: 'disabled' });
    return { file, viewport: viewportName, ...(viewportName === 'tablet' ? {} : await compare(file)), layout, mapFrameReady, consoleErrors, failedRequests };
  } catch (error) {
    return { file, viewport: viewportName, error: error.message, consoleErrors, failedRequests };
  } finally {
    closing = true;
    await context.close();
  }
}

async function main() {
  await Promise.all(['react', 'diffs', 'side-by-side'].map((dir) =>
    fs.mkdir(path.join(output, dir), { recursive: true })));
  const browser = await chromium.launch({ channel: 'chrome' });
  const results = [];
  const selectedPages = process.env.PHASE3_VISUAL_PAGES?.split(',');
  const selectedViewports = process.env.PHASE3_VISUAL_VIEWPORTS?.split(',');
  try {
    for (const [name, viewport] of viewports) {
      if (selectedViewports && !selectedViewports.includes(name)) continue;
      for (const [page, route] of pages) {
        if (selectedPages && !selectedPages.includes(page)) continue;
        const result = await capture(browser, name, viewport, page, route);
        results.push(result);
        console.log(result.file, result.error || (result.mismatchPercent == null ? 'layout captured' : `${result.mismatchPercent}%`));
      }
    }
  } finally {
    await browser.close();
    await fs.writeFile(path.join(output, 'results.json'), JSON.stringify({ threshold, results }, null, 2));
  }
  if (results.some((result) => result.error)) process.exitCode = 1;
}

async function run() {
  const isolated = process.argv.includes('--isolated');
  const atlas = process.argv.includes('--atlas-preview');
  if (isolated && atlas) throw new Error('Select only one API source');
  if (!isolated && !atlas) return main();

  const { createServer } = require('node:http');
  const { once } = require('node:events');
  const db = isolated ? require('../Backend/tests/helpers/db') : null;
  const mongoose = require('../Backend/node_modules/mongoose');
  let atlasEnv;
  if (atlas) {
    require('../Backend/node_modules/dotenv').config({ path: path.join(root, 'Backend/.env'), quiet: true });
    atlasEnv = require('../Backend/src/config/environment').loadEnv();
    if (atlasEnv.NODE_ENV !== 'development' || atlasEnv.MONGODB_DB_NAME !== 'blumaq_dev' ||
        !new URL(atlasEnv.MONGODB_URI).hostname.endsWith('.mongodb.net')) {
      throw new Error('Atlas preview requires the development blumaq_dev configuration');
    }
  }
  process.env.NODE_ENV = 'test';
  require('../Backend/src/models');
  const { createApp } = require('../Backend/src/app');
  let server;
  try {
    if (atlas) {
      await mongoose.connect(atlasEnv.MONGODB_URI, {
        dbName: atlasEnv.MONGODB_DB_NAME, autoIndex: false, autoCreate: false, serverSelectionTimeoutMS: 12000,
      });
    } else {
      await db.setupDB();
      await require('../Backend/scripts/migrate-static').runMigration({ log: () => {} });
      await require('../Backend/scripts/restore-phase3-media').restoreMedia();
    }
    const app = createApp({
      ...atlasEnv,
      NODE_ENV: 'development',
      DEV_PREVIEW_DRAFTS: 'true',
      JWT_STAFF_SECRET: 'visual-fixture-only'.repeat(3),
      USER_SITE_URL: baseUrl,
    });
    server = createServer((req, res) => {
      if (atlas && !['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
        res.writeHead(405).end();
        return;
      }
      app(req, res);
    });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    process.env.PHASE3_FIXTURE_API_PORT = String(server.address().port);
    if (!process.argv.includes('--interactions-only')) await main();
    if (process.argv.includes('--interactions-only') || process.argv.includes('--with-interactions')) {
      const { spawn } = require('node:child_process');
      const cli = require.resolve('@playwright/test/cli');
      const workers = process.env.PHASE3_PLAYWRIGHT_WORKERS || '1';
      const reporter = process.env.PLAYWRIGHT_JSON_OUTPUT_FILE ? 'list,json' : 'list';
      const args = [cli, 'test', '--workers', workers, '--reporter', reporter];
      if (process.env.PHASE3_PLAYWRIGHT_FILTER) args.push(process.env.PHASE3_PLAYWRIGHT_FILTER);
      if (process.env.PHASE3_PLAYWRIGHT_GREP) args.push('--grep', process.env.PHASE3_PLAYWRIGHT_GREP);
      const child = spawn(process.execPath, args, { stdio: 'inherit' });
      const [code] = await once(child, 'exit');
      if (code !== 0) process.exitCode = code || 1;
    }
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    if (db) await db.teardownDB();
    else await mongoose.disconnect();
  }
}

if (require.main === module) run().catch((error) => {
  console.error(error.message.replace(/mongodb(?:\+srv)?:\/\/[^\s]+/gi, '[redacted MongoDB URI]'));
  process.exitCode = 1;
});

module.exports = { main };
