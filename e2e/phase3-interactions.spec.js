const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ context }) => {
  if (!process.env.PHASE3_FIXTURE_API_PORT) return;
  await context.route('http://localhost:5000/api/**', (route) => {
    const url = new URL(route.request().url());
    url.hostname = '127.0.0.1';
    url.port = process.env.PHASE3_FIXTURE_API_PORT;
    return route.continue({ url: url.href });
  });
});

test('80–83 search finds original products, saves and clears recents, and retains the popular rail', async ({ page }) => {
  await page.goto('/search');
  const input = page.getByRole('searchbox', { name: 'Search jewellery' });
  await expect(page.getByText('Your searches will show here')).toBeVisible();
  await input.fill('ring');
  await expect(page.getByText('62 results for “ring”')).toBeVisible();
  await expect(page.locator('main .grid .pc')).toHaveCount(24);
  await expect(page.locator('main .grid .pc').first()).toContainText('Bloom Solitaire Ring');
  await expect(page.locator('main .rail .pc')).toHaveCount(10);
  await input.press('Enter');
  await page.getByRole('button', { name: 'Clear', exact: true }).first().click();
  await expect(page.locator('#sidle').getByRole('button', { name: 'ring', exact: true })).toBeVisible();
  await page.locator('#sidle').getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(page.getByText('Your searches will show here')).toBeVisible();
  await input.fill('^.*$');
  await expect(page.getByText('No designs found')).toBeVisible();
  await page.getByRole('button', { name: 'Enquire now' }).click();
  await expect(page.locator('.pan-enquiry')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.pan-enquiry')).toHaveCount(0);
});

test('43–46 hero controls, original rails and recommended load more', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Slide 2' }).click();
  await expect(page.locator('.hslide.on')).toContainText('Heirlooms');
  await expect(page.locator('#trend .pc')).toHaveCount(14);
  await expect(page.locator('#gifts .pc')).toHaveCount(12);
  const rail = page.locator('#recos');
  const initialCount = await rail.locator('.pc').count();
  await rail.getByRole('button', { name: 'Load more designs' }).click();
  await expect.poll(() => rail.locator('.pc').count()).toBeGreaterThan(initialCount);
  await rail.getByRole('button', { name: 'Rings', exact: true }).click();
  await expect(rail.locator('.pc').first()).toContainText('Bloom Solitaire Ring');
});

test('49–53 shop order, category filter and campaign', async ({ page }) => {
  await page.goto('/shop?cat=rings');
  await expect(page.locator('.lban')).toContainText('Diamond Rings');
  await expect(page.locator('.lgrid .pc').first()).toContainText('Bloom Solitaire Ring');
  await expect(page.locator('.lgrid .camp')).toHaveCount(1);
  await page.getByRole('combobox', { name: 'Sort' }).selectOption('lo');
  await expect(page).toHaveURL(/[?&]sort=lo/);
  await expect(page.locator('.lgrid .pc')).toHaveCount(12);
  await page.getByRole('button', { name: /load more/i }).click();
  await expect(page.locator('.lgrid .pc')).toHaveCount(24);
  await page.getByRole('button', { name: 'Clear all', exact: true }).first().click();
  await expect(page).not.toHaveURL(/[?&]cat=/);
});

test('55, 69, 84–85 category range links and gallery selection', async ({ page }) => {
  await page.goto('/categories');
  await expect(page.locator('.catrow')).toHaveCount(8);
  await page.locator('.catrow').first().locator('.pl a').first().click();
  await expect(page).toHaveURL(/cat=rings&price=u25/);
  await page.goto('/product/BD-R01');
  await expect(page.locator('.gthumbs img')).toHaveCount(4);
  await page.locator('.gthumbs button').nth(1).click();
  await expect(page.locator('.gthumbs button').nth(1)).toHaveClass(/\bon\b/);
  await expect(page.getByText('BD-R01', { exact: false }).first()).toBeVisible();
});

