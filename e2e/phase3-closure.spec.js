import { test, expect } from '@playwright/test';
import { apiOrigin, routeFixture } from './phase3-fixture';
test.beforeEach(async ({ context }) => { await routeFixture(context); });

test('5, 10, 29 and 30 product actions and share handoff', async ({page,isMobile}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (url) => { window.copiedLink = url; } } });
  });
  await page.goto('/shop?cat=rings');
  const card = page.locator('.lgrid .pc').first();
  await expect(card.locator('img.a')).toBeVisible();
  for (const name of ['Wishlist', 'Quick view', 'Add to cart', 'Enquire']) {
    await expect(card.getByRole('button', {name, exact:true})).toHaveCount(1);
  }
  const wish = card.getByRole('button', {name:'Wishlist'});
  await wish.click();
  await expect(wish).toHaveCSS('animation-name','pop');
  await expect(wish).toHaveClass(/\bon\b/);
  await wish.click();
  await expect(wish).not.toHaveClass(/\bon\b/);
  await expect(page.locator('.toast')).toContainText('Removed from wishlist');
  if (!isMobile) {
    await card.hover();
    await card.getByRole('button', {name:'Video call'}).click();
    await expect(page.getByRole('dialog', {name:'Book a video call'})).toBeVisible();
    await page.keyboard.press('Escape');
  }
  await page.goto('/product/BD-R01');
  await page.getByRole('button', {name:'Share', exact:true}).click();
  const dialog = page.getByRole('dialog', {name:'Share this design'});
  await expect(dialog.getByRole('link', {name:'WhatsApp'})).toHaveAttribute('href', /^https:\/\/wa.me\//);
  await expect(dialog.getByRole('link', {name:'Facebook'})).toHaveAttribute('href', /facebook\.com\/sharer/);
  await dialog.getByRole('button', {name:'Copy link'}).click();
  await expect(page.locator('.toast')).toContainText('Link copied');
  expect(await page.evaluate(() => window.copiedLink)).toMatch(/\/product\/BD-R01$/);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);

  if (isMobile) {
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'share', { value: async (data) => { window.sharedDesign = data; } });
    });
    await page.getByRole('button', {name:'Share', exact:true}).click();
    expect(await page.evaluate(() => window.sharedDesign.url)).toMatch(/\/product\/BD-R01$/);
    await expect(dialog).toHaveCount(0);
  }
});

test('38, 39 and 42 scroll animations initialize, refresh and respect reduced motion', async ({page}) => {
  test.setTimeout(60000);
  await page.emulateMedia({reducedMotion:'no-preference'});
  let releaseHomepage;
  const homepageReady = new Promise(resolve => { releaseHomepage = resolve; });
  await page.route('**/api/homepage', async (route) => {
    await homepageReady;
    const url = new URL(route.request().url());
    await route.continue({ url: apiOrigin() + url.pathname + url.search });
  });
  await page.goto('/');
  const slide = page.locator('.hero .hs');
  await page.evaluate(async () => {
    const source = await (await fetch('/src/hooks/useGsapAnimations.js')).text();
    const [, triggerUrl] = source.match(/import \{ ScrollTrigger \} from "([^"]+)"/);
    const { ScrollTrigger: trigger } = await import(triggerUrl);
    window.homeScrollTrigger = trigger;
    const refresh = trigger.refresh;
    window.explicitRefreshes = [];
    trigger.refresh = function (...args) {
      window.explicitRefreshes.push({ path: location.pathname, reels: document.querySelectorAll('.reels .reel').length });
      return refresh.apply(this, args);
    };
  });
  releaseHomepage();
  await expect(page.locator('.reels .reel').first()).toBeAttached({ timeout: 12000 });
  await expect.poll(() => page.evaluate(() => window.explicitRefreshes.some(entry => entry.path === '/' && entry.reels > 0))).toBe(true);
  const before = await slide.evaluate(el => getComputedStyle(el).transform);
  await page.evaluate(() => window.scrollTo(0, 270));
  await expect.poll(() => slide.evaluate(el => getComputedStyle(el).transform)).not.toBe(before);
  for (const selector of ['.hero .hgem', '.bento .bt', '[data-par]', '.posters .poster', '[data-spin]',
    '.band .tx > *', '.prices a', '.sh h2', '.reels .reel']) {
    const target = page.locator(selector).first();
    await target.evaluate(element => {
      const trigger = window.homeScrollTrigger.getAll().find(({ animation }) => animation?.targets().includes(element));
      if (!trigger) throw new Error(`Missing ScrollTrigger for ${element.className}`);
      window.activeHomeTween = trigger.animation;
      window.scrollTo(0, trigger.end + 1);
    });
    await expect.poll(() => page.evaluate(() => window.activeHomeTween.progress()), { message: selector }).toBe(1);
  }
  await page.locator('.hero a[href="/shop"]').first().evaluate(link => link.click());
  await expect(page).toHaveURL(/\/shop$/);
  await expect.poll(() => page.evaluate(() => window.explicitRefreshes.some(entry => entry.path === '/shop'))).toBe(true);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/\blenis\b/);
  const still = await slide.evaluate(el => getComputedStyle(el).transform);
  await page.evaluate(() => window.scrollTo(0, 270));
  await expect.poll(() => slide.evaluate(el => getComputedStyle(el).transform)).toBe(still);
});

