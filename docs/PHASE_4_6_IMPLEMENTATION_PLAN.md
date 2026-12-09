# Phase 4.6 — Product Management Implementation Plan

**Status:** Owner approved accelerated implementation on 2026-12-09; implementation and verification are in progress.
**Audit date:** 2026-12-09
**Accepted base checkpoint:** `fcf564888b499e10b3847c6af14add616852e705` (`feat(admin): complete Phase 4.5 category management`)
**Scope:** In-House Product List and the product create/edit/lifecycle work needed to support it. Product rate management, dynamic pricing, complete media-library work, bulk import, payments and orders remain outside this phase.

## Executive summary

The Product model and public catalogue APIs already exist. Production public product list/detail/facets currently require `status: published`, `isActive: true`, and `archivedAt: null`; the development draft preview is explicitly gated to development. The existing Admin product list endpoint is only a thin paginated projection, and the Product List and Add New Product routes still render `PendingPage` placeholders. Product creation exists for a small set of fields; product update accepts an unrestricted body and must be hardened before an Admin form uses it. There is no Admin product-image upload endpoint, Brand lookup endpoint, product export endpoint, or publication/verification action endpoint.

The reference supports a Product List and a long Add New Product form, but it does not establish an Edit Product screen, product detail view, pagination controls, confirmation dialogs, or the meaning of the barcode-shaped row action. The “Bulk Product” page is an empty separate table with an Add Bulk Product button. Page 14 is captioned as a Bulk Product add form, but its visible URL and heading are `/admin/product/add-new` and “Add New Product”; it is not evidence of a bulk-import workflow.

The form fields map only partially to the schema. Several units and jewellery meanings remain unresolved, notably “1 Diamond Cent Price”, “Total Gram Weight”, the second “Diamond Weight”, VA charges, and the relation between diamond carat and cent. The form screenshot shows a tax value of zero, while the schema default is 3. No pricing formula, tax order, rounding policy, rate schedule or publication approval has been supplied. Phase 4.6 must capture only approved inputs, preserve the existing values, and leave computed or unverified prices explicitly unavailable.

**Publication blocker:** the production `publicProductFilter` does not currently require `verification: 'verified'` or `priceVerification: 'verified'`. The 123 migrated products are drafts; the migration test records 122 prices pending and one price-verified SKU, which remains a draft with product verification pending. Before any product can become publicly purchasable, the publication and production read gate need to enforce the approved product and price verification policy. Do not publish or recalculate migrated products as part of this phase without explicit approval.

No implementation source files, tests, migrations, or data were changed during this planning pass. The Phase 4.5 accepted baseline is 133 Backend + 24 Admin Playwright + 97 User-site tests (254 total), 40 unique Admin routes, lint and both builds passed. These prior results are the starting baseline, not tests rerun for this planning task.

## Audit findings

### Data model and migrated catalogue

- `Backend/src/models/Product.js` has unique SKU and slug indexes; required schema fields are `sku`, `slug`, `name`, and `category`. The schema has no Product-specific compound concurrency or approval workflow beyond Mongoose `__v`, `verification`, `priceVerification`, status, and publication timestamps.
- Product identity and references include `category` (required ObjectId), optional `brand`, `sku`, `slug`, `sourceRef`, and `legacyId`. The schema does not define separate language subdocuments; the reference only shows English (EN).
- The available Brand schema is minimal (`name`, unique `slug`, `status`). No mounted Brand list or management API was found. Existing schema/migration documentation describes a default Blumaq brand, but any default choice still needs owner confirmation.
- Existing Product fields, enum values, units, defaults, visibility and reference mapping are enumerated in [the Product Field Matrix](PHASE_4_6_PRODUCT_FIELD_MATRIX.md).
- The checked-in static migration and tests document 123 products and eight categories. Migration writes preserve product/category/image references, set every product to `draft`, set `verification` to `pending`, set `priceVerification` to `pending` except the documented single price-verified record, and store source prices as integer paise. This plan did not read or enumerate product names, SKUs, images, or prices from the migration data and did not connect to a database.
- Do not alter imported IDs, SKUs, slugs, categories, ordered gallery references, thumbnail references, source provenance, or prices to fill empty Admin cells. Editing existing migrated products must use a versioned allow-list and retain values not explicitly changed.

### Rates and pricing

- Product stores component price snapshots and monetary values as integer paise (`pricePaise`, `priceOverridePaise`, `compareAtPaise`, `goldPricePaise`, `diamondPricePaise`, hallmark/certification/shipping and extra-charge amounts). Product weights and rate inputs use Decimal128 fields. A few amounts/percentages are plain Numbers and need domain validation before use.
- `MetalRate` and `DiamondRate` exist as models with Decimal128 `ratePerG` and `ratePerCt` respectively. No mounted Admin rate or pricing-calculation API/service was found. Rate administration belongs to Phase 4.8; calculation belongs to Phase 4.9.
- The Product schema has `pricingMode: computed|override`, `pricePaise`, optional `priceOverridePaise`, `priceComputedAt`, separate product and price verification flags, and rate/charge inputs. Presence of these fields is not evidence that a calculation is implemented or that any value is verified.
- Keep phase 4.6 limited to safe data capture and approved manual values. No rate lookup, formula, tax/discount/shipping order, automatic recalculation, or “final” computed display may be invented.

