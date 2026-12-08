
import { expect, test } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { writeFile } from 'node:fs/promises';
import { routes } from '../src/routes/catalog.js';
import { createAdminApi } from '../src/api/client.js';

// Test artifact location
const artifact = (name) =>
  fileURLToPath(
    new URL(
      '../../coverage/admin-phase4-2/' + name,
      import.meta.url
    )
  );

// Prevent requests to the actual backend and external services
test.beforeEach(async ({ page, baseURL }) => {
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());

    return url.origin === baseURL &&
      !url.pathname.startsWith('/api/')
      ? route.continue()
      : route.abort();
  });
});

// TEST 1 — Verify all registered routes
test('starts, redirects and registers every mapped and proposed route', async ({ page }) => {
  const failures = [];

  page.on('pageerror', (error) =>
    failures.push(error.message)
  );

  await page.goto('/');

  await expect(page).toHaveURL(/\/admin$/);

  expect(routes).toHaveLength(40);

  expect(
    new Set(routes.map(({ path }) => path)).size
  ).toBe(40);

  for (const { path, title } of routes) {
    await page.goto(path);

    await expect(
      page.getByRole('heading', {
        name: title,
        exact: true,
      })
    ).toBeVisible();
  }

  await page.goto('/admin/missing');

  await expect(
    page.getByRole('heading', {
      name: 'Page not found',
    })
  ).toBeVisible();

  expect(failures).toEqual([]);
});

// TEST 2 — Sidebar navigation
test('expands, collapses, highlights and navigates menu groups', async ({ page }) => {
  await page.goto('/admin');

  const group = page.getByRole('button', {
    name: 'InHouse Products',
  });

  await expect(group).toHaveAttribute(
    'aria-expanded',
    'false'
  );

  await group.click();

  await expect(group).toHaveAttribute(
    'aria-expanded',
    'true'
  );

  await group.click();

  await expect(group).toHaveAttribute(
    'aria-expanded',
    'false'
  );

  await page.goto('/admin/product/add-new');

  await expect(group).toHaveAttribute(
    'aria-expanded',
    'true'
  );

  await page.getByRole('link', {
    name: 'Products',
    exact: true,
  }).click();

  await expect(
    page.getByRole('link', {
      name: 'Products',
      exact: true,
    })
  ).toHaveAttribute('aria-current', 'page');

  await page.getByRole('button', {
    name: 'Collapse sidebar',
  }).click();

  await expect(
    page.locator('.sidebar')
  ).toHaveCSS('width', '80px');

  await page.getByRole('button', {
    name: 'Expand sidebar',
  }).click();
});

// TEST 3 — Sidebar search
test('searches children, resets after navigation and shows no matches', async ({ page }) => {
  await page.goto('/admin');

  const search = page.getByRole('searchbox', {
    name: 'Search menu',
  });

  await search.fill('no matches expected');

  await expect(
    page.getByText('No matching menu items')
  ).toBeVisible();

  await search.fill('customer list');

  await page.getByRole('link', {
    name: 'Customer List',
  }).click();

  await expect(
    page.getByRole('heading', {
      name: 'Customer List',
      exact: true,
    })
  ).toBeVisible();

  await expect(search).toHaveValue('');
});

// TEST 4 — Policy tabs and profile dropdown
test('supports policy tabs and profile dropdown without issuing API requests', async ({ page }) => {
  const requests = [];

  page.on('request', (request) => {
    if (
      new URL(request.url()).pathname.startsWith('/api/')
    ) {
      requests.push(request.method());
    }
  });

  const policyTabs = [
    ['Terms & Conditions', 'terms-condition'],
    ['Privacy Policy', 'privacy-policy'],
    ['Shipping and Return', 'shipping-and-return'],
    ['CSR Policy', 'csr-policy'],
  ];

  await page.goto(
    '/admin/business-settings/terms-condition'
  );

  for (const [label, suffix] of policyTabs) {
    const tab = page.getByRole('link', {
      name: label,
      exact: true,
    });

    await tab.click();

    await expect(page).toHaveURL(
      new RegExp(
        '/admin/business-settings/' + suffix + '$'
      )
    );

    await expect(tab).toHaveAttribute(
      'aria-current',
      'page'
    );

    await expect(
      page.getByRole('link', {
        name: 'Pages',
        exact: true,
      })
    ).toHaveClass(/is-active/);
  }

  await page.reload();

  await expect(
    page.getByRole('link', {
      name: 'CSR Policy',
      exact: true,
    })
  ).toHaveAttribute('aria-current', 'page');

  await page.goBack();

  await expect(page).toHaveURL(
    /\/shipping-and-return$/
  );

  await page.goForward();

  await expect(page).toHaveURL(/\/csr-policy$/);

  await page.locator('.profile summary').click();

  await expect(
    page.locator('.profile-menu')
  ).toBeVisible();

  await page.keyboard.press('Escape');

  await expect(
    page.locator('.profile-menu')
  ).toBeHidden();

  expect(requests).toEqual([]);
});