test('47 and 49 filter groups and ordered catalogue results', async ({page,isMobile,request}) => {
  await page.goto('/shop?sort=lo');
  const names = async (query) => {
    // These independent reads surround browser interactions that can outlast an idle socket.
    const response = await request.get(`${apiOrigin()}/api/products?${query}`, {
      headers: { Connection: 'close' },
    });
    expect(response.ok()).toBe(true);
    return (await response.json()).data.map(({ name }) => name);
  };
  const cards = page.locator('.lgrid .pc h3');
  const ordered = await names('sort=price_asc&limit=12');
  await expect(cards).toHaveText(ordered);
  if (isMobile) await page.getByRole('button', {name:/filter/i}).click();
  const group = title => page.locator('.fgrp').filter({has:page.getByRole('heading',{name:title,exact:true})}).filter({visible:true});
  for (const title of ['Category','Price','Metal','Collection']) {
    await expect(group(title).getByRole('checkbox').first()).toBeVisible();
  }
  for (const title of ['Category', 'Price', 'Metal', 'Collection']) {
    for (const label of await group(title).locator('label').all()) {
      await expect(label).toContainText(/\(\d+\)$/);
    }
  }
  for (const [title,key] of [['Price','price'],['Metal','metal'],['Collection','tag']]) {
    const option=group(title).getByRole('checkbox').first();
    await option.click();
    await expect(page).toHaveURL(new RegExp('[?&]'+key+'='));
    await expect(option).toBeChecked();
    await option.click();
    await expect(page).not.toHaveURL(new RegExp('[?&]'+key+'='));
  }
  const prices = group('Price').getByRole('checkbox');
  await prices.nth(0).click();
  await prices.nth(1).click();
  await expect(prices.nth(0)).toBeChecked();
  await expect(prices.nth(1)).toBeChecked();
  await expect(page).toHaveURL(/price=u25&price=25-50/);
  await expect(cards).toHaveText(await names('price=u25&price=25-50&sort=price_asc&limit=12'));
});

test('49 featured, New-tag priority and both price sort directions match the reference', async ({ page, request }) => {
  test.setTimeout(60000);
  const products = [];
  for (const pageNumber of [1, 2]) {
    const response = await request.get(`${apiOrigin()}/api/products?sort=featured&limit=100&page=${pageNumber}`);
    expect(response.ok()).toBe(true);
    products.push(...(await response.json()).data);
  }
  const isNew = ({ tags }) => tags.includes('New');
  expect(products.some(isNew)).toBe(true);
  expect(isNew(products[0])).toBe(false);
  await page.goto('/shop');
  const sort = page.getByRole('combobox', { name: 'Sort' });
  const cards = page.locator('.lgrid .pc h3');
  await expect(cards).toHaveText(products.slice(0, 12).map(({ name }) => name), { timeout: 12000 });
  const orders = {
    new: [...products.filter(isNew), ...products.filter(product => !isNew(product))],
    lo: [...products].sort((a, b) => a.pricePaise - b.pricePaise),
    hi: [...products].sort((a, b) => b.pricePaise - a.pricePaise),
    pop: products,
  };
  for (const [value, ordered] of Object.entries(orders)) {
    await sort.selectOption(value);
    await expect(cards).toHaveText(ordered.slice(0, 12).map(({ name }) => name), { timeout: 12000 });
  }
});