### APIs and security

| Existing contract | Current behavior and limitation |
|---|---|
| `GET /api/products` | Public list supports bounded `page`, `limit`, `cat`, `tag`, `metal`, `price`, `sort`, and `q`; response uses the shared paginated envelope. It applies `publicProductFilter`. |
| `GET /api/products/facets` | Public category/price/metal/tag counts; also applies the same public product filter. Preserve its shape and behavior for allowed products. |
| `GET /api/products/:slugOrCode` | Public detail supports slug or SKU lookup, populates category/gallery/thumbnail, and applies the public filter. Preserve current URLs. |
| `GET /api/products/admin/list` | Requires staff and `product.view`; bounded page/limit, optional status and category slug, deterministic newest-first page, but lacks strict query validation, name/SKU search, `isActive`/verification filters, list columns, image population and explicit sorting. |
| `POST /api/products` | Requires `product.create` and CSRF, validates a small body (SKU, name, category, metal label, optional integer price paise and short description), touches destination `Category.relationshipVersion` in the audited transaction, then creates a draft with both verification flags pending. It derives slug from SKU and defaults price to zero. It needs strict schema/default review before the form uses it. |
| `PUT /api/products/:id` | Requires `product.update` and CSRF and uses an audited transaction. It currently applies `req.body` directly with `$set`; this is an unrestricted mass-assignment path and does not require a version. Category reassignment validates and touches the destination Category relationship version in the same transaction. Harden the allow-list and concurrency contract before Admin editing. |
| `DELETE /api/products/:id` | Requires `product.archive` and CSRF; performs an audited soft archive by setting `archivedAt`, `archivedBy`, and archived status. It does not physically delete the Product. Review version checks, repeat behavior and whether `isActive` should also be set false. |
| Product media | `Asset`/GridFS storage, `uploadAsset`, checksums, variants, usage links and safe deletion guards exist. `/api/assets` is read-only; there is no authenticated Product upload/assignment route. Generic upload validation is weaker than the Phase 4.5 category image pipeline. |
| Product/Brand lookups | Category public/admin reads exist. No Brand list API was found. Product form option loading and the fine-grained permission needed for it must be specified. |
| Export and bulk | `product.export`, `product.import`, and `bulk.*` permission names exist, but no Product export/import or Bulk Product API was found. Do not infer that permissions imply endpoints or workflows. |

Shared `requireStaff` validates active staff, role, session/token version and revocation; `requirePermission` denies by default and audits denials. Product writes require session-bound CSRF and use `withAuditedMutation`. Keep all those checks, and keep data mutation plus mandatory audit persistence in one transaction. Rich-text sanitization is not provided by the generic request `sanitize` middleware, which only rejects Mongo-style `$`/dot keys; `descriptionHtml` requires a server-side allow-list sanitizer and safe rendering.

The current public detail route returns the entire lean Product document rather than an explicit customer DTO. Before publication gates can be relied on, define a response allow-list from actual User-site field consumption and omit moderation state, source references, legacy IDs, archive metadata, administrative version data and other internal fields. Preserve only the public fields needed by the existing Product/Shop/Search/Category pages.

### Admin and customer interfaces

- The registered Admin routes are 40 and unique. `/admin/product/list/in_house` and `/admin/product/add-new` exist, but both currently render `PendingPage`. The latter already requires `product.create`; product list uses `product.view`. Existing `PageHeader`, `FormCard`, `DataTable`, `SearchBar`, `StatusToggle`, `Pagination`, `ConfirmationDialog`, `LoadingState`, `EmptyState` and `ErrorState` components are reusable. The accepted shell and styles must stay intact.
- There is no Edit Product or Product Detail Admin route. For refresh-safe edits, this plan proposes one new `/admin/product/edit/:id` route guarded by `product.update` (route total would become 41). The list can keep detail in a read-only panel; do not add a separate detail route unless the owner wants one. A new route and any row action still require visual/behavior approval because the screenshot does not show them.
- Customer Shop, Search, Category and Product pages consume the existing public product APIs and `pricePaise`/assets. Preserve product URL slugs, category IDs and customer layout. No User-site source change is proposed; implement any approved visibility rule in the backend API and add customer API compatibility tests.

## Original Admin reference audit

The local PDF was visually rendered and reviewed in Edge for pages 6–14. Screenshots were kept in the system temporary directory and were not added to the repository. Page number means the printed PDF page number.

