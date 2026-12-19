# REST API Architecture — DESIGN

> Status: **designed in Phase 1, partially implemented in Phase 2E.** Core public and admin endpoints for products, categories, homepage, settings, assets and auth are live. Remaining endpoints (customers, orders, coupons, etc.) are designed here and will be implemented in later phases. Keep this file in sync.

## Conventions

- Base URL: `/api` (backend default port 5000, configurable). Admin endpoints live under `/api/admin/*`; customer endpoints under `/api/*`.
- JSON only (uploads use `multipart/form-data`). UTF-8.
- **Success envelope:** `{ "success": true, "data": …, "meta": { "page", "limit", "total", "pages" } }`
- **Error envelope:** `{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "…", "details": [{ "path": "email", "message": "…" }] } }`
- Status codes: 200, 201 created, 204 no content, 400 validation, 401 unauthenticated, 403 forbidden, 404, 409 conflict (duplicate or in-use), 413 too large, 415 type, 422 business rule, 429 rate limited, 500.
- Pagination: `?page=1&limit=20` (limit ≤ 100; default from `business_settings.paginationSize`). Sorting: `?sort=-createdAt,price`. Search: `?q=`. Filters are explicit query keys (whitelisted; all values are cast and validated to block NoSQL operator injection).
- Validation: Zod schemas per route (body/query/params) run on the server. The same schemas are shared with the frontends where practical.
- Money in responses: integer paise plus a formatted string, e.g. `{ "price": 4522400, "priceFormatted": "₹45,224" }`.
- Auth:
  - **Staff**: short-lived access JWT (15 min) in an HttpOnly, Secure, SameSite=Strict cookie `bq_staff_at`, plus a rotating refresh cookie scoped to `/api/admin/auth`.
  - **Customer**: separate cookies (`bq_at`/`bq_rt`) with a different signing secret.
  - CSRF: double-submit token header `X-CSRF-Token` on state-changing requests.
  - The two token types are mutually rejected: a customer token never authorizes an `/api/admin` route.
- Caching: public GETs send `Cache-Control: public, max-age=60, stale-while-revalidate=300` plus `ETag`. Assets: `Cache-Control: public, max-age=31536000, immutable` on versioned URLs (`/api/assets/:id?v=<checksum8>`).
- Maintenance mode: public customer endpoints return `503 {code: "MAINTENANCE"}`. `/api/public/settings`, `/api/admin/*` and payment webhooks keep working.

## Public / customer modules

| Module | Endpoints |
|---|---|
| Health | `GET /api/health` (exists today) |
| Settings | `GET /api/public/settings` → company info, branding, contact, WhatsApp, maintenance flag, currency/decimal settings, social links, active announcement |
| Homepage | `GET /api/home` → ordered sections (banners by type, stories, bento categories, trending/gifts products, posters, videos, store block) |
| Banners | `GET /api/banners?type=hero` |
| Announcement | `GET /api/announcement` |
| Latest products | `GET /api/deal-of-day` |
| Categories | `GET /api/categories` (active, ordered, with stats) · `GET /api/categories/:slug` |
| Products | `GET /api/products?cat=rings&cat=earrings&price=u25&metal=…&tag=…&q=…&sort=price_asc&page=1` · `GET /api/products/facets` (catalogue-wide counts keyed by price band, metal and tag) · `GET /api/products/:sku` (or slug) · `GET /api/products/:sku/price?karat=18|22` (public verified product chart quote using the current central gold rate) · `GET /api/products/:sku/related` (planned) |
| Search | `GET /api/search?q=&limit=5` (header dropdown) |
| Assets | `GET /api/assets/:id` (public only; `?variant=s\|l`; `Range` supported for video; ETag/304) · Admin video upload uses `POST /api/assets/admin/video-uploads`, parallel `POST /:uploadId/chunks/:index` (up to three at a time), then `POST /:uploadId/complete`; temporary chunks and final videos are stored in GridFS. |
| Blogs | `GET /api/blogs` · `GET /api/blogs/:slug` · `GET /api/blog-categories` |
| Pages | `GET /api/pages/:type` (published + approved only) |
| Social links | `GET /api/social-links` |
| Enquiries | `POST /api/enquiries` (contact form) · `POST /api/products/:sku/enquiries` (product enquiry) — rate limited, CAPTCHA when active |
| Auth (customer) | `POST /api/auth/register` · `/login` · `/logout` · `/refresh` · `/otp/request` · `/otp/verify` · `/forgot-password` · `/reset-password` · `/verify-email` · `GET /api/auth/me` |
| Account | `GET/PATCH /api/account` · `GET/POST/PATCH/DELETE /api/account/addresses[/:id]` · `DELETE /api/account` |
| Cart | `GET /api/cart` (server-priced lines + totals) · `POST /api/cart/items` · `PATCH /api/cart/items/:lineId` · `DELETE /api/cart/items/:lineId` · `POST /api/cart/merge` (guest → account) · `POST /api/cart/coupon` · `DELETE /api/cart/coupon` · `PUT /api/cart/gift-message` |
| Guest cart | Same endpoints keyed by an HttpOnly `bq_guest` cookie |
| Wishlist | `GET /api/wishlist` · `POST /api/wishlist/:productId` · `DELETE /api/wishlist/:productId` · `POST /api/wishlist/merge` |
| Coupons | `POST /api/coupons/validate` (informational; checkout re-validates) |
| Checkout | `POST /api/checkout/quote` (recompute everything) · `POST /api/checkout/orders` (header `Idempotency-Key` required; transaction) |
| Payments | `POST /api/payments/:orderNo/razorpay-order` · `POST /api/payments/razorpay/verify` (signature) · `POST /api/payments/webhooks/razorpay` (raw body, signature, idempotent by event id) |
| Orders | `GET /api/orders` · `GET /api/orders/:orderNo` · `GET /api/orders/:orderNo/track` · `GET /api/orders/:orderNo/invoice` |
| Serviceability | `GET /api/serviceability/:pincode` (rules TBC) |
| Sitemap | `GET /sitemap.xml` |

