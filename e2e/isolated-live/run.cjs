/*
 * Isolated live integration smoke. It starts only an in-memory replica set,
 * an injected-config API instance, and two Vite dev servers with env loading
 * disabled. No process .env files are read and no external DB URI is accepted.
 * Run: node e2e/isolated-live/run.cjs
 */
const assert = require('node:assert/strict');
const path = require('node:path');
const { createRequire } = require('node:module');
const { once } = require('node:events');

const root = path.resolve(__dirname, '../..');
const backendRequire = createRequire(path.join(root, 'Backend/package.json'));
const adminRequire = createRequire(path.join(root, 'Admin-panel/package.json'));
const rootRequire = createRequire(path.join(root, 'package.json'));
const { MongoMemoryReplSet } = backendRequire('mongodb-memory-server');
const mongoose = backendRequire('mongoose');
const bcrypt = backendRequire('bcrypt');
const sharp = backendRequire('sharp');
const { createServer: createViteServer } = adminRequire('vite');
const react = adminRequire('@vitejs/plugin-react').default;
const { chromium, expect } = rootRequire('@playwright/test');

const apiPort = 15000 + Math.floor(Math.random() * 1000);
const adminPort = 16000 + Math.floor(Math.random() * 1000);
const userPort = 17000 + Math.floor(Math.random() * 1000);
const apiOrigin = `http://127.0.0.1:${apiPort}`;
const adminOrigin = `http://127.0.0.1:${adminPort}`;
const userOrigin = `http://127.0.0.1:${userPort}`;
const testEmail = 'integration-superadmin@example.invalid';
const testPassword = 'Isolated-test-password-2026!';
const fixedSecret = 'isolated-integration-secret-never-for-production-'.repeat(2);

let replSet;
let apiServer;
let adminVite;
let userVite;
let browser;

async function startVite(packageName, port, apiBase) {
  const packageRoot = path.join(root, packageName);
  const vite = await createViteServer({
    configFile: false,
    envDir: false,
    root: packageRoot,
    plugins: [react()],
    resolve: { alias: { '@': path.join(packageRoot, 'src') } },
    define: { 'import.meta.env.VITE_API_BASE_URL': JSON.stringify(apiBase) },
    server: { host: '127.0.0.1', port, strictPort: true },
  });
  await vite.listen();
  return vite;
}

async function browserApi(page, apiBase, pathName, method = 'GET', body) {
  return page.evaluate(async ({ apiBase: base, pathName: path, method: verb, body: payload }) => {
    const headers = {};
    if (payload !== undefined) headers['Content-Type'] = 'application/json';
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(verb) && path.startsWith('/admin/')) {
      const csrfResponse = await fetch(`${base}/admin/auth/csrf/session`, { credentials: 'include' });
      const csrfBody = await csrfResponse.json();
      if (!csrfResponse.ok) return { status: csrfResponse.status, body: csrfBody };
      headers['X-CSRF-Token'] = csrfBody.data.csrfToken;
    }
    const response = await fetch(`${base}${path}`, {
      method: verb,
      credentials: 'include',
      headers,
      body: payload === undefined ? undefined : JSON.stringify(payload),
    });
    let responseBody;
    try { responseBody = await response.json(); } catch { responseBody = await response.text(); }
    return { status: response.status, body: responseBody };
  }, { apiBase, pathName, method, body });
}

