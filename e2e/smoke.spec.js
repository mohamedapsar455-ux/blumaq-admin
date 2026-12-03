const { test, expect } = require('@playwright/test');

test.describe('Smoke tests', () => {
  test('User-site home page loads', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Home');
  });

  test('Backend health check responds', async ({ request }) => {
    const res = await request.get('http://localhost:5000/api/health');
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.success).toBe(true);
  });
});
