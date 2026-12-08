# Phase 4.1 Admin Panel Implementation Plan

Status: proposed implementation sequence following the completed audit. Phase 4.2 requires separate approval. The existing development plan assigns promotional content and orders to Phase 5, and employees and system/integration features to Phase 6. The full PDF inventory informs those later modules. [Development plan](DEVELOPMENT_PLAN.md)

## Proposed Phase 4.2 sequence

| Order | Work package | Completion evidence |
| --- | --- | --- |
| 1 | Confirm the implementation slice and reference assets. Establish stable desktop app crops and matching synthetic data. Record the staff route conventions and preserve the existing customer routes and public API contract. | Reference view list, redacted comparison fixtures, route map and checks against checkpoint `356f998`. |
| 2 | Complete staff sessions and API protections. Apply explicit per-route permissions and CSRF to authenticated mutations, reconcile legacy staff routes, add validation, serializers, throttle and audit boundaries. | Anonymous, customer, revoked staff, insufficient-role and CSRF-negative tests. Positive checks for each authorized action, including direct requests. |
| 3 | Build the admin shell with independently scrollable navigation, authenticated header/footer, active/expanded states and accessible focus. Build shared cards, controls, tables, toggles, toolbars, media previews and empty states based on the PDF. | Desktop comparison against pp. 1–6, 16, 21–22 and 32. Verify keyboard operation, long navigation, horizontal overflow and route refresh. |
| 4 | Add Dashboard read API and render the KPI cards. Confirm count definitions and role visibility. Use aggregate backend counts, even when empty. | Tests for status mapping, totals and empty data. Visual comparison to p. 1 using fixtures. |
| 5 | Implement category and product admin against existing Mongoose models and GridFS. Add filtered and paginated reads, safe edits, draft creation, validated media attach, reversible archive where approved and permission-aware export. Reuse the product editor for confirmed edit behavior. | Compare pp. 3–12 and 14, exercise all form scroll positions and refetch after writes, verify product/category API compatibility and media persistence. |
| 6 | Wire server-calculated pricing only once approved inputs/formulas exist. Keep pricing and product verification distinct. Handle missing rates as pending and ensure the 123 existing drafts stay draft. | Pricing unit and rounding tests, lifecycle and race tests, isolated persistence tests and approved read-only development Atlas check before acceptance. |

Bulk Product list and Product Enquiry can be scoped once their backend contracts are confirmed. The barcode-shaped list action requires evidence of its intended result. Every displayed action in an accepted workflow must have a verified route and outcome. Missing references should be marked proposed, and uncaptured controls should remain outside acceptance until their design and behavior are agreed.

## Contracts that span modules

- Keep one Express backend and one MongoDB data source. The browser uses backend APIs with staff cookies. Scope each protected route by action and validate response fields for its consumer. Prefer the documented `/api/admin` convention for new routes and preserve supported caller behavior when reconciling existing catalogue paths. [API design](API_DOCUMENTATION.md) · [Permission matrix](PERMISSION_MATRIX.md)
- Preserve GridFS asset IDs, stable URLs, variant fallback and existing storefront visibility filters. Store uploads first with validated content type, size and image constraints, then attach references with retry-safe updates. Remove unattached uploads through an explicit safe cleanup path. Private assets require a protected read path. [GridFS architecture](GRIDFS_ASSET_ARCHITECTURE.md)
- Use atomic predicates or a transaction for related updates where needed, serve version conflicts explicitly, and preserve the last saved state on failed writes. For status switches, show pending feedback and read back authoritative state. Gate public publication separately and test that production list, detail and transaction paths exclude drafts.
- Add server pagination and deterministic ordering for tables, filter exports consistently with the list, prevent spreadsheet formula execution, protect exports with dedicated permissions and log scope/action without row contents. Sanitize rich text and URLs. Use maintained editor tooling and approved Blumaq assets.
- Use existing storefront read contracts after authorized category, media or content changes. Invalidate or refetch deliberately. Verify in an isolated database before any approved development Atlas integration check. Storefront contact, transactions, pricing fallbacks and section changes remain controlled by their own scope.

## Open decisions and acceptance

- Confirm legacy definitions for Total Sale, Bulk Product, product action icons, wishlist Date and Seller, dates/statuses, export formats and uncaptured validation or edit states.
- Obtain approved Blumaq logo and icon sources, actual font evidence if available, and missing viewport/device captures. Use consistent desktop fixture crops as the measurable baseline. Record differences from captured geometry and color, and compare sidebar, content scroll and long tables separately.
- Obtain authorized pricing rules before making any pricing calculation authoritative. For later settings modules, confirm approved policy content, provider configurations and System Setup behaviors before offering operational controls. Keep provider credentials write-only, environment diagnostics read-only, and Clean Database outside operational implementation absent explicit scope.
- Before implementation acceptance, run admin builds, targeted API/permission/CSRF tests, browser comparison and form workflow tests, existing backend and User-site regressions, then review permitted Atlas evidence using sanitized summaries. Include draft counts before and after, verify no publication, and compare against the Phase 3 Git checkpoint. No runtime verification is implied by the Phase 4.1 audit.
