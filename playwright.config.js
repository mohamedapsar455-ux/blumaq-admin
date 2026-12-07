const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './e2e',
  timeout: 30000,
  expect: { timeout: 5000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'Desktop Chrome',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'Mobile Chrome',
      use: {
        ...devices['Pixel 5'],
        channel: 'chrome',
        viewport: { width: 390, height: 844 },
      },
    },
  ],
  webServer: [
    ...(!process.env.PHASE3_FIXTURE_API_PORT ? [{
      command: 'npm run dev',
      cwd: './Backend',
      port: 5000,
      reuseExistingServer: !process.env.CI,
    }] : []),
    {
      command: 'npm run dev',
      cwd: './User-site',
      port: 5173,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
