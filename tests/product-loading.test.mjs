import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

test('product rows load independently of categories and retry only the failed filter', async t => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 4198, strictPort: true } });
  t.after(() => server.close());
  const browser = await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(6000);
  let options = 0;
  let lists = 0;
  let release;
  const delay = new Promise(resolve => { release = resolve; });
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('/products/admin/options')) {
      if (++options === 1) {
        await delay;
        return route.fulfill({ status: 503, json: {} });
      }
      return route.fulfill({ json: { data: { categories: [{ _id: '1', name: 'Rings', slug: 'rings' }] } } });
    }
    if (!url.pathname.endsWith('/products/admin/list')) return route.abort();
    lists++;
    const status = url.searchParams.get('status') || 'published';
    const product = { _id: '1', name: status + ' ring', sku: 'R1', verification: 'verified', status };
    return route.fulfill({ json: { data: [product], pagination: { total: 1, pages: 1 } } });
  });
  await page.goto('http://127.0.0.1:4198/admin/product/list/in_house');
  await page.getByText('published ring').waitFor();
  await page.getByLabel('Status filter').selectOption('draft');
  await page.getByText('draft ring').waitFor();
  assert.equal(options, 1);
  release();
  await page.getByText('Retry categories').click();
  const filtered = page.waitForResponse(response => response.url().includes('cat=rings'));
  await page.getByLabel('Category filter').selectOption('rings');
  await filtered;
  await page.waitForFunction(() => document.querySelector('tbody') !== null);
  assert.equal(options, 2);
  assert.equal(lists, 3);
});
