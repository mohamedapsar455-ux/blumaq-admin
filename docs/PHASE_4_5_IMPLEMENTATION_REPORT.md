# Phase 4.5 - Category Management Implementation Report

**Status:** Phase 4.5 implementation and local functional acceptance approved on 2026-12-09; visual acceptance has documented limitations.
**Branch:** `phase-4-admin`
**Starting checkpoint:** `aba21a6ecf7e58f4917b7b60f9739905dc4bb26a`

## Delivered

- Wired `/admin/category/view` to a Category Setup page in the existing Admin shell without adding routes.
- Added protected category listing and detail projections, normalized create/edit, generated immutable slugs, homepage visibility changes, image create/replacement, and soft archive with dependency checks.
- Reused `category.view`, `category.create`, `category.update` and `category.delete`. Mutations use the current staff/session/role checks, session-bound CSRF and audited transactions.
- Added the Category Setup reference structure: English (EN), name, 1:1 Category Logo selection, Choose File/Browse, preview, Reset/Submit, dynamic category list, search/reset, pagination, home-visibility toggle, edit, and archive confirmation.
- Added loading, empty, validation, duplicate, upload, conflict, retry, success, failed-toggle recovery, permission-aware, dependency conflict and session-expiry handling.
- Preserved all 40 Admin route definitions. Made the owner-approved, minimal User-site homepage composition correction described below.

## Schema and integrity changes

- Added `Category.relationshipVersion` as an internal, unselected numeric field. Added a unique category-name index with English collation strength 2; the existing unique slug index remains.
- Category names are NFC-normalized, trimmed, whitespace-collapsed and limited to 1-100 characters. Slugs are generated from the initial name with collision suffixes. Rename leaves the slug unchanged. Existing stored slugs are not modified.
- The Category Logo is stored in `thumbImage`, which is already consumed by category cards. Existing banner, home and lifestyle references remain untouched.
- `showOnHome` is an independent field. Category and product browse routes still include active, non-archived categories even when `showOnHome` is false.
- Product POST creation and PUT reassignment update the destination category's relationship version in the same transaction as the Product write. Archive checks every Product with `archivedAt: null` regardless of draft/published/inactive status, then changes the same Category document in its audited transaction. The concurrent archive/assignment test verifies the two valid serial outcomes.
- `Backend/scripts/migrate-static.js` is a one-time offline importer, not a runtime Admin product-assignment endpoint. Do not run that maintenance utility concurrently with category lifecycle writes.

## Category API inventory

| Method and path | Permission | Behavior |
| --- | --- | --- |
| `GET /api/categories/admin/list` | `category.view` | Strict bounded literal search and pagination; excludes archived rows; returns safe projection. |
| `GET /api/categories/admin/:id` | `category.view` | Validates the ID and returns a safe edit projection. |
| `POST /api/categories` | `category.create` | Creates using an eligible existing public square category image. |
| `POST /api/categories/admin/create-with-logo` | `category.create` | Validates and uploads a new square logo, then creates the category. |
| `PUT /api/categories/:id` | `category.update` | Strict field allow-list, required version, rename/home visibility/display order. |
| `PUT /api/categories/:id/edit-with-logo` | `category.update` | Replaces `thumbImage` and may rename with optimistic version checking. |
| `DELETE /api/categories/:id` | `category.delete` | Soft archive; returns 409 while non-archived products reference the category. |
| `GET /api/categories` and `GET /api/categories/:slug` | Public | Existing public category collection and paginated detail contracts retained. |

## Image and GridFS behavior

- New uploads are limited to 5 MB. Detected file contents must be JPEG, PNG or WebP; the server performs a full decode, rejects animated/multipage images, requires square dimensions, and caps decoded images at 40 megapixels.
- The existing `media` GridFS bucket stores the original and applicable `s`, `m` and `l` variants. Category Asset metadata and usage links are written with the category mutation and audit event.
- SHA-256 checksum lookup reuses an existing active public `category_image` Asset. Replacing a logo removes only the current category's usage link. It does not delete an Asset that another category still uses.
- Newly staged GridFS files are deleted after failed metadata attachment/audit. Tests verify no residual Asset metadata or GridFS files after an injected audit persistence failure.

## Permission and audit review

