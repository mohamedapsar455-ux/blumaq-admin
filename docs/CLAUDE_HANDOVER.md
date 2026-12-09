# Claude handover — Blumaq Diamonds

**Checkpoint:** local completion checkpoint is the commit containing this handover on `phase-4-admin`; run `git rev-parse HEAD` for its ID. It continues from `56f5199`. No push, merge, or deployment.

## Repository and verification

- Branch: `phase-4-admin`.
- Expected status after checkpoint: clean.
- Backend: 168/168 tests, 12 files.
- Admin: ESLint and production build pass; Playwright 25/25.
- User-site: ESLint clean; 98/98 tests; production build passes with a 578 kB chunk-size advisory.
- Actual isolated browser/API integration passed: synthetic staff login, CSRF bootstrap, session read, dashboard analytics, User-site catalogue/homepage requests, and a synthetic DB `lastLoginAt` assertion. The suite runs with a loopback-only MongoDB memory replica set. On this machine it required the already cached MongoDB 7.0.24 binary via `MONGOMS_SYSTEM_BINARY` and `MONGOMS_VERSION`; default download setup failed on a denied cache-file unlink. The harness never reads `.env`, ignores Vite env files, and asserts the Mongo URI is loopback with no credentials.
- The smoke does **not** verify category/product create/edit, image upload/media selection, rates, customer registration/cart/wishlist, orders, enquiries, employees/roles, content/coupons, or business-setting mutations end to end. Do not claim those workflows passed integration.

## Completed in this continuation

- Fixed coupon update-only permission behavior and commerce detail error/retry handling.
- Cleared User-site ESLint warnings/errors without disabling rules; corrected hook/effect behavior and removed unused imports/props.
- Added validation-only checkout endpoint, option checks for cart writes, and strict order-history pagination. Checkout does not create orders or calculate totals.
- Added isolated integration entry point at `e2e/isolated-live/run.cjs`.
- Added the business decision register at `REMAINING_BUSINESS_DECISIONS.md`.

## Remaining work and known limits

- Add real API/DB integration workflows for the 44 Admin routes and essential customer mutations; current Playwright Admin suite primarily exercises the established fixture-based screens and route catalog.
- Bulk/deal/wishlist/profile and unsupported provider/system-setup routes remain navigation-only where no API or approved provider behavior exists. No fabricated integrations were added.
- Checkout/order creation, pricing, coupons redemption, payment, tax, shipping, status transitions, and editorial publication require the decisions listed in `REMAINING_BUSINESS_DECISIONS.md`.
- No newly confirmed application defect remains from the passing suites. Existing informational output: User-site jsdom `scrollTo()` notices; Vite large-chunk advisory.
- QA identified an unresolved option-policy question: cart writes currently validate purity/colour/diamond-quality/size when product/category choices are configured, but accept a supplied option when its configuration is empty. The legacy User-site shows fixed choices; do not change this behavior until empty-list defaults are decided. It is now listed in the business-decision register.
- Production security blockers remain: confirm credential rotation and deployment secrets, production origin/rate-limit configuration, and the project's previously listed production security checklist before release. Do not use Atlas or real customer/business data for local verification.

## Exact next task

Extend `e2e/isolated-live/run.cjs` with synthetic, database-asserted workflows for Category/Product CRUD and image upload, rate editing, customer registration/cart/wishlist, enquiry management, employee/role management, editorial/coupon drafts, and business settings. Keep checkout validation-only and keep the Mongo URI loopback-only. Then review unsupported Admin routes against their API contracts and update this handover with observed results.

## Commands

From `D:\Project\blumaq-diamonds`:

```powershell
# Isolated browser/API smoke; provide an already installed local mongod binary.
$env:MONGOMS_SYSTEM_BINARY = 'C:\path\to\mongod.exe'
$env:MONGOMS_VERSION = '7.0.24'
npm.cmd run test:isolated-live

# Full local verification, run serially.
cd Backend; npm.cmd test
cd ..\Admin-panel; npm.cmd run lint
npm.cmd run build
..\node_modules\.bin\playwright.cmd test --config=tests\playwright.config.mjs
cd ..\User-site; npm.cmd run lint
npm.cmd test -- --run
npm.cmd run build
```

Ordinary application development commands are `npm.cmd run dev:backend`, `npm.cmd run dev:admin`, and `npm.cmd run dev:user` from the repository root; these use the normal local app configuration and must not be pointed at Atlas for this handover's testing.
