const { test, expect } = require('@playwright/test');

const { routeFixture, apiOrigin } = require('./phase3-fixture');

test.beforeEach(async ({ context }) => routeFixture(context));

test.describe('Smoke tests', () => {
  test('User-site home page loads', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('main .hero h1').first()).toBeVisible();
    await expect(page.locator('.stories .story').first()).toBeVisible();
  });

  test('checkout preview keeps the cart and does not claim order success', async ({ page }) => {
    const items = [{ k: 'BD-R01|18 KT|12|Yellow|GH-SI', c: 'BD-R01', pur: '18 KT', size: '12', col: 'Yellow', diamondQuality: 'GH-SI', q: 1 }];
    await page.addInitScript((cart) => {
      localStorage.setItem('bq_cart', JSON.stringify(cart));
      localStorage.setItem('bq_addr', JSON.stringify({
        name: 'Preview Test', mobile: '0000000000', email: 'preview@example.test',
        addr: 'Fixture', city: 'Madurai', pin: '625001',
      }));
    }, items);
    await page.goto('/cart#done');
    await expect(page.getByText('My cart')).toBeVisible();
    await expect(page.getByText('Order placed!')).toHaveCount(0);
    await page.goto('/cart#payment');
    await expect(page.getByRole('heading', { name: 'Delivery details needed' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Add delivery details' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Confirm order' })).toHaveCount(0);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('bq_cart')))).toEqual(items);
    expect(await page.evaluate(() => localStorage.getItem('bq_lastorder'))).toBeNull();
  });

  test('Backend health check responds', async ({ request }) => {
    const res = await request.get(`${apiOrigin()}/api/health`);
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.success).toBe(true);
  });
});
