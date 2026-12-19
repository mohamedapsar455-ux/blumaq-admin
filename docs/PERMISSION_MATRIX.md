# Permission Matrix — Phase 4.3 Enforcement

> Status: design contract retained. Phase 4.3 implements live permission resolution and enforcement for the currently mounted category and product administration APIs. Role management UI and later module APIs remain out of scope.

## Model

- **Deny by default.** Every data-bearing admin route declares `requirePermission('<module>.<action>')`. The backend route coverage test checks every currently mounted category/product administration route.
- The role form shows the original 8 **modules** plus `custom_jewellery_management`. Each module expands to a fixed set of fine-grained **permissions**. Ticking a module grants all of its permissions. Finer per-action editing is a proposed extension and is not shown in the reference form.
- `isSuperAdmin` bypasses checks, except where re-authentication is required. It can only be set by `Backend/scripts/create-super-admin.js` or by another super admin.
- **No self-escalation:** a staff member cannot edit their own role, cannot assign a role holding permissions they lack, and cannot create or modify super admins.
- For Phase 4.3, permissions are resolved from the active role on every protected request without a role cache. Permission changes apply on the next request without re-login. Staff status, role status, session revocation and token version are checked on each request.
- The frontend hides sidebar items for missing permissions, guards routes with a 403 page, and hides action buttons. The backend is the source of truth.
- Customers have no staff permissions. Customer tokens are rejected by all `/api/admin` routes.

## Phase 4.3 implementation boundary

- Active role permission strings and the documented module-to-permission grants are read on each protected request. No role permission cache is used.
- `isSuperAdmin` bypasses the implemented checks as specified above. This phase does not implement re-authentication-protected actions or any later-phase mutation endpoint.
- Implemented backend checks: category list/create/update/archive use `category.view/create/update/delete`; product list/create/update/archive use `product.view/create/update/archive`.
- Those write routes also require a session-bound CSRF token. Public catalogue routes remain unguarded and preserve their existing visibility behavior.
- Every current protected category/product route has an explicit action guard. Additional API routes added in later phases must declare their permission before being mounted.
- Sidebar and direct-route permission names are mapped from this matrix. Their hiding/403 behavior is a usability layer; backend authorization remains authoritative.
- A denied permission is audited before the request ends. If the audit store is unavailable, the request fails closed with 503 and the protected handler does not run.
- Category/product data changes and their success audit event share one MongoDB transaction. If audit persistence fails, the data change rolls back. Logout and replay revocation remain effective even if their audit event cannot be stored; auth cookies are cleared and the API returns 503.
- Final review (2026-12-09) reconfirmed live staff status, role status and permissions, session revocation, and token-version checks; backend denial tests assert no protected catalogue mutation. Client route/sidebar checks are convenience only and cannot grant API access.

## Phase 4.5 customer visibility boundary

- `showOnHome` is a public category display property, not a staff permission or global status. The customer homepage applies it locally to StoriesStrip, BentoGrid and RecommendedFeed category chips; header navigation, shop filters, search and category routes continue to consume the full public category list. Admin mutations remain guarded by the category permissions and session-bound CSRF rules above.
- The homepage filter and complete non-home category list are covered by synthetic User-site regression tests. No permission behavior changes.
- Phase 4.3 was accepted for local implementation and functional scope on 2026-12-09. This does not imply production readiness: production must complete the credential, key, shared limiter, trusted proxy, same-site HTTPS/CORS, transactional database, durable audit/monitoring, and secured staging requirements in the acceptance report.

## Phase 4.4 dashboard permission — accepted locally

- The existing `dashboard.view` permission is the only permission for `GET /api/admin/dashboard/analytics`.
- The route applies the active staff/session checks and live role permissions from Phase 4.3; SuperAdmin behavior remains unchanged. It is read-only and returns aggregate-only data.
- The endpoint is implemented in `Backend/src/routes/dashboard.js`. Permission enforcement passed within the tested scope; see [the Phase 4.4 plan](PHASE_4_4_IMPLEMENTATION_PLAN.md) and [test report](PHASE_4_4_TEST_REPORT.md).

## Phase 4.5 category management — implemented locally

- `category.view` protects the bounded list and safe edit projection. `category.create`, `category.update`, and `category.delete` guard creation, rename/home visibility/image replacement, and soft archive. No new permissions were added.
- All mutations require current staff/session validation and session-bound CSRF. Backend authorization remains authoritative; the Admin page hides create, edit, toggle and archive controls without the corresponding permission.
- The “Home Category Status” switch changes only `showOnHome`; it does not change global `status` or public category navigation/filtering.
- Category mutations and audit events share a transaction. A failed audit write rolls back the database mutation. Staged GridFS files are removed after failed image attachment; shared assets remain referenced by other categories.
- Product creation and reassignment update the destination category relationship version inside their product transaction. Archive checks references and updates that same category record in its transaction; the isolated concurrent test verifies only one valid outcome.
- See the [Phase 4.5 implementation report](PHASE_4_5_IMPLEMENTATION_REPORT.md) and [test report](PHASE_4_5_TEST_REPORT.md). Local functional acceptance was approved on 2026-12-09. Admin mutations retain existing category permission, session-bound CSRF and transactional audit requirements. Existing production security requirements remain outstanding.

