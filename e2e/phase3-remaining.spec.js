const { test, expect } = require('@playwright/test');
const { routeFixture } = require('./phase3-fixture');

test.beforeEach(async ({ context, page }) => {
  await routeFixture(context);
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('1, 2, 6, 8 and 9 cart keys, repeated quantities, badges and toast', async ({ page }) => {
  await page.goto('/shop?cat=rings');
  const card = page.locator('.lgrid .pc').first();
  const wish = card.getByRole('button', { name: 'Wishlist' });
  const wishBadge = page.locator('header [aria-label="Wishlist"] .bd');
  await wish.click();
  await expect(wishBadge).toHaveText('1');
  await wish.click();
  await expect(wishBadge).toHaveText('0');
  const button = card.getByRole('button', { name: 'Add to cart' });
  await button.click();
  await expect(page.locator('.toast')).toContainText('Added to cart');
  await button.click();
  await expect(page.locator('header [aria-label="Cart"] .bd')).toHaveText('2');
  await expect(page.locator('.toast')).toHaveCount(0, { timeout: 6500 });
  const items = await page.evaluate(() => JSON.parse(localStorage.getItem('bq_cart')));
  expect(items).toHaveLength(1);
  expect(items[0]).toMatchObject({ c: 'BD-R01', q: 2 });
  expect(items[0].k).toBe([items[0].c, items[0].pur, items[0].size, items[0].col, items[0].diamondQuality].join('|'));
  await page.reload();
  await expect(page.locator('header [aria-label="Cart"] .bd')).toHaveText('2');
});

test('22, 59, 62 and 64 size guide, metal selection and Buy now', async ({ page }) => {
  await page.goto('/product/BD-R01');
  await page.getByRole('button', { name: /size guide/i }).click();
  const guide = page.getByRole('dialog', { name: 'Ring size guide' });
  await expect(guide.locator('table')).toBeVisible();
  await expect(guide.locator('a[href*="wa.me"]')).toHaveCount(1);
  await guide.getByRole('button', { name: 'Close' }).click();

  const customize = page.getByRole('button', { name: 'Customise this design' });
  if (!(await page.locator('.cust').getAttribute('class')).includes('open')) await customize.click();
  const rose = page.getByRole('button', { name: 'Rose', exact: true });
  await rose.click();
  await expect(rose).toHaveClass(/\bon\b/);
  const size = page.locator('.size select');
  await size.selectOption({ index: 1 });
  const selected = await size.inputValue();
  await page.locator('.pinfo .buy').getByRole('button', { name: 'Buy now' }).click();
  await expect(page).toHaveURL(/\/cart$/);
  await expect(page.locator('.ci')).toContainText('Bloom Solitaire Ring');
  const [item] = await page.evaluate(() => JSON.parse(localStorage.getItem('bq_cart')));
  expect(item).toMatchObject({ c: 'BD-R01', size: selected, col: 'Rose' });
});

test('28 quick view adds exactly one item and closes with Escape', async ({ page }) => {
  await page.goto('/shop?cat=rings');
  await page.locator('.lgrid .pc').first().getByRole('button', { name: 'Quick view' }).click();
  const dialog = page.getByRole('dialog', { name: 'Quick view' });
  await dialog.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.locator('header [aria-label="Cart"] .bd')).toHaveText('1');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});

test('81 recent searches contain at most six entries in recency order', async ({ page }) => {
  await page.goto('/search');
  const input = page.getByRole('searchbox', { name: 'Search jewellery' });
  const terms = ['rings', 'jhumka', 'bangles', 'bridal', 'solitaire', 'necklace', 'nose pin'];
  for (const term of terms) {
    await input.fill(term);
    await input.press('Enter');
  }
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('bq_recentq'))))
    .toEqual(terms.slice(-6).reverse());
});

test('31 and 43 announcement interval, hero rotation and device controls', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install();
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Slide 1' })).toHaveClass(/\bon\b/);
  const firstAnnouncement = await page.locator('.promo .pi.on').textContent();
  await page.clock.fastForward(3850);
  await expect(page.locator('.promo .pi.on')).not.toHaveText(firstAnnouncement.trim());
  await page.clock.fastForward(2300);
  await expect(page.getByRole('button', { name: 'Slide 2' })).toHaveClass(/\bon\b/);

  if (isMobile) {
    await page.locator('.hs').evaluate((slides) => {
      const touch = (clientX) => new Touch({ identifier: 1, target: slides, clientX, clientY: 80 });
      const start = touch(245);
      slides.dispatchEvent(new TouchEvent('touchstart', { touches: [start], targetTouches: [start], bubbles: true }));
      slides.dispatchEvent(new TouchEvent('touchend', { changedTouches: [touch(80)], bubbles: true }));
    });
  } else {
    await page.locator('.harr button').last().click();
  }
  await expect(page.getByRole('button', { name: 'Slide 3' })).toHaveClass(/\bon\b/);
});