| PDF page | Visually evidenced | Not established by the capture |
|---:|---|---|
| 6 | In-House Product List; dynamic-looking count; Product Name search, Search and Reset; Export dropdown; Add New Product; columns SL, Product Name/image, Gold Karat, Gold Weight, Gold Price, Diamond Weight, Diamond Price, Active Status; active switches; a barcode-shaped icon at the clipped right edge. | SKU search, category/status filters, pagination, export formats, barcode action meaning, edit/view/archive action behavior and confirmation dialog. Do not treat the icon as an edit control without confirmation. |
| 7 | Add New Product, English (EN), Name (EN), Description (EN) rich-text editor and toolbar. | Translation tabs beyond English, validation rules, save/draft action in the captured view. |
| 8 | Product Code SKU with Generate Code, required Category, optional-looking Brand; Gold Karat, Gram, Gram Price, Total Gram Weight; Diamond Carat, 1 Diamond Cent Price, Total Diamond Weight and Total Diamond Price. | Units/rules for rate and weights, derived formulas, SKU format and default semantics. Shown values are not approved business defaults. |
| 9 | Metal Purity, VA Charges, HUID Hallmark Charges, Certification Charges, Net Weight, Diamond Pcs, Diamond Weight, Clarity, Color; beginning of Discount, Tax & Shipping. | Meaning of the two Diamond Weight-related fields, metal purity code list, charge units/bases, whether each starred input is required for every product type. |
| 10 | Tax Percent, Discount, Discount Type (Flat shown), Minimum Order Quantity, Shipping Cost, Shipping Cost Multiply With Quantity; SEO starts below. | Tax/discount formulas, shipping rules, whether displayed values are real defaults. |
| 11 | SEO section: Meta Title, Meta Description, Meta Image preview/upload area. | SEO length/format requirements and image ratio. |
| 12 | Optional YouTube Video Link; Upload Product Images (Ratio 1:1) and Upload Thumbnail (Ratio 1:1) preview areas. | Maximum image count, file type/size, ordering/reorder controls, upload/remove behavior, thumbnail/gallery reuse. |
| 13 | Separate Bulk Product route, count, Add Bulk Product, empty list columns SL, Product Name, Product Type, Purchase Price, Selling Price, Active Status, Action. | Import template, upload, preview, row-level validation, mass create/update, export format or transaction semantics. The row prices do not map to the confirmed Product model. |
| 14 | Visible route URL and heading are `/admin/product/add-new` and Add New Product, with the English name/editor. | Although the PDF caption calls it “Bulk Product - add form”, the visible route and form do not establish a bulk workflow. |

The references also do not show an Edit Product screen, Product Detail screen, product lifecycle confirmation dialog, or route for those functions. Add New Product’s starred controls are visual evidence, but the Product model only requires four fields and supports drafts. Requiredness for incomplete drafts versus publication needs a business decision.

## Product List proposal

Implement the existing `/admin/product/list/in_house` route using the server’s current count, filters and deterministic pagination; never hard-code the migrated count. Keep the screenshot’s current toolbar, columns and component arrangement. Add only owner-approved behavior:

- Dynamic count; literal Product Name/SKU search; Reset; category, lifecycle status, active state, and verification filters with values loaded from the API.
- Paginated server results, deterministic ordering, loading/empty/error/retry states, keyboard-accessible table scrolling, and responsive overflow checks.
- Product thumbnails from validated public Assets. Avoid embedding base64 or direct filesystem paths.
- Gold/Diamond weights and prices are sourced only from persisted fields. If Product verification is pending, show a clear “Unverified” state for product attributes; if price verification is pending, show “Unverified” instead of a monetary amount; missing data shows “Unavailable”. Do not format schema placeholder zero as a real price.
- Map the reference “Active Status” control only to `isActive`, subject to owner approval. It must never set `status=published`, change verification, or make a draft public.
- The barcode icon’s meaning must be confirmed. Until then, do not bind a destructive or edit action to it. Add explicit Edit/Archive controls only in a reviewed design; archive remains soft and requires confirmation.
- Pagination and filters not shown in page 6 are planned functionality, not screenshot claims. Product export is a separate approved action protected by existing `product.export`; current format and columns need approval.

## Product lifecycle and migrated-data protection