test('55, 57 and 67 gallery snap, GridFS video and similar design order', async ({page,isMobile,request}) => {
  const p=(await (await request.get(apiOrigin()+'/api/products/BD-R01')).json()).data;
  const products=(await (await request.get(apiOrigin()+'/api/products?cat='+p.category.slug+'&limit=13&sort=featured')).json()).data;
  await page.goto('/product/BD-R01');
  const gallery=page.locator('.gtrack');
  await expect(page.locator('.gcount')).toHaveText('1 / 4');
  await gallery.scrollIntoViewIfNeeded();
  const bounds=await gallery.boundingBox();
  if (isMobile) {
    const cdp=await page.context().newCDPSession(page);
    const x=Math.round(bounds.x+bounds.width*0.85), y=Math.round(bounds.y+bounds.height*0.45);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    for(let step=1;step<=8;step++) await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-bounds.width*step/12,y}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  } else {
    await gallery.evaluate(el=>el.scrollTo({left:el.clientWidth*0.75,behavior:'instant'}));
  }
  await expect(page.locator('.gcount')).toHaveText('2 / 4');
  await expect.poll(()=>gallery.evaluate(el=>Math.abs(el.scrollLeft-el.clientWidth))).toBeLessThan(5);
  const video=gallery.locator('video');
  await expect(video).toHaveAttribute('src', /\/api\/assets\//);
  await page.locator('.gthumbs button').last().click();
  await expect.poll(()=>video.evaluate(el=>el.paused),{timeout:12000}).toBe(false);
  await page.locator('.gthumbs button').first().click();
  await expect.poll(()=>video.evaluate(el=>el.paused)).toBe(true);
  const similar=page.locator('section').filter({has:page.getByRole('heading',{name:'Similar designs'})}).locator('.pc h3');
  await expect(similar).toHaveText(products.filter(x=>x.sku!==p.sku).slice(0,12).map(x=>x.name));
});

test('75 store pickup persists into the local checkout preview', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('bq_cart', JSON.stringify([
    { k:'BD-R01|18 KT|12|Yellow', c:'BD-R01', pur:'18 KT', size:'12', col:'Yellow', q:1 },
  ])));
  await page.goto('/cart');
  await page.getByRole('button',{name:'Add delivery details',exact:true}).filter({visible:true}).click();
  for (const [name,value] of Object.entries({name:'Preview Test',mobile:'9876543210',email:'preview@example.test',addr:'Fixture address',pin:'625001',city:'Madurai'})) {
    await page.locator('#adf [name="'+name+'"]').fill(value);
  }
  await page.locator('#adf [name="store"]').check();
  await page.getByRole('button',{name:'Continue',exact:true}).filter({visible:true}).click();
  await expect(page).toHaveURL(/#payment$/);
  await expect(page.getByText(/Store pickup.*Anna Nagar/)).toBeVisible();
});

test('84, 87 and 88 category metrics, Contact counter and SVG controls', async ({page,request}) => {
  const categories=(await (await request.get(apiOrigin()+'/api/categories')).json()).data;
  await page.goto('/categories');
  const rows=page.locator('.catrow');
  await expect(rows).toHaveCount(8);
  for (const cat of categories) {
    const row=rows.filter({has:page.getByRole('heading',{name:cat.name,exact:true})});
    await expect(row.locator('small')).toContainText(cat.stats.productCount+' designs');
    if(cat.stats.minPricePaise) await expect(row.locator('small')).toContainText('from ₹'+Math.round(cat.stats.minPricePaise/100).toLocaleString('en-IN'));
    await expect(row.locator('.pl a')).toHaveCount(4);
  }
  await page.goto('/contact');
  const badge=page.locator('.usp > div').filter({hasText:'IGI certified diamonds'});
  const counter=badge.getByText('0%',{exact:true});
  await expect(counter).toBeAttached();
  await badge.scrollIntoViewIfNeeded();
  await expect(badge.getByText('100%',{exact:true})).toBeVisible();
  await expect(badge.locator('svg path').first()).toBeAttached();
  await expect(page.locator('header').getByRole('link', {name:'Cart'}).locator('svg path').first()).toBeVisible();
});