test('37 and 39 smooth-scroll lifecycle and reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/shop');
  await expect(page.locator('html')).toHaveClass(/\blenis\b/);
  await page.locator('header').getByRole('link', { name: 'Cart' }).click();
  await expect(page).toHaveURL(/\/cart$/);
  await expect(page.locator('html')).not.toHaveClass(/\blenis\b/);
  expect(errors).toEqual([]);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Slide 1' })).toHaveClass(/\bon\b/);
  await expect(page.locator('html')).not.toHaveClass(/\blenis\b/);
});

test('54 desktop in-store toolbar toggles the preview state', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The original toolbar toggle is desktop only.');
  await page.goto('/shop');
  const all = page.getByRole('button', { name: 'All designs', exact: true });
  const store = page.getByRole('button', { name: 'Designs in store', exact: true });
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await store.click();
  await expect(store).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.toast')).toContainText('Showing designs available');
  await all.click();
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await expect(store).toHaveAttribute('aria-pressed', 'false');
});

test('16 and 27 GridFS reel opens a video dialog and restores scrolling when closed', async ({ page }) => {
  test.setTimeout(45000);
  await page.goto('/');
  const reel = page.locator('.reels .reel').first();
  const preview = reel.locator('video');
  await expect.poll(() => preview.getAttribute('src')).toMatch(/\/api\/assets\//);
  const source = await preview.getAttribute('src');
  await expect(preview).toHaveAttribute('poster', /\/api\/assets\//);
  await reel.evaluate(element => element.scrollIntoView({ block: 'center' }));
  await expect.poll(() => preview.evaluate(video => !video.paused && video.currentTime > 0), { timeout: 12000 }).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => preview.evaluate(video => video.paused)).toBe(true);
  await reel.click();
  const dialog = page.getByRole('dialog', { name: 'Watch reel' });
  const video = dialog.locator('video');
  await expect(video).toHaveAttribute('src', source);
  await expect(video).toHaveJSProperty('controls', true);
  await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
});

test('4 and 69 product history is bounded and details stay visible', async ({ page, request }) => {
  const { apiOrigin } = require('./phase3-fixture');
  const response = await request.get(apiOrigin() + '/api/products?sort=featured&limit=13');
  const first = (await response.json()).data.map((product) => product.sku);
  expect(first).toHaveLength(13);
  await page.addInitScript((codes) => localStorage.setItem('bq_recent', JSON.stringify(codes)), first.slice(1));
  await page.goto('/product/' + first[0]);
  await expect(page.locator('.pinfo h1')).toBeVisible();
  const history = await page.evaluate(() => JSON.parse(localStorage.getItem('bq_recent')));
  expect(history).toEqual(first.slice(0, 12));
  for (const label of ['Product code', 'Category', 'Metal', 'Diamond', 'Certification', 'Dosham', 'Occasion']) {
    await expect(page.locator('.ptabs dl').getByText(label, { exact: true })).toBeVisible();
  }
});

test('55, 65 and 66 gallery scroll and fixed add-to-cart size validation', async ({ page, isMobile }) => {
  await page.goto('/product/BD-R01');
  const gallery = page.locator('.gtrack');
  await expect(page.locator('.gcount')).toHaveText('1 / 4');
  await gallery.evaluate((track) => track.scrollTo({ left: track.clientWidth * 2, behavior: 'instant' }));
  await expect(page.locator('.gcount')).toHaveText('3 / 4');
  const buy = page.locator('.pinfo .buy');
  await buy.scrollIntoViewIfNeeded();
  await expect(buy).toBeInViewport();
  await buy.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await buy.evaluate((element) => scrollTo(0, element.getBoundingClientRect().bottom + scrollY + 130));
  const sticky = page.locator(isMobile ? '.pbar' : '.pstick');
  await expect(sticky).toHaveClass(/\bshow\b/);
  await sticky.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.locator('.toast')).toContainText('Please select a size');
  await expect(page.locator('.size select')).toBeInViewport();
});

test('82 popular rail arrows scroll both directions on desktop', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The reference uses touch scrolling and hides rail arrows on mobile.');
  await page.goto('/search');
  const rail = page.locator('main .rail');
  await expect(rail.locator('.pc')).toHaveCount(10);
  await page.locator('main').getByRole('button', { name: 'Next' }).click();
  await expect.poll(() => rail.evaluate((element) => element.scrollLeft)).toBeGreaterThan(50);
  await page.locator('main').getByRole('button', { name: 'Previous' }).click();
  await expect.poll(() => rail.evaluate((element) => Math.round(element.scrollLeft))).toBe(0);
});

test('11 desktop hover swaps the card image', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The reference image hover is desktop only.');
  await page.goto('/shop?cat=rings');
  const card = page.locator('.lgrid .pc').first();
  await expect(card.locator('img.b')).toHaveCSS('opacity', '0');
  await card.hover();
  await expect(card.locator('img.b')).toHaveCSS('opacity', '1');
  await expect(card.locator('img.a')).toHaveCSS('opacity', '0');
});