| State/property | Proposed safe behavior |
|---|---|
| New product | Create only as `draft`, `verification: pending`, `priceVerification: pending`. Preserve independent `isActive` semantics; drafts remain non-public even when the schema default is active. Save allowed incomplete drafts only if required base identity/category data are valid. |
| Existing migrated product | Keep status, identifiers, references, media order, price fields and verification flags unchanged until a staff edit explicitly changes an approved allow-listed field. Never auto-publish, auto-verify, reprice, regenerate slug, or reset a flag. |
| Product content verification | Separate review action; no ordinary create/edit body may set `verification`. Do not show unverified specifications as approved. Proposed dedicated `product.verify` permission requires owner approval. |
| Price verification | Separate from product-content verification. No ordinary create/edit may set `priceVerification`; no rate calculation or implied approval. Proposed `product.price_approve` permission and evidence/audit requirements need owner approval. |
| Publication | Proposed gate requires valid non-archived active Category, `verification=verified`, `priceVerification=verified`, all owner-approved required fields/media, and an explicitly reviewed server price. Set publication state only through a dedicated audited endpoint. Production public list/detail/facets/homepage must exclude records failing the gate. `isActive=false` and `archivedAt!=null` always exclude. Approval required for exact prerequisites and any allowance for a zero price. |
| Active/inactive | Keep `isActive` distinct from draft/published/archived. An inactive published product is not public or purchasable. Reactivation does not auto-publish or auto-verify; re-check the same publication gate. |
| Archive | Reuse soft archive and `product.archive`; retain Product `_id`, SKU/slug, category reference, order history and Asset refs. Never hard-delete or cascade. Set `isActive=false` if approved. Restore behavior is not evidenced and needs approval; do not implement implicit restore. |
| SKU/slug | Preserve unique indexes. Generate only under an approved SKU policy, enforce uniqueness on write, and treat existing SKU and slug as immutable by default. A rename never silently changes a public slug. Decide whether SKU can ever be changed through a separate audited action. |

The current production public filter excludes drafts but does **not** check either verification flag. Proposed change is one shared production visibility predicate requiring publication, active state, no archive, product verification and price verification; use it consistently for list, facets, detail and homepage product queries. Keep `DEV_PREVIEW_DRAFTS` development-only and ensure it cannot weaken production filtering. Test old customer endpoints and approved query/URL behavior around that filter. This is an implementation dependency, not a change made during planning.

## Jewellery pricing boundary

- Capture only fields with an approved type and unit. Preserve Decimal128 values as decimal strings over JSON; use integer paise for money. Reject negative, non-finite, exponent/precision overflow, and malformed numeric input according to approved range/precision rules.
- Do not compute Gold Price, Diamond Price, VA, tax, discount, shipping, `pricePaise`, `compareAtPaise`, or rate snapshots. Do not derive a “per cent” price from per-carat rates until the business confirms cent definition and conversion.
- No new rates or dynamic pricing endpoints in 4.6. Rate models are inputs only for later approved phases. `pricePaise` is the storefront price authority; it must not be accepted from a normal content edit body.
- If the owner approves manual final-price entry during 4.6, specify the exact role, paise conversion, override field/mode, reason/evidence, audit diff and separate price verification. Otherwise the form captures approved jewellery inputs but keeps final price and `priceVerification` pending/unavailable.
- Screenshot values and current schema defaults are not sufficient business approval. In particular, resolve the schema’s `taxPercent` default of 3 versus the screenshot’s visible 0, the screenshot’s sample diamond values versus no Product defaults, and whether MOQ=1/shipping=0 remain approved defaults.

See the [Phase 4 Pricing Requirements](PHASE_4_PRICING_REQUIREMENTS.md) for the complete unresolved financial-rule set.

## Product media strategy

Minimum 4.6 media scope is a targeted Product media workflow, not a general asset library:

1. Allow selecting only active, public Asset records of approved Product image types; verify every reference server-side and confirm the GridFS binary/variant exists.
2. Support the screenshot’s 1:1 thumbnail and ordered 1:1 product gallery. Store Asset ObjectIds, integer order and alt text in `thumbnail` and `images[]`; maintain `Asset.usage` for each Product field.
3. Reuse the validated Phase 4.5 content-sniff/decode/size/pixel checks and checksum reuse rather than trusting the browser MIME. Candidate policy is JPEG/PNG/WebP, square where evidenced, current category upload’s 5 MB and 40 MP bounds; confirm that these limits also apply to product images and set a maximum gallery count.
4. Stage new upload binaries and Asset metadata, then attach references and audit the Product mutation transactionally. On failed attach/audit, clean only files/Asset records created by that attempt. A checksum hit or any Asset with another usage must never be deleted. Replacement removes only this Product usage; full orphan cleanup remains Phase 4.7.
5. Keep `metaImage` assignment separate from the 1:1 product gallery until its aspect/size rules are approved. Validate optional `youtubeUrl` as an allowed HTTPS embed form; do not accept arbitrary iframe HTML. `videoAsset`, video uploads and library management are deferred.

There is no authenticated upload HTTP route today. General `uploadAsset` supports GridFS and image variants but trusts a declared MIME and does not impose the category pipeline’s actual-content, square, and decoded-pixel contract. Add or adapt only a narrowly scoped Product upload endpoint after approving its permission, limits, asset type, dedup and cleanup behavior. Use existing `asset.upload`; do not add/delete arbitrary assets from Product forms.

