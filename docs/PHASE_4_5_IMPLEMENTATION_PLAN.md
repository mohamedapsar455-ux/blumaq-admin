# Phase 4.5 - Category Management Plan

**Status:** Phase 4.5 implementation and local functional acceptance approved on 2026-12-09; visual acceptance includes documented limitations.
**Scope:** Category Setup at `/admin/category/view` and the minimum product-category relationship change required to protect archive integrity. Phase 4.6 and general media management remain out of scope.

## Approved behavior

- Normalize category names with NFC, trim and collapse whitespace, require 1-100 characters, and enforce case-insensitive uniqueness.
- Generate a unique slug on category creation and keep it unchanged after a rename. Existing category identifiers and slugs are preserved.
- Map the reference's Category Logo to the existing `thumbImage` field. Keep banner, home and lifestyle image fields intact.
- Accept JPEG, PNG and WebP only. Validate detected content, decode the image, require a 1:1 ratio, cap the upload at 5 MB and decoded dimensions at 40 megapixels. Store original and variants in the existing GridFS bucket.
- Keep checksum reuse and existing shared asset usages. Replace only this category's usage reference. Remove staged GridFS files when metadata attachment or audited mutation fails.
- Treat Home Category Status as `showOnHome`; do not change global category status, product visibility or category navigation.
- Archive by setting `archivedAt`, `archivedBy` and inactive status. Block archive while any non-archived Product references the category, including draft and inactive products. Never cascade to products or assets.
- Protect product creation and reassignment from archive races by writing `relationshipVersion` on the destination Category in the same transaction as the Product write. Archive reads and updates that same Category document in its transaction.
- Reuse `category.view`, `category.create`, `category.update` and `category.delete`. Keep current staff/session/role resolution, CSRF and audited transaction requirements.
- Preserve the existing Admin shell and all 40 registered routes. The owner-approved minimal User-site compatibility correction is limited to homepage category composition; shared category data remains complete for other routes.

## API inventory

| Method and path | Permission | Behavior |
| --- | --- | --- |
| `GET /api/categories/admin/list` | `category.view` | Bounded literal search, page and limit; excludes archived rows; returns safe projection and pagination. |
| `GET /api/categories/admin/:id` | `category.view` | Safe edit projection and optimistic version. |
| `POST /api/categories` | `category.create` | Attach an eligible existing public square category image and create with generated slug. |
| `POST /api/categories/admin/create-with-logo` | `category.create` | Validate and stage raw image upload, then create category and attach `thumbImage`. |
| `PUT /api/categories/:id` | `category.update` | Strict allow-list for normalized name, `showOnHome`, `displayOrder`; requires version. |
| `PUT /api/categories/:id/edit-with-logo` | `category.update` | Replace `thumbImage` and optionally rename with version check. |
| `DELETE /api/categories/:id` | `category.delete` | Protected soft archive with product dependency check. |

Every mutation uses session-bound CSRF and `withAuditedMutation`. Duplicate names/slugs, stale versions and dependencies return conflict responses. Audit persistence failure rolls back category/asset metadata changes.

## Admin behavior and reference

The Category Setup form includes English (EN), name, 1:1 logo selection, preview, Browse, Reset and Submit. The list has dynamic count, search/reset, pagination, image/name/home-visibility/action columns, permission-aware controls, and protected archive confirmation. Loading, empty, form/API errors, success, retry, conflict and session expiry have explicit states.

The desktop view was compared with reference PDF page 3 using the existing page raster in ignored coverage artifacts. It follows the same shell, card structure, title mark, tab, input, file chooser, right-side square preview and action layout. It is not pixel-identical: the placeholder preview glyph, synthetic signed-in profile, typography and small spacing differences remain. The captured viewport does not show the full table and footer together; a separate bottom-of-page capture records the footer. Tablet/mobile captures show stacked upload and preview controls and no page-level horizontal overflow.

## Homepage synchronization

The User-site maps `showOnHome` from the public category API. `HomePage` now derives a local homepage-only list that excludes categories only when `showOnHome === false`; enabled and legacy records with no explicit value retain their existing selection behavior. StoriesStrip, BentoGrid and RecommendedFeed category chips consume this list. Header navigation, shop filters, search, category pages, direct category URLs and `/api/categories` continue to use the complete category collection. This does not change global category status, product visibility, relationships, images, layout or animation behavior. Regression coverage uses synthetic categories.

## Verification and acceptance boundary

Final local verification and captured evidence are recorded in [the test report](PHASE_4_5_TEST_REPORT.md). Implementation details and integrity findings are in [the implementation report](PHASE_4_5_IMPLEMENTATION_REPORT.md). The owner accepted Phase 4.5 for local implementation and functional use on 2026-12-09. The visual review is accepted with the documented minor limitations; no pixel-perfect equivalence is claimed. Production security requirements remain open.

No Atlas connection, live business data access or credential change occurred. No push, merge or deployment occurred. The owner authorized a local Phase 4.5 checkpoint after final review. Existing production security blockers remain. No work from Phase 4.6 or Phase 4.7 was started.
