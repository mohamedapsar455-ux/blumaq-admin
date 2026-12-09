# Phase 4.5 - Category Management Test Report

**Status:** Final local verification passed; Phase 4.5 local implementation and functional acceptance approved 2026-12-09. Visual acceptance includes documented limitations.
**Branch:** `phase-4-admin`
**Starting checkpoint:** `aba21a6ecf7e58f4917b7b60f9739905dc4bb26a`

## Final results

| Area | Result | Command/evidence |
| --- | ---: | --- |
| Backend | **133 passed** | `npm.cmd test -- --maxWorkers=1`; 5 test files, 319.89 seconds. |
| Admin Playwright | **24 passed** | `npx.cmd playwright test -c tests/playwright.config.mjs`; one worker. |
| User-site | **97 passed** | `npm.cmd test`; 9 test files, including 4 new category-visibility checks. |
| **Total** | **254 passed** | 133 + 24 + 97. |
| Admin route inventory | **40 registered, 40 unique** | Included in the full Admin Playwright run. |
| Admin ESLint | **Passed** | `npm.cmd run lint`; zero errors and zero warnings on final run. |
| Admin production build | **Passed** | `npm.cmd run build`. |
| User-site production build | **Passed** | `npm.cmd run build`; Vite emitted a non-blocking large-chunk advisory for a 568.05 kB largest chunk. |

The User-site change is limited to local homepage category composition and its regression tests. No customer-facing layout or animation component was redesigned.

## Backend isolation and coverage

The backend suite was run alone with `--maxWorkers=1`. `BQ_MONGO_FIXTURE_ROOT` pointed to the repository's ignored `coverage` directory. The setup generated a one-member `mongodb-memory-server` replica set, verified its URI was loopback and had no credentials, and connected the test Mongoose connection only to that URI. The suite completed and its fixture teardown removed the generated `blumaq-mongo-*` directory. No Atlas URI or `.env` contents were read.

The final 133 tests include:

- Admin category list/detail, bounded literal search, pagination, projections and permissions.
- Normalized names, generated slugs, immutable slugs on rename, duplicate checks, and concurrent case-insensitive name/slug duplicate prevention.
- Homepage visibility changes to `showOnHome`, independent public category list/detail behavior and product/category filtering.
- Actual image type/decode/ratio validation, size/pixel constraints, GridFS storage and applicable variants, checksum reuse, replacement usage preservation, and cleanup after audit failure.
- Archive blocking for draft/inactive non-archived products; allowed soft archive; inactive assignment rejection; concurrent archive/product creation serialization.
- Staff/session authorization, CSRF, permission-denied no-write behavior, audited mutations and audit-failure rollback.
- Existing authentication, dashboard, public catalogue and asset regressions.

The concurrent race accepts either valid serial order: archive succeeds and assignment fails, or assignment succeeds and archive returns a dependency conflict. The test verifies the persisted Category and Product state for each outcome.

## Admin Playwright coverage

The 24-test intercepted browser suite retains authentication, dashboard, route, menu, shared component and API client regressions. Category tests cover:

- Category page and dynamic count rendering; view-only roles see data but no mutation controls.
- Create, edit, image selection/preview, Reset, homepage toggle and successful archive.
- Server-side dependency conflict in the confirmation dialog followed by a successful retry.
- Unsupported and non-square client image rejection.
- Search, Reset, pagination, failed toggle recovery, list API retry and session-expiry redirect.
- Desktop, tablet and mobile rendering with page-level horizontal-overflow assertions at 768 x 1024 and 390 x 844.
- Category footer at the bottom of the desktop workspace.

All browser APIs use intercepted synthetic fixtures. No browser test contacted a backend, external site or business account. Playwright emitted a Node `NO_COLOR`/`FORCE_COLOR` warning; it did not affect the test result.

## User-site compatibility finding

`GET /api/categories` still returns active, non-archived categories regardless of `showOnHome`; `GET /api/homepage` filters its category list to `showOnHome: true`. Product category filtering and category navigation remain independent of homepage visibility.

`HomePage` now derives a local category list that filters only explicit `showOnHome: false`. StoriesStrip, BentoGrid and RecommendedFeed category chips all receive this list. Missing legacy values remain visible by default, and enabled categories continue through existing component selection rules. No shared category state is mutated: header navigation, shop filters, search, category pages and direct category URLs retain the full list.

The added synthetic regression coverage verifies: enabled/disabled/legacy values; consistent StoriesStrip, BentoGrid and RecommendedFeed visibility; and continued availability of a homepage-hidden category in shop filters. Existing category-page and storefront assertions remain passing. The tests do not exercise live services or business data.

The approved source/test files are `User-site/src/pages/HomePage.jsx`, `User-site/src/utils/categoryVisibility.js`, `User-site/tests/homepage-visibility.test.jsx` and `User-site/tests/shop.test.jsx`. Header navigation, search, direct category URLs, product visibility, category/product relationships and the public catalogue API remain unchanged.

## Visual evidence

Desktop Category Setup was compared with the existing PDF page 3 raster at 1875 x 841. The tab, fields, 1:1 preview placement, Browse control, action buttons and card spacing closely follow the reference. Remaining differences include the preview glyph, synthetic profile values, typography and small spacing. The screenshot shows the beginning of the list; a separate bottom capture checks the footer. The evidence does not support a pixel-perfect claim.

| Capture | Viewport | Artifact |
| --- | ---: | --- |
| Category Setup desktop | 1875 x 841 | `coverage/admin-phase4-2/phase4-5-category-desktop.png` |
| Category Setup tablet | 768 x 1024 | `coverage/admin-phase4-2/phase4-5-category-tablet.png` |
| Category Setup mobile | 390 x 844 | `coverage/admin-phase4-2/phase4-5-category-mobile.png` |
| Category Setup footer | 1875 x 841 | `coverage/admin-phase4-2/phase4-5-category-footer-desktop.png` |

These are ignored local artifacts, not tracked product files.

## Failures found and corrections

- The first Admin lint run flagged `document` in a Playwright page callback. The fixture now uses `globalThis.document`; final lint passed.
- The first category browser run found that the edit fixture returned the initial `Rings` record after creation. The fixture now retains the newly created record; final Admin Playwright passed 24/24.
- Initial category API coverage did not exercise simultaneous case-insensitive duplicate creation. Added a parallel synthetic request test against the unique index and transaction conflict handling; the final isolated backend suite passed 133/133.
- No test assertions were removed or weakened.

## Security and acceptance boundary

All backend tests used generated in-memory replica-set data; all Admin browser APIs were intercepted; User-site visibility fixtures were synthetic. There were **zero Atlas operations**, no access to live business data, and no credential changes. `.env`, the Atlas password and `MONGODB_URI` were not read or changed. No push, merge or deployment occurred; the owner authorized a local checkpoint after verification.

The owner approved Phase 4.5 for local implementation and functional use on 2026-12-09. Visual acceptance is approved with the documented minor limitations; no pixel-perfect equivalence is claimed. The project remains not production-ready; prior production credential, key-management, shared rate-limit, trusted-proxy, HTTPS/CORS, transaction-capable database, durable audit/monitoring and secured-staging requirements remain outstanding. The local Git checkpoint is not pushed or merged.
