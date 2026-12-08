# Phase 4.2 Admin React Foundation

Development branch `phase-4-admin` starts at approved Phase 4.1 commit `e15f52f4d9c0050fd44d7894da7151523d287a6c`, with Phase 3 commit `356f998` in its ancestry. Phase 4.2 provides a local, data-free admin preview. Authenticated operations are outside this milestone. [Test and visual evidence](PHASE_4_2_TEST_REPORT.md)

## Implemented

- The React Router layout combines independent navigation and workspace scrolling, a desktop compact rail and a mobile drawer. The sidebar supports text search across parent and child labels, active highlighting, route-driven parent expansion, manual toggling and direct navigation.
- The topbar places the original square brand mark at left and a proposed profile dropdown at right. The logo PNG is a 42 × 42 crop of the public brand mark from PDF p. 1. The dropdown is marked as a foundation preview and has no identity or session data. The footer exposes Business Setup, Profile and Home.
- Shared components include AdminLayout, Sidebar, SidebarMenu, Topbar, AdminProfileDropdown, AdminFooter, PageHeader, StatsCard, FormCard, DataTable, SearchBar, DateRangeFilter, StatusToggle, TabNavigation, Pagination, ConfirmationDialog, LoadingState, EmptyState and ErrorState. Shared input and confirmation callbacks are local UI contracts. Dashboard cards show unavailable values until a dashboard API is authorized and defined.
- The existing Axios module accepts a deployment URL, defaults to localhost port 5000 under `/api`, sends credentials for future cookie-backed sessions and normalizes 401, 403, 404, 429, server and network failures. No route calls this client in the foundation preview. The existing non-sensitive `.env.example` and Vite port 5174 were reused.
- Reused installed React, React DOM, Vite, React Router, Axios, Lucide React and Playwright. No packages were installed or added. Layout state is local to its owning components. The existing Zustand dependency is available for later shared state.

## Registered routes

Paths below are relative to `/admin`. All 26 PDF-confirmed paths are registered. The dashboard is a visual scaffold. Other module bodies are placeholders with a heading and explanatory status.

| Area | Paths |
| --- | --- |
| Dashboard | `/admin` |
| Orders | `/orders/list/all` |
| Catalogue | `/category/view`, `/product/list/in_house`, `/product/add-new`, `/bulk/list`, `/product/product-enquiry` |
| Product management links | `/blog_category/list`, `/blog/list`, `/stock/product-in-wishlist`, `/enquiry` |
| Promotions | `/banner/list`, `/deal/day`, `/business-settings/announcement` |
| Users | `/customer/list`, `/custom-role/create`, `/employee/list`, `/employee/add-new` |
| Business and integrations | `/business-settings/web-config`, `/business-settings/sms-module` |
| Policies and social | `/business-settings/terms-condition`, `/business-settings/privacy-policy`, `/business-settings/shipping-and-return`, `/business-settings/csr-policy`, `/business-settings/social-media` |
| System | `/business-settings/web-config/environment-setup` |
| Uncaptured paths, proposed | `/coupon/add-new`, `/profile`, `/auth/login` |

The initial route inventory was supplemented by the manually added Third Party and System Setup paths, bringing the route catalog to 40 unique routes. Redirects from `/` and `/login`, plus an unknown-route view, are also registered. Tabs with visible labels but no captured panel are rendered as unavailable in their corresponding pages. Any future edit/detail routes require the relevant workflow and evidence. [Screenshot coverage](ADMIN_SCREENSHOT_MAP.md)

## Files

- Modified Admin-panel files: `index.html`, `src/App.jsx`, `src/api/client.js`, `src/styles/index.css`.
- Added Admin-panel files: `src/assets/admin-logo.png`, `src/components/AdminChrome.jsx`, `src/components/AdminComponents.jsx`, `src/layouts/AdminLayout.jsx`, `src/pages/FoundationPages.jsx`, `src/routes/catalog.js`, `tests/components.html`, `tests/components.jsx`, `tests/foundation.spec.mjs`, `tests/playwright.config.mjs`, `tests/server.mjs`.
- Added this report and the test report. Updated [acceptance checklist](PHASE_4_ACCEPTANCE_CHECKLIST.md) and [progress](PROGRESS.md). Capture PNGs and measurement output are local artifacts under ignored `coverage/admin-phase4-2/`.

## Remaining implementation gates

The latest credential rotation remains unconfirmed. Phase 4.3 is pending separate approval. Before enabling Admin writes, enforce backend per-action permissions, explicit nested request field allow-lists, request validation, CSRF, sensitive-field protections, draft lifecycle controls and audit logging. Preserve existing authentication and rate limits. No Backend or User-site code changed, no connection to Atlas or GridFS was made, and no draft products were published. Keep the supplied reference PDF and generated evidence out of the checkpoint.

