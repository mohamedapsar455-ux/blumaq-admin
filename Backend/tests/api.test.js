import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import http from 'http';
import fs from 'node:fs';
import vm from 'node:vm';
import mongoose from 'mongoose';
import request from 'supertest';

let db, server, base, createApp;
const appEnv = {
  NODE_ENV: 'development',
  PORT: 0,
  JWT_STAFF_SECRET: 'a'.repeat(32),
  JWT_CUSTOMER_SECRET: 'b'.repeat(32),
  REFRESH_TOKEN_SECRET: 'c'.repeat(32),
  CSRF_SECRET: 'd'.repeat(32),
  CREDENTIAL_ENCRYPTION_KEY: 'e'.repeat(32),
  USER_SITE_URL: 'http://localhost:5173',
  ADMIN_PANEL_URL: 'http://localhost:5174',
  DEV_PREVIEW_DRAFTS: 'true',
  UPLOAD_MAX_IMAGE_MB: 5,
  UPLOAD_MAX_VIDEO_MB: 50,
};

async function req(path, options = {}) {
  const url = new URL(path, base);
  if (options.query) {
    for (const [k, v] of Object.entries(options.query)) url.searchParams.set(k, v);
  }
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (options.cookie) headers.Cookie = options.cookie;

  const fetchOpts = { method: options.method || 'GET', headers };
  if (options.body) fetchOpts.body = JSON.stringify(options.body);

  const res = await fetch(url, fetchOpts);
  const json = await res.json().catch(() => null);
  const setCookie = res.headers.get('set-cookie');
  return { status: res.status, json, setCookie };
}

beforeAll(async () => {
  db = await import('./helpers/db.js');
  await db.setupDB();

  // Run migration to seed data
  const { runMigration } = await import('../scripts/migrate-static.js');
  await runMigration({ log: () => {} });
  const { restoreMedia } = await import('../scripts/restore-phase3-media.js');
  await restoreMedia();
  await restoreMedia();

  // Load all models (migration only loads the ones it uses)
  await import('../src/models/index.js');

  // Create a test staff user for auth tests
  const bcrypt = await import('bcrypt');
  const Staff = mongoose.model('Staff');
  const hash = await bcrypt.hash('TestPass123!', 10);
  await Staff.create({
    name: 'Test Admin',
    email: 'admin@test.local',
    passwordHash: hash,
    isSuperAdmin: true,
    status: 'active',
  });

  // Create the app with test env
  ({ createApp } = await import('../src/app.js'));
  const app = createApp(appEnv);

  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  base = `http://127.0.0.1:${port}`;
}, 300000);

afterAll(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await db.teardownDB();
});

// ---- Helper: login and get cookie ----
async function loginAsAdmin() {
  const r = await req('/api/admin/auth/login', {
    method: 'POST',
    body: { email: 'admin@test.local', password: 'TestPass123!' },
  });
  const cookie = r.setCookie?.split(';')[0];
  return cookie;
}

// ==================== Public Product API ====================