test('15–18 and 26 wishlist drawer opens and closes with the overlay and Escape', async ({ page }) => {
  await page.goto('/shop?cat=rings');
  await expect(page.locator('.lgrid .pc').first()).toBeVisible();
  const wishlist = page.locator('header').getByRole('button', { name: 'Wishlist' });
  await wishlist.click();
  await expect(page.locator('.pan-wish')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.pan-wish')).toHaveCount(0);
  await wishlist.click();
  await page.locator('.ov.open').click({ position: { x: 5, y: 5 } });
  await expect(page.locator('.pan-wish')).toHaveCount(0);
});

test('35 and 36 routes from mobile navigation or desktop header suggestions', async ({ page, isMobile }) => {
  await page.goto('/');
  if (isMobile) {
    const search = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Search' });
    await search.click();
    await expect(page).toHaveURL(/\/search$/);
    await expect(search).toHaveClass(/\bon\b/);
    return;
  }
  const input = page.locator('header').getByRole('searchbox', { name: 'Search' });
  await input.fill('rings');
  await expect(page.locator('.sdrop .res a')).toHaveCount(5);
  await expect(page.locator('.sdrop .res a').first()).toContainText('Bloom Solitaire Ring');
  await input.press('Enter');
  await expect(page).toHaveURL(/\/shop\?q=rings$/);
});

test('61, 63 and 86 product options, pincode and contact validation', async ({ page }) => {
  await page.goto('/product/BD-R01');
  const customize = page.getByRole('button', { name: 'Customise this design' });
  const initial = await page.locator('.cust').getAttribute('class');
  await customize.click();
  await expect.poll(() => page.locator('.cust').getAttribute('class')).not.toBe(initial);
  await page.getByPlaceholder('Enter pincode').fill('625001');
  await page.locator('.pin').getByRole('button', { name: 'Check' }).click();
  await expect(page.locator('.pin .res')).toContainText(/deliver|try.at.home/i);
  await page.goto('/contact');
  await page.getByRole('button', { name: 'Submit enquiry' }).click();
  await expect(page.locator('form.ccard .fld.err')).toHaveCount(4);
  await expect(page.getByRole('heading', { name: 'Send an enquiry' })).toBeVisible();
});

test('6, 7, 56 and 72 catalogue add, gallery zoom and animated cart removal', async ({ page, isMobile }) => {
  await page.goto('/shop?cat=rings');
  const card = page.locator('.lgrid .pc').first();
  await card.locator('img.a').evaluate((image) => image.decode());
  await card.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.locator('.fly')).toHaveCount(1);
  await expect(page.locator('header [aria-label="Cart"] .bd')).toHaveText('1');

  if (!isMobile) {
    await page.goto('/product/BD-R01');
    const slide = page.locator('.gslide').first();
    const bounds = await slide.boundingBox();
    expect(bounds).not.toBeNull();
    await slide.dispatchEvent('mousemove', { clientX: bounds.x + 30, clientY: bounds.y + 30 });
    await expect(slide.locator('.lens')).toHaveAttribute('style', /background-position: \d/);
  }

  await page.goto('/cart');
  await expect(page.locator('.ci')).toHaveCount(1);
  await page.getByRole('button', { name: 'Remove', exact: true }).click();
  await expect(page.locator('.ci.rm')).toHaveCount(1);
  await expect(page.getByText('Your cart is empty')).toBeVisible();
});

test('3, 5, 26 and 28 wishlist persistence and quick-view product details', async ({ page }) => {
  await page.goto('/shop?cat=rings');
  const card = page.locator('.lgrid .pc').first();
  const wish = card.getByRole('button', { name: 'Wishlist' });
  await wish.click();
  await expect(wish).toHaveClass(/\bon\b/);
  await page.reload();
  await expect(wish).toHaveClass(/\bon\b/);
  await page.locator('header').getByRole('button', { name: 'Wishlist' }).click();
  const saved = page.getByRole('dialog', { name: 'Wishlist' });
  await expect(saved).toContainText('Bloom Solitaire Ring');
  await saved.getByRole('button', { name: 'Close' }).click();
  await card.getByRole('button', { name: 'Quick view' }).click();
  const quickView = page.getByRole('dialog', { name: 'Quick view' });
  await expect(quickView.getByRole('heading', { name: 'Bloom Solitaire Ring' })).toBeVisible();
  await expect(quickView.getByRole('link', { name: 'View details' })).toHaveAttribute('href', '/product/bd-r01');
});

test('35, 48 and 50 mobile filter opens as a dialog and applies a category', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'The reference filter drawer is mobile-only.');
  await page.goto('/shop');
  await page.locator('.fbtn').click();
  const filters = page.getByRole('dialog', { name: 'Filter by' });
  const rings = filters.getByRole('checkbox', { name: /^Rings\b/i });
  await rings.click();
  await expect(rings).toBeChecked();
  await expect(page).toHaveURL(/cat=rings/);
  await filters.getByRole('button', { name: /show.*results/i }).click();
  await expect(filters).toHaveCount(0);
  await expect(page.locator('.lgrid .pc').first()).toContainText('Bloom Solitaire Ring');
  await page.locator('.fby .x').first().click();
  await expect(page).not.toHaveURL(/cat=/);
});

test('4, 22, 62, 67 and 68 product history, size guide and required size', async ({ page }) => {
  await page.goto('/product/BD-R01');
  await expect(page.getByRole('heading', { name: 'Bloom Solitaire Ring', exact: true })).toBeVisible();
  await page.getByRole('button', { name: /size guide/i }).click();
  const guide = page.getByRole('dialog', { name: 'Ring size guide' });
  await expect(guide.locator('table')).toBeVisible();
  await guide.getByRole('button', { name: 'Close' }).click();
  await page.locator('.pinfo .buy').getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByText('Please select a size')).toBeVisible();
  await page.goto('/product/BD-R02');
  await expect(page.getByText('Recently viewed')).toBeVisible();
  await expect(page.getByText('Similar designs')).toBeVisible();
});

test('32–34 header scroll class, back-to-top, and mobile footer expansion', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/contact');
  await page.evaluate(() => window.scrollTo(0, 1100));
  await expect(page.locator('header.hdr')).toHaveClass(/\bsc\b/);
  const top = page.getByRole('button', { name: 'Back to top' });
  await expect(top).toHaveClass(/\bshow\b/);
  await top.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  if (isMobile) {
    const column = page.locator('footer .fcol').first();
    await column.locator('h5').click();
    await expect(column).toHaveClass(/\bopen\b/);
    await expect(column.locator('ul')).toHaveCSS('max-height', '400px');
    await column.locator('h5').click();
    await expect(column).not.toHaveClass(/\bopen\b/);
  }
});