## Proposed Product API contract

All protected reads use current staff/session validation and the specified permission. All mutations require session-bound CSRF, strict Zod schemas, explicit field allow-lists, transactional `withAuditedMutation`, and optimistic version comparison where state may change concurrently. Shared response envelope remains `{success:true,data}` with `pagination` for lists.

| Method / route | Status | Permission / CSRF | Request and response plan | Validation, audit, transaction and errors |
|---|---|---|---|---|
| `GET /api/products` | Existing public | Public | Keep current list query and response contract. | Production uses the publication gate; 400 invalid query. Draft preview remains development-only. |
| `GET /api/products/facets` | Existing public | Public | Keep facet response and query semantics. | Use the exact same visibility filter as list; test no hidden/draft/unverified facets in production. |
| `GET /api/products/:slugOrCode` | Existing public | Public | Keep existing slug/SKU URL contract and projection. | Use the production visibility gate; no draft or unverified leakage; 404 unavailable. |
| `GET /api/products/admin/list` | Existing; harden | `product.view` | Strict `page`, `limit`, literal `q`, `category`, `status`, `isActive`, `verification`, `priceVerification`, `sort`; return safe list projection, verified display metadata and pagination. | Allow-listed query values; cap page size; deterministic sort with `_id` tie-break; 400 invalid query; exclude archived unless explicit admin archive filter is approved. |
| `GET /api/products/admin/options` | Proposed | Product read/create/update lookup permission; exact grant model to approve | Active, non-archived categories (including `showOnHome=false`) and active Brands, minimal `{_id,name,slug}`. | No mutation; do not expose extra fields. No Brand list API exists; settle whether this endpoint or separate lookups are preferred. |
| `GET /api/products/admin/:id` | Proposed | `product.view` | Safe edit/detail projection, populated category/brand labels, Asset IDs/preview URLs, `__v` version and verification state. | Validate ObjectId; explicit field select; 400 invalid ID, 404 absent/archived per approved behavior. Mount before generic path only if needed. |
| `POST /api/products` | Existing; harden | `product.create` + CSRF | Explicit approved draft fields only; server sets draft/pending flags. Category ObjectId and Asset IDs. | Strict schema; duplicate SKU/slug 409; active/non-archived Category required; Category relationship-version write and Product/audit write in the same transaction; 400 invalid field/reference. Do not accept lifecycle/verification/pricing-computed fields. |
| `PUT /api/products/:id` | Existing; harden | `product.update` + CSRF | Allow-listed content/approved inputs, media references and required `version`. | Strict schema; compare-and-set `__v`; transaction includes destination Category relationship-version write when reassigned, Product update and audit. Never update verification, published status, computed prices or archive fields here. 400 invalid, 404 missing, 409 stale/duplicate/category conflict. |
| `PATCH /api/products/:id/active` | Proposed | `product.update` + CSRF | `{isActive, version}` only. | Does not publish, verify, change slug or alter `status`; audited versioned mutation; published=false visibility is immediate. 400/404/409/503. |
| `PATCH /api/products/:id/verification` | Proposed | New `product.verify` + CSRF | `{verification:'verified'|'pending', version, reason/evidence}`; dedicated review action. | Permission requires approval; deny self-approval if policy requires; audit actor and safe evidence reference; transaction/version check; 400/403/404/409/503. |
| `PATCH /api/products/:id/price-verification` | Proposed | New `product.price_approve` + CSRF | `{priceVerification, version, reason/evidence}`; no client-supplied computed totals. | Permission and approval policy required. Server verifies approved price source/value before approval; audit and transaction; 400/403/404/409/503. |
| `POST /api/products/:id/publish` | Proposed | New `product.publish` + CSRF | `{version}` (no client-controlled status or `publishedAt`). | Re-evaluate publication gate inside the audited transaction; set status and `publishedAt` server-side. 409 `PRODUCT_NOT_PUBLISHABLE`, stale conflict; 403/404/503. |
| `DELETE /api/products/:id` | Existing; harden | `product.archive` + CSRF | ID and required version; soft archive only. | Transaction + audit; set archived metadata and, if approved, `isActive=false`; retain refs and history. 400/404/409/503. No physical delete. |
| `POST /api/assets/admin/product-image` | Proposed | Existing `asset.upload` + CSRF | Raw bounded image bytes + field role/order/alt metadata; return safe Asset projection and preview URL. | Sniff actual content, decode, ratio/size/pixel limits, checksum dedup, stage/cleanup; do not alter a Product until a separate authorized attach mutation. 400/413/415/503. |
| `GET /api/products/admin/export` | Proposed | Existing `product.export` | Same validated list filters; streamed CSV of explicitly approved fields and all matching rows within a hard cap. | Apply filters and safe projection; formula-injection escaping; exclude internal/provenance and unverified price values; audit export scope/count without row content; 400/403/413/503. Format/columns require approval. |