describe('Public Product API', () => {
  it('GET /api/products returns paginated products', async () => {
    const r = await req('/api/products');
    expect(r.status).toBe(200);
    expect(r.json.success).toBe(true);
    expect(r.json.data).toBeInstanceOf(Array);
    expect(r.json.pagination).toBeTruthy();
    expect(r.json.pagination.total).toBe(123);
    expect(r.json.data.length).toBe(20);
  });

  it('filters by category slug', async () => {
    const r = await req('/api/products', { query: { cat: 'nosepins' } });
    expect(r.status).toBe(200);
    expect(r.json.pagination.total).toBe(9);
    r.json.data.forEach(p => expect(p.category).toBeTruthy());
  });

  it('filters by tag', async () => {
    const r = await req('/api/products', { query: { tag: 'Bestseller' } });
    expect(r.status).toBe(200);
    r.json.data.forEach(p => expect(p.tags).toContain('Bestseller'));
  });

  it('filters by price range', async () => {
    const r = await req('/api/products', { query: { price: 'u25' } });
    expect(r.status).toBe(200);
    r.json.data.forEach(p => expect(p.pricePaise).toBeLessThan(2500000));
  });

  it('combines repeated filters and reports counts for the visible catalogue', async () => {
    const [rings, earrings, combined, facets] = await Promise.all([
      req('/api/products?cat=rings&price=u25&price=25-50'),
      req('/api/products?cat=earrings&price=u25&price=25-50'),
      req('/api/products?cat=rings&cat=earrings&price=u25&price=25-50&limit=100'),
      req('/api/products/facets'),
    ]);
    expect(combined.status).toBe(200);
    expect(combined.json.pagination.total).toBe(rings.json.pagination.total + earrings.json.pagination.total);
    expect(combined.json.data.some(({ pricePaise }) => pricePaise < 2500000)).toBe(true);
    expect(combined.json.data.some(({ pricePaise }) => pricePaise >= 2500000)).toBe(true);
    expect(combined.json.data.every(({ pricePaise }) => pricePaise < 5000000)).toBe(true);
    expect(facets.status).toBe(200);
    const { price, metal, tag } = facets.json.data;
    const { u40, ...bands } = price;
    expect(Object.values(bands).reduce((sum, count) => sum + count, 0)).toBe(123);
    expect(u40).toBeGreaterThan(price.u25);
    expect(metal['18K Yellow Gold']).toBeGreaterThan(0);
    expect(tag.Bestseller).toBe(9);
  });

  it('sorts by price ascending', async () => {
    const r = await req('/api/products', { query: { sort: 'price_asc', limit: '5' } });
    expect(r.status).toBe(200);
    const prices = r.json.data.map(p => p.pricePaise);
    for (let i = 1; i < prices.length; i++) {
      expect(prices[i]).toBeGreaterThanOrEqual(prices[i - 1]);
    }
  });

  it('paginates correctly', async () => {
    const r1 = await req('/api/products', { query: { page: '1', limit: '10' } });
    const r2 = await req('/api/products', { query: { page: '2', limit: '10' } });
    expect(r1.json.data[0].sku).not.toBe(r2.json.data[0].sku);
    expect(r1.json.pagination.pages).toBe(Math.ceil(123 / 10));
  });

  it.each(['ring', 'rings', 'SOLITAIRE', 'BD-R0', 'rose gold', 'bridal', 'Nose Pins', '.*', '[ring]'])(
    'matches original search selection, order and count for %s', async (q) => {
      const window = { BQ: {} };
      const context = { window, BQ: window.BQ };
      const source = fs.readFileSync(new URL('../../blumaq-store/assets/js/data.js', import.meta.url), 'utf8');
      vm.runInNewContext(source, context);
      const { PRODUCTS, CATS } = window.BQ;
      const categoryNames = new Map(CATS.map(({ id, name }) => [id, name]));
      const normalize = (value) => value.toLowerCase().replace(/s\b/g, '');
      const expected = Array.from(PRODUCTS.filter((p) => normalize(
        p.n + ' ' + p.c + ' ' + categoryNames.get(p.cat) + ' ' + p.m + ' ' + p.t + (p.br ? ' bridal' : ''),
      ).includes(normalize(q))), (p) => p.c);

      const res = await req('/api/products', { query: { q, limit: '24' } });
      expect(res.status).toBe(200);
      expect(res.json.pagination.total).toBe(expected.length);
      expect(res.json.data.map(({ sku }) => sku)).toEqual(expected.slice(0, 24));
    },
  );

  it('rejects search input above the length limit', async () => {
    const res = await req('/api/products', { query: { q: 'a'.repeat(201) } });
    expect(res.status).toBe(400);
  });

  it('GET /api/products/:code returns single product', async () => {
    const r = await req('/api/products/bd-r01');
    expect(r.status).toBe(200);
    expect(r.json.data.sku).toBe('BD-R01');
    expect(r.json.data.name).toBe('Bloom Solitaire Ring');
    expect(r.json.data.category).toBeTruthy();
    expect(r.json.data.images).toBeInstanceOf(Array);
  });

  it('returns 404 for nonexistent product', async () => {
    const r = await req('/api/products/nonexistent');
    expect(r.status).toBe(404);
    expect(r.json.success).toBe(false);
  });

  it('returns empty for nonexistent category filter', async () => {
    const r = await req('/api/products', { query: { cat: 'nonexistent' } });
    expect(r.status).toBe(200);
    expect(r.json.pagination.total).toBe(0);
  });
});

