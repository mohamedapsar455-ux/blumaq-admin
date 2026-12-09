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
const { createServer: createViteServer } = adminRequire('vite');
const react = adminRequire('@vitejs/plugin-react').default;
const { chromium } = rootRequire('@playwright/test');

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

async function main() {
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  const mongoUri = replSet.getUri();
  const parsedMongoUri = new URL(mongoUri);
  assert(['127.0.0.1', 'localhost', '[::1]', '::1'].includes(parsedMongoUri.hostname), 'Mongo must be loopback only');
  assert.equal(parsedMongoUri.username, '', 'Mongo URI must not contain credentials');
  assert.equal(parsedMongoUri.password, '', 'Mongo URI must not contain credentials');
  await mongoose.connect(mongoUri);

  const { Staff } = backendRequire('./src/models');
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
  page.on('response', (response) => {
    if (response.url().startsWith(apiBase)) apiResponses.push({ url: response.url(), status: response.status() });
  });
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

  const userPage = await browser.newPage();
  const userApiResponses = [];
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

  console.log(JSON.stringify({
    result: 'passed',
    scope: ['loopback MongoDB replica set', 'staff login through Admin UI and live API', 'dashboard retrieval', 'User-site render with isolated API origin'],
    adminApiResponses: apiResponses,
    userApiResponses,
    databaseAssertions: ['synthetic staff lastLoginAt updated'],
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