No endpoint is proposed for Bulk Product import in this phase. Do not implement SKU reservation/generation as a write unless the owner approves a code format and concurrency contract; current `Generate Code` button alone is not a server contract.

## Permissions, audit and content safety

- Reuse `product.view`, `product.create`, `product.update`, `product.archive`, `product.export` and `asset.upload` where appropriate. `product.import` and `bulk.*` exist in the permission vocabulary but are not current routes and do not authorize new workflows by themselves.
- Proposed new permissions: `product.verify`, `product.price_approve`, and `product.publish`. Owner approval is required before adding these to `MODULE_PERMISSIONS`, because granting them to a module changes every role that receives that module. Price approval must not silently reuse rate-management `pricing.update`.
- Keep current active staff/role/session/token-version checks, deny-by-default route guards, permission-denial audit, CSRF, and mandatory audit persistence. On audit failure, protected mutation rolls back. Keep category assignment and Product write inside the Phase 4.5 relationship-version transaction.
- Sanitize `descriptionHtml` server-side with a maintained allow-list of tags/attributes and safe URL schemes; sanitize again or render safely at the customer boundary. Never store or render arbitrary script, event handlers, unsafe URLs, raw SVG, or iframe HTML. The current generic middleware is not an HTML sanitizer.
- For export, escape cells beginning with spreadsheet formula/control characters, exclude secrets/internal IDs/provenance unless specifically approved, and record only safe audit metadata. No bulk mutation or mass assignment.

## Bulk Product and export scope

Page 13 proves an empty Bulk Product list and an Add Bulk Product button with Product Type, Purchase Price and Selling Price columns. It does not prove an import template, upload, preview, row validation, creation, editing, or export workflow. The fields do not map to the current Product model; treat this as a distinct unresolved module, leave `bulk.*` APIs and UI out of 4.6, and ask for a separate scope. The page 6 Export dropdown is visible, so a filtered CSV is a reasonable proposed 4.6 feature using existing `product.export`; format, columns, volume cap and whether export belongs in the first slice need approval.

## Admin route and frontend proposal

- Replace only the two relevant `PendingPage` mappings: product list and Add New Product. Reuse the accepted shell and components; create focused Product List/Form components rather than a generic scaffold.
- Keep the current list and Add New Product paths. Proposed Edit route `/admin/product/edit/:id` adds one route (expected total 41) and must map to `product.update`; current `requiredPermission` maps generic `/admin/product/*` to `product.view`, so it needs an explicit edit rule. Page access and each action are independently permission-gated. No detail route is proposed; use a read-only panel unless approved otherwise.
- Form sections follow the visible reference order: Basic Information, General Info, Gold Detail, Diamond Detail, jewellery details, Discount/Tax/Shipping, SEO, then Product Media. The full mapping and safe field behavior are in the [Product Field Matrix](PHASE_4_6_PRODUCT_FIELD_MATRIX.md).
- Form supports valid draft save, field-level errors, server errors/conflicts, retry, unsaved-change warning, safe rich-text editor only after editor approval, real category/brand lookups, previews, no fake defaults, and pending/unverified labels. Publication and destructive archive actions require distinct controls and confirmation.
- Current Admin dependencies include React, react-hook-form, Zod and Vite; there is no rich-text editor package. Choose a maintained React editor only after dependency/security review. Do not use CKEditor 4 or install packages during planning.
- Responsive implementation must preserve the accepted shell and use the existing screenshot viewports and list/form scroll behavior. No customer website redesign.

## Expected implementation files after approval

**Admin-panel (expected):** `src/App.jsx`, `src/routes/catalog.js`, `src/pages/ProductManagementPage.jsx` (new), `src/pages/ProductFormPage.jsx` (new or shared), `src/components/AdminComponents.jsx` only if reusable controls need a safe extension, `src/styles/index.css`, and `tests/products.spec.mjs` (new; retain all 24 existing assertions).

**Backend (expected):** `src/routes/products.js`, `src/services/catalogue.service.js`, a focused `src/services/product.service.js` (new, if it clarifies validation/lifecycle), `src/services/asset.service.js` and `src/routes/assets.js` only for the approved targeted upload, `src/middleware/auth.js` and role permission definitions only if new permissions are approved, `src/middleware` HTML sanitizer only if needed, and targeted `tests/products.test.js`/existing API tests. Modify `Product.js` only for an explicitly approved missing field; do not add duplicate fields for unresolved labels. Preserve Category’s relationshipVersion mechanism from Phase 4.5.