async function main() {
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  const mongoUri = replSet.getUri();
  const parsedMongoUri = new URL(mongoUri);
  assert(['127.0.0.1', 'localhost', '[::1]', '::1'].includes(parsedMongoUri.hostname), 'Mongo must be loopback only');
  assert.equal(parsedMongoUri.username, '', 'Mongo URI must not contain credentials');
  assert.equal(parsedMongoUri.password, '', 'Mongo URI must not contain credentials');
  await mongoose.connect(mongoUri);

  const {
    Staff, Role, Category, Product, Asset, MetalRate, DiamondRate, User, Cart, Wishlist,
    BusinessSettings, BlogCategory, Blog, Coupon, DealOfDay, Order, Enquiry,
  } = backendRequire('./src/models');
  await Staff.create({
    name: 'Synthetic Integration Admin',
    email: testEmail,
    passwordHash: await bcrypt.hash(testPassword, 10),
    isSuperAdmin: true,
    status: 'active',
  });

  const env = {
    NODE_ENV: 'test',
    USER_SITE_URL: userOrigin,
    ADMIN_PANEL_URL: adminOrigin,
    JWT_STAFF_SECRET: fixedSecret,
    JWT_CUSTOMER_SECRET: fixedSecret,
    REFRESH_TOKEN_SECRET: fixedSecret,
    CSRF_SECRET: fixedSecret,
    DEV_PREVIEW_DRAFTS: 'false',
  };
  const { createApp } = backendRequire('./src/app');
  const app = createApp(env);
  apiServer = app.listen(apiPort, '127.0.0.1');
  await once(apiServer, 'listening');

  const apiBase = `${apiOrigin}/api`;
  adminVite = await startVite('Admin-panel', adminPort, apiBase);
  userVite = await startVite('User-site', userPort, apiBase);
  browser = await chromium.launch({ headless: true, channel: 'chrome' });

  const page = await browser.newPage();
  const apiResponses = [];
  const pageErrors = [];
  const consoleErrors = [];
  const failedRequests = [];
  page.on('response', (response) => {
    if (response.url().startsWith(apiBase)) apiResponses.push({ url: response.url(), status: response.status() });
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  page.on('requestfailed', (request) => failedRequests.push({ url: request.url(), error: request.failure()?.errorText }));
  await page.goto(`${adminOrigin}/admin/auth/login`);
  await page.getByLabel(/email/i).fill(testEmail);
  await page.locator('#staff-password').fill(testPassword);
  const dashboardRequest = page.waitForResponse((response) => response.url().includes('/admin/dashboard/analytics') && response.status() === 200);
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.waitForURL(`${adminOrigin}/admin`);
  await page.getByText(/dashboard/i).first().waitFor();
  await dashboardRequest;
  const staff = await Staff.findOne({ email: testEmail });
  assert(staff.lastLoginAt instanceof Date, 'staff login must update the synthetic fixture');
  assert(apiResponses.some((entry) => entry.url.includes('/admin/auth/csrf') && entry.status === 200), 'login must bootstrap CSRF from the live API');
  assert(apiResponses.some((entry) => entry.url.includes('/admin/auth/login') && entry.status === 200), 'login must use the live API');
  assert(apiResponses.some((entry) => entry.url.includes('/admin/dashboard') && entry.status === 200), `dashboard must load from the live API: ${JSON.stringify(apiResponses)}`);

  // Real Admin UI -> API -> Mongo workflows. All records are synthetic and live
  // only in the disposable in-memory replica set created above.
  const suffix = `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  const categoryName = `Integration Category ${suffix}`;
  const updatedCategoryName = `${categoryName} Edited`;
  const png = await sharp({ create: { width: 32, height: 32, channels: 4, background: '#c39a5c' } }).png().toBuffer();
  await page.goto(`${adminOrigin}/admin/category/view`);
  await page.locator('#category-name').fill(categoryName);
  await page.getByLabel('Choose category logo image').setInputFiles({ name: 'integration-category.png', mimeType: 'image/png', buffer: png });
  await page.getByRole('button', { name: 'Submit' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Category created successfully.' })).toBeVisible();
  let category = await Category.findOne({ name: categoryName });
  assert(category, 'category creation must persist');
  assert(category.thumbImage, 'category image selection must persist as its thumbnail');
  const categoryAsset = await Asset.findById(category.thumbImage);
  assert.equal(categoryAsset?.visibility, 'public');

  await page.getByRole('button', { name: `Edit ${categoryName}` }).click();
  await page.locator('#category-name').fill(updatedCategoryName);
  await page.getByRole('button', { name: 'Submit' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Category updated successfully.' })).toBeVisible();
  category = await Category.findById(category._id);
  assert.equal(category.name, updatedCategoryName, 'category edits must persist');

  const draftName = `Integration Draft ${suffix}`;
  await page.goto(`${adminOrigin}/admin/product/add-new`);
  await page.getByLabel('Product Name').fill(draftName);
  await page.getByLabel('Category', { exact: true }).selectOption(String(category._id));
  await page.getByLabel('Upload product images').setInputFiles({ name: 'integration-product.png', mimeType: 'image/png', buffer: png });
  await expect(page.locator('.product-media-grid > div')).toHaveCount(1);
  const imageAssetId = await page.locator('.product-media-grid > div img').evaluate((image) => {
    const match = image.src.match(/\/assets\/([a-f\d]{24})\//i);
    return match?.[1];
  });
  assert(imageAssetId, 'product upload should return a selectable media asset');
  await page.getByLabel('Thumbnail').selectOption(imageAssetId);
  await page.getByRole('button', { name: 'Save Draft' }).click();
  await page.waitForURL(/\/admin\/product\/edit\/[a-f\d]{24}$/i);
  const draft = await Product.findOne({ name: draftName });
  assert(draft, 'product creation must persist');
  assert.equal(draft.status, 'draft');
  assert.equal(draft.verification, 'pending');
  assert.equal(String(draft.thumbnail), imageAssetId, 'selected thumbnail must persist');
  assert.equal(String(draft.images[0].asset), imageAssetId, 'uploaded image must persist in product media');

  const editedDraftName = `${draftName} Edited`;
  await page.getByLabel('Product Name').fill(editedDraftName);
  await page.getByRole('button', { name: 'Save Draft' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Draft changes saved.' })).toBeVisible();
  const editedDraft = await Product.findById(draft._id);
  assert.equal(editedDraft.name, editedDraftName, 'product edits must persist');
  assert.equal(editedDraft.status, 'draft', 'editing must not publish a draft');

  await page.goto(`${adminOrigin}/admin/rates`);
  const goldRateValue = String(10000 + (Date.now() % 100000));
  await page.getByLabel(/Rate per gram/i).fill(goldRateValue);
  await page.getByRole('button', { name: 'Record rate' }).first().click();
  await expect(page.getByRole('status').filter({ hasText: 'Rate entry recorded.' })).toBeVisible();
  assert(await MetalRate.exists({ metal: 'gold', karat: 22, ratePerG: goldRateValue }), 'gold rate entry must persist');

  const quality = `TEST-${suffix}`;
  const diamondRateValue = String(20000 + (Date.now() % 100000));
  await page.getByLabel('Quality (as configured)').fill(quality);
  await page.getByLabel(/Rate per carat/i).fill(diamondRateValue);
  await page.getByRole('button', { name: 'Record rate' }).nth(1).click();
  await expect(page.getByRole('status').filter({ hasText: 'Rate entry recorded.' })).toBeVisible();
  assert(await DiamondRate.exists({ quality, ratePerCt: diamondRateValue }), 'diamond rate entry must persist');

  const userPage = await browser.newPage();
  const userApiResponses = [];
  userPage.on('pageerror', (error) => pageErrors.push(error.message));
  userPage.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  userPage.on('requestfailed', (request) => failedRequests.push({ url: request.url(), error: request.failure()?.errorText }));
  userPage.on('response', (response) => {
    if (response.url().startsWith(apiBase)) userApiResponses.push({ url: response.url(), status: response.status() });
  });
  await userPage.goto(userOrigin);
  await userPage.locator('body').waitFor();
  const liveHealth = await userPage.evaluate(async (url) => {
    const response = await fetch(`${url}/health`, { credentials: 'include' });
    return { status: response.status, body: await response.json() };
  }, apiBase);
  assert.equal(liveHealth.status, 200, 'synthetic API health should be available to the User origin');
  assert.equal(userApiResponses.some((entry) => entry.status >= 500), false, 'User-site must not receive server errors during initial render');

  // Use a separately seeded, explicitly verified synthetic catalogue fixture
  // for customer cart/wishlist checks. This is not a price calculation or a
  // publication workflow; the fixture is disposed with this memory database.
  const publicSku = `IT${Date.now().toString(36).toUpperCase()}`;
  const publicProduct = await Product.create({
    sku: publicSku,
    slug: publicSku.toLowerCase(),
    name: `Integration Public Fixture ${suffix}`,
    category: category._id,
    status: 'published',
    isActive: true,
    verification: 'verified',
    priceVerification: 'verified',
    pricePaise: 123456,
    goldKarat: 18,
    purityOptions: [{ karat: 18, enabled: true }],
    metalColourOptions: ['yellow'],
    diamondQualityOptions: ['GH-SI'],
    sizeOptions: ['8'],
    stock: { mode: 'tracked', qty: 5 },
  });
  const customerEmail = `integration-${suffix.replace(/[^a-z0-9]/gi, '')}@example.invalid`;
  const customerPassword = 'Isolated-customer-password-2026!';
  await userPage.goto(`${userOrigin}/account`);
  await userPage.getByRole('button', { name: /sign in or create account/i }).click();
  await userPage.getByRole('button', { name: 'Create an account' }).click();
  await userPage.getByLabel('Full name').fill('Synthetic Integration Customer');
  await userPage.getByLabel('Email').fill(customerEmail);
  await userPage.getByLabel('Password').fill(customerPassword);
  await userPage.getByRole('button', { name: 'Create account' }).click();
  await expect(userPage.getByRole('heading', { name: 'My Account' })).toBeVisible();
  const customerRecord = await User.findOne({ email: customerEmail });
  assert(customerRecord, 'customer account form must register through the live API');
  const customerId = String(customerRecord._id);
  const customerMe = await browserApi(userPage, apiBase, '/customer/me');
  assert.equal(customerMe.status, 200);
  assert.equal(String(customerMe.body.data._id), customerId);

  const wishlistWrite = await browserApi(userPage, apiBase, '/customer/wishlist', 'PUT', { products: [String(publicProduct._id)] });
  assert.equal(wishlistWrite.status, 200, `wishlist write failed: ${JSON.stringify(wishlistWrite.body)}`);
  assert.equal(String((await Wishlist.findOne({ user: customerId }).lean())?.items?.[0]?.product), String(publicProduct._id));
  const wishlistRead = await browserApi(userPage, apiBase, '/customer/wishlist');
  assert.equal(wishlistRead.status, 200);
  assert.equal(String(wishlistRead.body.data[0].product._id), String(publicProduct._id));

  const initialCart = await browserApi(userPage, apiBase, '/customer/cart');
  assert.equal(initialCart.status, 200);
  const cartWrite = await browserApi(userPage, apiBase, '/customer/cart', 'PUT', { items: [{
    product: String(publicProduct._id), purity: '18 KT', colour: 'Yellow', diamondQuality: 'GH-SI', size: '8', qty: 1,
  }] });
  assert.equal(cartWrite.status, 200, `cart write failed: ${JSON.stringify(cartWrite.body)}`);
  const savedCart = await Cart.findOne({ user: customerId }).lean();
  assert.equal(String(savedCart.items[0].product), String(publicProduct._id));
  const cartRead = await browserApi(userPage, apiBase, '/customer/cart');
  assert.equal(cartRead.status, 200);
  assert.equal(String(cartRead.body.data.items[0].product._id), String(publicProduct._id));

  const addressWrite = await browserApi(userPage, apiBase, '/customer/addresses', 'POST', {
    name: 'Synthetic Integration Customer', phone: '9876543210', line1: '1 Synthetic Test Road',
    city: 'Chennai', state: 'Tamil Nadu', pincode: '600001', country: 'India', isDefault: true,
  });
  assert.equal(addressWrite.status, 201);
  const checkoutValidation = await browserApi(userPage, apiBase, '/customer/checkout/validate', 'POST', { addressId: addressWrite.body.data._id });
  assert.equal(checkoutValidation.status, 200);
  assert.equal(checkoutValidation.body.data.orderCreationEnabled, false);
  assert.deepEqual(checkoutValidation.body.data.items.map((item) => item.sku), [publicSku]);

  // Synthetic read-only order history fixture: these fixed amounts are test
  // data only, never derived from product or rate values and never payable.
  const syntheticOrderNo = `IT-${suffix.replace(/[^a-z0-9]/gi, '').toUpperCase()}`.slice(0, 30);
  const ownedOrder = await Order.create({
    orderNo: syntheticOrderNo,
    user: customerId,
    customerSnapshot: { name: 'Synthetic Integration Customer', email: customerEmail },
    shippingAddress: { name: 'Synthetic Integration Customer', line1: '1 Synthetic Test Road', city: 'Chennai', pincode: '600001' },
    items: [{ product: publicProduct._id, sku: publicSku, name: publicProduct.name, qty: 1, unitPricePaise: 100, taxPaise: 0, shippingPaise: 0, lineTotalPaise: 100 }],
    totals: { subtotal: 100, discount: 0, tax: 0, shipping: 0, grandTotal: 100 },
    currency: 'INR', paymentStatus: 'pending', status: 'pending',
  });
  const customerOrders = await browserApi(userPage, apiBase, '/customer/orders?page=1&limit=10');
  assert.equal(customerOrders.status, 200);
  assert(customerOrders.body.data.some((order) => String(order._id) === String(ownedOrder._id)));
  const customerOrderDetail = await browserApi(userPage, apiBase, `/customer/orders/${ownedOrder._id}`);
  assert.equal(customerOrderDetail.status, 200, `owned order detail failed: ${JSON.stringify(customerOrderDetail.body)}`);
  assert.equal(customerOrderDetail.body.data.orderNo, syntheticOrderNo);
  const foreignUser = await User.create({ name: 'Synthetic Other Customer', email: `other-${customerEmail}`, status: 'active' });
  const foreignOrder = await Order.create({
    orderNo: `OTHER-${syntheticOrderNo}`,
    user: foreignUser._id,
    customerSnapshot: { name: foreignUser.name, email: foreignUser.email },
    items: [], totals: { subtotal: 0, discount: 0, tax: 0, shipping: 0, grandTotal: 0 },
    currency: 'INR', paymentStatus: 'pending', status: 'pending',
  });
  const foreignOrderRead = await browserApi(userPage, apiBase, `/customer/orders/${foreignOrder._id}`);
  assert.equal(foreignOrderRead.status, 404, 'customer order detail must hide records owned by another account');

  const businessRead = await browserApi(page, apiBase, '/settings/admin/business');
  assert.equal(businessRead.status, 200);
  const syntheticBusinessName = `Integration Business ${suffix}`;
  const businessWrite = await browserApi(page, apiBase, '/settings/admin/business', 'PUT', {
    version: businessRead.body.data.__v,
    company: { name: syntheticBusinessName },
  });
  assert.equal(businessWrite.status, 200, `business settings update failed: ${JSON.stringify(businessWrite.body)}`);
  assert.equal((await BusinessSettings.findOne({ key: 'business' }).lean()).company.name, syntheticBusinessName);

  const enquiryMessage = `Synthetic integration enquiry ${suffix}`;
  const enquiryWrite = await browserApi(userPage, apiBase, '/enquiries/general', 'POST', {
    name: 'Synthetic Integration Customer', phone: '9876543211', email: customerEmail,
    location: 'Chennai', message: enquiryMessage,
  });
  assert.equal(enquiryWrite.status, 201, `enquiry submission failed: ${JSON.stringify(enquiryWrite.body)}`);
  assert(await Enquiry.exists({ _id: enquiryWrite.body.data.id, message: enquiryMessage }), 'enquiry submission must persist');

  const enquiryList = await browserApi(page, apiBase, `/admin/enquiries/general?q=${encodeURIComponent(enquiryMessage)}`);
  assert.equal(enquiryList.status, 200);
  const listedEnquiry = enquiryList.body.data.find((entry) => String(entry._id) === enquiryWrite.body.data.id);
  assert(listedEnquiry, 'staff enquiry list must show the public submission');
  const enquiryStatus = await browserApi(page, apiBase, `/admin/enquiries/general/${listedEnquiry._id}/status`, 'PATCH', {
    status: 'in_progress', version: listedEnquiry.__v,
  });
  assert.equal(enquiryStatus.status, 200);
  assert.equal((await Enquiry.findById(listedEnquiry._id)).status, 'in_progress');

  const roleName = `Integration Role ${suffix}`;
  const roleCreate = await browserApi(page, apiBase, '/admin/staff/roles', 'POST', {
    name: roleName, modules: [], permissions: ['dashboard.view'], status: 'active',
  });
  assert.equal(roleCreate.status, 201, `role creation failed: ${JSON.stringify(roleCreate.body)}`);
  const roleEdit = await browserApi(page, apiBase, `/admin/staff/roles/${roleCreate.body.data._id}`, 'PUT', {
    name: `${roleName} Edited`, modules: [], permissions: ['dashboard.view'], status: 'active', version: roleCreate.body.data.__v,
  });
  assert.equal(roleEdit.status, 200, `role update failed: ${JSON.stringify(roleEdit.body)}`);
  assert.equal((await Role.findById(roleCreate.body.data._id)).name, `${roleName} Edited`);

  const employeeEmail = `employee-${suffix.replace(/[^a-z0-9]/gi, '')}@example.invalid`;
  const employeeCreate = await browserApi(page, apiBase, '/admin/staff/employees', 'POST', {
    name: `Synthetic Employee ${suffix}`, email: employeeEmail, role: String(roleCreate.body.data._id),
    password: 'Synthetic-Employee-Pass-2026!',
  });
  assert.equal(employeeCreate.status, 201, `employee creation failed: ${JSON.stringify(employeeCreate.body)}`);
  assert.equal(employeeCreate.body.data.mustChangePassword, true, 'new employees must be forced to change the temporary password');
  const employeeRecord = await Staff.findOne({ email: employeeEmail }).select('+passwordHash');
  assert(employeeRecord?.passwordHash?.startsWith('$2'), 'employee credential must be stored as a hash');
  assert(!Object.hasOwn(employeeCreate.body.data, 'passwordHash'), 'employee response must omit the credential hash');

  const blogCategoryCreate = await browserApi(page, apiBase, '/admin/editorial/blog-categories', 'POST', { name: `Integration Journal ${suffix}` });
  assert.equal(blogCategoryCreate.status, 201, `blog category create failed: ${JSON.stringify(blogCategoryCreate.body)}`);
  const blogCategoryEdit = await browserApi(page, apiBase, `/admin/editorial/blog-categories/${blogCategoryCreate.body.data._id}`, 'PUT', {
    name: `Integration Journal ${suffix} Edited`, version: blogCategoryCreate.body.data.__v,
  });
  assert.equal(blogCategoryEdit.status, 200);
  assert.equal((await BlogCategory.findById(blogCategoryCreate.body.data._id)).published, false);

  const blogTitle = `Integration Draft Article ${suffix}`;
  const blogCreate = await browserApi(page, apiBase, '/admin/editorial/blogs', 'POST', {
    title: blogTitle, category: String(blogCategoryCreate.body.data._id), description: '<p>synthetic <script>alert(1)</script> content</p>',
    briefDescription: 'Synthetic integration draft',
  });
  assert.equal(blogCreate.status, 201, `blog draft create failed: ${JSON.stringify(blogCreate.body)}`);
  assert.equal(blogCreate.body.data.status, 'draft', 'blog must remain a draft');
  assert(!blogCreate.body.data.description?.includes('<script>'), 'blog rich text must be safely encoded');
  const blogEdit = await browserApi(page, apiBase, `/admin/editorial/blogs/${blogCreate.body.data._id}`, 'PUT', {
    title: `${blogTitle} Edited`, version: blogCreate.body.data.__v,
  });
  assert.equal(blogEdit.status, 200);
  assert.equal((await Blog.findById(blogCreate.body.data._id)).status, 'draft');

  const couponCode = `IT${suffix.replace(/[^a-z0-9]/gi, '').toUpperCase()}`.slice(0, 60);
  const couponCreate = await browserApi(page, apiBase, '/admin/coupons', 'POST', {
    code: couponCode, title: `Inactive Test Draft ${suffix}`, discountType: 'flat', value: 0,
  });
  assert.equal(couponCreate.status, 201, `coupon draft creation failed: ${JSON.stringify(couponCreate.body)}`);
  assert.equal(couponCreate.body.data.status, 'inactive');
  assert.equal((await Coupon.findOne({ code: couponCode })).status, 'inactive');

  const dealCreate = await browserApi(page, apiBase, '/admin/commerce/deals', 'POST', {
    product: String(publicProduct._id), displayOrder: 3,
  });
  assert.equal(dealCreate.status, 201, `deal draft creation failed: ${JSON.stringify(dealCreate.body)}`);
  assert.equal(dealCreate.body.data.status, 'inactive', 'deal creation must remain inactive');
  const dealEdit = await browserApi(page, apiBase, `/admin/commerce/deals/${dealCreate.body.data._id}`, 'PUT', {
    displayOrder: 4, __v: dealCreate.body.data.__v,
  });
  assert.equal(dealEdit.status, 200);
  assert.equal((await DealOfDay.findById(dealCreate.body.data._id)).status, 'inactive');

  const wishlistAdmin = await browserApi(page, apiBase, '/admin/commerce/wishlists?q=Integration');
  assert.equal(wishlistAdmin.status, 200, `wishlist analytics failed: ${JSON.stringify(wishlistAdmin.body)}`);
  assert(wishlistAdmin.body.data.docs.some((row) => String(row.product._id) === String(publicProduct._id)));
  assert(!JSON.stringify(wishlistAdmin.body).includes(customerEmail), 'wishlist analytics must not expose customer PII');

  const environmentStatus = await browserApi(page, apiBase, '/settings/admin/system/environment');
  assert.equal(environmentStatus.status, 200, `environment read failed: ${JSON.stringify(environmentStatus.body)}`);
  assert(!/password|secret|uri/i.test(JSON.stringify(environmentStatus.body.data)), 'environment display must redact credentials');
  const integrationStatus = await browserApi(page, apiBase, '/settings/admin/integrations/status');
  assert.equal(integrationStatus.status, 200, `integration status read failed: ${JSON.stringify(integrationStatus.body)}`);
  assert(Array.isArray(integrationStatus.body.data.providers));
  assert(!/secretConfig|publicConfig|password|token/i.test(JSON.stringify(integrationStatus.body.data)), 'provider status must expose no configuration values');

  const profileBefore = await browserApi(page, apiBase, '/admin/auth/me');
  assert.equal(profileBefore.status, 200);
  const profileName = `Synthetic Admin Edited ${suffix}`;
  const profileWrite = await browserApi(page, apiBase, '/admin/auth/profile', 'PUT', {
    name: profileName, phone: '9876543212', __v: profileBefore.body.data.__v,
  });
  assert.equal(profileWrite.status, 200, `profile update failed: ${JSON.stringify(profileWrite.body)}`);
  assert.equal((await Staff.findById(staff._id)).name, profileName);

  const adminCustomers = await browserApi(page, apiBase, `/admin/commerce/customers?q=${encodeURIComponent(customerEmail)}`);
  assert.equal(adminCustomers.status, 200);
  assert(adminCustomers.body.data.docs.some((customer) => String(customer._id) === customerId));
  const customerDetail = await browserApi(page, apiBase, `/admin/commerce/customers/${customerId}`);
  assert.equal(customerDetail.status, 200);
  assert.equal(customerDetail.body.data.email, customerEmail);

  const { IntegrationConfig } = backendRequire('./src/models');
  const integrationRecords = await IntegrationConfig.countDocuments();
  assert.equal(integrationRecords, 0, 'status-only setup must not create provider records or fake credentials');

  assert.deepEqual(pageErrors, [], `uncaught browser errors: ${JSON.stringify(pageErrors)}`);
  const localRequestFailures = failedRequests.filter(({ url }) => [apiOrigin, adminOrigin, userOrigin].some((origin) => url.startsWith(origin)));
  assert.deepEqual(localRequestFailures, [], `failed local browser requests: ${JSON.stringify(localRequestFailures)}`);
  const serverErrors = [...apiResponses, ...userApiResponses].filter((entry) => entry.status >= 500);
  assert.deepEqual(serverErrors, [], `API server errors: ${JSON.stringify(serverErrors)}`);

  console.log(JSON.stringify({
    result: 'passed',
    scope: [
      'loopback MongoDB replica set', 'staff login through Admin UI and live API', 'dashboard retrieval',
      'category create/edit with uploaded image', 'product create/edit with uploaded and selected media',
      'gold/diamond rate writes', 'customer registration/login', 'wishlist/cart read/write',
      'address and checkout validation without order creation', 'business settings update', 'public enquiry submission',
      'enquiry status, employee/role management, blog and coupon drafts', 'inactive deal editing, PII-free wishlist analytics',
      'redacted system/provider status and staff profile editing', 'Admin customer list/detail',
    ],
    adminApiResponses: apiResponses,
    userApiResponses,
    databaseAssertions: [
      'synthetic staff lastLoginAt updated', 'category create/edit and image reference persisted',
      'product create/edit stays draft; uploaded media selection persisted', 'gold and diamond rate entries persisted',
      'customer, cart, wishlist, address and enquiry persisted', 'business settings update persisted',
      'enquiry status, role and employee created/updated safely', 'content and coupon records remain drafts',
      'deal remains inactive; wishlist aggregate exposes no customer email', 'staff self-profile and customer details persisted',
    ],
    consoleErrors,
    pageErrors,
    failedRequests,
    serverErrors,
    mongoHost: parsedMongoUri.hostname,
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}).finally(async () => {
  if (browser) await browser.close();
  if (userVite) await userVite.close();
  if (adminVite) await adminVite.close();
  if (apiServer) await new Promise((resolve) => apiServer.close(resolve));
  await mongoose.disconnect().catch(() => {});
  if (replSet) await replSet.stop().catch(() => {});
});
