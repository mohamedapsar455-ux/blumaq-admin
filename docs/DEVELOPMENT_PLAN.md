# Development Plan

> One phase per session (or several sessions per phase). **Stop at the end of every phase and wait for approval** (spec §47). Each phase ends with the §47 report, and PROGRESS.md is updated.

## Ports and environment

| App | Port | Env |
|---|---|---|
| User-site | 5173 | `VITE_API_BASE_URL=http://localhost:5000/api` |
| Admin-panel | 5174 | `VITE_API_BASE_URL=http://localhost:5000/api` |
| Backend | 5000 | `PORT, NODE_ENV, MONGODB_URI, JWT_STAFF_SECRET, JWT_CUSTOMER_SECRET, REFRESH_TOKEN_SECRET, CSRF_SECRET, CREDENTIAL_ENCRYPTION_KEY, USER_SITE_URL, ADMIN_PANEL_URL, DEV_PREVIEW_DRAFTS, UPLOAD_MAX_IMAGE_MB, UPLOAD_MAX_VIDEO_MB, RAZORPAY_* (placeholders), SMTP_* (placeholders)` |

Windows: use `npm.cmd` from PowerShell when the execution policy blocks `npm.ps1`. Commands are documented for both CMD and PowerShell in the README (Phase 2).

MongoDB: local MongoDB 7+/8 **as a single-node replica set** (transactions need it), or Atlas. ⚑ Which one is available on this machine is still to be decided.

## Phases

| # | Phase | Key deliverables | Depends on / blockers |
|---|---|---|---|
| 1 | Project audit | Audit, inventories, baselines, all docs | ✅ done, awaiting approval |
| 2 | Project foundation | Clean stray placeholders (approved list); configure User-site (add gsap, lenis), Admin-panel (create Vite app), Backend (structure, config, error handling, response envelope, logging, health); env examples; root README with startup commands; Playwright + Vitest set up; git init (if approved) | approval of MASTER_SPEC §7 items 1–3 |
| 3 | MongoDB foundation | Connection (replica set), base schemas, indexes, validation, connectivity test | MongoDB available |
| 4 | GridFS asset system | Upload/stream/range/variants/ETag/usage/deletion APIs + tests | 3 |
| 5 | Static data & asset migration | `migrate-static.js`, idempotency test, migration report | 4 |
| 6 | Product & category APIs | Public list/detail/search/facets/sort/pagination | 5 |
| 7 | Customer UI conversion | Layout, Header/Nav/Mega/Search, Footer, all 7 pages in JSX with existing CSS, modals, motion lifecycle; visual diff against baselines | 1 baselines |
| 8 | Dynamic customer website | Wire APIs, GridFS images, homepage content; remove data.js dependency; visual re-verify | 6, 7 |
| 9 | Admin foundation | Sidebar (exact order, search, collapse, auto-expand), topbar, footer, layout, auth, protected routes, backend RBAC | **admin screenshots** |
| 10 | Dashboard & categories | Analytics cards, category CRUD, home status sync | 9; "Total Sale" definition |
| 11 | Product management | List, add/edit form (9 sections), images, SKU, status, Bulk Product | 9; Bulk Product meaning |
| 12 | Pricing engine | Rates, formula, preview, recalc, tests | **PRICING_ENGINE.md answers** |
| 13 | Promotion | Banners, Latest Product, Announcement, homepage sections | 9; banner mapping approval |
| 14 | Content | Blog categories, blogs, policies (versioned), social links, RTE | approved policy text |
| 15 | Customers | Registration/login/account/addresses; admin customer list | auth method decision (OTP vs password) |
| 16 | Shopping | Wishlist, cart, coupons, wishlist analytics, merge | 12 |
| 17 | Checkout & orders | Checkout, orders, payments (sandbox), admin orders, status, invoice, tracking | payment method approval |
| 18 | Enquiries & employees | General + product enquiry, roles, employees, enforcement | 9 |
| 19 | Business setup | Company/business info, verification, branding, maintenance | 9 |
| 20 | Third-party | SMS, Mail, Payments, reCAPTCHA, Maps, FCM, social login | provider approvals + credentials |
| 21 | System setup | Environment (read-only), sitemap, analytics, currency, languages, clean DB | 9 |
| 22 | Legacy migration | Authorized MySQL export → staging migration | **authorized export** |
| 23 | QA | Full visual/functional/API/security/build verification | all |
| 24 | Deployment | Staging, Atlas, hosting, domains, SSL, backups, rollback | approval |

## Suggested ordering note

Phases 2–8 (customer side) can proceed without admin screenshots. Phase 9 should start only once screenshots arrive; otherwise the admin would be built from the text spec alone and would need rework.

## Definition of done (every phase)

Code + tests executed and passing (with output recorded), docs updated (PROGRESS, plus the schema/API docs if changed), §47 report delivered, then stop.