## 2026-12-08 continuation and verified corrections

Preserved and verified the pre-existing manual corrections: 40 unique routes, Third Party and System Setup route groups, policy-tab navigation, invalid-route fallback, and sidebar active-state handling. The final isolated regression exercised all 40 routes and the missing-route view.

Corrected the Vite test-server option from deprecated `envFile: false` to `envDir: false`; the fixture continues to run on isolated loopback and blocks backend/API requests. Added the footer attribution shown in the reference. Compared the three supplied logo candidates: the admin logo is a 42 × 42 px crop matching the square reference mark; the storefront assets are 330 × 83 px horizontal wordmarks and do not match the admin placement, so they were not substituted.

The admin implementation report remains a foundation preview. Exact typeface identity and some icon glyph details remain unresolved, and exact dashboard data is unavailable. The latest credential rotation is unconfirmed. No Backend, User-site, storefront, database or GridFS files were changed or accessed. No commit was made.

## 2026-12-08 final acceptance

Phase 4.2 foundation implementation: **Accepted**. Functional acceptance: **Passed**. Measurable layout corrections: **Passed**. Visual acceptance: **Accepted with documented limitations**. This acceptance does not claim pixel-perfect equivalence. The exact reference font and icon source assets were not supplied, so minor font and icon differences are accepted and recorded in the [visual report](PHASE_4_2_TEST_REPORT.md#visual-comparison).

ESLint: **zero errors and warnings**. Production build: **Passed**. Playwright: **11 passed, 0 failed**. Route catalog: **40 unique registered routes**. Vite test-server deprecation warning: **Resolved**. Backend and database isolation: **Maintained**. Module pages remain placeholders until their respective implementation phases. The latest credential rotation remains **unconfirmed and blocked**; this does not authorize Phase 4.3.

## 2026-12-08 final visual correction pass

Inspected the reference PDF captures at full app viewport size. No local font files are present in Admin-panel or User-site. The customer site links to Google-hosted Poppins and Playfair Display, which is not evidence for the separate admin UI. The supplied PDF is raster imagery with no recoverable font metadata. Kept the existing Arial/Helvetica fallback and tuned the measured visible type sizes: sidebar labels 20 px and section labels 15 px; account title/subtitle 20/17 px; dashboard heading 28 px; card title 23 px; statistic labels 20 px; footer 19 px. Exact family, antialiasing and glyph widths remain unverified.

Strengthened sidebar line icons to 2.5 px and added local SVGs for the horizontal category filter, filled storefront, and filled chart bars. Other sidebar icons retain Lucide paths with heavier strokes because the PDF supplies no source icon pack. Existing active/inactive colors and menu spacing remain intact. The logo remains unchanged.

Measured dashboard shell before and after at 1875 × 841: the analytics card moved from y=206 to y=209; headline tiles from x=429/y=294 to x=430/y=296; status tiles from x=429/y=488 to x=430/y=491. The final values match the screenshot-map raster estimates. Sidebar width (354 px), topbar height (82 px), logo (20/20 at 42 × 42 px), and search box (20/117 at 310 × 58 px) stayed fixed. Footer type increased from 17 px to 19 px, inter-link spacing was widened and the attribution line width was tuned so “Bhive” ends the second line and “Technologies” wraps below, as in the reference. Final before/after captures are under ignored `coverage/admin-phase4-2/`; the PDF, before, and after desktop views are combined in `desktop-reference-before-after.png`.

Final Admin-only verification passed: lint (zero errors/warnings), build (Vite 8.4.1, 2,221 modules), and Playwright (11/11 in 50.4 seconds on the final run). The browser run had no page errors in the route and tab regressions, no horizontal workspace overflow at mobile/tablet sizes, and no API/backend/database activity. No Vite `envFile` warning occurred. The test runner did emit a Node color-environment warning (`NO_COLOR` with `FORCE_COLOR`); it did not affect the run. Visual acceptance is approved with documented limitations: exact typeface identity, remaining Lucide icon shapes, unavailable dashboard values, and unimplemented module views. No later-phase work or commit was made.

Files changed in this visual pass: added `Admin-panel/src/components/AdminSidebarIcons.jsx`; updated `Admin-panel/src/routes/catalog.js` and `Admin-panel/src/styles/index.css`; updated the four requested Phase 4.2/progress documents and `.gitignore`. The supplied PDF remains local and is now explicitly ignored at its reference path to prevent accidental inclusion in a later commit.