**Docs after approval:** update this plan and field matrix with decisions, `PHASE_4_API_MATRIX.md`, `PERMISSION_MATRIX.md`, `PHASE_4_ACCEPTANCE_CHECKLIST.md`, `PROGRESS.md`, and a Phase 4.6 implementation/test report. Do not modify User-site source by default. Reference PDF, original `blumaq-store`, `.env`, screenshots, generated files and unrelated projects are not edit targets.

## Isolated regression strategy

All new Backend tests use `mongodb-memory-server` and generated synthetic Product, Category, Brand and Asset fixtures. No Atlas or live business data. Backend tests run alone/serially to avoid GridFS fixture contention. Preserve existing migration/public/API assertions; do not weaken or rewrite them to make new tests pass. Run the full accepted baseline after affected implementation source changes.

**Backend:** list fields, query validation, page count/order, literal name/SKU search, filters, safe projection, public list/facets/detail production gate, development-only preview guard, create draft defaults, strict allow-list/mass-assignment rejection, duplicate SKU/slug, invalid/inactive/archived category, category reassignment and relationshipVersion races, optimistic stale edits, Decimal128/integer-paise validation, rich-text sanitizer, image byte sniff/decode/ratio/size/pixels/dedup/usage/failed-cleanup/shared-reference tests, lifecycle transitions, all publication prerequisites, archive retention, export permission/filters/formula injection, permissions, CSRF, denied no-write and audit failure rollback.

**Admin Playwright:** existing route inventory (40 or approved 41), route permissions, dynamic list count, name/SKU search and reset, category/status/verification filters, pagination, verified/unverified/unavailable cells, export denial/success, category/brand lookups, form sections and approved defaults, required fields, draft save, duplicate conflict, category relationship guard, media previews/order, media upload errors, rich-text safe content, unsaved changes, edit version conflict, active status without publish, publication gate and permission denial, archive confirmation, session expiry, retry/error/empty states and responsive overflow. Keep all 24 accepted Phase 4.5 Playwright tests.

**User-site compatibility:** preserve existing User-site source and UI. Test existing public URLs, list/search/filter/facets/detail behavior using API fixtures, and assert no draft/inactive/archived/unverified product is public in production. Test gated development preview separately. Do not change cart/checkout, payments, price calculations or visual design.

**Builds and visual verification:** Backend regression, Admin lint/build/full Playwright, User-site tests/build run serially. Compare product list and form against PDF pages 6–12/14 at matching desktop viewports; add tablet/mobile captures and review keyboard/accessibility and scroll behavior. Record that edit/details/pagination/confirmations are proposed where uncaptured; do not claim exact replica for those states.

## Business decisions required before source implementation

1. Confirm what “Gram”, “Gram Price”, “Total Gram Weight”, “Diamond Carat”, “1 Diamond Cent Price”, “Total Diamond Weight”, “Total Diamond Price”, and the second “Diamond Weight” mean and their exact units. Confirm whether 1 cent equals 0.01 carat and how the rate is quoted.
2. Define gold karat/purity choices; whether `metalPurity` is a display label or numeric purity; approved clarity/color values and the relation to `diamondQualityOptions`/DiamondRate quality.
3. Define VA charge basis/type and units; HUID and certification charge basis; flat vs percentage discount units/base/caps; tax rate default (schema 3 vs reference 0), taxable components/order, price inclusion, shipping/quantity semantics, and all rounding rules.
4. Decide whether Phase 4.6 supports a manually entered final selling price; if yes, who approves it, how entered currency converts to integer paise, what `pricingMode`/override fields represent, required reason/evidence and who can verify it. Otherwise keep prices pending/unavailable.
5. Approve a publication gate: required identity/content/category/media fields; both product and price verification; `pricePaise`/zero rules; activation semantics; checkout eligibility. Decide if separate verification and publish actions must be restricted to different people.
6. Confirm what product verification means, who approves it, which edits reset it, evidence retention and whether product content may be publicly listed while price is pending (recommend no).
7. Approve SKU format/generation, collision retry, immutability, whether SKU can change, slug generation/preservation, and whether archived SKU/slug values remain reserved (recommend yes).
8. Confirm Brand default/selection policy, valid active Brands, and how a user with create/update but not view permission loads safe form options.
9. Approve list display labels for pending/unverified/missing weights and prices; confirm whether numeric component prices can be shown only when global priceVerification is verified.
10. Confirm active status switch maps only `isActive`, archive semantics, setting `isActive=false` on archive, restore policy, and treatment of existing order/history references.
11. Approve Product image formats, max upload size/pixels/gallery count, whether all gallery images and thumbnail must be square, whether thumbnail may reuse a gallery Asset, alt text policy, Meta Image ratio, YouTube embed URL policy, dedup behavior, and asset cleanup.
12. Confirm Export format (CSV or other), columns, maximum row count, formula escaping, and whether export is included in the first milestone. Confirm the meaning of the page 6 barcode icon.
13. Decide if the separate Bulk Product page is explicitly excluded from Phase 4.6. This plan recommends exclusion and no bulk import until a separately approved workflow is supplied.
14. Approve new permissions `product.verify`, `product.price_approve`, `product.publish` and their role/module grants; confirm if route grants may be separate from create/update.
15. Approve the rich-text editor/dependency after security and maintenance review, or defer rich text to a later milestone while keeping a safe plain-text description option.
16. Approve the proposed Edit Product route and expected Admin route count (41); confirm whether Product Detail is a drawer or needs a separate route.