- Read endpoints require staff/session and `category.view`. Create, update and delete operations require their matching permissions and CSRF. The category page hides mutation controls from view-only roles; direct API checks remain authoritative.
- Category create, update, homepage toggle, logo replacement and archive actions are audited inside the same MongoDB transaction. A failed audit write rolls back the database mutation. Denied permission and CSRF behavior is covered by the existing backend security suite.

## Customer compatibility

- The public `/api/categories` collection still includes active, non-archived categories regardless of `showOnHome`; category slug detail and product category filtering remain available. Product public visibility rules are unchanged.
- `/api/homepage` independently returns active, non-archived categories where `showOnHome` is true. The User-site still fetches and retains the complete `/categories` list. `HomePage` derives a local homepage-only list and passes it to StoriesStrip, BentoGrid and RecommendedFeed category chips, so explicit `showOnHome: false` is consistently omitted from applicable homepage category displays. Explicitly enabled categories remain subject to the existing Bento selection and component rules. Missing legacy values remain visible by default (`showOnHome !== false`).
- Header navigation, shop filters, search, category pages, direct category URLs, public category list/detail and product/category filtering retain the full category collection and existing behavior. The change does not modify global status, product visibility, category relationships or image references. Regression tests verify those boundaries with synthetic fixtures.
- The homepage correction changes only the category arrays supplied to existing components. It does not change their markup, styling, spacing, animation setup, images or responsive rules.

The owner-approved compatibility correction is limited to these User-site files:

- `User-site/src/pages/HomePage.jsx` derives and supplies the homepage-only category list.
- `User-site/src/utils/categoryVisibility.js` keeps categories unless `showOnHome` is explicitly false.
- `User-site/tests/homepage-visibility.test.jsx` covers enabled, disabled, legacy, StoriesStrip, BentoGrid, RecommendedFeed chips and complete non-home filters using synthetic data.
- `User-site/tests/shop.test.jsx` verifies a category hidden from the homepage remains available in shop filters.

Header navigation, search, direct category URLs, public catalogue API behavior, product visibility and product-category relationships remain unchanged. Existing category identifiers and migrated slugs are preserved; banner, home and lifestyle image references remain separate from the `thumbImage` Category Logo. Shared GridFS assets are retained while only the replacing category's usage link is updated. Authentication, dashboard behavior and all 40 Admin routes remain intact.

## Visual review

The desktop capture was compared with the existing Category Setup page 3 reference raster. Sidebar/topbar geometry, form card, English tab, category name field, Browse control, 1:1 preview placement, actions and the beginning of the list follow the reference closely. Differences remain in the preview glyph, signed-in profile fixture, typography and small spacing details; this is not a pixel-perfect claim. Tablet and mobile use stacked upload/preview controls with no page-level horizontal overflow. A separate bottom capture verifies the footer.

Screenshots are ignored test artifacts:

- `coverage/admin-phase4-2/phase4-5-category-desktop.png` (1875 x 841)
- `coverage/admin-phase4-2/phase4-5-category-tablet.png` (768 x 1024)
- `coverage/admin-phase4-2/phase4-5-category-mobile.png` (390 x 844)
- `coverage/admin-phase4-2/phase4-5-category-footer-desktop.png` (1875 x 841)

## Scope, security and acceptance boundary

Category APIs/UI, the product assignment transaction hook, the minimal User-site homepage composition, tests and Phase 4 documentation changed. Phase 4.6 Product Management and Phase 4.7 general media management were not started. The project remains not production-ready because the existing production security and operations blockers remain.

All backend verification used the generated loopback MongoDB memory replica set. Browser APIs and storefront tests used intercepted or synthetic data. There were zero Atlas operations and no access to real business data. `.env`, the Atlas password and `MONGODB_URI` were not read or changed. No push, merge or deployment occurred; the owner authorized a local checkpoint after final review.

See [the test report](PHASE_4_5_TEST_REPORT.md) for final command results and test evidence. The owner accepted the implementation and local functional behavior on 2026-12-09. Visual acceptance includes the documented placeholder glyph, synthetic profile, typography and spacing differences; no pixel-perfect equivalence is claimed. No push, merge or deployment occurred. The project is not production-ready; outstanding production security requirements remain open.
