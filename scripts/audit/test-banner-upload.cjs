#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const { chromium, expect } = require('@playwright/test');

const ROOT = path.resolve(__dirname, '..', '..');
const IMAGE = path.join(ROOT, 'User-site', 'public', 'assets', 'p', 'BD-R01-1-s.webp');
const FILENAME = `qa-banner-${Date.now()}.webp`;

async function main() {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', async (response) => {
    if (response.url().includes('/assets/admin/upload') && response.status() >= 400) {
      console.log(`Upload API ${response.status()}: ${(await response.text()).slice(0, 500)}`);
    }
  });
  try {
    await page.goto('http://localhost:5174/admin/media');
    await expect(page.getByRole('heading', { name: 'Media Library' })).toBeVisible();
    await page.getByLabel('Type').selectOption('banner');
    await page.getByLabel('Upload image').setInputFiles({
      name: FILENAME,
      mimeType: 'image/webp',
      buffer: fs.readFileSync(IMAGE),
    });
    await expect(page.getByRole('status').filter({ hasText: 'Image uploaded.' })).toBeVisible({ timeout: 15000 });

    await page.goto('http://localhost:5174/admin/banner/list');
    await expect(page.getByRole('heading', { name: 'Banner', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Create banner draft' }).click();
    const mainImage = page.locator('.content-form select').nth(1);
    await expect(mainImage.locator('option', { hasText: FILENAME })).toHaveCount(1, { timeout: 15000 });
    await mainImage.selectOption({ label: FILENAME });
    await page.getByLabel('Title', { exact: true }).fill('QA draft banner');
    await page.getByLabel('Description').fill('Created by the local banner upload smoke check.');
    await page.getByRole('button', { name: 'Save draft' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Banner draft saved.' })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole('row', { name: /QA draft banner/ })).toBeVisible();
    if (errors.length) throw new Error(`Browser errors: ${errors.join('; ')}`);
    console.log(`Banner upload and draft creation passed (${FILENAME}).`);
  } finally {
    await browser.close();
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
