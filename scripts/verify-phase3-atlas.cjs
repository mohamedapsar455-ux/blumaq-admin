const assert = require('node:assert/strict');
const path = require('node:path');
const mongoose = require('../Backend/node_modules/mongoose');
const { loadEnv } = require('../Backend/src/config/environment');

const origin = 'http://127.0.0.1:5000';

async function get(route) {
  const response = await fetch(`${origin}/api/${route}`, { signal: AbortSignal.timeout(10000) });
  assert.equal(response.status, 200, `GET ${route}`);
  return response.json();
}

async function verify() {
  require('../Backend/node_modules/dotenv').config({ path: path.join(__dirname, '../Backend/.env'), quiet: true });
  const env = loadEnv();
  assert.ok(env.NODE_ENV === 'development' && env.PORT === 5000 && env.MONGODB_DB_NAME === 'blumaq_dev' &&
    new URL(env.MONGODB_URI).hostname.endsWith('.mongodb.net'), 'Use the configured Atlas development database on port 5000');
  await mongoose.connect(env.MONGODB_URI, {
    dbName: env.MONGODB_DB_NAME, autoIndex: false, autoCreate: false, serverSelectionTimeoutMS: 12000,
  });

  const categories = (await get('categories')).data;
  const atlasCategories = await mongoose.connection.db.collection('categories').find({ status: 'active', archivedAt: null }).toArray();
  assert.deepEqual(categories.map(c => String(c._id)).sort(), atlasCategories.map(c => String(c._id)).sort());
  const [first, second, rings, earrings, combined, withinBands, entries, search, facets] = await Promise.all([
    get('products?sort=price_asc&limit=12'), get('products?sort=price_asc&limit=12&page=2'),
    get('products?cat=rings'), get('products?cat=earrings'),
    get('products?cat=rings&cat=earrings'), get('products?cat=rings&cat=earrings&price=u25&price=25-50&limit=100'),
    get('products?sort=new_arrivals&limit=12'), get('products?q=ring&limit=100'), get('products/facets'),
  ]);
  assert.ok(first.pagination.total > 24, 'Restart the local development backend with DEV_PREVIEW_DRAFTS=true for catalogue verification');
  assert.equal(first.data.length, 12);
  assert.equal(second.data.length, 12);
  const bothPages = [...first.data, ...second.data];
  assert.equal(new Set(bothPages.map(p => p.sku)).size, 24);
  assert.deepEqual(bothPages.map(p => p.pricePaise), bothPages.map(p => p.pricePaise).sort((a, b) => a - b));
  assert.equal(rings.pagination.total, categories.find(c => c.slug === 'rings').stats.productCount);
  assert.equal(earrings.pagination.total, categories.find(c => c.slug === 'earrings').stats.productCount);
  assert.ok(rings.pagination.total > 0 && earrings.pagination.total > 0);
  assert.equal(combined.pagination.total, rings.pagination.total + earrings.pagination.total);
  assert.ok(rings.data.every(p => String(p.category) === String(categories.find(c => c.slug === 'rings')._id)));
  assert.ok(withinBands.data.some(p => p.pricePaise < 2500000));
  assert.ok(withinBands.data.some(p => p.pricePaise >= 2500000));
  assert.ok(withinBands.data.every(p => p.pricePaise < 5000000));
  const { u40, ...bands } = facets.data.price;
  assert.ok(u40 > bands.u25);
  assert.equal(Object.values(bands).reduce((sum, count) => sum + count, 0), first.pagination.total);
  assert.ok(search.data.some(p => p.sku === 'BD-R01') && search.pagination.total > 0);
  const newTagCount = facets.data.tag.New;
  assert.ok(newTagCount > 0);
  assert.ok(entries.data.slice(0, newTagCount).every(p => p.tags.includes('New')));
  const descending = (await get('products?sort=price_desc&limit=12')).data.map(p => p.pricePaise);
  assert.deepEqual(descending, [...descending].sort((a, b) => b - a));
  const { data: product } = await get('products/BD-R01');
  const asset = product.images[0].asset._id;
  const image = await fetch(`${origin}/api/assets/${asset}/m`, { signal: AbortSignal.timeout(10000) });
  assert.equal(image.status, 200);
  assert.match(image.headers.get('content-type'), /^image\//);
  const imageBytes = (await image.arrayBuffer()).byteLength;
  assert.ok(imageBytes > 0);
  console.log(JSON.stringify({ database: 'blumaq_dev', categories: categories.length, products: first.pagination.total,
    rings: rings.pagination.total, earrings: earrings.pagination.total, combined: combined.pagination.total,
    filteredPriceBands: withinBands.pagination.total, ringSearch: search.pagination.total, newTagCount,
    pagination: '24 unique products across two pages', imageBytes }, null, 2));
}

verify().catch(error => {
  if (error.name === 'AssertionError') console.error(error.message);
  else {
    console.error(error.name);
    for (const server of error.reason?.servers?.values() || []) {
      console.error(server.error?.cause?.code || server.error?.name);
    }
  }
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
