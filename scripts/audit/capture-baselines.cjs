#!/usr/bin/env node
/*
 * Phase 1 — visual baselines of the ORIGINAL HTML site (read-only).
 * Output: docs/baselines/customer/<page>--<desktop|mobile>.png
 *
 * Requires playwright-core and a locally installed Google Chrome (channel "chrome").
 * Phase 1 ran it with playwright-core 1.65.2 installed outside the repo; Phase 2 adds
 * @playwright/test as a project devDependency and moves this into the visual-regression suite.
 *
 *   node scripts/audit/capture-baselines.cjs
 *
 * Capture conventions (React captures MUST use the same ones for comparison):
 *  - viewports 1440×900 (desktop) and 390×844 (mobile, isMobile+hasTouch), DPR 1
 *  - reducedMotion: 'reduce' (disables Lenis/GSAP scroll effects; CSS forces [data-up] visible)
 *  - page scrolled top→bottom first so lazy images load, then reveal classes forced to .in
 *  - fullPage screenshots: position:fixed elements (bottom nav, WhatsApp FAB, sticky bars)
 *    appear wherever the viewport was — mask or clip them in comparisons
 *  - localStorage cleared before each page; cart-items seeds 2 cart lines
 */
const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '..', '..');
const base = 'file:///' + path.join(ROOT, 'blumaq-store').replace(/\\/g, '/') + '/';
const out = path.join(ROOT, 'docs', 'baselines', 'customer');
fs.mkdirSync(out, { recursive: true });

const pages = [
  ['home', 'index.html'], ['shop', 'shop.html'], ['shop-rings', 'shop.html?cat=rings'], ['category', 'category.html'],
  ['product', 'product.html?code=BD-R01'], ['search', 'search.html'], ['search-ring', 'search.html?q=ring'],
  ['cart-empty', 'cart.html'], ['cart-items', 'cart.html', true], ['contact', 'contact.html']];
const viewports = [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]];
const SEED_CART = [
  { k: 'BD-R01|18 KT|12|Yellow', c: 'BD-R01', pur: '18 KT', size: '12', col: 'Yellow', q: 1 },
  { k: 'BD-N06|18 KT||Yellow', c: 'BD-N06', pur: '18 KT', size: '', col: 'Yellow', q: 2 }];

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const errors = [];
  for (const [vn, vp] of viewports) {
    const ctx = await browser.newContext({ viewport: vp, reducedMotion: 'reduce', deviceScaleFactor: 1, isMobile: vn === 'mobile', hasTouch: vn === 'mobile' });
    for (const [name, url, seed] of pages) {
      const p = await ctx.newPage();
      p.on('pageerror', e => errors.push(`${vn}/${name}: pageerror ${e.message}`));
      p.on('console', m => { if (m.type() === 'error') errors.push(`${vn}/${name}: console ${m.text().slice(0, 160)}`); });
      await p.goto(base + 'index.html');
      await p.evaluate(() => localStorage.clear());
      if (seed) await p.evaluate(c => localStorage.setItem('bq_cart', JSON.stringify(c)), SEED_CART);
      await p.goto(base + url, { waitUntil: 'load' });
      await p.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); }
        window.scrollTo(0, 0);
        document.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; });
        document.querySelectorAll('[data-up],[data-zoom],.lines').forEach(e => e.classList.add('in'));
      });
      await p.waitForTimeout(800);
      await p.screenshot({ path: path.join(out, `${name}--${vn}.png`), fullPage: true });
      await p.close();
    }
    await ctx.close();
  }
  await browser.close();
  console.log(errors.length ? errors.join('\n') : 'no console/page errors');
})();