describe('Production product visibility', () => {
  it.each(['false', 'true'])('excludes draft products with preview set to %s', async (preview) => {
    const api = request(createApp({
      ...appEnv,
      NODE_ENV: 'production',
      DEV_PREVIEW_DRAFTS: preview,
    }));

    const list = await api.get('/api/products').expect(200);
    expect(list.body.pagination.total).toBe(0);
    const facets = await api.get('/api/products/facets').expect(200);
    expect(Object.values(facets.body.data.price).every((count) => count === 0)).toBe(true);
    expect(facets.body.data.metal).toEqual({});
    expect(facets.body.data.tag).toEqual({});

    const category = await api.get('/api/categories/rings').expect(200);
    expect(category.body.data.products.total).toBe(0);
    expect(category.body.data.category.stats).toEqual({ productCount: 0, minPricePaise: null });
    const categories = await api.get('/api/categories').expect(200);
    const rings = categories.body.data.find((item) => item.slug === 'rings');
    expect(rings.featuredProducts).toEqual([]);
    expect(rings.stats).toEqual({ productCount: 0, minPricePaise: null });

    const homepage = await api.get('/api/homepage').expect(200);
    expect(homepage.body.data.trending).toEqual([]);
    expect(homepage.body.data.categories.every((item) => item.stats.productCount === 0)).toBe(true);

    await api.get('/api/products/BD-R01').expect(404);
    await api.get('/api/products/bd-r01').expect(404);
    await api.post('/api/orders').send({ sku: 'BD-R01', pricePaise: 1 }).expect(404);
    await api.post('/api/payments').send({ sku: 'BD-R01', pricePaise: 1 }).expect(404);
  });
});

// ==================== Public Category API ====================

describe('Public Category API', () => {
  it('GET /api/categories returns all active categories', async () => {
    const r = await req('/api/categories');
    expect(r.status).toBe(200);
    expect(r.json.data).toHaveLength(8);
    expect(r.json.data[0].name).toBeTruthy();
    expect(r.json.data[0].slug).toBeTruthy();
  });

  it('GET /api/categories/:slug returns category with products', async () => {
    const r = await req('/api/categories/rings');
    expect(r.status).toBe(200);
    expect(r.json.data.category.slug).toBe('rings');
    expect(r.json.data.products.total).toBe(30);
    expect(r.json.data.products.docs.length).toBe(20);
  });

  it('returns 404 for nonexistent category', async () => {
    const r = await req('/api/categories/nonexistent');
    expect(r.status).toBe(404);
  });
});

// ==================== Homepage API ====================

describe('Homepage API', () => {
  it('GET /api/homepage returns all homepage data', async () => {
    const r = await req('/api/homepage');
    expect(r.status).toBe(200);
    const d = r.json.data;
    expect(d.banners).toBeInstanceOf(Array);
    expect(d.banners.length).toBe(3);
    expect(d.sections).toBeInstanceOf(Array);
    expect(d.categories).toBeInstanceOf(Array);
    expect(d.categories.length).toBe(8);
    expect(d.rates).toBeInstanceOf(Array);
    expect(d.rates.length).toBe(4);
    expect(d.trending).toBeInstanceOf(Array);
  });

  it('homepage includes announcement', async () => {
    const r = await req('/api/homepage');
    expect(r.json.data.announcement).toBeTruthy();
    expect(r.json.data.announcement.text).toContain('Free shipping');
  });
});