## Phase 4.6 Product Management — planning only

- Existing Product permissions are `product.view`, `product.create`, `product.update`, `product.archive`, `product.export`, and `product.import`. Export/import permission names do not mean an endpoint or workflow exists. `bulk.view/create/update/delete` are separate unused permissions for the Bulk Product placeholder.
- Product read/write work must retain active staff/role/session checks, deny-by-default authorization, session-bound CSRF for mutations, and same-transaction mandatory audit persistence. Product category creation/reassignment must preserve the Phase 4.5 `Category.relationshipVersion` concurrency guard.
- Dedicated `product.verify`, `product.price_approve`, and `product.publish` permissions are implemented as explicit role grants. They are intentionally not included in the broad Product Management module mapping; do not grant them to all catalogue managers implicitly.
- Product writes use server-side description sanitization, strict allow-lists, version checks and mandatory transaction audit. Authorized CSV export uses `product.export`, a field allow-list, formula-injection protection and export audit metadata. Bulk import remains deferred.
- Rate history/entry uses `pricing.view/update`; media listing/upload uses `asset.view/upload`; read-only customer/order views use `customer.view` and `order.view`.
- See the [Phase 4.6 plan](PHASE_4_6_IMPLEMENTATION_PLAN.md) and [Product Field Matrix](PHASE_4_6_PRODUCT_FIELD_MATRIX.md). Implementation is in progress; full acceptance remains pending regression.

## Module → permissions

## Phase 4.6 implementation update (2026-12-09)

Rate and media view/write permissions use the existing pricing and asset permission families. Product publication, product-information verification and price approval require explicit `product.publish`, `product.verify`, and `product.price_approve` grants and are not inherited from the broad Product Management module. Phase 5 customer/order Admin pages are read-only and use `customer.view`/`order.view`; no order or payment mutation permission is used.

| Module (role form) | Sidebar items | Permissions |
|---|---|---|
| Dashboard | Dashboard | `dashboard.view` |
| Order Management | Orders › All | `order.view`, `order.update_status`, `order.update_shipment`, `order.invoice`, `order.export` |
| Product Management | Category Setup, InHouse Products (Products, Bulk Product, Rates, Product Enquiry), Blog Category, Blog, Wishlisted Products, Coupon, Enquiry, Media Library | `category.view/create/update/delete`, `product.view/create/update/archive/export/import`, `pricing.view/update`, `bulk.view/create/update/delete`, `enquiry.view/resolve`, `blog.view/create/update/delete/publish`, `wishlist.view/export`, `coupon.view/create/update/delete`, `asset.view/upload/update/delete` |
| Promotion Management | Banners, Latest Product, Announcement | `banner.view/create/update/delete/publish`, `promotion.deal_manage`, `promotion.announcement`, `promotion.home_sections`, `asset.upload` |
| Help & Support Section | *(no confirmed sidebar items)* | `support.view` (reserved; no screens until confirmed) |
| Reports & Analytics | *(no confirmed sidebar items)* | `reports.view` (reserved; dashboard export later) |
| User Management | Customers › Customer List; Employees › Employee Role Setup, Employees | `customer.view/update_status/export`, `role.view/create/update/delete/export`, `employee.view/create/update/update_status` |
| System Settings | Business Setup, 3rd party, Pages & Media (Pages, Social Media Links), System Setup | `settings.business`, `settings.maintenance`, `settings.integrations` (non-secret fields), `page.view/update/publish`, `social.manage`, `system.sitemap`, `system.analytics`, `system.currency`, `system.language`, `system.environment_view` |

| Custom Jewellery Management | Settings and Orders pages (settings API implemented; UI/orders are later phases) | `custom_order_settings.view/update`, `custom_order.view/update/export` |

Construction mode is controlled from System Setup. `GET /api/settings/construction-status` returns only the public enabled flag. Staff read and update use `settings.maintenance`; updates require session CSRF, optimistic version matching, and a successful audit write in the same transaction.

## Super-admin-only actions (even with System Settings)

| Action | Extra requirement |
|---|---|
| View or replace integration **secrets** (SMS keys, SMTP password, Razorpay secret, OAuth secrets) | super admin + recent auth (≤ 10 min) |
| Clean Database execute | super admin + recent auth + dry-run token + typed confirmation + audit log |
| Create, deactivate or modify super admins | super admin |
| Audit log access | super admin |
| Payment method live-mode switch | super admin + recent auth |

## Sensitive data access

| Data | Who |
|---|---|
| Customer email/phone/address | `customer.view` (export needs `customer.export`, which is audited) |
| Order customer details | `order.view` |
| Employee data, images (private assets) | `employee.view` |
| Password hashes | **never returned** (`select:false` + response serializer allow-list) |

## Seeded roles (proposal; inactive until approved)

| Role | Modules |
|---|---|
| Super Admin | (flag, not a role) |
| Catalogue Manager | Dashboard, Product Management, Promotion Management |
| Order Manager | Dashboard, Order Management |
| Content Editor | Promotion Management, System Settings → pages/social only *(needs finer granularity: decision)* |