Repeat `cat`, `price`, `metal`, or `tag` to select several values in a group. Products must match at least one value in each selected group. Facet counts cover the whole visible catalogue. Category counts come from `/api/categories`. `sort=new_arrivals` prioritizes the New tag and retains featured order within each group. `sort=newest` continues to sort by creation time.

## Admin modules (`/api/admin`, staff auth + permission)

| Module | Endpoints | Permission |
|---|---|---|
| Auth | `POST /auth/login` · `/auth/logout` · `/auth/refresh` · `/auth/forgot-password` · `/auth/reset-password` · `GET /auth/me` (profile + effective permissions for the sidebar) · `PATCH /auth/profile` · `POST /auth/change-password` | self |
| Dashboard | `GET /dashboard/summary` (total sale, products, customers, order status counts) | `dashboard.view` |
| Orders | `GET /orders?from&to&q&status&page` · `GET /orders/:id` · `PATCH /orders/:id/status` · `PATCH /orders/:id/shipment` · `GET /orders/:id/invoice` · `GET /orders/export?format=csv\|xlsx` · `GET /orders/summary?from&to` | `order.*` |
| Categories | `GET/POST /categories` · `GET/PATCH/DELETE /categories/:id` · `PATCH /categories/:id/home-status` · `PATCH /categories/reorder` | `category.*` |
| Brands | `GET/POST/PATCH /brands` | `product.update` |
| Products | `GET /products?q&page` · `POST /products` · `GET/PATCH /products/:id` · `PATCH /products/:id/status` · `DELETE /products/:id` (archive) · `POST /products/generate-sku` · `GET /products/export` · `POST /products/price-preview` · `PUT /products/:id/images` (reorder, thumbnail) | `product.*` |
| Bulk products | `GET/POST /bulk-products` · `PATCH/DELETE /bulk-products/:id` (model TBC) | `product.*` |
| Catalogue CSV | `POST /catalogue/import?dryRun=true` · `GET /catalogue/export` | `product.import` |
| Pricing | `GET/POST /metal-rates` · `GET/POST /diamond-rates` · `POST /pricing/recalculate` (dry-run diff) | `pricing.*` |
| Assets | `POST /assets` (single/multiple, progress via XHR) · `GET /assets?type&q` · `GET /assets/:id` (incl. private) · `PATCH /assets/:id` (alt, replace binary) · `DELETE /assets/:id` (409 when in use) | `asset.*` |
| Product enquiries | `GET /product-enquiries` · `PATCH /product-enquiries/:id` (status) | `enquiry.*` |
| Enquiries | `GET /enquiries` · `PATCH /enquiries/:id` | `enquiry.*` |
| Blog categories | `GET/POST /blog-categories` · `PATCH/DELETE /blog-categories/:id` | `blog.*` |
| Blogs | `GET/POST /blogs` · `GET/PATCH/DELETE /blogs/:id` | `blog.*` |
| Wishlist analytics | `GET /wishlist-products?q&sort=asc\|desc&page` · `GET /wishlist-products/export` | `wishlist.view` |
| Coupons | `GET/POST /coupons` · `GET/PATCH/DELETE /coupons/:id` · `GET /coupons/:id/redemptions` | `coupon.*` |
| Banners | `GET/POST /banners?type` · `PATCH/DELETE /banners/:id` · `PATCH /banners/:id/publish` | `banner.*` |
| Deal of the day | `GET/POST /deal-of-day` · `PATCH /deal-of-day/:id/status` · `DELETE /deal-of-day/:id` | `promotion.*` |
| Announcement | `GET/PUT /announcement` | `promotion.*` |
| Homepage sections | `GET /home-sections` · `PATCH /home-sections/:key` | `promotion.*` |
| Customers | `GET /customers?q&page` · `GET /customers/:id` (addresses, orders) · `PATCH /customers/:id/status` · `GET /customers/export` | `customer.*` |
| Roles | `GET/POST /roles` · `PATCH/DELETE /roles/:id` · `PATCH /roles/:id/status` · `GET /roles/export` | `role.*` (cannot grant beyond own permissions) |
| Employees | `GET/POST /employees` · `GET/PATCH /employees/:id` · `PATCH /employees/:id/status` (revokes sessions) | `employee.*` |
| Business setup | `GET/PUT /settings/business` · `PATCH /settings/maintenance` | `settings.business` |
| Construction mode | `GET /settings/construction-status` (public enabled flag) · `GET/PUT /settings/admin/system/construction-mode` | public read; `settings.maintenance` for staff read/write, CSRF and audited versioned save |
| Integrations | `GET /integrations` (secrets masked `••••1234`) · `PUT /integrations/:provider` · `POST /integrations/mail/test` · `POST /integrations/sms/test` | `settings.integrations` (super admin for secrets) |
| Pages | `GET /pages/:type` · `PUT /pages/:type` · `POST /pages/:type/publish` · `GET /pages/:type/versions` | `page.*` |
| Social links | `GET/POST /social-links` · `PATCH /social-links/:id` | `page.*` |
| System | `GET /system/environment` (redacted, read-only) · `POST /system/sitemap` · `GET /system/sitemap` · `GET/PUT /system/analytics` · `GET/POST/PATCH /system/currencies` · `GET/POST/PATCH /system/languages` · `POST /system/cleanup?dryRun=true` · `POST /system/cleanup/execute` (super admin + re-auth + confirmation token) | `system.*` |
| Audit | `GET /audit-logs?entity&actor&from&to` | super admin |

