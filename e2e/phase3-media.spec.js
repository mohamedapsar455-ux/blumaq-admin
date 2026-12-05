const { test, expect } = require('@playwright/test');
const { apiOrigin } = require('./phase3-fixture');

test('public catalogue and original homepage media are delivered by the selected API', async ({ request }) => {
  const base = apiOrigin();
  const [categories, products, homepage] = await Promise.all(
    ['/categories', '/products?q=ring&limit=1', '/homepage'].map(async (path) => {
      const response = await request.get(base + '/api' + path);
      expect(response.ok()).toBeTruthy();
      return response.json();
    }),
  );
  expect(categories.data).toHaveLength(8);
  expect(products.pagination.total).toBe(62);
  expect(products.data[0].sku).toBe('BD-R01');
  expect(homepage.data.banners).toHaveLength(3);

  const reels = homepage.data.sections.find(({ key }) => key === 'reels').videos;
  expect(reels).toHaveLength(6);
  await Promise.all(reels.map(async ({ video, poster }) => {
    const [range, image] = await Promise.all([
      request.get(base + '/api/assets/' + video._id, { headers: { Range: 'bytes=0-31' } }),
      request.get(base + '/api/assets/' + poster._id + '/l'),
    ]);
    expect(range.status()).toBe(206);
    expect(range.headers()['content-type']).toMatch(/^video\//);
    expect(range.headers()['content-range']).toMatch(/^bytes 0-31\/\d+$/);
    expect(await range.body()).toHaveLength(32);
    expect(image.ok()).toBeTruthy();
    expect(image.headers()['content-type']).toMatch(/^image\//);
    expect((await image.body()).length).toBeGreaterThan(0);
  }));
});
