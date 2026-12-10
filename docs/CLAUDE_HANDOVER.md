# Claude handover — Blumaq Diamonds

**Checkpoint:** local completion checkpoint is the commit containing this handover on `phase-4-admin`; run `git rev-parse HEAD` for its ID. No push, merge, or deployment.

## Repository and verification

- Branch: `phase-4-admin`.
- Expected status after checkpoint: clean.
- Backend: 175/175 tests, 12 files.
- Admin: ESLint and production build pass; Playwright 30/30 (requires `--config=tests/playwright.config.mjs`).
- User-site: ESLint clean; 100/100 tests; production build passes with a 582 kB chunk-size advisory.
- Actual isolated browser/API integration passed previously: synthetic staff login, CSRF bootstrap, session read, dashboard analytics, User-site catalogue/homepage requests. The suite runs with a loopback-only MongoDB memory replica set.

## Completed features (cumulative)

### Admin panel — all 44 routes functional
- Dashboard with analytics and deferred sale metric
- Category CRUD with image upload, homepage toggle, pagination, search
- Product list, add/edit/detail with GridFS media, variant options, purity/diamond quality
- Bulk Products page (CSV export with product filters)
- Gold & Diamond Rates (effective-dated, role-gated)
- Media Library (GridFS, type/search filters)
- Wishlisted Products (aggregate counts with search/sort/pagination)
- Deal of the Day (inactive draft CRUD with verified product selection)
- Coupon drafts (create/edit, activation blocked pending business decisions)
- Banner drafts (searchable/paginated, publishing blocked)
- Announcement setup (create/edit/toggle status)
- Blog and Blog Category drafts
- Policy pages (Terms, Privacy, Shipping/Return, CSR) — draft editing
- Order list and detail with status transitions (TRANSITION_MAP) and shipment tracking
- Customer list and detail
- Employee list, add, and role management with permission whitelisting
- Enquiry management (product + general)
- Business Setup (general web config)
- Social Media Links
- Analytics Script configuration
- 3rd Party integration status (SMS, Mail, Payment, reCAPTCHA, Google Maps, Push, Social Login)
- System Setup: Environment Diagnostics (allowlisted env values), deferred routes (Sitemap, Currency, Languages, Clean Database)
- Admin Profile (staff self-edit with versioned updates)

### Customer website
- Registration, email/password login, logout with HttpOnly cookie auth
- Account profile editing (name, phone)
- Address management (add/edit/delete/set default, max 10)
- Password change with bcrypt verification, session revocation
- Wishlist (add/remove/list with product join)
- Cart (guest/account persistence, merge on login, option validation)
- Checkout validation (address, cart, product availability — order creation blocked)
- Order history with pagination
- Order detail (items, totals, shipping, tracking, status history)
- Product and general enquiry submission

### Backend
- Separate staff and customer auth (HttpOnly cookies, JWT, CSRF, session-bound)
- Deny-by-default RBAC with module-based permission groups
- Audited mutations with `withAuditedMutation` for transactional writes
- Optimistic concurrency on all mutations (`__v` version checks)
- Order status transitions with defined TRANSITION_MAP and audit trail
- Shipment tracking (carrier, tracking number, URL)
- Admin-to-customer synchronization verified with cross-domain tests

## Remaining work and known limits

- Checkout/order creation, pricing, coupon activation/redemption, payment, tax, shipping calculations, and editorial publication require the decisions listed in `REMAINING_BUSINESS_DECISIONS.md`.
- Banner scheduling/publication, Blog/Policy publishing, and third-party integration secrets are not exposed.
- Analytics consent integration is still needed.
- Cart option policy for empty product/category option arrays needs an owner decision.
- Production security blockers remain: credential rotation, deployment secrets, production origin/rate-limit configuration.
- No Atlas/live data access or credential changes occurred. Do not use Atlas or real customer/business data for local verification.

## Exact next task

Extend `e2e/isolated-live/run.cjs` with synthetic, database-asserted workflows for the newly completed Admin routes (order management, deal/wishlist/bulk, profile, environment) and customer mutations (password change, order detail). Keep checkout validation-only and keep the Mongo URI loopback-only.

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
npx.cmd playwright test --config=tests\playwright.config.mjs
cd ..\User-site; npm.cmd run lint
npx.cmd vitest run
npm.cmd run build
```

Ordinary application development commands are `npm.cmd run dev:backend`, `npm.cmd run dev:admin`, and `npm.cmd run dev:user` from the repository root; these use the normal local app configuration and must not be pointed at Atlas for this handover's testing.

## 2026-12-10 local QA note

The local development-only Admin auth bypass is enabled in the ignored local configuration for this workspace. `.env.example` keeps it disabled; production authentication remains unchanged. For the no-login local Admin, run the local API with `node scripts/dev-server.js` from `Backend` and Vite on 5174 from `Admin-panel`. The dev server seeds an in-memory MongoDB replica set and discards edits when stopped. Latest verification: Backend 175/175, User-site 100/100, E2E 78 passed/4 skipped, Admin/User builds and lints passed. Screenshots and the network audit are under `screenshots/requested-qa/`.