// ==================== Settings API ====================

describe('Settings API', () => {
  it('GET /api/settings/public returns business settings', async () => {
    const r = await req('/api/settings/public');
    expect(r.status).toBe(200);
    expect(r.json.data.settings.company.name).toBe('Blumaq Diamonds');
    expect(r.json.data.socials).toBeInstanceOf(Array);
    expect(r.json.data.rates).toBeInstanceOf(Array);
  });
});

// ==================== Admin Auth API ====================

describe('Admin Auth API', () => {
  it('POST /api/admin/auth/login succeeds with valid credentials', async () => {
    const r = await req('/api/admin/auth/login', {
      method: 'POST',
      body: { email: 'admin@test.local', password: 'TestPass123!' },
    });
    expect(r.status).toBe(200);
    expect(r.json.data.name).toBe('Test Admin');
    expect(r.setCookie).toContain('staff_token');
    expect(r.setCookie).toContain('HttpOnly');
  });

  it('rejects invalid password', async () => {
    const r = await req('/api/admin/auth/login', {
      method: 'POST',
      body: { email: 'admin@test.local', password: 'wrong' },
    });
    expect(r.status).toBe(401);
    expect(r.json.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('rejects nonexistent email', async () => {
    const r = await req('/api/admin/auth/login', {
      method: 'POST',
      body: { email: 'nobody@test.local', password: 'TestPass123!' },
    });
    expect(r.status).toBe(401);
  });

  it('GET /api/admin/auth/me returns staff profile with valid cookie', async () => {
    const cookie = await loginAsAdmin();
    const r = await req('/api/admin/auth/me', { cookie });
    expect(r.status).toBe(200);
    expect(r.json.data.name).toBe('Test Admin');
    expect(r.json.data.email).toBe('admin@test.local');
  });

  it('GET /api/admin/auth/me rejects without cookie', async () => {
    const r = await req('/api/admin/auth/me');
    expect(r.status).toBe(401);
  });

  it('POST /api/admin/auth/logout clears cookie', async () => {
    const r = await req('/api/admin/auth/logout', { method: 'POST' });
    expect(r.status).toBe(200);
    expect(r.json.data.loggedOut).toBe(true);
  });
});

// ==================== Protected Admin Product API ====================

describe('Protected Admin Product API', () => {
  let cookie;

  beforeAll(async () => {
    cookie = await loginAsAdmin();
  });

  it('GET /api/products/admin/list requires auth', async () => {
    const r = await req('/api/products/admin/list');
    expect(r.status).toBe(401);
  });

  it('GET /api/products/admin/list returns all products including drafts', async () => {
    const r = await req('/api/products/admin/list', { cookie });
    expect(r.status).toBe(200);
    expect(r.json.pagination.total).toBe(123);
  });

  it('POST /api/products creates a new product', async () => {
    const catDoc = await mongoose.model('Category').findOne({ slug: 'rings' });
    const r = await req('/api/products', {
      method: 'POST',
      cookie,
      body: {
        sku: 'TEST-001',
        name: 'Test Ring',
        category: catDoc._id.toString(),
        pricePaise: 100000,
      },
    });
    expect(r.status).toBe(201);
    expect(r.json.data.sku).toBe('TEST-001');
    expect(r.json.data.status).toBe('draft');
  });

  it('PUT /api/products/:id updates a product', async () => {
    const p = await mongoose.model('Product').findOne({ sku: 'TEST-001' });
    const r = await req(`/api/products/${p._id}`, {
      method: 'PUT',
      cookie,
      body: { name: 'Updated Test Ring' },
    });
    expect(r.status).toBe(200);
    expect(r.json.data.name).toBe('Updated Test Ring');
  });

  it('DELETE /api/products/:id archives a product', async () => {
    const p = await mongoose.model('Product').findOne({ sku: 'TEST-001' });
    const r = await req(`/api/products/${p._id}`, { method: 'DELETE', cookie });
    expect(r.status).toBe(200);
    expect(r.json.data.archived).toBe(true);
  });

  it('rejects product creation without auth', async () => {
    const r = await req('/api/products', {
      method: 'POST',
      body: { sku: 'FAIL', name: 'No Auth', category: 'fake' },
    });
    expect(r.status).toBe(401);
  });
});

// ==================== Protected Admin Category API ====================

describe('Protected Admin Category API', () => {
  let cookie;

  beforeAll(async () => {
    cookie = await loginAsAdmin();
  });

  it('GET /api/categories/admin/list requires auth', async () => {
    const r = await req('/api/categories/admin/list');
    expect(r.status).toBe(401);
  });

  it('GET /api/categories/admin/list returns all categories', async () => {
    const r = await req('/api/categories/admin/list', { cookie });
    expect(r.status).toBe(200);
    expect(r.json.data.length).toBe(8);
  });

  it('POST /api/categories creates a new category', async () => {
    const r = await req('/api/categories', {
      method: 'POST',
      cookie,
      body: { name: 'Test Category', slug: 'test-cat' },
    });
    expect(r.status).toBe(201);
    expect(r.json.data.slug).toBe('test-cat');
  });

  it('DELETE /api/categories/:id archives a category', async () => {
    const c = await mongoose.model('Category').findOne({ slug: 'test-cat' });
    const r = await req(`/api/categories/${c._id}`, { method: 'DELETE', cookie });
    expect(r.status).toBe(200);
    expect(r.json.data.archived).toBe(true);
  });
});

// ==================== Asset Serving API ====================

async function uploadWideTestAsset() {
  const sharp = require('sharp');
  const { uploadAsset } = require('../src/services/asset.service');
  const buffer = await sharp({
    create: { width: 1500, height: 1000, channels: 3, background: '#112233' },
  }).webp().toBuffer();
  return uploadAsset({ buffer, originalFilename: 'wide-fixture.webp', mimeType: 'image/webp', assetType: 'product_image' });
}

describe('Asset Serving API', () => {
  it('GET /api/assets/:id serves an asset', async () => {
    const asset = await mongoose.model('Asset').findOne({ assetType: 'product_image', status: 'active' });
    const url = new URL(`/api/assets/${asset._id}`, base);
    const res = await fetch(url);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toMatch(/image/);
    expect(res.headers.get('cache-control')).toContain('immutable');
  });

  it.each(['s', 'm', 'l'])('serves a complete %s variant', async (variant) => {
    const asset = await mongoose.model('Asset').findOne({
      status: 'active',
      'variants.name': variant,
    }) || await uploadWideTestAsset();
    const expectedSize = asset.variants.find((entry) => entry.name === variant).size;
    const url = new URL(`/api/assets/${asset._id}/${variant}`, base);
    const res = await fetch(url);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/webp');
    expect(Number(res.headers.get('content-length'))).toBe(expectedSize);
    expect((await res.arrayBuffer()).byteLength).toBe(expectedSize);
  });

  it('falls back to the original 18np2041-1-l.webp for m and l', async () => {
    const asset = await mongoose.model('Asset').findOne({ filename: '18np2041-1-l.webp' });
    expect(asset).toBeTruthy();
    expect(asset.variants.map(({ name }) => name).sort()).toEqual(['original', 's']);

    const fetchVariant = async (variant) => {
      const response = await fetch(new URL(`/api/assets/${asset._id}/${variant}`, base));
      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toBe('image/webp');
      return Buffer.from(await response.arrayBuffer());
    };
    const original = await fetchVariant('original');
    expect(await fetchVariant('m')).toEqual(original);
    expect(await fetchVariant('l')).toEqual(original);
  });

  it('returns 400 for an invalid asset ID', async () => {
    expect((await req('/api/assets/invalid')).status).toBe(400);
  });

  it('returns 404 for nonexistent asset', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const r = await req(`/api/assets/${fakeId}`);
    expect(r.status).toBe(404);
  });
});