// TEST 5 — Shared Admin UI components
test('shared components handle search, date bounds, toggles, paging, dialog and states', async ({ page }) => {
  await page.goto('/tests/components.html');

  await expect(
    page.getByRole('status').filter({
      hasText: 'Loading',
    })
  ).toBeVisible();

  await expect(
    page.getByText('No data to show')
  ).toBeVisible();

  await expect(
    page.getByRole('cell', {
      name: 'Synthetic row',
    })
  ).toBeVisible();

  const result = page.locator('output');

  await page.getByRole('button', {
    name: 'Retry',
  }).click();

  await expect(result).toHaveText('Retried');

  await page.getByRole('searchbox').fill('Fixture');

  await page.getByRole('button', {
    name: 'Search',
    exact: true,
  }).click();

  await expect(result).toHaveText('Fixture');

  await page.getByLabel('Start Date').fill(
    '2026-01-01'
  );

  await expect(
    page.getByLabel('End Date')
  ).toHaveAttribute('min', '2026-01-01');

  await page.getByLabel('End Date').fill(
    '2026-01-05'
  );

  await page.getByRole('button', {
    name: 'Show Data',
  }).click();

  await expect(result).toHaveText(
    '2026-01-01 to 2026-01-05'
  );

  await page.getByRole('button', {
    name: 'Reset',
  }).click();

  await expect(
    page.getByLabel('Start Date')
  ).toHaveValue('');

  await page.getByRole('switch').click();

  await expect(
    page.getByRole('switch')
  ).toHaveAttribute('aria-checked', 'true');

  await expect(
    page.getByRole('button', {
      name: 'Previous',
    })
  ).toBeDisabled();

  await page.getByRole('button', {
    name: 'Next',
  }).click();

  await expect(
    page.getByText('Page 2 of 2')
  ).toBeVisible();

  await page.getByRole('button', {
    name: 'Open confirmation',
  }).click();

  await expect(
    page.getByRole('dialog')
  ).toBeVisible();

  await page.keyboard.press('Escape');

  await expect(
    page.getByRole('dialog')
  ).toBeHidden();

  await page.getByRole('button', {
    name: 'Open confirmation',
  }).click();

  await page.getByRole('button', {
    name: 'Confirm',
    exact: true,
  }).click();

  await expect(result).toHaveText('Confirmed');
});

// TEST 6 — Reference desktop layout
test('captures desktop shell at reference raster dimensions', async ({ page }) => {
  await page.setViewportSize({
    width: 1875,
    height: 841,
  });

  await page.goto('/admin');

  await expect(
    page.locator('.sidebar')
  ).toHaveCSS('width', '354px');

  await expect(
    page.locator('.topbar')
  ).toHaveCSS('height', '82px');

  await expect(
    page.getByLabel('Unavailable')
  ).toHaveCount(7);

  expect(
    (await page.locator('.page-header').boundingBox()).x
  ).toBe(399);

  const metrics = {};

  const selectors = [
    '.topbar',
    '.sidebar',
    '.topbar-brand img',
    '.sidebar-search',
    '.page-header',
    '.form-card',
    '.headline-stats',
    '.status-stats',
    '.admin-footer',
  ];

  for (const selector of selectors) {
    metrics[selector] = await page
      .locator(selector)
      .boundingBox();
  }

  await test.info().attach('geometry', {
    body: JSON.stringify(metrics, null, 2),
    contentType: 'application/json',
  });

  await page.screenshot({
    path: artifact('dashboard-1875x841.png'),
  });

  await writeFile(
    artifact('dashboard-geometry.json'),
    JSON.stringify(metrics, null, 2)
  );

  await page.goto('/admin/category/view');

  await expect(
    page.getByRole('heading', {
      name: 'Category Setup',
      exact: true,
    })
  ).toBeVisible();

  await page.screenshot({
    path: artifact('category-shell-1875x841.png'),
  });
});