### Custom jewellery (Phase 2 implemented)

| Scope | Endpoint | Permission / behavior |
|---|---|---|
| Public settings | `GET /api/custom-jewellery/settings` | Returns only promo slides active in their date window, popup/form configuration, enabled options and guide configuration; safe defaults are initialized on first read. |
| Admin settings | `GET /api/admin/custom-jewellery/settings` | `custom_order_settings.view`; staff/session authorization. |
| Admin section save | `PUT /api/admin/custom-jewellery/settings/{banner\|form\|options\|guide}` | `custom_order_settings.update` + session CSRF; strict validation, optimistic version and audited transactional save. Image references must resolve to active public image assets; category rules must reference active category slugs. |

The Phase 2 schemas and race-safe reference allocator are in place for custom orders, but order submission, payment, webhook, protected customer-design media, and Admin order APIs are intentionally deferred to their later approved phases.

## Upload limits (initial proposal)

Images: jpeg/png/webp/gif, ≤ 5 MB, ≤ 6000 px, verified by magic bytes. Reels videos: MP4/WebM, ≤ 50 MB, uploaded in 4 MB chunks and stored in GridFS. Favicon: png/ico ≤ 512 KB. Files are streamed into GridFS (`openUploadStream`), never written to disk, and given sanitized filenames. Responsive image variants (s 560 / m 900 / l 1300 / original) are generated with `sharp`.