## Acceptance checklist for implementation

- [ ] Owner approves unresolved fields, defaults, units, pricing boundaries, publication and permissions before code changes.
- [ ] Product List and Add New Product routes replace only their placeholders and preserve Admin shell/routes except the approved edit route.
- [ ] Strict backend allow-lists, version checks, permissions, CSRF, audit transactions and category relationship concurrency pass.
- [ ] New/edit records remain drafts and pending unless explicit approval flow completes; migrated records and their refs/values stay unchanged.
- [ ] Production public list/facets/detail/homepage exclude drafts, inactive, archived, content-unverified and price-unverified products; preview remains development-only.
- [ ] Gold/diamond rates and calculation formulas remain absent; unverified/missing values render as explicit unavailable states.
- [ ] Product media validates content, limits and references; usage links/shared GridFS assets survive replacements; failed uploads clean only newly staged assets.
- [ ] Rich text cannot store/render unsafe HTML; export, if approved, protects against formula injection and excludes unauthorized data.
- [ ] Existing 254 accepted tests remain passing; new synthetic Backend/Admin/User-site coverage passes; route count matches approved plan; lint/builds pass.
- [ ] Product list/form screenshot comparison, responsive review and residual limitations are documented; no pixel-perfect claim for unsupported states.
- [ ] Git diff contains only approved 4.6 files, no secrets/generated artifacts; final acceptance and commit await owner approval.

## Recommended implementation milestones

| Milestone | Work | Independent evidence / dependency |
|---|---|---|
| 4.6.1 Contract and decision lock | Resolve field units/defaults, manual-price boundary, verification/publication, SKU, media, permissions, route and export decisions. Specify exact request schemas before source edits. | Approved field/API matrix and permission changes; no implementation starts until signed off. |
| 4.6.2 Product list API | Strict query validation, search/filter/sort/page, projection, version metadata; keep endpoint response envelope stable. | Synthetic isolated list, permission, invalid-query and regression tests. |
| 4.6.3 Product List UI | Dynamic list, toolbar, safe cells, filters, pagination, explicit unverified/unavailable values, authorized export only if approved. | Playwright list/filter/empty/error/responsive cases; reference p. 6 review. |
| 4.6.4 Draft create and core form | Category/Brand options, identity/basic fields, safe draft save, duplicate SKU/slug handling, edit allow-list foundation. | Create API and browser form tests; no product can publish. |
| 4.6.5 Jewellery/commercial input capture | Add only approved schema-backed weight/rate/charge/tax/discount/shipping values; do not calculate final price. | Decimal/paise validation, defaults, field-level tests; requires 4.6.1 decisions. |
| 4.6.6 Targeted Product media | Reuse validated upload and GridFS infrastructure for ordered square gallery, thumbnail and optional approved SEO image; no library. | Synthetic upload/dedup/shared-use/failure cleanup and preview tests. This is a dependency for completing required media fields in the form. |
| 4.6.7 Edit and lifecycle | Versioned edit, active toggle, verification and publish gate only after permissions/approval; soft archive and history preservation. | Race, no-write denial, audit rollback, lifecycle/public visibility tests. |
| 4.6.8 Customer compatibility | Tighten shared production visibility predicate without changing User-site source/design. | List/facet/detail/homepage API assertions and dev-preview isolation. |
| 4.6.9 Regression and visual review | Run Backend alone; Admin lint/build/full Playwright; User-site tests/build serially; compare reference. | Preserve previous passing assertions, 40/approved 41 unique routes, reports and screenshots. |
| 4.6.10 Final acceptance/checkpoint | Review diff/security scan/docs and ask for acceptance; commit only after explicit checkpoint approval. | Owner acceptance, clean reviewed checkpoint; no push/deploy. |

## Security and scope boundary

No Atlas connection, live business data, `.env` access, credential/key changes, test execution, implementation source edits, commit, push, merge or deployment occurred during planning. Use generated synthetic fixtures for the new product tests and the local MongoDB memory replica set only. Preserve all existing production requirements: credential rotation, encryption-key review/rotation, shared rate-limit storage, trusted proxy configuration, HTTPS and credentialed CORS, transaction-capable database storage, durable audit/monitoring, and secured-staging authentication/session verification. Product Management planning does not mark the project production-ready.

**Approval request:** approve or amend this plan, especially the open business and security decisions above, before any Phase 4.6 source implementation begins.