// TESTS 7 AND 8 — Mobile and tablet responsiveness
for (const [width, height] of [
  [390, 844],
  [768, 1024],
]) {
  test(`responsive navigation at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({
      width,
      height,
    });

    await page.goto('/admin');

    if (width < 760) {
      await expect(
        page.getByRole('navigation', {
          name: 'Admin navigation',
        })
      ).toBeHidden();

      await page.getByRole('button', {
        name: 'Open navigation',
      }).click();

      await page.getByRole('button', {
        name: 'Orders',
      }).click();

      await page.getByRole('link', {
        name: 'All',
        exact: true,
      }).click();

      await expect(
        page.getByRole('navigation', {
          name: 'Admin navigation',
        })
      ).toBeHidden();

      await page.goto('/admin');

      await expect(
        page.getByRole('heading', {
          name: 'Dashboard',
        })
      ).toBeVisible();
    }

    expect(
      await page.locator('.workspace').evaluate(
        (node) =>
          node.scrollWidth <= node.clientWidth
      )
    ).toBe(true);

    await page.screenshot({
      path: artifact(
        `dashboard-${width}x${height}.png`
      ),
    });
  });
}

// TEST 9 — Isolated API client testing
test('API client configuration, successful response and safe handling for 401/403/404/429/500/network', async () => {
  expect(
    createAdminApi().defaults.baseURL
  ).toBe('http://localhost:5000/api');

  const client = createAdminApi(
    'http://example.invalid/api'
  );

  expect(
    client.defaults.baseURL
  ).toBe('http://example.invalid/api');

  expect(
    client.defaults.withCredentials
  ).toBe(true);

  client.defaults.adapter = async () => ({
    status: 200,
    data: {
      success: true,
      data: [],
    },
  });

  expect(
    (await client.get('/fixture')).data.data
  ).toEqual([]);

  client.defaults.adapter = async () => ({
    status: 200,
    data: {
      success: false,
      error: {
        message: 'raw',
      },
    },
  });

  await expect(
    client.get('/fixture')
  ).rejects.toThrow(
    'The request could not be completed.'
  );

  const errorCases = [
    [401, /Sign in/],
    [403, /permission/],
    [404, /not found/],
    [429, /Too many/],
    [500, /server could not/],
    [null, /Unable to reach/],
  ];

  for (const [status, message] of errorCases) {
    client.defaults.adapter = async () => {
      throw {
        response:
          status && {
            status,
            data: 'raw',
          },
      };
    };

    await expect(
      client.get('/fixture')
    ).rejects.toMatchObject({
      status,
      message: expect.stringMatching(message),
    });
  }
});

// TEST 10 — ADM-001 Third Party navigation regression
test('ADM-001: all Third Party tabs support navigation', async ({ page }) => {
  const requests = [];
  const failures = [];

  page.on('pageerror', (error) =>
    failures.push(error.message)
  );

  page.on('request', (request) => {
    if (
      new URL(request.url()).pathname.startsWith('/api/')
    ) {
      requests.push(request.method());
    }
  });

  const thirdPartyTabs = [
    ['SMS Config', 'sms-module'],
    ['Mail Config', 'mail-config'],
    ['Payment Methods', 'payment-methods'],
    ['Recaptcha', 'recaptcha'],
    ['Google Map APIs', 'google-map-apis'],
    [
      'Push Notification Setup',
      'push-notification-setup',
    ],
    ['Social Media Login', 'social-media-login'],
  ];

  await page.goto(
    '/admin/business-settings/sms-module'
  );

  for (const [label, suffix] of thirdPartyTabs) {
    const tab = page.getByRole('link', {
      name: label,
      exact: true,
    });

    await expect(tab).toBeVisible();

    await tab.click();

    await expect(page).toHaveURL(
      new RegExp(
        '/admin/business-settings/' + suffix + '$'
      )
    );

    await expect(tab).toHaveAttribute(
      'aria-current',
      'page'
    );

    await expect(
      page.getByRole('link', {
        name: '3rd party',
        exact: true,
      })
    ).toHaveClass(/is-active/);

    await expect(
      page.getByRole('heading', {
        name: '3rd Party',
        exact: true,
      })
    ).toBeVisible();

    await expect(
      page.getByText(
        'This page is reserved for a later implementation phase.'
      )
    ).toBeVisible();
  }

  await page.reload();

  await expect(
    page.getByRole('link', {
      name: 'Social Media Login',
      exact: true,
    })
  ).toHaveAttribute('aria-current', 'page');

  await page.goBack();

  await expect(page).toHaveURL(
    /\/push-notification-setup$/
  );

  await expect(
    page.getByRole('link', {
      name: 'Push Notification Setup',
      exact: true,
    })
  ).toHaveAttribute('aria-current', 'page');

  await page.goForward();

  await expect(page).toHaveURL(
    /\/social-media-login$/
  );

  await expect(
    page.getByRole('link', {
      name: 'Social Media Login',
      exact: true,
    })
  ).toHaveAttribute('aria-current', 'page');

  await page.screenshot({
    path: artifact('third-party-tabs.png'),
  });

  expect(requests).toEqual([]);
  expect(failures).toEqual([]);
});

// TEST 11 — ADM-002 System Setup navigation regression
test('ADM-002: all System Setup tabs support navigation', async ({ page }) => {
  const requests = [];
  const failures = [];

  page.on('pageerror', (error) =>
    failures.push(error.message)
  );

  page.on('request', (request) => {
    if (
      new URL(request.url()).pathname.startsWith('/api/')
    ) {
      requests.push(request.method());
    }
  });

  const systemSetupTabs = [
    ['Environment Setup', 'environment-setup'],
    ['Generate Site Map', 'generate-site-map'],
    ['Analytic Script', 'analytic-script'],
    ['Currency Setup', 'currency-setup'],
    ['Languages', 'languages'],
    ['Clean Database', 'clean-database'],
  ];

  await page.goto(
    '/admin/business-settings/web-config/environment-setup'
  );

  for (const [label, suffix] of systemSetupTabs) {
    const tab = page.getByRole('link', {
      name: label,
      exact: true,
    });

    await expect(tab).toBeVisible();

    await tab.click();

    await expect(page).toHaveURL(
      new RegExp(
        '/admin/business-settings/web-config/' +
          suffix +
          '$'
      )
    );

    await expect(tab).toHaveAttribute(
      'aria-current',
      'page'
    );

    await expect(
      page.getByRole('link', {
        name: 'System Setup',
        exact: true,
      })
    ).toHaveClass(/is-active/);

    await expect(
      page.getByRole('heading', {
        name: 'System Setup',
        exact: true,
      })
    ).toBeVisible();

    await expect(
      page.getByText(
        'This page is reserved for a later implementation phase.'
      )
    ).toBeVisible();
  }

  await page.reload();

  await expect(
    page.getByRole('link', {
      name: 'Clean Database',
      exact: true,
    })
  ).toHaveAttribute('aria-current', 'page');

  await page.goBack();

  await expect(page).toHaveURL(/\/languages$/);

  await expect(
    page.getByRole('link', {
      name: 'Languages',
      exact: true,
    })
  ).toHaveAttribute('aria-current', 'page');

  await page.goForward();

  await expect(page).toHaveURL(
    /\/clean-database$/
  );

  await expect(
    page.getByRole('link', {
      name: 'Clean Database',
      exact: true,
    })
  ).toHaveAttribute('aria-current', 'page');

  await page.screenshot({
    path: artifact('system-setup-tabs.png'),
  });

  expect(requests).toEqual([]);
  expect(failures).toEqual([]);
});
